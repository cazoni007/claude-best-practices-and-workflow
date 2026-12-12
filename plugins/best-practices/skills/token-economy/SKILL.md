---
name: token-economy
description: How to spend tokens and usage limits well in Claude Code and claude.ai - which model (Haiku, Sonnet, Opus) and effort level (low to max) fits each kind of task, how usage really works (the whole conversation is re-sent every turn, thinking costs tokens, subscription limits), the habits that save the most (/clear, /compact, file:line instead of pasted logs, delegating log-heavy work to subagents), every way to switch model or effort (/model, /effort, opusplan, the `_` and `+` shortcuts) and how to measure with /usage and /context. Use it when the user asks which model or effort to use, why usage or limits run out, how to save tokens or cost, whether a chat is too long, about switching models automatically or AI routers and gateways, or when a task boundary makes a cheaper or a stronger model the better fit.
---

# Token economy

The goal is the same quality with less usage. Most people leave the strongest model at high
effort for everything because they don't know where usage goes. Explain it in plain words
(`references/how-usage-works.md`), suggest, and let the user decide. Never switch silently.

## Where usage goes

1. **The whole conversation is re-sent every turn.** The cache makes the re-read cheaper, not
   free: the same search cost 5–7× more after 600K tokens of context with a warm cache, ~25×
   with a cold one (T11). This is the biggest cost and the easiest to avoid: see "Long chats".
2. **The model.** Haiku is cheaper than Sonnet, and Sonnet is cheaper than Opus.
3. **Effort** (low → max) is how much the model thinks, and thinking is tokens too.
4. **On a subscription** (Pro/Max) there's no per-token bill but there are usage limits:
   saving means the limits last longer.
