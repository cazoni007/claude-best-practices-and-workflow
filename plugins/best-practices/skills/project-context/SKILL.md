---
name: project-context
description: Where each project's context lives and how it moves between chats, apps and computers - the project repo (what the team shares), the user's private context hub (a private git repo with one folder per project) and this machine's memory, each fact in only one of them; acting on the session-start status line, setting up the hub, recovering context on a new computer, moving local memory into the hub, rebuilding context from an existing repo, handing a project over from a claude.ai chat with a brief, and saving before switching. Use it when the session-start status shows something missing, when the user mentions prior context somewhere else (another chat, the browser, another computer, a teammate), says they'll continue elsewhere, asks where to keep notes, decisions or files, or asks for a handoff or a brief, even if they don't say "context".
---

# Project context

The goal: no project depends on one chat or one computer, and **the user never has to remember
where anything lives**. You check, you decide where each thing goes, you keep it in sync, and you
tell the user in a sentence what you did.

## Three places, each fact in only one

| Place | What goes there | Who sees it |
|---|---|---|
| **The project repo** (`CLAUDE.md`, README, `docs/`) | What anyone working on the project needs: stack, conventions, commands, shared decisions | The team |
| **The hub** (`<hub>/<project>/`) | What is private to the user about the project: state, open items, client relationship, private decisions | The user, on every computer |
| **Local memory** | Only what is true on this machine (how it's set up, local paths), plus the `project-context.md` pointer | This computer |

- **A fact lives in one place only**, so there are never two versions that drift. The hub
  doesn't copy the repo: it says "shareable context: the repo's CLAUDE.md".
- Rule of thumb: true from any computer → hub (or the repo if the team needs it); only useful on
  this machine → local memory.
- In a client-owned repo, AI notes stay out of git: shareable decisions go to the README, the
  rest to the hub.
- **Never in the hub, even though it's private:** secrets (keys, tokens, passwords), real personal
  or financial data, photos of minors, health data. Write "the key is in `.env.local`", not the key.

## The session-start status

The kit's SessionStart hook adds a few lines to the conversation: what the repo has, how many
local memories exist and whether the pointer is there, and whether the hub has a folder for this
project. Read it, find the row in `references/scenarios.md`, and act. Ask **at most once** per
project per machine, in one sentence. Then write the pointer so you don't ask again.

**MUST** When the status says the hub has no folder for this project, don't pick one because its
content looks similar (a test clone, a fork, a copy): ask which folder it is, or none. Writing to
the wrong folder mixes one project's notes into another's and pushes them.

**The pointer** is the local memory file `project-context.md`. It says one of:
- "Context: hub folder `<project>/` (the hub path is in `~/.claude/context-hub.json`). Read it at
  the start of work, update it there."
- "No prior context elsewhere (asked <date>)."
- "Local only, by the user's choice (<date>)."

## The hub

**Where it is.** The hub holds the user's profile (`profile.md` at its root), which names the
hub repo; the kit's installer loads it into `~/.claude/CLAUDE.md`. `~/.claude/context-hub.json`
holds where it's cloned on this machine, as an absolute path
(`{"repo": "owner/name", "path": "C:/Users/me/claude-context"}`).
The user never needs to know either.

**Nothing set up on this computer** (no `context-hub.json`, no profile naming a hub). The
profile lives in the hub, so a new computer looks like a new person: ask once, in plain words,
whether they already have a private context hub from another computer. Yes: the "new computer"
case below. No: the first time.

**First time, once per person.** When context first matters, explain the options in plain words
and recommend one:
- a private git repo: versioned, works offline, no AI service involved, not for big files;
- Claude Docs: no setup, works in claude.ai and Claude Code with the same account, documents
  (text, tables, charts) rather than files, tied to Claude;
- this computer only: nothing to set up, but nothing travels.

For a git repo, you do the setup:
1. Say the repo's name and account and that it will be private, and on the user's OK create it
   with `gh repo create <name> --private` if `gh` is installed and authenticated; otherwise ask
   the user to create an empty private repo at https://github.com/new and give you its URL.
2. Clone it (default `~/claude-context`, or where the user prefers) and write
   `~/.claude/context-hub.json`.
3. Seed it with the README and `_template/` from `references/hub-layout.md`, then commit and push.
4. Ask the user to type `/best-practices:setup` (only they can start it): a short interview
   writes their `profile.md` in the hub from the kit's `global/profile.example.md`, commits and
   pushes, and tells them to run the kit's installer again so it loads.

**New computer** (the user has a hub, `context-hub.json` missing). Offer to clone it (default
`~/claude-context`) and write `context-hub.json`, then ask the user to run the kit's installer
again so the profile in the hub loads. If the clone fails (no SSH key, offline), work with what's
local and say what's missing.

**Keeping it in sync.**
- Before reading a project's folder: `git -C <hub> pull --ff-only`.
- After updating it: if the profile's "Hub updates" line says yes, commit and push the hub
  yourself and say it in one line, in the user's language: "Updated `my-landing/context.md`
  (open items) and pushed the hub." Otherwise (no, or no line) hand the user the commit message,
  as for any repo.
- **Every hub commit says who wrote it**: end the message with
  `Co-Authored-By: Claude <model> <noreply@anthropic.com>` and `Effort: <level>` (the model from
  your system prompt, the effort from `node -p process.env.CLAUDE_EFFORT`; leave a line out when
  unknown).
  Cheaper tiers make more subtle false claims (T12 in token-economy's measurements: Haiku 3/3,
  Opus high 1/3, xhigh 0/3), and
  later sessions trust what the hub says.
- **Reading notes from a weaker setup.** The session-start status names the last hub commit for
  the project with its model and effort. When that is a lower model or effort than yours, review
  its diff against the repo before building on it, and mark what doesn't hold (fix it, or move it
  to Open items as unverified). On Haiku, Sonnet or Opus below high, write your own new findings
  to Open items as unverified, not into the state as fact. (Tested once: a false claim on the
  next step's path was caught 3/3 with or without the status line; with it, the run named the
  writer. Its effect on claims off that path isn't measured.)
- Keep `context.md` current rather than long: replace what changed, don't append a diary. Git
  keeps the history.

## Doing the common jobs

- **Moving local memory into the hub** (scenario 3). Show a short table: each memory file → hub /
  stays local / already in the global instructions. On approval: write the hub files, commit and
  push, move the originals to `<memory dir>/../memory-archive-<date>/` (not loaded, not
  deleted), and write the pointer.
- **Rebuilding context for an existing project with none** (scenario 2). Read the README, the git
  log and the code structure, draft `context.md`, and show it marked "draft: confirm or correct".
  Never present guesses as facts.
- **Before the user switches** chat (a `/clear` counts) or computer: update `<project>/context.md` (state, decisions
  with reasons, open items) **and what was discovered**: problems found and not fixed (into Open
  items), traps in the code, failed attempts, facts checked by hand. Write the next step ready to
  build: what's decided, and each open design point with its options and the one you'd pick,
  preferring the one that changes the least shared code: code other features also call. Calling
  existing code from the feature's own code changes none of it (reuse, not duplication). Then
  commit, push, one line.
- **Continuing from notes**, plan all the work they mark as decided; an open point gets a proposed
  answer in the plan, not a later phase. A proposal in the notes is a starting point: check it
  against the code and the smallest change before building it. (In tests: notes that left one
  design point open led a new chat to build only half of the phase; notes that picked an option
  for each point fixed that 3/3, but all three picked a change to shared code and the new chats
  followed it, where the chat that continued had mostly chosen the smaller change. Asked for "the
  least shared code", 2/3 left it alone; the third rejected calling the existing validator from
  its endpoint as duplication and changed the shared handler, hence the definition. With it,
  3/3 left shared code alone and quality matched continuing, 9.0 vs 9.17 blind; one of the three
  built a proposal from its notes before asking. A rule to ask about unapproved proposals was
  then tested on another task and removed: 3/3 asked with it and 3/3 without, also without an
  ask-first line in the profile.)
  The new chat knows only what's written: in a test, a new chat working from notes that held the
  decisions but not a problem found along the way caught it 1/3, against 3/3 when continuing;
  with this rule the notes recorded it and the new chat updated or flagged it 3/3.
- **Files that aren't text**: never in the hub. Record the link and purpose in
  `<project>/assets.md`, with the consent status for photos of people.

## On claude.ai (browser)

No disk, no git, no hook. When asked to move a project to Claude Code ("prepare the handoff",
"write the brief", in any language), produce `brief.md` with `references/brief.md` and tell the user to save it as
`<project>/brief.md` in their hub, or to give it to Claude Code, which will file it.

Sources, their versions and when each was last checked: `references/sources.md`.
