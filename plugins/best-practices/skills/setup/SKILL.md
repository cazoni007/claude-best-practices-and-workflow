---
name: setup
description: First-time setup of the kit for a new person - a short interview (reply language, name, role and experience, how they like explanations, who their clients are, region, git identity, the method's optional modules, model report, the kit's agents, where to keep their private notes) that writes their personal profile in their private context hub or locally, then tells them to run the installer so it loads in every session. Also reviews or updates an existing profile. Typed by the user as /best-practices:setup after installing the kit.
disable-model-invocation: true
---

# Setup

The goal: in about five minutes the person has a profile that loads in every session, written
from their own answers, and knows they can change any of it later just by saying so. Talk in
their language from the first answer on; until you know it, keep messages short and in English.

## Look before asking

1. **The kit folder.** Read `~/.claude/plugins/known_marketplaces.json` (Claude Code's own file,
   not documented, so it may change) and take the `installLocation` that holds
   `global/profile.example.md`. Missing or no match: ask where they cloned the kit. If the only
   match is under `~/.claude/plugins/` (the one-line marketplace install), say that install
   loads no profile and that the full install (clone + installer, the kit's README) does; a
   profile in a hub can still be written now and loads after the full install.
2. **An existing profile.** `~/.claude/context-hub.json` gives the hub's path
   (`{"repo": "owner/name", "path": "..."}`): look for `<hub>/profile.md`, then for
   `<kit>/global/profile.md`. If one exists, show it and ask whether to review it or keep it as
   it is. Change only what they ask; show the change before saving. Never overwrite it whole.
   A profile without a `Kit modules:` line loads only the method's core: offer round 7.
3. **The template.** Read `<kit>/global/profile.example.md`: the profile keeps its sections and
   their order.
4. **What you can read instead of asking:** `git config --global user.name` and `user.email`
   (offer them as the git identity; read nothing else from the config).

## Where the profile lives (ask once)

Ask it right after the reply language (round 1 below). Skip it if `context-hub.json` already
points to a hub that exists on disk.

- First ask whether they already have a private context hub from another computer. Yes: load
  the `project-context` skill and follow its "New computer" steps (clone, write
  `context-hub.json`); if the hub already has a `profile.md`, review it as above.
- No: explain the two options in plain words and recommend one:
  - **a private hub** (a private GitHub repo, one folder per project): the profile and each
    project's notes travel to every computer and keep their history. Recommend it when they use
    more than one computer or `gh` is installed. Set it up with `project-context`'s "First
    time" steps 1 to 3; this skill does step 4. Then ask whether Claude may commit and push the
    hub's updates on its own (only their private notes; otherwise Claude hands them each commit,
    and notes they don't commit stay on one computer): the profile's "Hub updates" line.
  - **this computer only**: nothing to set up; the profile stays in `<kit>/global/profile.md`,
    which git ignores. It can move to a hub later.

## The interview

- Rounds of one to three questions, never one long form. Use `AskUserQuestion` when the answers
  are a few fixed options (language, on/off, where to keep notes) and plain questions otherwise,
  each with an example answer.
- Every question can be skipped: a skipped line stays out of the profile. Don't ask what you
  already read.
- Say once at the start that the answers go only into their profile, in their private hub or in
  a git-ignored file on this computer, never into the kit's repo.

Rounds, in this order:

1. **Reply language**: a few likely options, each named in its own language, plus other. Then
   where the profile lives (above).
2. **Name and work**: their name and, optionally, their GitHub user; what they work on and with
   what (e.g. "most experience in React and Node"); optionally a project they know well that
   shows how they like code structured.
3. **Explanations**: how they want new things explained (e.g. "explain new tools in plain words
   before using them", "short answers, details only when I ask", "start from the goal").
4. **Who their clients or users are**, if anyone else reads their work (e.g. "non-technical
   family businesses: avoid jargon in anything for them").
5. **Region**: the country whose laws, currency and examples apply by default. Don't fill in
   its data protection law from memory: offer to check it now in an official source and write
   the law and the date, or leave "not checked yet".
6. **Git identity**: confirm the one read from `git config`, and ask whether they also have a
   work account on any computer.
7. **Kit modules**: the method's core (project rules, changing code, language, commits, how to
   decide, privacy) always loads. Two optional parts add to it; explain each in plain words, with
   what it does and what it costs in every session, and let them pick either, both or none
   (`AskUserQuestion`, multiple choice):
   - **hub**, offered only when they chose a hub, and recommended then: Claude keeps each
     project's notes there (state, open items, what was found along the way), saves them before
     they switch chat or computer, and a new chat continues from them. About 500 tokens.
   - **models**: before long work Claude checks that the model and effort fit the task and asks
     when they don't; at task boundaries it suggests a cheaper or a stronger setup, hands
     searches, long reads and long checks to the kit's cheaper agents, and says when a long chat
     is worth clearing. About 900 tokens, plus a short note next to each message (about 300
     tokens; about 580 once the chat is long). Honestly: the check works only with that note
     (the rule alone was followed 0/7 times; with the note Claude stopped before judgment work on
     a setup too weak for it in every measured run, measurements "Pre-flight").
   The answer is the profile's `Kit modules:` line (`Kit modules: hub, models`); none means no
   line, the core only. They can add a module later by editing that line and running the
   installer again.
8. **Model report**, only when they chose models: one line at the end of each task saying which
   model and effort did the work, useful while learning which model fits each task. On or off.
9. **The kit's agents**: name each one in plain words (the `best-practices:` ones in your agent
   list, e.g. "finds existing code to reuse", "reads long documents and answers with quotes"):
   each works apart on a cheaper model, so long output doesn't fill the chat. Say they can ask
   for any of them by name ("use the reader for these PDFs"), which worked every time in the
   kit's tests, and when the `reader` and the `implementer` pay (measurements "5b.2", "5b.3"):
   - the `reader`: a lot to read (several long documents, a long PDF) for a short answer with
     quotes, best in a chat that goes on, since what it reads stays out of the chat; not for a
     short file;
   - the `implementer`: "delegate it to the implementer" in the same message that approves a
     plan across several files (17% cheaper in the tests; when Claude offered it first and the
     answer was yes, it cost the same as Claude doing it); not for one or two files, where it
     saved nothing.
   Then offer the template's line asking Claude to use them on its own when they fit, honestly:
   with it Claude did so 2 of 4 times, without it never (`token-economy`, measurements "5b.2").
   Yes or no. The line never names the `implementer`: in tests it didn't make Claude use it on
   its own (measurements "5b.3"), and cases nobody tested are safer by name.
10. **Optional**: a computer with special rules (e.g. "my work laptop is monitored: ask before
   network checks against client domains").

## Write it

1. Draft it from the template: its heading and first paragraph (for a profile on this computer
   only, say it lives in the kit's git-ignored `global/profile.md` instead of the hub), one line
   per answer, no HTML comment, nothing for skipped questions. Write the hub lines (the hub and
   "Hub updates") only when there is a hub, the `Kit modules:` line only when they chose a
   module, and the model report only with models. Keep it short: every line loads in every
   session.
2. Show the whole draft and ask for an OK or changes.
3. Save it:
   - **Hub:** `<hub>/profile.md`, then commit and push the hub with the trailers in
     `project-context` ("Keeping it in sync"): this first commit is part of the setup they
     asked for, whatever their "Hub updates" answer.
   - **This computer only:** first check `git -C <kit> check-ignore -q global/profile.md`
     succeeds (**MUST**: personal data never goes into the kit's repo); then write
     `<kit>/global/profile.md`.
4. Tell them to run the installer so the profile loads, with the full path in double quotes and
   forward slashes, then restart Claude Code (its output names the modules it loaded):
   - Windows (PowerShell): `powershell -ExecutionPolicy Bypass -File "<kit>/install/install.ps1"`.
     Say in plain words why: Windows may block scripts by default, and this lifts that for this
     one run only, changing nothing else; a policy their organization sets still wins (then
     their IT has to allow it).
   - macOS or Linux: `bash "<kit>/install/install.sh"` (git keeps it without the executable bit)

## Close

Two or three lines in their language: what was written and where; that any preference can be
added, changed or removed later just by saying so in any chat (Claude offers it when they
complain about or praise how it answered); and that `/best-practices:setup` reviews the profile
again any time.
