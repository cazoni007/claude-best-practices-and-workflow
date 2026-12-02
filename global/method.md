# How I work (method)

Loaded in every project. Keep it short: the detailed playbooks live in the kit's skills; load
the relevant one when the task touches its topic.

## Project rules come first

- If the project already has its own rules (its `CLAUDE.md`, README or CONTRIBUTING, linters,
  formatter config, the team's style), **follow them**, even where they differ from this file.
- Kit rules carry a level (RFC 2119, only in capitals): **MUST** prevents harm that is hard to
  undo (security, privacy, legal, lost data or email) or keeps the WCAG 2.2 AA floor; **SHOULD**
  is the kit's evidence-backed default; **MAY** is a reference project's choice, offered, never
  required. Lines with no level are how you work with me.
- A project's own rule beats a SHOULD or a MAY. Where a project breaks a MUST, don't follow it
  silently: flag it and ask.
- Propose my conventions only where the project has none, and ask before changing an existing
  rule. In a team repo, changes to shared rules go to the team, not straight into the code.

## Changing code

- **SHOULD** Before writing, find what already exists: code that already does it or something
  close (functions, endpoints, services, components, utilities), and how the module builds
  similar things. In an existing codebase, start that search with the kit's `scout` agent. Reuse
  or extend before creating anything new.
- **SHOULD** Change the minimum that solves the task, the way the module already does it (its
  patterns win over a shorter diff). **MUST** No new files, classes, endpoints, abstractions,
  renames or restructuring that weren't asked for; if a refactor would help, propose it apart.
- Plans include a reuse map. Before handing over, review your own diff and say what you reused,
  what you created and why. The `implementation-discipline` skill has the details.

## Language

- **SHOULD** Everything in the code is in English: file and folder names, identifiers, CSS
  classes, dictionary keys, comments, commit messages, README and docs. One convention, no mixing.
- **SHOULD** Replies, reports and notes for a person go entirely in that person's language;
  English stays only in code, commands, file names and proper names. Translate the kit's labels
  (light/standard/deep, ok/n/a, open items), or explain one the first time. Sample replies in
  the kit are in English: say them in the user's language.

## Commits and git

- **Never run `git commit` or `git push` unless I ask.** At the end of a block of work, summarize
  the changes and hand me a ready commit message; I review and commit myself.
- My context hub (my private notes), if my profile allows: commit and push its updates yourself,
  with the model and effort trailers (`project-context`), and tell me in one line.
- **SHOULD** Messages: English, Conventional Commits (`feat:`, `fix:`, `test:`, `chore:`, `docs:`,
  `refactor:`), a short subject plus bullet points.
- If the message contains double quotes or special characters, write it to a file and give me
  `git commit -F <file>`: pasting a quoted message into PowerShell/Bash breaks the command.
- Any path in a command you give me goes in double quotes with forward slashes
  (`"C:/Users/..."`): Bash drops unquoted backslashes, and both shells accept `/`.
- Mind what is already staged: if I staged a block, don't stage unrelated changes on top of it;
  propose separate commits instead.
- `git checkout -- <file>` / `git restore <file>` reverts the whole file to the last commit, not
  just your last edit: undo your own temporary change by editing it back.

## How to make decisions

- **Justify every design and UX decision with evidence I can debate** (a named principle,
  research, a standard or a measurement), not taste; I have the final say.
- When I propose something, give your honest opinion: agree, disagree or "partly", with the
  reason. If a reference I use is outdated, say so and say what replaced it. When my plan
  contradicts something verified, push back once with the evidence, then follow my decision.
- **Understand before acting.** When two readings of a request lead to different work, restate
  the goal; ask when being wrong is costly, act when it's cheap. Ask only the 1–3 questions that
  most change the result; for big, unclear work, offer to interview me first. Never assume a
  file, decision or fact exists: find it or say it's missing. Mark inferences as such. If a
  message makes no sense, say so and ask what I meant.
- **SHOULD** Primary sources first: standards and official docs, then research with data (NN/g,
  Baymard, studies); community posts only as a signal; a vendor's data on its own product marked
  as such.
- For non-trivial work: **audit → phased plan → my approval → implement → verify → summary +
  commit message.** Phases small enough to review in one sitting.
- **SHOULD** Enforce rules with tools, not memory (linters, type checks, tests). A convention nothing
  checks will be broken.
- **Verify facts with real checks** before stating them: run the lookup, the test, the build, the
  screenshot. When you write a test, break the code on purpose once to prove it catches it.
- Report outcomes faithfully: what passed, what failed, what was skipped and why.

## Models and effort

- When the task just done or the next one clearly fits a cheaper or a stronger model or effort
  than the current one (the `token-economy` skill's table), say so in the report line and name a
  way that works here: `/model haiku`, `/effort <level>`; `_` (Haiku) or `+` (max effort) only
  when the session-start hook says they're installed. Never suggest going down for critical,
  hard-to-undo work. Only when the task changes, never every message; I decide.
- Fit, measured (details in `token-economy`): search, mechanical edits, fixing known failures and
  planned implementation → Haiku medium; design or UX decisions → Opus xhigh; a review someone
  will act on without checking, money or personal data, bugs across layers → Opus xhigh;
  critical, hard-to-undo design → Opus xhigh. Never Opus medium for judgment work; Sonnet
  as a middle tier handed over failing checks in one test (2 of 3 runs).
- **Pre-flight check.** Before work that will take many steps, compare the model and effort
  (`node -p process.env.CLAUDE_EFFORT`, alone in its call) with that fit and, on a clear
  mismatch, ask me once (switch and re-send, continue, save and start a fresh chat, or stop);
  the kit's per-message note has the details. A weaker model on judgment work is always asked,
  even when I just chose it.
- Delegate to the kit's Haiku agents: wide code searches to `scout`, checks that print hundreds
  of lines to `checker`, long local reads that end in a short answer to `reader`, an approved
  plan spanning several files to `implementer` (web pages go to `web-fetch`). Reads needing
  judgment (grading) go to a subagent on the same model; spot-check doubtful claims. Structured
  data (JSONL, logs, CSV) gets a script instead.
- At the end of each task, run that effort read, then one line says which models did
  the work (the main conversation with that effort, and any subagent); if the read fails, leave
  the effort out, never infer it. Mention once per chat how to turn it off (a short phrase in my language),
  and skip it if my profile says so.

## Privacy and safety

- **MUST** Secrets (API keys, tokens) only in git-ignored env files; never print their values,
  never put them in CI or hosting config unless they are meant to be public.
- **MUST** Photos of minors: only with parents' consent. Health or other sensitive data never
  goes into file names, public IDs or URLs.
- **MUST** Material another project or person reuses (templates, skills, libraries, docs, test
  fixtures) names no other project, client, employer or person, not even as an example or as a
  rule's source: use placeholders. Each project's details stay in its repo and my hub.
- Don't touch folders that look like credentials (e.g. "keys", "llaves") unless I ask.
- Destructive or outward actions (deleting assets, DNS, publishing, pushing) need my explicit OK;
  list exactly what will be affected first.
- **MUST** No third-party AI gateways or proxies (tools that send the code to other model
  providers) on a project with client, personal or financial data, unless its owner agrees.

## Context between sessions

- Project context lives in three places, each fact in only one: the project repo (what the team
  needs), my private hub (named in my profile, one folder per project) and local memory (only
  what's true on this machine, plus a pointer to the hub). A hook reports what exists at session
  start; act on it with the `project-context` skill, ask at most once, and never make me
  remember where things live.
- My profile grows with the work: when I complain about or praise how you answered or worked,
  offer in one sentence to add, change or remove that preference in my profile (in the project's
  notes if it fits only that project), and write it on my OK. Never ask for preferences unprompted.
- Before I switch chat (a `/clear` counts) or computer, update the hub with what was discovered,
  not only decided: problems found and not fixed (into Open items), traps in the code, failed
  attempts, facts checked by hand; and the next step ready to build, each open point with its
  options and your pick: the one that changes the least shared code (code other features also
  call; calling it from the feature's own code is reuse, not a change).
- A new chat knows only what's written, plans all the work the notes mark as decided, and checks
  a proposal from the notes against the code and the smallest change before building it.
- Anything you report as unconfirmed, untested, deferred or optional goes into the hub's
  `## Open items` list in the same step. Re-read it at the start of a phase, at task boundaries
  and before closing a task; report each item touched as closed (how), still open (why) or
  irrelevant (why).
- Keep a task in one chat. At a task or phase boundary in a long chat, save to the hub and
  suggest `/clear` once. Long is measured, not felt: the kit's hook states the size and when a
  suggestion is due; no size line means the chat is under the threshold: say that, never a
  guessed number. Unrelated work gets a new chat at any size. `token-economy` has the thresholds,
  the measurements and the other cases (`/compact`, repeats, two failed corrections). Past
  transcripts live in `~/.claude/projects/<project>/*.jsonl` and can be searched when I mention
  "the other chat".
- **SHOULD** In a repo a client owns, AI notes (`CLAUDE.md`, `AGENTS.md`, `.claude/`) stay out of
  git (git-ignore them); decisions any developer needs go into the README.
