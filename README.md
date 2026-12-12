# claude-best-practices-and-workflow

[![Tests](https://github.com/cazoni007/claude-best-practices-and-workflow/actions/workflows/tests.yml/badge.svg)](https://github.com/cazoni007/claude-best-practices-and-workflow/actions/workflows/tests.yml)

A working method for Claude Code that anyone can install: how Claude works with you (find what
already exists before writing, small diffs, decisions backed by evidence you can debate, privacy
rules), playbooks it loads only when their topic comes up (auditing a project, building features
securely, backend design, web project standards, UX/UI design, client websites, spending tokens
well, keeping project context between chats), helper agents on a cheaper model, and a status
line. You add a short personal profile (name, reply language, region, how you like things
explained) and it loads in every session. A project's own rules always win over the kit's.

## Before you install

- **What it costs.** Measured on 2026-12-01 and 02 (first call on Haiku, two runs each, with and
  without the kit): about 7,900 tokens at the start of every session with the method's core and a
  short profile (the plugin about 5,500, the core and profile about 2,400). The two optional
  [modules](#modules) add about 1,400 (hub about 500, models about 900), and models also adds
  about 300 tokens to each message you send (about 580 once a chat gets long, when it also states
  the chat's size): about 9,600 in all with both. Prompt caching makes the repeated parts cheaper,
  but they still take up context. The agent guard (below) costs nothing until it stops a call
  (then about 260 tokens of reasons for Claude); the line on a big project `CLAUDE.md` about 110
  per message while the file stays over 200 lines (character counts, not measured runs).
- **What it decides for you, and how to change it.** The installer keeps its part of
  `~/.claude/CLAUDE.md` between two marked lines and leaves the rest of the file as you wrote it.
  If you keep your notes in a private hub, `/best-practices:setup` asks whether Claude may commit
  and push them on its own; every other commit, push or anything that leaves your computer waits
  for your OK. The note added to each message comes only with the models module; leave the module
  out, or turn the note off with `"env": { "BEST_PRACTICES_REMINDER": "off" }` in
  `~/.claude/settings.json` (the pre-flight check and the chat-size line go with it).
- **The agent guard, on for every install.** A subagent launched with no model quietly runs on
  your main model and effort (on a subscription, usually Opus), and in one real session five of
  them used a 5-hour plan limit in about 12 minutes. A hook now denies such a launch and tells
  Claude to name a model (a kit agent or Haiku for mechanical work; Opus, or the main chat, for
  judgment), and asks you before an Opus agent, a fork (a copy of the whole chat) or a message
  that resumes an Opus agent. It prints nothing when a call passes. Turn it off with
  `"env": { "BEST_PRACTICES_AGENT_GUARD": "off" }`. With every install, a project `CLAUDE.md` over
  200 lines also gets a line next to your messages asking Claude to tell you once and offer to move
  the detail (`BEST_PRACTICES_REMINDER` off silences it).
- **The evidence behind it.** The rules on models and effort, the agents, the always-on reminders
  and several method lines were tested with real runs, with and without the rule, written up in
  [measurements](plugins/best-practices/skills/token-economy/references/measurements.md). The
  samples are small (usually two or three runs per variant): read them as signals, not proof. Each
  playbook lists its sources with the date they were checked, and a monthly check flags old dates
  and dead links.
- **Who it fits.** It grew from one developer's daily work: web projects, .NET backends and
  websites for small businesses, across two computers. The method and most playbooks are general,
  but two playbooks (web project standards, client websites) and many examples lean that way, and
  the model advice was measured on the current Claude models. If your work looks different, keep
  the default core-only install, or take pieces instead: the plugin-only install below, or copy
  single skill folders into `~/.claude/skills/`.
- **Its history.** It was built privately from November 2026 (more than 30 versions) and published
  from a single commit, so personal notes stay out of the history. Releases are tagged from
  v1.31.1 on.

## What you need

- **git** and **Claude Code**, with its `claude` command working in your terminal (the installer
  uses it).
- **Node.js**: the kit's hooks run on it and fail without it; the status line uses it too.
- Windows (PowerShell), macOS or Linux.

## Install

Clone the repo wherever you keep code:

```
git clone https://github.com/cazoni007/claude-best-practices-and-workflow.git
cd claude-best-practices-and-workflow
```

If the clone fails with an SSL certificate error on Windows (an antivirus or a company proxy that
inspects secure connections), switch git to Windows' own certificate store with
`git config --global http.sslBackend schannel` and try again.

Then run the installer from that folder. Windows (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File install/install.ps1
```

macOS or Linux:

```bash
bash install/install.sh
```

On Windows, `-ExecutionPolicy Bypass` is there because Windows may block scripts by default: it
lifts that block for this one run only and changes nothing else. If your organization sets the
policy through Group Policy, that still wins, and your IT has to allow the script.

Restart Claude Code (or open a new session) afterwards.

### What the installer changes

Everything goes in `~/.claude` in your user folder, so it applies to every project on the
computer (each playbook still loads only when its topic comes up):

- **`~/.claude/CLAUDE.md`** gets your profile plus `global/method.md` and the
  [modules](#modules) your profile names, in a block between a
  `BEGIN claude-best-practices-and-workflow` and an `END` line, rewritten on every install; the
  rest of the file stays as you wrote it. A `CLAUDE.md` of your own is also backed up the first
  time, as `CLAUDE.md.bak-<date-time>`.
- **The plugin:** this folder is registered as the `cazoni007-kit` marketplace and the
  `best-practices` plugin (skills, agents, hooks) is installed from it.
- **`~/.claude/settings.json`**, only with Node.js: the status line points at
  `statusline/statusline.mjs` (unless you already have your own), and one exact command is
  allowed in Bash and PowerShell, `node -p process.env.CLAUDE_EFFORT`, which Claude uses to read
  the current effort level before long work and at the end of each task (without the rule it
  asks your permission every time). Your other settings are kept; before its first change the
  file is copied to `settings.json.bak-kit`.

Running it again is safe: that's how you update.

## First run: your profile

Without a profile the installer loads only the shared method and says so. In Claude Code, type:

```
/best-practices:setup
```

A short interview (about five minutes, in your language; any question can be skipped) writes
your profile, either in a **private context hub** (a private GitHub repo that also keeps each
project's notes and travels between your computers) or in `global/profile.md` here, which git
ignores. Your answers never go into this repo. Setup reads a few files outside the folder you
opened Claude Code in (Claude Code's plugin list under `~/.claude`, the profile template here),
so Claude Code asks your permission 2–4 times: allow those reads. Then run the installer again so
the profile loads, and restart Claude Code.

Later, change any preference just by saying so in a chat (Claude offers to when you complain
about or praise how it answered), or run `/best-practices:setup` again to review the profile.

## Modules

`global/method.md` is the method's core, and it always loads: project rules first, finding what
exists before writing, code in English, commits, how to decide, privacy. Two optional parts add
to it, each a file in `global/modules/`. Your profile's `Kit modules:` line names the ones to
load (`/best-practices:setup` asks); without the line you get the core only.

```
- Kit modules: hub, models
```

- **hub** (about 500 tokens per session): Claude keeps each project's notes in your private
  context hub (state, open items, what was found along the way), saves them before you switch
  chat or computer, and a new chat continues from them. Useful only with a hub.
- **models** (about 900 tokens per session, plus about 300 on each message): before long work
  Claude checks that the model and effort fit the task and asks when they don't; at task
  boundaries it suggests a cheaper or a stronger setup, hands searches, long reads and long
  checks to the kit's Haiku agents, says when a long chat is worth clearing, and can end each
  task with a model report. The note on each message is what makes the check work: the rule
  alone was followed 0/7 times
  ([measurements](plugins/best-practices/skills/token-economy/references/measurements.md),
  "Pre-flight").

After changing the line, run the installer again: it prints the modules it loaded. **Updating
from v1.31.1 or earlier:** those versions loaded everything; a profile without the line now gets
the core only, so add the line above to keep what you had.

## Plugin only: one line, partial

With Claude Code 2.1.292 or later you can install just the plugin, without cloning:

```
claude plugin install best-practices --marketplace cazoni007/claude-best-practices-and-workflow
```

That gives the skills, agents and hooks, but not the global instructions (your profile and the
method: a plugin can't load always-on instructions), the status line or the effort-read rule;
and without the method's models module the hooks add no note to your messages. The full install
above does all of it.

## What's inside

| Piece | What it is | When Claude uses it |
|---|---|---|
| Your profile: `profile.md` in your private hub, or `global/profile.md` here (template: `global/profile.example.md`) | Who you are: name, accounts, reply language, git identities, region. Personal, so it never goes into this repo | **Always**, in every project (part of `~/.claude/CLAUDE.md`) |
| `global/method.md` | The method's core, how Claude works with you, the same for everyone: project rules first, finding what exists, code in English, commits, how to decide, privacy | **Always**, in every project (part of `~/.claude/CLAUDE.md`) |
| `global/modules/` | Optional parts of the method ([Modules](#modules)): `hub` (project notes in your private hub) and `models` (model and effort checks, the kit's agents, long chats) | **Always**, when your profile's `Kit modules:` line names them |
| `plugins/best-practices/skills/implementation-discipline` | Find what exists before writing, reuse or extend before creating, minimal diffs, reuse map in plans, self-review, duplication check (jscpd) | Whenever implementing, planning, refactoring or reviewing code in an existing project, any stack |
| `plugins/best-practices/skills/project-audit` | Audit an existing project with depth by risk: classify (ASVS level), inventory vs the kit's rules, requirements fit, audit by quality area, report with severity and `file:line` evidence, phased plan | When adopting, auditing or health-checking a codebase, or asking if it's secure or ready to launch |
| `plugins/best-practices/skills/secure-development` | Build features securely by risk: a light threat model per feature (four questions, STRIDE), checklists by area (auth, permissions and multi-tenant data, input, money, webhooks, payments, uploads, personal data, logging, headers; shared with the audit), preventive tools (secret and dependency scanning, Dependabot, CI hardening) and what's free on private repos, new-project setup, leaked secrets | When adding login, roles, payments, webhooks, uploads, an endpoint or personal data, setting up a new repo or CI, or when a secret leaked |
| `plugins/best-practices/skills/app-architecture` | Plan and build a backend or API by risk, holding only what plans tend to miss: following each failure to the status the client gets, state changes from every state, problem details and status codes, pagination and breaking changes, OpenAPI, EF Core migrations, integration tests on the real database and through the HTTP pipeline, GitHub plan limits for deploy gates, OpenTelemetry and alerts, backups with restore tests, C4 and ADRs, a new backend's setup | When planning a feature, endpoint or new app, changing an API's errors or lists, adding a state change, a migration, integration tests, deploys, monitoring or backups |
| `plugins/best-practices/skills/web-project-standards` | Tooling, TypeScript, i18n, CSS, tests, media, gotchas, plus working config templates | When setting up, auditing or changing a web project |
| `plugins/best-practices/skills/ux-ui-design` | Evidence-based design routed by product type (website, web app, shop, native or hybrid mobile app, AI feature, game): principles with sources, mobile patterns, accessibility, forms, app states, checkout, app store rules, AI and chat UX, game accessibility, design system, UX writing, usability testing, outdated claims | When designing or reviewing UI/UX, forms, app screens, a mobile app, an AI feature, a game, checkout or interface text, or planning a usability test |
| `plugins/best-practices/skills/client-website-workflow` | Phases, reading client messages, questions, photos, domains/DNS, launch, handoff | When working on a client's website |
| `plugins/best-practices/skills/token-economy` | How usage works, task → model/effort table, habits that save, ways to switch model, reporting and control, how to measure | When choosing a model or effort, when limits run out, at a task boundary |
| `plugins/best-practices/skills/project-context` | Where each project's context lives (project repo vs private hub), the claude.ai → Claude Code brief, recovering context on a new computer or chat | When a project has no context on this machine, when moving between chats or computers, when asked for a handoff |
| `plugins/best-practices/skills/setup` | First-time setup: a short interview that writes your profile (in your private hub or on this computer), then the installer loads it; also reviews an existing profile | Only when you type `/best-practices:setup` |
| `plugins/best-practices/hooks/` | At the start of each session, tells Claude what context the project has: repo files, local memories, its folder in the private hub and how many open items it lists; with the models module, whether the optional model shortcuts are installed; and, when `ANTHROPIC_BASE_URL` sends requests outside anthropic.com (a gateway or proxy), to ask whether a project with client or personal data may use it. With the models module, next to each message, a short note to check the model and effort before long work; on Haiku, to ask before judgment work; and the chat's size in tokens, so `/clear` is suggested only when it pays. With every install: before a subagent is launched or messaged, the agent guard denies one that would run on the main model with no `model` named and asks you before an Opus one or a fork; and next to each message, a line when the project's `CLAUDE.md` is over 200 lines | Always, in Claude Code (not shown as a message; the guard's question to you is) |
| `plugins/best-practices/agents/scout.md` | A read-only helper on Haiku that finds existing code to reuse or extend and returns candidates with `file:line` | Claude calls it before implementing in a codebase; or ask "is there already something that does X?" |
| `plugins/best-practices/agents/checker.md` | A helper on Haiku that runs the project's lint, tests and build and returns only the failures with `file:line` | Claude calls it when the checks' output is long (big suites, failing builds); or ask "verify everything passes" |
| `plugins/best-practices/agents/reader.md` | A read-only helper on Haiku that reads long local material (PDFs, long docs, saved pages, transcripts) and returns a short answer with an exact quote and its place for each claim | Ask for it by name ("use the reader for these docs"): in tests Claude didn't call it on its own. It pays when there's a lot to read (several long documents, a long PDF) for a short answer, more so in a chat that goes on, since what it reads stays out of the chat; not for a short file. Web pages go to Claude Code's built-in `web-fetch` |
| `plugins/best-practices/agents/implementer.md` | A helper on Haiku that writes the code for an approved plan spanning several files, in the project's patterns, runs the checks and reports what changed; Claude reviews its diff before handing over. It never commits | Say "delegate it to the implementer" in the same message that approves a plan across several files: in tests that saved 17% on a 7-file change, while a separate yes after Claude offered it cost the same as Claude doing the work. Not for one or two files (no saving). Claude doesn't call it on its own |
| `statusline/` | The status line: model · effort, context used, plan limits | When Claude Code runs in a terminal (not in the VS Code panel or the desktop app, which show their own indicators) |

Global instructions are always loaded, so they stay short. Skills load only when their topic
comes up, so they can be long and detailed without costing context the rest of the time. They
show up as `best-practices:<skill-name>`: Claude loads them on its own when the topic matches,
or call one yourself, e.g. `/best-practices:ux-ui-design`.

### Optional: per-message model shortcuts

The kit works without them: when a task fits another model or effort, Claude suggests the
built-in `/model` and `/effort`. With these shortcuts installed (the session-start hook detects
them), it can also suggest `_` (that message on Haiku) and `+` (that message at max effort).
They come from midudev's `better-claude` plugins (MIT), not from this kit. Read their source
first, then install them inside Claude Code:

```
/plugin marketplace add midudev/better-claude
/plugin install use-haiku@better-claude
/plugin install think-hard@better-claude
```

## Update

In the kit's folder, pull the changes, then run the installer again as in Install:

```
git pull
```

With the plugin-only install: `claude plugin marketplace update cazoni007-kit`, then
`claude plugin update best-practices@cazoni007-kit`. Restart Claude Code after either.

Don't edit `~/.claude/CLAUDE.md` directly: the next install overwrites it. Edit your profile
(in your hub, or `global/profile.md`) and run the installer again. Updating from v1.31.1 or
earlier: see [Modules](#modules), or you get the core only.

## Uninstall

```
claude plugin uninstall best-practices@cazoni007-kit
claude plugin marketplace remove cazoni007-kit
```

Then, by hand:
- **`~/.claude/CLAUDE.md`**: delete the block from its `BEGIN claude-best-practices-and-workflow`
  line to its `END` line (your own lines around it stay), or delete the file if nothing else is
  in it.
- **`~/.claude/settings.json`**: remove `statusLine` if it points at `statusline/statusline.mjs`,
  and the two entries `Bash(node -p process.env.CLAUDE_EFFORT)` and
  `PowerShell(node -p process.env.CLAUDE_EFFORT)` under `permissions.allow`.
  `settings.json.bak-kit` is the file as it was before the kit first changed it; restoring it
  also undoes anything you changed since, so removing the entries by hand is safer.
- **The cloned folder**: delete it. If your profile lives in its `global/profile.md`, copy that
  file somewhere first if you want to keep it.
- **Your private hub stays yours**: nothing here deletes it. `~/.claude/context-hub.json` tells
  Claude where it's cloned; delete that file too if Claude should stop using it.

## Use it in claude.ai (browser chat), only when needed

Claude Code (terminal, VS Code, the desktop app's Code tab) gets everything from the plugin. The
claude.ai chat doesn't, and that's optional: upload a skill there only when you need it (e.g.
`project-context` to write a handoff brief).

Windows:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-claude-ai.ps1
```

This creates `dist/` (not committed):
- `dist/<skill>.zip`: upload in claude.ai → Customize → Skills.
- `dist/personal-preferences.md`: paste it in claude.ai → Settings → Profile → personal
  preferences (profile + method + the modules your profile names).

macOS or Linux (no PowerShell), from the kit's folder, with Python 3:

```bash
mkdir -p dist
(cd plugins/best-practices/skills && for s in */; do python3 -m zipfile -c "../../../dist/${s%/}.zip" "${s%/}"; done)
```

Each zip holds the skill's folder at its root, as claude.ai expects. For the preferences, paste
your `profile.md` (from your hub, if you have one) followed by `global/method.md` and the files
in `global/modules/` that your profile names.

Skills enabled on claude.ai also sync into Claude Code (as `anthropic-skills:<name>`), which
duplicates the plugin's copy and goes stale when the kit changes. **Turn them off on claude.ai
when you're done**; Claude Code drops them at its next sync (10–40 minutes). Re-upload after
changing a skill.

## The private context hub

Optional. Each project's private context lives in a private repo with one folder per project
(named in your profile). Claude sets it up, clones it, pulls and pushes it; the only manual step
is creating the empty private repo on GitHub when `gh` isn't installed.
`~/.claude/context-hub.json` stores where it's cloned on each computer. The `project-context`
skill has the scenarios.

## Use it in Claude Code on the web (claude.ai/code)

Cloud sessions run on a repository, not on your computer, so `~/.claude` doesn't exist there.
Add the marketplace in the project's `.claude/settings.json` so the plugin is available:

```json
{
  "extraKnownMarketplaces": {
    "cazoni007-kit": {
      "source": { "source": "github", "repo": "cazoni007/claude-best-practices-and-workflow" }
    }
  },
  "enabledPlugins": { "best-practices@cazoni007-kit": true }
}
```

## Rules for editing the kit

- English, like any code (Claude still replies in the language your profile names).
- Bump the version in `plugin.json` and `marketplace.json` with every change to the plugin:
  Claude Code runs a cached copy, and the installer refreshes it only when the version changes
  (to test an unreleased edit, `claude plugin uninstall` then run the installer).
- Keep `global/method.md` and its modules short; put detail in a skill or its `references/`. Anything personal
  (names, accounts, emails, employers, region) goes in your profile, never in this repo: the
  method, the skills and `global/profile.example.md` stay generic.
- **Cost against benefit.** Every addition (a method line, a skill description, hook text, a hub
  note that new chats read, a check) states three things in its commit message:
  - **cost**: tokens per message or per chat (always-loaded text is paid on every call of every
    chat), latency, and upkeep (what breaks when Claude Code or a source changes, and whether
    anyone would notice);
  - **measured benefit**: the test, how many runs, and the result against runs without it
    (`3/3 vs 0/3`); a single real-use case is a reason to test, not yet proof;
  - **how it stays checked**: a test in `tests/` or a measurement written up in the
    `token-economy` skill's `references/measurements.md` in enough detail to repeat.
    "Watch in real use" is not a check: the person using the kit is busy with their own project
    and won't audit its behavior. Anything still "not measured" or "inference" is an open item
    that is measured, re-sourced or removed before a release.

  An addition whose check shows no benefit is removed or changed (the size line shown on every
  message from 100K: 9 of 12 mentions were noise, so it now stays silent below the threshold).
  With 3 runs a side only a clear gap counts: 3/3 against 0/3 happens by chance about 1 time in
  20; 3/3 against 2/3 says nothing. Always-loaded text has the highest bar (Claude Code's memory
  docs: longer `CLAUDE.md` files "reduce adherence"; target under 200 lines): first look for a
  cut, or a skill that loads in time to hold it. `tests/sizes.test.mjs` holds `global/method.md`
  and each module to a ratchet (its size after the last cut: lower it when the method shrinks; raising it needs
  the addition's cost and measured benefit in the same commit).
- Each skill: `SKILL.md` at most 300 lines (`tests/sizes.test.mjs`), a `description` that says
  when to use it, details in `references/`, copyable files in `templates/`.
- Nothing client-specific, personal or secret: no project, client, employer or person names,
  even as an example or as the source of a rule (say "a reference client site", "a work app").
  Examples use placeholders (`my-landing`, `acme-shop`, `site/`, `café.example`); each project's
  details stay in its repo and the private hub. `tests/private-terms.test.mjs` fails on any name
  listed in `<hub>/claude-kit/private-terms.txt`, one per line (the list lives in your hub so the
  names never enter this repo; without the hub or the list the test is skipped).
- Every external source a skill relies on goes in its `references/sources.md` (source, version,
  date checked, files that use it). When you add or re-check a claim, update its row. Before each
  release, look at the test's `stale`, `unchecked` and `watch` lines and re-check what matters (a
  `(watch: ...)` note in a Version cell names an expected change, such as a tool's stable release).
  A tool released on GitHub also gets `(release: owner/repo)` in its Version cell (several repos
  separated by commas), and the cell starts with the version the kit relies on: the monthly check
  compares that with the latest release, and one number (`5`, `major v7`) compares only the major.
- **Monthly check** (`.github/workflows/kit-check.yml`): on day 1 of each month GitHub runs
  `node scripts/kit-check.mjs --issue`, which collects the sources test's `stale`, `unchecked` and
  `watch` lines, dead links (404 or 410; sites that block automated requests aren't counted) in
  the tracked Markdown files, and newer releases of the tools marked `(release: ...)`. It opens
  one issue titled "Monthly kit check", puts each month's report in its body plus a one-line
  comment (GitHub notifies the repo's watchers on comments, not on edits: watch the repo to get
  them), and closes it when nothing is left. Run it from the Actions
  tab (Run workflow), or locally: `node scripts/kit-check.mjs` prints the report (the releases need
  `gh` logged in), `--issue --dry-run` shows what it would do to the issue. In a public repository
  GitHub disables scheduled workflows after 60 days without activity
  ([docs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows));
  turn it back on from the Actions tab.
- The kit's files are in English, sample replies included (written in English and said "in the
  user's language"); `tests/language.test.mjs` fails on Spanish outside its short allowlist
  (proper names, a site's visible text).
- Check before committing: `claude plugin validate .`, `claude plugin validate plugins/best-practices`
  and `node --test "tests/*.test.mjs"` (the hooks' tests and the sources, language, private-names,
  frontmatter and size checks, the monthly check's helpers and release markers, both installers
  run in throwaway homes with a stand-in `claude`, plus a check that the hooks still read this computer's real
  transcripts and subagent transcripts, skipped where there are none; the quotes let Node expand the pattern in any shell).
  GitHub runs the same tests on every pull request and push to `main`
  (`.github/workflows/tests.yml`).
  The frontmatter check exists because a `: ` inside an unquoted description parses with LF but
  not with CRLF, the line endings git on Windows checks out, and the skill or agent then loads
  without its description.

## License

MIT, see [LICENSE](LICENSE). The optional shortcuts above are a separate project under their own
license.
