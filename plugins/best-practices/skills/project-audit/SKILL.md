---
name: project-audit
description: How to audit an existing project with depth proportional to its risk - classify it (type, data sensitivity, users, stage, team) to pick the depth and the OWASP ASVS level, inventory its rules against the kit's (MUST/SHOULD/MAY), check each requirement is implemented and tested, audit by quality area (ISO/IEC 25010 - security, reliability, maintainability, accessibility, performance...) reading the code itself, covering what the built-in /security-review and /code-review leave out, then a report with severity, file:line evidence, fix and effort, a confidence gate, and a phased plan where nothing is applied without approval. Any stack. Use it whenever someone asks to audit, assess, health-check or take over a codebase, adopt an existing project, asks "is this secure / production-ready / well built?", "what's missing?", or before scaling or launching an MVP, even if they don't say "audit".
---

# Project audit

An audit answers three questions about a project that already exists: what it is (and so how
deep to look), what's wrong or missing, and what to do first. The failure modes are both ends:
a landing page audited like a bank, or a marketplace with payments checked with a landing
checklist. Depth follows risk.

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts; a summary pointing to a reference takes its levels there.

## The flow

classify → inventory → requirements fit → audit by area → report → plan → apply only what's
approved. Each step's output feeds the report; stop after the report and wait for the user.

- **SHOULD** The audit is read-only: no edits, installs, generated files or dev servers that
  write into the project until the plan is approved. Run checks that only read (lint, type
  check, tests, build into a temp or ignored folder) and say what ran.
- **SHOULD** Say what you did **not** read or run. A scope note is part of the result.

## 1. Classify (`references/classify.md`)

Answer five questions from the repo and the user: what the product is, what data it handles,
who uses it (anonymous, accounts, several organizations), its stage (prototype, live,
scaling) and the team. The answer picks a depth (light, standard, deep), the ASVS level per
area and any extra standard the profile triggers (card payments, personal data, cloud
deployment). Infer what the code shows, ask only what it can't (one short message, plain words), and
write the profile at the top of the report so the user can correct it.

## 2. Inventory

Read the project's own rules first: `CLAUDE.md`/`AGENTS.md`, README, CONTRIBUTING, linter and
formatter configs, CI, the language of the code, test setup. Then one table:

| Rule | The project has | The kit suggests (level) | Recommendation |
|---|---|---|---|

- The project's rule wins over a kit SHOULD or MAY ("keep the project's").
- **MUST** A missing MUST is a finding with severity, even when the project decided otherwise:
  flag it and ask, never adopt it silently.
- **SHOULD** A missing SHOULD is a recommendation; a missing MAY is never a finding, only an
  offer.
- The kit's rules live in its skills (`web-project-standards`, `ux-ui-design`,
  `implementation-discipline`, `client-website-workflow`, `app-architecture`); compare only the
  ones that apply to this project's stack and profile.

## 3. Requirements fit

List what the product must do and trace each item: implemented? where (`file:line`)? tested?

| Requirement | Source | Implemented | Where | Tested |
|---|---|---|---|---|

Sources, in order: a written spec, brief or issues; the README; the client's messages; the
routes, screens and endpoints themselves. **SHOULD** Mark requirements inferred from the code as
"inferred" and ask the user to confirm the list before judging gaps against it.

## 4. Audit by area (`references/areas.md`)

Go through the quality areas of ISO/IEC 25010:2023 that apply, at the depth from step 1:
functional suitability, security, reliability, performance, interaction capability (UX and
accessibility), maintainability, compatibility, flexibility, safety. The reference lists what to
check per area and depth, and which kit skill holds the detailed rules.

**The built-in reviews don't audit a codebase.** `/security-review` only sees a diff: the
changes on the current branch against `origin`, skipping existing issues. `/code-review` reviews
the current diff, a PR, a branch or a path, for correctness, so it works on a repo with a single
commit when you give it a folder. Neither audits a codebase on its own, and
`/security-review` deliberately excludes vulnerable dependencies, rate limiting, missing audit
logs, missing hardening and secrets on disk "if they are otherwise secured". So:

- **SHOULD** Read the code area by area yourself, guided by `references/areas.md`; for a large
  repo, delegate a wide search per area to the `scout` agent and long check runs to `checker`.
- **SHOULD** For security, read the shared checklist in `secure-development`
  (`../secure-development/references/checklists.md` from this folder), not only the table in
  `references/areas.md`; cite a source only after reading it.
- **SHOULD** Cover the areas `/security-review` excludes explicitly (the list in
  `references/areas.md`, Security).
- **SHOULD** at deep depth (**MAY** otherwise) Run `/code-review <path>` on the riskiest folders
  (auth, payments, data access) and fold its findings into the report: it hunts line-level logic
  bugs a read by area misses (measured: 5 new true findings in a services folder, ~$1).
- **MAY** Run `/security-review` on an open branch and fold its findings into the report.
- **MUST** `/code-review ultra` uploads the repository to a cloud sandbox: on a project with
  client, personal or financial data, ask the owner first.
- Model and effort for the review itself: the token-economy table (security review rows).

## 5. Report (`references/report.md`)

Profile and scope, a scorecard by area (status words, not numeric scores), findings, the
inventory and requirements tables, and the plan.

- **SHOULD** Each finding has severity (high, medium, low), area, the rule it breaks (kit MUST,
  ASVS ID, WCAG criterion...), evidence as `file:line` or a command and its output, the fix and
  its effort.
- **SHOULD** Report a finding only when you're confident it's real (> 80%) and can show the
  evidence. Suspicions go to a separate "to verify" list with what would confirm them. Severity
  inflation erodes trust: rate by impact and likelihood in this project, not in the abstract.
- Zero findings in an area is a valid result. It is not proof: say what was checked and how,
  because a clean automated review doesn't mean the code is secure.
- **MUST** Security findings don't go into a public repo, issue or PR before they're fixed.
  Keep the report in the user's private hub (`<project>/audit-<date>.md`), or in the repo only
  when it's private and the team wants it there.

## 6. Plan, then apply

A prioritized plan in phases, each one mergeable on its own: MUST breaks and high findings
first, then what unblocks the user's next goal (launch, scaling, handover), then the rest. Each
phase lists its findings, effort and how it will be verified. Nothing is applied until the user
approves a phase; changes then follow `implementation-discipline` (reuse, minimal diffs).

Sources, their versions and when each was last checked: `references/sources.md`.