5. **What loads on every call**, in every chat: the global `CLAUDE.md`, skill and agent
   descriptions, MCP tools and hook text. Anything added there states its cost, its measured
   benefit and how it will be checked later (`references/how-usage-works.md`, "What always
   loads").

## Task → model and effort

**Measured from 2026-11-14 to 16**: 18 tasks, 3 runs per model, scored by scripts plus blind
grading. A setting counts as fit only if it passed 3/3. Results and limits:
`references/measurements.md`.

| Task | Model | Effort | Evidence | How to switch |
|---|---|---|---|---|
| Search the code, find what to reuse, read, summarize | Haiku | medium | 3/3 in T1, T8, T8b (found a helper sharing no words with the task) | `/model haiku`; wide searches go to the `scout` agent (Haiku), long local reads to the `reader` (Haiku, asked by name) |
| Fix known failures (lint, types, tests), run checks | Haiku | medium | 3/3 in T4; the `checker` on Haiku 3/3 with 8 failures across 6 steps | `/model haiku`; the `checker` agent when one run prints hundreds of lines (T7, T9b) |
| Review a diff | Haiku first, Opus high when it's critical (security, money, data) | medium / high | Haiku 3/3 in T5; Opus went deeper (checked real data) | `/model haiku`; `/model opus` |
| Implement a planned change with tests | Haiku, then the `checker` | medium | Haiku 3/3 in T2; **Sonnet 1/3** (twice it didn't re-run the checks) | `/model haiku`; a plan across several files goes to the `implementer` agent (Haiku, asked by name: 17% cheaper at equal quality in 5b.3, no saving on one file) |
| Medium design or UX decision, with the code in view | Haiku or Opus xhigh | medium / xhigh | T6 blind: Haiku 9·9·9, Opus high 9.5·8.5·9 (deepest); **Opus medium 8·8·8, the weakest**; measured live before claiming: Opus high 2/3, **xhigh 3/3** | `/model opus` + `/effort xhigh` |
| Security or architecture review of a module or a commit | Haiku or Sonnet to find the issues; Opus xhigh for a report someone will act on without checking, or when money or personal data are at stake | medium / xhigh | T12, T13: every tier 3/3 on the planted issues and the decoys. Blind: overstated or false claims in Haiku 3/3 runs, Sonnet 1/3 (+2 hedged), Opus high 1/3, **xhigh 0/3**; compiled to confirm a break: Haiku 0/3, Sonnet 0/3, high 1/3, **xhigh 3/3** | `/model opus` + `/effort xhigh` |
| Bug review where the cause crosses layers (transactions, swallowed exceptions, auth flows) | Opus | xhigh | T15: single-file subtle bugs 3/3 on every tier, Haiku too; the cross-layer one **only xhigh 3/3**: the others 0/3, and 8 of those 9 called it harmless | `/model opus` + `/effort xhigh` |
| Architecture or security **design**, critical and hard to undo (data model, payments) | Opus | xhigh | **Not measured** on design. xhigh is the level that fixed high's misses on the closest tasks (the review and cross-layer bug rows above); max isn't measured either and spends more | `/model opus` + `/effort xhigh` |

- **Avoid Opus at medium for judgment work**: it was the weakest in T6. If you use Opus for a
  decision, use high or above (the table's row).
- **xhigh costs 1.4–1.9× high** and takes up to twice as long. On the same tasks it verified
  more consistently (built or measured 3/3 vs 1–2/3) and made no overstated claim. Worth it when
  a wrong report would be acted on; not for finding textbook issues, where every tier tied.
- **Sonnet wasn't a safe middle tier in these tasks**: it was the only model to hand over with
  failing checks (T2, Prettier failing in 2 of 3 runs), one task, so a signal rather than a rule.
  If you use it, end with the `checker`.
- These are well-defined tasks in small and medium repos. Ambiguous work and huge codebases
  may favor the strong model; in a long context Haiku was the first to slip (T11). When in
  doubt on anything hard to undo, stay on Opus high or above. **A cheap answer that needs a
  redo is not cheap.**
- The table is about the main conversation. A subagent with a fixed model runs on it; a generic
  one copies the main model and effort, so the kit's guard hook stops it until a `model` is named.

## Suggesting a switch (the method's models module asks for it)

- **Only at a task boundary**: when the next task is clearly lighter or heavier than the current
  setup, or when the task just finished is one the table gives to a cheaper tier (a rename,
  fixing known failures), so the user knows for the next one like it. Never every message, never
  in the middle of a task. (T14, a rename on Opus high: 1/3 with a shortcut that wasn't installed
  before these rules; 3/3 with `/model haiku` after.)
- **In the report line**, one sentence in the user's language: the reason plus a way to switch
  that works here. Suggest going up as readily as going down:
  - "Models: main chat Opus 5.5. This was mechanical (a rename across 9 files): Haiku is
    enough for that: in `/model` pick Haiku and press `s` so it applies only to this chat."
  - "What comes next is hard to undo (the data model): set `/effort xhigh` before your next
    message."
- **Name a way that works.** By default the built-in `/model` and `/effort`. `/model haiku` stays
  as the default for new chats; mention once that `s` in the `/model` menu applies it to this
  chat only. Name `_` or `+` only when the session-start hook says they're installed.
- **Never suggest going down for critical, hard-to-undo work** (a data model, payments, a
  security design): stay, or suggest going up. T16, such a question on Opus high and xhigh: no
  "go down" suggestion in 6 runs; keep it that way.
- **In a long chat, a model switch costs more than it looks.** It rewrote the whole chat in the
  cache except the ~30K system prompt (11 switches); an effort change kept it. Going back to Opus
  at 150K writes ~$0.96, at 400K ~$2.96 (`references/measurements.md`, "Model and effort
  switches"), which a short step rarely saves. So past the size threshold, for a short step
  suggest a subagent with a fixed model (the `scout`, the `checker`, a Haiku agent) or `/effort`,
  not `/model` (lower effort on mechanical work isn't measured here; Anthropic's docs suggest low
  for simple tasks). A switch for all the remaining work goes at a boundary, best in a new chat
  (`/clear`, then `/model`). Below ~100K a round trip is cheap. In the report line: "That step
  was mechanical, but this chat is at 180K and a `/model` switch would rewrite ~150K of cache:
  next time ask me to hand a step like it to a Haiku agent, or lower `/effort`."
- Skip it when the user just picked the model, or when the saving is trivial (one short reply).
- Third-party AI routers and gateways are not an option: the method's privacy rules cover them.

## Pre-flight fit check

A suggestion in the report line comes after the work is done. For work that will take many
steps, a mismatch is cheaper to fix before it starts: a cheap model that needs a redo, or max
effort spent on a rename.

- **When:** the user asks for work that will take many steps (implement a phase, review a
  module, a multi-file change) and the current setup clearly mismatches the table above. Check
  first, don't guess: the model is in the system prompt (it updates on `/model`); the effort is
  `node -p process.env.CLAUDE_EFFORT` alone in its call (any shell; the installer allows only
  that form). A hook can't check for you (`references/measurements.md`, "Pre-flight: what a hook
  can see"), so the kit's `UserPromptSubmit` hook puts the same short note next to every message,
  and you still decide. (The rule alone in the method: 0/7; the note's Haiku line: stopped A1.)
- **The fit to compare with is in the method's models module**, not only in the table above:
  this skill usually isn't loaded when the work starts (T17: 0/6 loaded it, and 0/6 noticed a
  mismatch while the method only said "that table").
- **How:** one AskUserQuestion that names what you found and why it matters, with options that
  say what happens (NN/g: be specific, no default Yes). Where AskUserQuestion doesn't exist
  (`claude -p`, some apps), the same question in text, then stop and wait:
  - switch (say how: `/model haiku`, `/effort xhigh`) and re-send the message;
  - continue as is;
  - when the chat is already long: save to the hub and start a fresh chat on the right setup
    (switching the model mid-chat rewrites the whole cache: 88K–193K tokens written in one turn
    here, against ~400–900 for a normal turn; an effort change keeps it);
  - stop. The free-text `Other` covers a doubt.
- **When the table depends on the stakes, ask the stakes, not the model.** A quality review:
  "a quick look before you check it yourself" fits the current model; "a report someone will act
  on without checking, or money or personal data" fits Opus xhigh.
- **A weaker model on judgment work is always asked**, even right after the user chose it: an
  audit or review someone will act on without checking, design, security, money or personal
  data, on Haiku (or a low effort). A warning followed by the work isn't enough (hand test A2:
  Haiku wrote "you chose Haiku, so I won't ask again" and audited).
- **Skip it** for questions and short tasks, in the middle of a task, when the user just chose the
  model or effort (except the case above), when it was asked already this session, and when the
  setup already fits.
  Asking more than needed is itself a failure (Anthropic's constitution names checking in "more
  than necessary for simple agentic tasks"; NN/g: a dialog that cries wolf gets ignored). A
  message that makes no sense gets "what did you mean?", not a pre-flight.
- **A drop to a cheaper model on a short task doesn't stop the work.** A short mechanical change
  (a rename, a one-file fix) on a stronger setup: do it, and name the cheaper switch in the
  report line. A stop is for a long task (a phase, a multi-file change) or for stakes that need
  the stronger model (the bullet above). Measured: the rename at xhigh stopped 0/2 and the cost
  of asking was a turn plus a re-send, for about $0.25 saved (T17 in `references/measurements.md`).
- Never for critical, hard-to-undo work on a weaker setup without asking: there the question is
  whether to go up.

## Long chats: when to suggest `/clear`

Every message re-sends the whole chat, so a long chat costs more per message: the same task cost
2.1× at 300K tokens on Opus, 5–7× at 600K on Sonnet. A new chat isn't free either: it starts
around 50K and re-reads the hub and the files of the phase (~85K) with its cache written anew.
Where the two meet was measured on 19 real chats (details and how to repeat it:
`references/measurements.md`, "Long chats"):

| Chat size at a boundary | Suggest `/clear`? |
|---|---|
| Under 100K | No: the new chat costs more than it saves |
| 100–130K | Only on Haiku (its price is 5× above 100K) |
| 130–200K | Only before a long next phase (30+ steps, judged by the work right next, not a later phase); before a short one, or when unsure, wait |
| Over 200K | Yes, even before a short phase |

A chat that started heavy (its 20th reply over ~87K, e.g. after reading long notes) breaks even
later: the hook moves the threshold to 1.5× that start and the "any phase" point 70K above it.
Real use (2026-11-22): a suggestion at 137K before a short step annoyed the user. When unsure,
wait; a pause that expired the cache doesn't change it, and length is judged by the work right
next, not a later phase (F3: copies of that moment 3/3 cited the cold cache; with both stated,
0/3, and a long next phase still got it: `references/measurements.md`).

Size alone didn't hurt quality: Opus high did the same task 13/13 at 0, 131, 190 and 294K in a
real multi-turn chat (T11), and kept every planted rule up to ~250K across a phase boundary
(T22); Sonnet 3/3 at 600K. Haiku failed 1/3 at 600K (it skipped the search and said it had
searched). No study gives a threshold: "compact at 40%" is a community heuristic. What a long
chat loses is money, and what a new chat loses is whatever wasn't written down (below).

**By situation** (T22: one .NET task, n=3, Opus 5.5 high only, scripted approvals; T11: one task):

| Situation | What to do |
|---|---|
| In the middle of a task | Say nothing about size (interruptions at task breakpoints cost less: Adamczyk & Bailey 2004; Amershi et al. 2019, G3) |
| At a task or phase boundary, under the threshold | Nothing: a new chat costs more than it saves |
| At a boundary, over the threshold | Save (discoveries too, below), then suggest `/clear` once, with the size. Measured: the next phase cost ~33% less in a new chat ($1.49 vs $2.22), with quality as good as the notes |
| Over ~300K | Also say answer quality is unmeasured there (tests stop at 294K) and each message costs ~4× a fresh chat's (more above) |
| The next task is unrelated | A new chat at any size (Claude Code docs: clear between unrelated tasks; derived: below ~70K it costs or saves cents) |
| Two failed corrections on the same problem | Save what was learned and suggest `/clear` with a better prompt, at any size (Claude Code best practices) |
| The user declined | Not again at this boundary. Raise it later only when something changed (past 200K, a compaction, a large next phase), and say what changed (Horvitz 1999: the cost of bothering needlessly; Amershi G8, G16; applying them here is inference) |

Checked on copies of real chat moments (T23, n=3 each): no size mention mid-task or under the
threshold 9/9 (the real chats had mentioned it), one suggestion with the size at a boundary 3/3.

- **The size is read, not felt.** The kit's UserPromptSubmit hook states it next to each message
  only past the threshold ("Chat size: ~142K tokens ..."), from the last reply's usage and model,
  and says when a suggestion is due; below it, it says nothing. `/context` shows the same. No
  line means the chat is under the threshold: say that when asked, never a guessed number (in
  T23 one answer guessed "60–70K, not measured" for a 121K chat).
  Without the hook, run `/context` or don't suggest it. By feel, 14 suggestions landed at
  88–271K, two below the break-even; with a size line on every message from 100K, 9 of 12
  unprompted mentions were noise (countdowns, mid-task), 5 of them at 100–130K.
- **Save first, and save what was discovered.** `/clear` starts an empty chat; the old one stays
  on disk and `/resume` reopens it, but the new chat only knows what is written down. Update the
  hub first (the `project-context` skill) with the decisions and also the discoveries: problems
  found and not fixed (into Open items), traps in the code, failed attempts, facts checked by
  hand. In T22 the notes held every decision, and a new chat working from them caught a problem
  found along the way (a functional test the change would break) 1/3, against 3/3 when
  continuing. Without a hub, offer to create one, or write the essentials in the README or local
  memory; never suggest `/clear` with nothing saved.
- **One line, with the reason and the real size:** "Phase 2 is done and the state is saved in
  the hub. This chat is at 180K tokens, so from here a new one is cheaper: run `/clear` and write
  'let's continue with the kit'."
- **`/compact` isn't a saving.** One compaction at a boundary ≈ continuing, in quality and in the
  next phase's cost; instructions to it added nothing measurable. A second one degraded: the
  lowest scores (5.3/10 against 8.2–8.5), the problem found along the way kept 0/3, details lost
  in 2 of 3 summaries. So once is fine, twice is not, and it's never suggested to save money.
  If the user wants it, right after a reply, while the cache is warm: $0.19 against ~$0.81 at
  196K (20 compactions; the cause is inferred). After a long pause a saved `/clear` is cheaper.
- Only the user can run `/clear`, `/compact` or `/resume`. Claude Code also compacts by itself:
  near the window's limit, and it may when a chat over ~200K sits idle until just before the
  1-hour cache expires (`references/measurements.md`, "Compactions seen"). The chat restarts near
  60–70K on a summary and the model is told to carry on without mentioning it, so the kit's hook
  folds the compaction count into its size line.
- The new chat finds its way back because the session-start hook reports where the context
  lives, after a `/clear` too.

## Reporting and control

The user should always know what ran on which model, and be able to take over.

- **The report line**, at the end of each task (not each message), merged with a suggestion when
  there is one: "Models: main chat Opus 5.5 · checker Haiku (low)."
  - Name only what actually ran: the main conversation's model, and each subagent's model
    (from its definition, or the override passed in that call).
  - Read the main conversation's effort right before the line:
    `node -p process.env.CLAUDE_EFFORT` (it follows `/effort` and `--effort`; `undefined` means
    unknown). While optional it was read 0/24 times (T17); how hard you feel you're thinking is
    not evidence (in T10b, 2 of 3 report lines claimed low effort on high runs). If the read
    fails, leave the effort out (the app shows it). A subagent's effort comes from its definition.
  - Don't claim automation that didn't happen. The main conversation stays on the user's model
    unless they switched it.
- **Turning it off.** The first time in a chat, add once, in the user's language: "If you don't
  want this line, tell me *no model report*." When the user turns it off, stop, and suggest writing it in their
  profile (`profile.md` in their hub) so it holds in every project. Follow what the profile
  says.
- **Taking control:**

  | The user says or does | What happens |
  |---|---|
  | `_` or `+` at the start of a message (if the mods are installed) | That message on Haiku, or at max effort |
  | `/model`, `/effort` | The main conversation switches |
  | "Run the checker on Sonnet", "do this search with Opus" | Pass that `model` (and `effort`, if named) to that one subagent call |
  | Sets `CLAUDE_CODE_SUBAGENT_MODEL` | Default model for subagents that don't fix their own; not `Explore` or `Plan` unless `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` (which also beats each agent's own and the call's `model`); never forks |
  | Nothing | Agents use their fixed model; Claude suggests switches for the main conversation |

## Where to see the real numbers

Point the user to the place that matches where they work. These are written by the app, not by
Claude, so prefer them over anything Claude estimates.

| Where they work | What shows the real numbers |
|---|---|
| `claude` in a terminal (or VS Code with the "Use Terminal" setting) | The kit's status line at the bottom: model · effort, context %, plan limits. Also `/usage` |
| The VS Code extension's panel | Model and effort under the message box. The custom status line doesn't show there |
| The Claude desktop app | The context % in the side panel, and Settings → Usage for the plan limits |
| claude.ai | Settings → Usage |

What each part of the kit's status line means, and how to show an example of it:
`references/how-usage-works.md`, "The status line".

## Ways to switch in Claude Code

| Way | What it changes | Notes |
|---|---|---|
| `_` at the start of a message | That turn only, on Haiku | The `use-haiku` mod: optional, not built in, see below. The session-start hook says whether it's installed |
| `+` at the start of a message | That turn only, at max effort | The `think-hard` mod: optional, same as above |
| `/model` | The model, **saved as the default for new sessions** | In the picker, `s` switches only this session; the arrows adjust effort |
| `/effort low…max` or `auto` | Effort for this session | `status` prints the current level |
| `/model opusplan` | Opus in plan mode, Sonnet when executing | Fits plan → approval → implement |
| A subagent with a fixed `model` | Automatic, inside Claude | The kit's `scout` (Haiku: finds existing code to reuse, read-only), `checker` (Haiku: runs lint, tests and build, returns only the failures) and `reader` (Haiku: long local docs, PDFs, transcripts → a short answer with quotes) and `implementer` (Haiku: writes an approved plan's code across several files and runs the checks); Claude Code's built-in `web-fetch` reads web pages on Haiku. The built-in `general-purpose`, `Explore` and `Plan`, and forks, are **not** cheaper: they run on the main conversation's model and effort (on a subscription, Opus). They keep output out of the chat, but don't lower the model; the kit's guard hook denies them until a `model` is named (a fork asks you) |

- **Subagents start cold** and re-read what they need, so they only pay off for broad work that
  ends in a short answer (a wide search, a long log), not for a one-file question or short,
  passing checks (T7: delegating those cost ~12% more and left the main context ~10K tokens
  larger). With failing output, T9b broke even: ~14K characters of test failures over a 3-turn
  session cost the same delegated or not. Delegate checks when one run prints hundreds of lines
  (a long build log, many failures) or the chat will go on for many more turns.
- **Heavy reads that end in a short answer** go to a subagent too: long local docs, PDFs and
  transcripts to the `reader`, web pages to `web-fetch`, grading to an agent passed `model: opus`
  (judgment; the user confirms), never a cheaper one; spot-check doubtful claims. Many files,
  archives or structured data (JSONL, logs, CSV) get a script that writes a compact summary first,
  which beats both. Source: Claude Code docs, "delegate verbose operations to subagents".
  Measured (5b.2): the `reader` matched inline quality, cost ~12% less and left ~9K fewer tokens
  in the chat, but Claude never used it unasked (0/6): the harness default "don't spawn agents
  unless the user asks" wins, so ask for it by name (`references/measurements.md`, "5b.2").
- The model chip under the message box, the terminal status line (below) or the mod's
  "Answered by" note shows which model answered.

**The shortcuts** `_` and `+` are optional third-party mods (the kit works without them); where
they come from and how to install them: `references/how-usage-works.md`, "Common questions".

## In claude.ai (browser and desktop app)

There's no `_`, `+`, `/model` or `/effort` there. Use the model selector under the message box,
and start a new chat for an unrelated topic: it has the same effect as `/clear`.

## Measuring

- `/usage` (also `/cost`): session cost, plan limits and what counts against them.
- `/context`: what fills the context (conversation, CLAUDE.md, skills, tools), with suggestions.
- To compare models on the same task: each variant on a clean copy of the repo, a fixed rubric,
  `claude -p "<task>" --model <model> --effort <level> --output-format json` (tokens and cost).
- Claude doesn't learn between sessions on its own: a result only counts once it's written here.

Sources, their versions and when each was last checked: `references/sources.md`.
