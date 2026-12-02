<!-- best-practices module: hub -->
## Context between sessions

- Project context lives in three places, each fact in only one: the project repo (what the team
  needs), my private hub (named in my profile, one folder per project) and local memory (only
  what's true on this machine, plus a pointer to the hub). A hook reports what exists at session
  start; act on it with the `project-context` skill, ask at most once, and never make me
  remember where things live.
- My context hub (my private notes), if my profile allows: commit and push its updates yourself,
  with the model and effort trailers (`project-context`), and tell me in one line.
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
