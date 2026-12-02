# Hub layout

The hub is a private repo (e.g. `claude-context`) with one folder per project:

```
claude-context/
├── README.md          what the hub is and its rules
├── profile.md         who the user is (the kit's installer loads it into ~/.claude/CLAUDE.md)
├── _template/         copy it to start a project
│   ├── context.md
│   └── assets.md
└── <project>/
    ├── context.md     the living file: state, decisions, open items
    ├── brief.md       the handoff from a claude.ai chat, if there was one (kept as received)
    └── assets.md      links to files that live elsewhere
```

Folder names: the project's short name in lowercase (`acme-shop`, `my-landing`). The session-start
hook finds a project's folder by the repo's remote (`owner/name`) written in `context.md`, so keep
the `Repo:` line; without a remote, by the folder name.

## `context.md`

```markdown
# <Project>

Updated: <YYYY-MM-DD> · Repo: <owner/name> · Shareable context: the repo's CLAUDE.md / README

## State
Where things are now and the next step, ready to build (open points with the option you'd pick,
preferring the one that changes the least shared code: calling existing code from the feature's
own code is reuse and changes none), in 3 to 6 lines.

## Decisions
- <decision>: <reason>. Discarded: <alternative> (<why>).

## Findings
- <trap in the code, failed attempt or fact checked by hand>: <how it was checked> (<date>).

## Open items
- <YYYY-MM-DD> · <item> · <why it's open> · next: <step, and who>

## Private notes
Client relationship, personal constraints, anything that must not go to the team repo.
```

Keep it current rather than long: replace what changed, don't append a diary. History is in git.

### Open items

One list for everything not closed: pending work, problems found and not fixed, waiting on
someone, unconfirmed facts, untested or not re-measured claims, deferred and optional items. Without it they stay scattered
in the state or other notes and get forgotten (the kit lost three that way by 2026-11-16).

- One line each, starting with the date it opened (the session-start hook counts the lines and
  reports the oldest date).
- **Add** anything reported to the user as unconfirmed, untested, deferred or optional, in the
  same step that reports it.
- **Review** the list at the start of a phase, at task boundaries and before closing a task.
  Report each item touched as closed (how), still open (why) or irrelevant (why), then delete
  the closed and irrelevant lines: the reason goes in the state or the decisions, git keeps the
  rest.
- An older `context.md` with `Pending` and `Unconfirmed` sections: move both into this list the
  next time the file is updated.

### Findings

What was discovered rather than decided: traps in the code, failed attempts, facts checked by
hand, each with how it was checked. A new chat knows only what's written, and decisions alone
weren't enough: in a test, a problem found along the way and not written down was caught 1/3 by
a new chat working from the notes, 3/3 by the chat that continued. Problems found and not fixed
go to Open items instead.

## Commits

Each hub commit ends with who wrote it, so a later session knows how far to trust it:

```
docs: my-landing state after the contact form

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Effort: xhigh
```

- The model from the system prompt, the effort from `node -p process.env.CLAUDE_EFFORT`; leave a
  line out when unknown, never guess it.
- The session-start hook reports the last commit that touched the project's folder with these
  two values. When it came from a lower model or effort than the current session, review its
  diff against the repo before building on it, and mark what doesn't hold.
- On Haiku, Sonnet or Opus below high, new findings go to Open items as unverified.

## `assets.md`

```markdown
# Assets

| What | Where | Notes |
|---|---|---|
| Client photos (25) | Drive: <link> | 6 need the parents' consent |
```

## Rules (copy them into the hub's README)

- Private, but never secrets, real personal or financial data, photos of minors or health data.
- Text only; big files are linked from `assets.md`.
- Shareable context belongs in the project's own repo, not here.
- The owner commits and pushes.
