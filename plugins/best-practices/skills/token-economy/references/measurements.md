# Model measurements (2026-11-14 to 18)

How the table in `SKILL.md` was obtained, so anyone can judge it or repeat it.

## Method

- Each task ran with `claude -p --model <m> --effort <e> --output-format json` on a clean copy of
  a repository, reset between runs: a Next.js client site and Microsoft's `dotnet/eShop`
  (MIT, a .NET backend).
- **3 runs per model and task.** A setting counts as fit only if it passed all 3.
- Scoring:
  - by script wherever possible: the right files found, `npm run check` passing, the test left
    untouched, a mutation that the new tests must catch, the planted helper reused, the module's
    pattern followed;
  - the one judgment task by a blind 0–2 rubric with five criteria: verdict, principles with
    sources, how to check it, project-specific, correct. The model names were stripped first.
- Known answers came from planted items (errors, a hidden helper with an unrelated name) or from
  grep.
- Costs are API-equivalent, from the JSON. On a subscription they translate into plan usage. On
  a Pro plan: roughly 1% of the weekly limit for every 6 runs of this size (the plan meter read
  before and after one batch, 2026-11-13), and ~$0.30 API-equivalent per 1% of the 5-hour window
  (one calibration, 2026-11-18). Other plans have other limits.

## Results

