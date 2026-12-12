<!-- best-practices module: models -->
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
  plan spanning several files to `implementer` (web pages: `web-fetch`). Other agents name a
  `model`: judgment (grading) `opus`, never cheaper; spot-check doubtful claims. Many files or
  structured data (JSONL, logs, CSV): a script first.
- At the end of each task, run that effort read, then one line says which models did
  the work (the main conversation with that effort, and any subagent); if the read fails, leave
  the effort out, never infer it. Mention once per chat how to turn it off (a short phrase in my language),
  and skip it if my profile says so.
- Keep a task in one chat. At a task or phase boundary in a long chat, save the notes (hub or
  project) and suggest `/clear` once. Long is measured, not felt: the kit's hook states the size
  and when a suggestion is due; no size line means the chat is under the threshold: say that,
  never a guessed number. Unrelated work gets a new chat at any size. `token-economy` has the
  thresholds, the measurements and the other cases (`/compact`, repeats, two failed corrections).