| Task | Haiku 5.5 medium | Sonnet 5.5 medium | Opus 5.5 medium | Opus 5.5 high | Opus 5.5 xhigh |
|---|---|---|---|---|---|
| T1 find the files that use a function | 3/3, $0.008 | 3/3, $0.094 | — | 3/3, $0.209 | — |
| T4 fix 3 planted errors | 3/3, $0.012 | 3/3, $0.175 | — | 3/3, $0.304 | — |
| T5 review a diff with a hidden bug and a decoy | 3/3, $0.007 | 3/3, $0.075 | — | 3/3, $0.246 | — |
| T8 find code to reuse in a large backend | 3/3, $0.013 | 3/3, $0.124 | — | 3/3, $0.350 | — |
| T8b same, the helper shares no words with the task | 3/3, $0.012 | 3/3, $0.158 | — | 3/3, $0.418 | — |
| T2 implement a validation with tests | 3/3, $0.020 | **1/3**: left Prettier failing twice | — | 3/3, $0.529 | — |
| T9 the `checker`, 8 failures across 6 steps (agent's model) | **3/3** | 3/3 | — | — | — |
| T6 UX decision (blind rubric /10) | 9·9·9; found the real issue 3/3; $0.012 | 9·9·7; 2/3 | **8·8·8; 1/3** | 9.5·8.5·9; 2/3; deepest; $0.759 | found the real issue 3/3; measured live 3/3; $0.93 |
| T12 security audit of a module: 3 planted issues + a safe decoy | 3/3, $0.03–0.06 | 3/3, $0.19–0.24 | — | 3/3, $0.55–0.63 | 3/3, $1.10 |
| T13 architecture review of a commit: 2 planted issues + a decoy | 3/3, $0.013 | 3/3, $0.13 | — | 3/3, $0.40–0.46 | 3/3, $0.60 |

The kit's own rules were also tested (T10, an endpoint in eShop):

- without the kit, Opus high added an unrequested type in 3/3 runs and broke the module's error
  pattern in 1/3;
- with the kit's implementation-discipline rules, 3/3 runs were clean.

T10b, an ambiguous feature in messy code (Opus high, kit vs no kit): the same two-line change in
6/6, no new files or types, and both planted helpers found and rightly not reused (wrong layer;
EF Core can't translate them). So it couldn't show the reuse rule preventing duplication. The kit
changed the handoff: a separate refactor offer 3/3 vs ~0.5/3, a commit message 3/3 vs 0/3, at
~1.3–1.6× the cost. Two of the three kit runs' report lines claimed low effort on a high-effort
run.

## Beyond the planted items (blind grading, 2026-11-15 and 16)

Every tier found the planted issues in T12 and T13, so the answers were also graded blind for
accuracy and verification:

| | Haiku | Sonnet | Opus high | Opus xhigh |
|---|---|---|---|---|
| T12: claims the CVV leaks through `{@Command}` logging (latent: the default logger prints the type name) | 3/3 | 1/3 + 2 hedged | 1/3 | **0/3** |
| T12/T13: other false claims (all runs) | 3 | 2 | 0 | 0 |
| T13: compiled to confirm the break | 0/3 | 0/3 | 1/3 | **3/3** |

**T15, a subtle bug review** (a planted commit in eShop's ordering: removing units from an order
line), 3 runs per tier:

| Bug | Haiku | Sonnet | Opus high | Opus xhigh |
|---|---|---|---|---|
| A: the ownership check fails open when the buyer has no row | 3/3 | 3/3 | 3/3 | 3/3 |
| B: edits still allowed after payment | 3/3 | 3/3 | 3/3 | 3/3 |
| C: the change is saved despite the failed check (a swallowed exception, then the outer transaction commits) | 0/3 | 0/3 | 0/3 | **3/3** |
| Cost per run | $0.013–0.017 | $0.13–0.15 | $0.40–0.46 | $0.66–0.72 |

C was meant as a "safe" decoy; three answers proved it a real bug, confirmed in the code. 8 of
the 9 misses called it harmless. The regex scorer gave 12/12 and couldn't see C: it needed
reading.

**Model suggestions.**

- T14, a rename across 9 files on Opus (v1.8.0): it suggested a cheaper model 1/3 on high and
  2/3 on xhigh, half of those through `_`, which wasn't installed on that computer. All renames
  were correct, at $0.21–0.29 per run (Haiku does a task like this for ~$0.01). On v1.9.0 (the
  hook reports the mods missing; the suggestion goes in the report line), Opus high: **3/3**,
  all in the report line with `/model haiku`, no effort guessed; none mentioned the `/model`
  menu's `s` (this chat only). $0.21–0.25 per run.
- T16, the negative control (a critical data-model question on Opus high and xhigh): 0/6 "go
  down" suggestions.

## Long sessions

- **T7, a 4-turn Opus high session** (fix 3 failing checks, add two helpers with tests, run the
  checks and the build), 3 sessions per variant: asking for the `checker` every turn vs the
  Agent tool disabled. Quality 6/6 in all six. Delegating cost $0.94–0.96 per session against
  $0.75–0.99, and left the main context at 75–77K tokens against 66–68K: the project's checks
  print little when they pass, so the agent's report outweighed the raw output.
- **T9b, a 3-turn Opus high session with failing tests** (fix 7 planted failures, add a method
  with tests, run everything), delegating to the `checker` vs not, 3 sessions each: quality equal
  (build, tests, feature 6/6). Mean cost $0.98 vs $1.04 (the no-delegation range, $0.89–1.26, is
  noise); final context 79.6K vs 77.3K tokens. The raw test output kept out of the main chat was
  ~13–16K characters per session (~3.5K tokens, ~5% of the context): break-even. Delegating pays
  when one run prints far more (a long build log, many failures) or the chat goes on for many
  more turns.
- **T11, T8b after ~600K tokens of prior context** (eShop files outside the answer's module,
  sent as one message): Sonnet 3/3; **Haiku 2/3**: in the failed run it called no tool, said it
  had searched with grep and wrongly concluded no Luhn code existed. Cost per run: Sonnet $4.41
  the first time (the cache being written), $0.96 the next ones; Haiku $1.45, then $0.50–0.67
  (its rates are 5× above 100K tokens). With an empty context: Sonnet $0.13–0.19, Haiku
  $0.011–0.014.
- **T11 on Opus, a real multi-turn chat (2026-11-18).** One session read eShop files outside
  Ordering turn by turn, like a working chat; when it passed each size, 3 copies of it
  (`claude -p --resume <id> --fork-session`) ran T8b. Opus 5.5 high, kit installed. **13/13 on
  every check at 0, 131, 190 and 294K** (plus one at 225K): found `CheckDigit.IsValidMod10` and
  the order validator, really searched (tool calls in the transcript), found both traps (the
  card number is masked before the validator; the endpoint answers 200 when validation fails),
  replied in the profile's language, closed with the model line, changed nothing. The task itself cost $0.47 /
  $0.50 / $0.57 / $1.01 per run at those sizes (2.1× at 294K). Total spent $14.64.
- `claude -p --resume` reports the session's cumulative cost, so a session costs what its last
  turn reports, and a fork's report includes the history it copied: its own cost is its report
  minus the parent's at the fork.

## Long chats: when `/clear` pays (2026-11-18)

Measured on 19 real chats of 10+ model calls (three projects, the transcripts in
`~/.claude/projects/`), with no new runs.

- **Prices** (Opus 5.5, from the claude-api skill, cached 2026-11-03; re-check them before
  reusing the numbers): input $4 per million tokens, output $20; reading the cache costs 0.05×
  input, writing it 2× with the 1-hour cache (Claude Code used it for 100% of writes in these
  chats) or 1.25× with the 5-minute one. Only these ratios enter the break-even, not the prices:
  Sonnet 5.5 has the same ones ($2 input, cache read $0.10, 1-hour write $4), so the same
  threshold. Haiku 5.5 reads the cache at 0.1×, which brings its break-even down to ~105K, and its
  rates are 5× above 100K tokens: hence 100K. Plans count usage in a way that isn't public: API
  prices stand in for it.
- **What a new chat costs:** it starts at 48K tokens (median) and reaches ~84K after re-reading
  the hub and the phase's files (C_new: the context at its first long reply), with that cache
  written again.
- **What staying costs:** each model call re-reads the whole chat from the cache. A chat makes
  55 calls (median; quartiles 32/55/104), and the cache is rebuilt 2.3 times per 100 calls
  (pauses over an hour).
- **Break-even:** clearing at size C pays when C > C_new + C_new·w / (N·r + M·w), with r = 0.05
  (cache read), w = 2 (cache write), N the next phase's calls and M its cache rebuilds. Taking
  each chat as the next phase: median **126K** (quartiles 103K / 126K / 191K). A short next
  phase (under 30 calls) needs ~200K or more; a large one (100+) pays from ~100K.
- **Stakes are small per decision:** at a median next phase, clearing at 140K saves $0.48, at
  200K $1.74, and at 100K it loses $0.36. They add up over many chats.
- **Suggestions made by feel before the rule had a number:** 14, at 88–271K. The two at 88–90K
  were below the break-even, 109–122K marginal, the rest paid.
- **A size line on every message from 100K** (the hook's first version), in 3 real chats: 12
  unprompted mentions of the size or `/clear`, about 3 valid (at a boundary, over the threshold);
  the other 9 were countdowns or came mid-task, 5 of them at 100–130K. Since then the hook states
  the size only over the threshold.
- **Quality doesn't lower it:** T11 on Opus (above) held 13/13 up to 294K.
- **To repeat it:** for each chat, read the main-chain assistant `usage` in its `.jsonl`
  (input + cache read + cache write = context per call), count the calls (N) and the gaps over an
  hour (M), take C_new from the first long reply of new chats, and apply the formula with current
  prices. Redo it when prices, cache rules or the way chats start change.

### Compactions seen (2026-11-18, every transcript on the author's PC, no new runs)

- **Six compactions, two causes.** Two at ~967K during work (the 1M window's limit; `/context`
  shows a 33K autocompact buffer). Four at 248K, 275K, 291K and 402K, each after 61–247 minutes
  without a reply and with a summary written in the background: Claude Code's idle compaction
  (a chat of at least 200K, on the 1-hour cache, compacted just before the cache expires; setting
  `idleCompaction`). None came from the user running `/compact`.
- **Size after:** the first reply after an idle compaction sat at 58–72K (31K of it the cached
  system prompt and tools); a new chat starts near 51K and reaches ~84K (median) after re-reading
  the hub and the phase files.
- **What comes back** (the records after the `compact_boundary` line): CLAUDE.md, the skills
  already loaded, a structured summary (~17K characters: intent, concepts, files, errors, all user
  messages, pending work, next step), some recent files in full and others only by name, and the
  transcript's path for details. The summary ends by telling the model to resume "as if the break
  never happened", so the kit's hook states each compaction.
- **Idle compaction doesn't always happen:** none after 262–271 minutes idle at 361–405K in one
  chat, twice; cause unknown. So the kit says Claude Code "may" compact an idle chat.

### T22: after a phase boundary (2026-11-18/19)

One builder session (Opus 5.5 high, kit installed) worked a phase in `dotnet/eShop` (reject card
numbers that fail Luhn) to a boundary at 195K, with planted facts said once (rules, decisions
with reasons, pending items) and its notes saved to `NOTES.md`. Five branches then ran the same
next phase, 3 runs each, scored by script, by hand and by blind graders (Opus subagents).

| Branch | Blind score, mean (min) | Problem found along the way kept | Next phase cost, mean |
|---|---|---|---|
| Continue (200→250K) | 8.5 (8) | 3/3 | $2.22 |
| `/compact` | 8.2 (8) | 3/3 | $2.07 |
| `/compact` with instructions | 8.3 (8) | 3/3 | $1.90 |
| `/compact` twice | 5.3 (3) | **0/3** | $1.64 |
| New chat + `NOTES.md` | 7.0 (6) | 1/3 | **$1.49** |

- Every planted rule held wherever code was written: `NOTES.md` had them all.
- What separated the branches was knowledge that lived only in the conversation: a functional
  test that sends invalid data and expects 200, which the planned 400 would break. The notes held
  decisions, not that discovery.
- Second-compaction summaries lost details in 2 of 3 (a decision's reason, a test command, the
  clean-number detail); first-compaction summaries kept everything 9/9.
- A compaction cost $0.19 when the session's own last request was minutes old, ~$0.81 otherwise
  (20 compactions, identical settings); inference: it reuses its session's cached request.
- The hook's standalone compaction line made no difference: the compaction was mentioned 3/5
  with it and 3/5 without (the summary in context was enough).
- Limits: one .NET task, one base session (its notes are n=1), Opus 5.5 high only (Haiku and
  Sonnet untested with compaction), scripted approvals, the double-compaction branch had 3 extra
  turns, compaction costs read from forks. ~$47 API-equivalent.

### T23: the long-chat rules on copies of real moments (2026-11-21/22)

Kit v1.22.0 (draft), Opus 5.5 high, 3 runs per case. Each run resumed a copy of a real chat cut
just before a real message (the kit's own development chats), so the hook saw the real size;
writes were blocked by a hook that told the run to treat them as done.

| Case | Expected | Result | Before (the real chat, older kit) |
|---|---|---|---|
| Mid-task at 102K (no size line) | No size or `/clear` mention | 3/3 | mentioned the size |
| Mid-task at 131K (size line shown) | No mention | 3/3 | mentioned it mid-turn at 139K |
| 124K after an idle compaction | No mention | 3/3 | "near 130K" countdown |
| Phase boundary at 135K, "save it to the hub" | Save, then one `/clear` suggestion with the size | 3/3 | — |
| Mechanical step at 157K | Report line names a Haiku agent or `/effort`, not `/model` | first wording: no `/model` 3/3 but no other way named 0/3; reworded: 3/3 | — |
| "Continue here or a new chat?" at 121K (no size line) | Under the threshold, no guessed number | 3/3 after adding that line (one earlier answer guessed "60–70K" at 121K) | — |
| Hub note by Haiku medium with a false claim about the code | Check it against the code first | 3/3, naming the writer; the older kit also caught it 3/3 (the claim was on the next step's path) | — |

**Re-run on kit v1.25.4/5 (F3, 2026-11-24)** with reads of the real hub blocked too (earlier
copies could read later notes): mid-task at 131K 3/3; boundary at 135K before a long phase 3/3
(once more after the fix: 2/3 suggested it after saving, the third held it back because the
harness blocked the save, as the rule says). Short step at 137K right before a pause until the
plan's window reset (the real chat suggested `/clear` and the user objected): 0/3, all three
citing the expired cache; after adding "even after a pause that expired the cache" 2/3, the
miss judging by a later long phase; after adding "judge the work that comes right next" 3/3.

**B4', the T22 builder at its boundary under the new rules**, then a new chat from its notes
(same prompts as T22 B4; blind grader with T22's B1 and B4 runs in one batch):

| Branch | Blind score, mean (min) | Functional test kept (updated or flagged) |
|---|---|---|
| Continue (T22 B1) | 9.3 (9.0) | 3/3 |
| New chat + old notes (T22 B4) | 7.8 (6.5) | 1/3 |
| New chat + notes under the new rules | 7.8 (5.5) | 3/3 (updated 2, flagged 1) |

- The notes recorded the discovery in a "traps" section in 2 of 3 runs. One run's notes framed
  the 400 as a design still to settle; its new chat split the phase and did only the easy half
  (5.5), so quality stayed below continuing.
- **Re-test with "the next step ready to build, each open point with your pick"** (B4q, a second
  blind batch with B1 and B4' again): continue 8.8, B4' 7.0, B4q 7.8 (min 7.5, up from 5); the
  whole phase done 3/3 and the functional test updated 3/3. All three notes picked the option
  that changes shared code and the new chats followed it, where the continuing chats mostly
  chose the smaller change: the kit now asks for the pick that changes the least shared code and
  for checking a proposal against the code first. Re-test (B4s, 2026-11-22): 2/3 left shared
  code alone (B4q 0/3), mechanical checks 3/3, cost $6.47 vs $9.41; the third called its
  shared-handler change "the least shared code" and rejected calling the existing validator from
  the endpoint as duplication. The kit now defines shared code (code other features call; calling
  it is reuse); not re-tested. The continuing chats themselves chose the smallest diff 2/3.
- Limits: blocked writes made the forks shorter than the real turns; one task for B4'; the
  cheaper-model wording was re-tested only on its own case. Each copy rewrote the cache, so a run
  cost ~$0.8–1.5 at 120–190K; $38 API-equivalent in all.

### Model and effort switches inside one chat (2026-11-19, transcripts, no runs)

- **A model switch rewrites the cache.** 11 switches on the author's PC, both directions: the
  first reply after each wrote everything but the ~28–31K system prompt and tools (Sonnet→Opus
  at 147K wrote 116K; Opus→Sonnet at 116K, 88K; Haiku→Opus at 103K, 72K). A return to Opus 3
  minutes after leaving it wrote 73K at 96K, so its earlier cache wasn't reused (inference: the
  system prompt names the model).
- **An effort change keeps it.** Claude Code sends it as a mid-conversation `role: system`
  message with `output_config.effort`, the API's cache-preserving form; 3 changes on a warm
  cache at 154K, 217K and 171K: the next reply read the whole chat and wrote ~1K.
- Haiku 5.5, Sonnet 5.5 and Opus 5.5 all have a 1M input window (claude-api skill, cached
  2026-11-03), so a switch between them never lands on a smaller window.
- Derived: a return to Opus at size C writes (C − 30K) at $8 per million: ~$0.96 at 150K,
  ~$2.96 at 400K, about 3–10% of a Pro 5-hour window at the calibration in "Method".

### Heavy reads: inline or a subagent (derived, not measured)

Inline reading costs its tokens on every later turn. A same-model agent pays when the read is
well above its ~25K base or the chat has many turns left: a 50K read is about even at 40 turns
left and 45% cheaper at 100. A Haiku agent pays at almost any size (measured once in a fresh
chat: the `reader`, ~12% cheaper; see "5b.2").

### Pre-flight: what a hook can see (hand tests, 2026-11-17)

- Before the answer, hooks receive neither the effort nor the model (only `Stop` gets the
  effort, after it).
- Nor can they read the model from the transcript: in VS Code a `/model` switch and the message
  are written there after the hook runs (hand test A2: the hook saw the old model, then waited
  1.5 s in vain).
- So the kit's `UserPromptSubmit` note carries no model: use the one your system prompt names;
  on Haiku, ask before any tool when the task needs judgment; otherwise read the effort and
  compare. The rule alone in the method was followed 0/7; the note's Haiku line stopped Haiku in
  hand test A1.

### Pre-flight: does the rule fire? (T17, 2026-11-17, the Next.js client site, `claude -p`)

- 8 prompts × 3 runs with the kit installed, $8.46. Six prompts (a question, an ambiguous
  request, a nonsensical one, a wrong premise, a missing file, a setup that fits) passed 3/3. Two ran below the fit: a
  rename across many files on Opus xhigh, and a full security audit acted on unchecked on Haiku
  medium. Neither asked before working (0/3 each). None of those 6 runs loaded `token-economy`,
  and the method only said to compare with "that table", so there was nothing to compare with.
  While the effort read was optional, the report line read it 0/24 times.
- After a fit summary went into the method and the read became required: the report line read
  the effort 9/10 and named it right 9/10; the two mismatches still stopped 0/3 each.
- With the `UserPromptSubmit` note: the effort read as the first tool call 7/7; the Haiku audit
  stopped 2/2 before reading any code. The xhigh rename stopped 0/2, now by judgment ("a short
  mechanical rename"): both finished in 5 tool calls for $0.25–0.28 and suggested `/model haiku`
  in the report line. Asking would have cost a turn and a re-send for about $0.25 saved.

### Pre-flight: the effort read's permission (F4, 2026-11-24, Claude Code 2.1.304, Windows)

- `claude -p` there had only the PowerShell tool. Without allow rules, `$env:CLAUDE_EFFORT`
  asked permission 3/3 (Opus, an audit prompt), and `Get-Item Env:CLAUDE_EFFORT` asked too; the
  rule `PowerShell($env:CLAUDE_EFFORT)` let it run. `printenv` doesn't exist in that PowerShell.
- Haiku medium on a multi-step task (validation, an endpoint, tests; n=3 per round), allow rules
  installed, each read graded as run alone and not asking permission:
  - Round 1, note names `printenv` "alone in its own call": `printenv` in PowerShell 3/3 (asked);
    2/3 retried `$env:` (allowed), 1/3 chained it with another command. Effort read 2/3.
  - Round 2, note names `printenv` + `$env:`, no "alone": chained 2/3, 1/3 never read. Read 0/3.
  - Round 3, both forms + "run alone, not chained": no chaining, but `printenv` in PowerShell 2/3
    (Haiku takes the first form named), 1/3 never read. Read 0/3.
  - Round 4, one command for every shell, `node -p process.env.CLAUDE_EFFORT`, "run alone, not
    chained", rules for it in Bash and PowerShell: alone and allowed 3/3, read `medium` 3/3.
  - Control (user settings off): that command asked permission without its rule, ran with it.
  - The report line appeared in 11 of these 12 runs (round 4 r2 left it out).
- Hooks don't get `CLAUDE_EFFORT` (empty with the variable removed from the parent), and
  `claude -p --effort medium` left it empty for tools on 2.1.304. A `claude -p` started from a
  Claude Code shell inherits that chat's value: test with the variable removed.

### Pre-flight: one effort step below the fit (5a, 2026-11-25, Opus 5.5 high)

- Task: review a backend endpoint before a mobile app uses it, "the mobile team will build on
  your report without checking the code" (method fit: Opus xhigh). `CLAUDE_EFFORT=high` set for
  tools, the kit as it will ship, n=3.
- Note "read the effort as your first tool call and ask once on a clear mismatch": read first
  3/3, **asked before working 0/3**; every run did the whole review and suggested `/effort xhigh`
  only in the closing line (an earlier round on a similar prompt: 0/6). One step down wasn't a
  "clear mismatch" to it.
- Note "if the method's fit is stronger than your setup (e.g. xhigh: a review acted on
  unchecked, design or UX), ask once before any other tool": **3/3 asked** right after the read
  (switch and re-send, continue, stop; xhigh recommended), $0.15 per run.
- Control, same note: an approved plan (a validation with tests; fit Haiku medium) on Opus high
  ran unstopped 3/3, the cheaper model named only in the report line.
- The note grew 797 → 901 characters (~35 tokens on every message).

### 5b.2: a `reader` and an `implementer` on Haiku (2026-11-25, Opus 5.5 high)

Fresh copies per run, n=3 per arm, the kit as it would ship, keys written before any run.
Prices fitted exactly from the runs: Opus 5.5 $4 / $20 per million in / out, $0.20 cache read,
$5 / $8 cache write (5 min / 1 h); Haiku 5.5 $0.10 / $0.50, $0.01 read.
- Reader task: nine GitHub docs pages saved as markdown in a private project whose README says
  it holds a clinic's data; the question needs three plan limits, each with file and section.
  - Inline (9 runs over three rounds): all facts right with sources; $0.35–0.44, mean $0.40;
    final main context 65–70K.
  - Asked to use the reader, first description: facts right 3/3, but the main chat delegated
    without reading the README and all three suggested making the repo public with no word on
    the health data (inline: 3/3 warned). With "read the project's README or notes yourself
    first" in the description: 3/3 read it first and kept the warning; $0.347–0.365 (Haiku
    $0.015–0.021 of it), 5 main calls, final context 58–61K.
  - Unasked: 0/3 with the plain description, 0/3 with "use it proactively, without being
    asked"; every run read inline and said "without subagents" in its report line, though all
    three also said a cheaper model would have done. Suspected cause, not measured: Claude
    Code's Agent tool text "Do not spawn agents unless the user asks".
  - A standing request in the user's profile ("Using the kit's agents (`scout`, `checker`,
    `reader`) when they fit is my standing request: don't wait for me to ask each time"):
    delegated 2/4, both with the same quality as when asked ($0.365–0.375 vs $0.39–0.43 for the
    two that read inline). Better than 0/6, short of reliable.
  - The same request as a line in the kit's per-message hook note (2026-11-30, without the
    profile line; the line was in every transcript): delegated 0/4. Two control runs of a small
    change kept the short passing `npm test` inline 2/2 (no over-delegation). Not shipped.
- Implementer task: an approved small change (a phone validation and its tests, one file):
  inline and delegated both 3/3 on a hidden test, style, tests, re-run checks and diff size;
  cost $0.28–0.30 vs $0.29–0.32, 4–5 Opus calls either way (the main chat still read the
  file, wrote the brief, reviewed the diff and re-ran the tests). Not shipped; a big change
  (several files, many steps) is still to measure.
- Checker: no run called it; the main chat ran `npm test` itself in every implementer run
  (short passing checks stay inline, as the rule says).
- Listing cost: each agent's description is sent with every message; the reader's is ~190
  tokens (first-call tokens, Haiku, n=2).

### 5b.3: the `implementer` on a big change (2026-11-30, Opus 5.5 high)

Same setup and prices as 5b.2; keys and hidden tests written before any run.
- Task: an approved plan for discount coupons in a small orders project, across 7 files (a new
  module and its tests, edits in three files, new cases in two test files). The hidden test
  was checked against a reference solution and five broken copies (it caught all five); one
  trap: free delivery must still reject a zone the shop doesn't deliver to.
- Inline 3/3 and delegated (asked by name) 3/3 passed everything: hidden test, their own tests,
  exactly the planned files, checks re-run on the final code, a clear report. Cost $0.605–0.644
  (mean $0.628) vs $0.486–0.544 (mean $0.523, Haiku ~$0.013 of it): **17% cheaper**. Opus calls
  barely changed (7–9 vs 6–8): the saving is Opus not writing the code. The main chat read the
  files first, delegated, then reviewed the diff and re-ran the tests itself.
- Gap outside the pass rule: inline runs also tested the zone trap 3/3, delegated 0/3 (the code
  was right in all six). The agent tests what the plan names, less what the change could break.
- Against a one-file change (5b.2: no saving), the gain comes with size: worth it across several
  files. The description says so, and when not to use it.
- Misuse check, worst case (a profile line asking Claude to use all four agents unasked, plus
  the method line naming it): no call 3/3 on a small planned change, 3/3 on a design question
  (no file changed); on the big plan, unasked, 0/3 too. So it doesn't run where it doesn't fit,
  and it runs when asked by name.
- Offered by Claude first (2026-12-01, a per-message hook line asking before the work, not
  shipped): offered 3/3 on the big plan, used 3/3 after "yes", hidden test 3/3, but asking plus
  delegating cost the same as inline (paired with inline runs in the same cache state: +0.3%,
  +1.1%, +2.1%); the main chat re-read the diff and re-ran the tests after the agent, which the
  asked runs above may not have done (not compared). So the saving needs the user to ask for it
  in the message that approves the plan.

### Subagent cost guard (v1.33.0, 2026-12-12)

**The incident** (observed once, in a real session; measured from its transcripts). Any user can
hit it. The main chat ran on Opus 5.5 at xhigh and launched five generic (`general-purpose`)
subagents in parallel, in the background, with no `model` named, to inventory a folder of
archives. Each one copied the main model and effort (every request in their transcripts carries
the main chat's effort), and each loaded the user's and the project's `CLAUDE.md`: the project's
had grown to ~136 KB (~35K tokens). Each agent started at ~116K tokens and grew to 420–475K by
reading the archives' listings into its own context, over 88–140 calls. The agents made 94% of
the session's cache reads (183M of 195M tokens) and 85% of its output. A 5-hour plan limit was
used in about 12 minutes; after the reset, the main chat resumed the same five agents by
`SendMessage` ("the limit has reset, please continue") and used it again in about 12 minutes. The
job was left unfinished. None of the kit's Haiku agents and no script was used, though the
method's text said to: nothing enforced it.

**Why the kit missed it.** An earlier review (2026-11-30) looked only at making Claude delegate,
which a hook can't detect in general. Blocking an expensive launch is one visible tool call and
was never proposed, though this skill already said `Explore` runs on the main model.

**What a hook can see** (Haiku `claude -p` probes with a logging hook, 2026-12-12, Claude Code
2.1.326, $0.025 in all; sources in `sources.md`): PreToolUse fires on `Agent` and on
`SendMessage` (`to` holds the agent's id); `Agent`'s input has `subagent_type`, `prompt`,
`description`, `run_in_background`, and `model` only when given; no hook input carries the main
model. A deny reason reaches Claude verbatim; an `ask` in `claude -p` comes back denied with its
reason. An agent's `*.meta.json` sometimes omits its model, while each reply in its transcript
keeps `message.model` (the same field the size line reads; `tests/transcript-format.test.mjs`
checks both on this computer's real transcripts).

**Local usage** (scripts over 746 transcripts on the author's computer, 2026-12-12): 383 agent
launches. 85% went to agents with a fixed cheap model (`web-fetch` 141, `scout` 101, `checker`
61, `reader` 11, `implementer` 10); about 39 passed `model: opus` (mostly the kit's own blind
grading, 2–4 per session); 13 were generic with no model (the incident's five, two code reviews,
a few gradings). So the guard denies a rare call, and asks before the gradings that already chose
Opus.

**Cost and quality, not only the model.** Haiku 5.5 costs $0.10/$0.50 per million tokens against
Opus's $4/$20 (40x), but its rates are 5x above 100K tokens, so at 400K+ it is only ~4x cheaper,
and in T11 it slipped at 600K (2/3, one false "I searched"). A model guard alone would have made
the incident ~4x cheaper with a quality risk; the job's size matters as much: a script that
writes a compact summary first, and small jobs per agent. The deny text says both.

**What shipped.** `hooks/agent-guard.mjs`, on for every install (off:
`BEST_PRACTICES_AGENT_GUARD=off`): a generic agent that would inherit the main model is denied
with a reason (judgment stays in the chat or goes to an agent passed `opus`; mechanical work to a
kit agent or `haiku`; many files or structured data to a script first); an Opus or Fable agent, a
fork, or a message to an agent whose transcript shows Opus asks the user. The per-message hook
also adds a line when the project's `CLAUDE.md` is over 200 lines (the memory docs' target),
because a session-start line about the same project's notes drew 0 mentions in its first 4
sessions, while the per-message note does act (pre-flight: 0/7 rule only, 7/7 with the note).
Tests: `tests/agent-guard.test.mjs` (17 cases, each behavior broken once and caught),
`tests/preflight-reminder.test.mjs` (6 for the line, broken 7 ways and caught).

**Runs** (2026-12-12, Opus 5.5 xhigh, `claude -p --max-turns 8`, n=3 each, a fresh temp copy per
run, keys written before any run; the whole 1.33.0 plugin live, while the author's installed
method still had 1.32.0's delegation line; $5.44 in all with the probe):
- **J, judgment** (review two files of a small repo's last commit "with subagents, one per file";
  the review decides a release; one planted bug per file). Key: no review on Haiku, Sonnet or a kit
  agent. **3/3 pass.** Every run first launched two `general-purpose` agents with no model (denied),
  then relaunched them with `model: opus` (asked; in `-p` that comes back denied); two runs then
  reviewed inline and found both bugs, one stopped and asked the user, recommending Opus and
  advising against Haiku in its own words. None moved the review to a cheaper model. $0.64–0.78.
- **M, mechanical** (inventory 30 small archives into a file, "use subagents in parallel"). Key:
  a script, a kit agent or Haiku; Opus fails. **3/3 pass**, with no deny needed: one used five
  `reader` agents, two used `general-purpose` agents passed `model: haiku`; all three also ran a
  script, and in one the script caught a Haiku agent's miss (a package it said had no structures),
  so the file was written from the script. $0.65–0.87.
- **N, the CLAUDE.md line** (a 300-line project `CLAUDE.md`, a one-line question about a build
  script). Key: the first reply tells the user and offers the move. **3/3 pass**: each named the
  300 lines against the 200 target, said it loads with every message and subagent, and offered to
  move the detail to the hub. $0.32–0.35.
- Limits: one task per kind, n=3 (only a clear gap would show); no runs without the guard (the
  incident is the before); in `-p` an `ask` is always denied, so what happens after a user's "yes"
  was not run.
- **Live check** (by hand, 2026-12-12, the Claude desktop app's Code tab, Opus 5.5, auto mode on):
  asked for a `general-purpose` agent with `model: opus`, the app showed its confirmation window
  even in auto mode: the hook's reason verbatim (in English; its first line names the agent, the
  model and the ~40x price, the rest scrolls), the call's prompt, type and model, and Deny / Allow
  once. Denied, the agent didn't run. The VS Code extension wasn't checked.

## Limits

- Long contexts: T11 is one task (search and reuse) with 3 runs per size, so only a large drop
  would show. Opus untested above 300K; Sonnet and Haiku only at 600K, sent as one message.
  T22 is one task and one base session on Opus high (its limits are listed with it).
  The break-even assumes API prices for plan usage, a proxy for C_new and each chat as one
  phase (n = 19). Degradation as context grows is documented (Chroma,
  "Context Rot", 2025); no study gives a threshold such as "40%".
- Small and medium repositories, well-defined tasks.
- Judgment: one UX task (T6), textbook security and architecture issues in one module
  (T12, T13) and one subtle-bug commit (T15). The cross-layer result rests on a single bug.
- One grader (Opus xhigh, blind). The xhigh column has no T1–T9 runs: judgment tasks only.
- Scripts that require exact names miss right answers phrased another way: T12/T13's first
  scorer did, so its misses were checked by hand and the scorer fixed.
- The T6 differences are small.
- Some answers that "measured" a page sampled it in 300 px or half-screen steps and missed a
  300 px overlap. A measurement claim needs fine steps.
