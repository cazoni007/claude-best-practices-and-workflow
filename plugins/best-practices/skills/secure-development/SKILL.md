---
name: secure-development
description: How to build features securely, in proportion to the project's risk - a light threat model per feature (the four questions, STRIDE), checklists for what is being added (login and sessions, permissions and multi-tenant data, input and output, business rules and money, webhooks, payments, file uploads, personal data, logging, security headers), preventive tools (secret scanning, dependency scanning, Dependabot, CI token permissions, pinned actions), the secure setup of a new project, and what to do when a secret leaks or a vulnerability is reported. Any stack. Use it whenever adding or changing login, sign-up, roles, payments, webhooks, uploads, an API endpoint or anything that stores personal data, when setting up a new project's repo or CI, when a secret was committed, or when someone asks "is this secure?" about code being written, even if they don't say "security". To audit a whole existing codebase, use project-audit.
---

# Secure development

Security is cheapest while a feature is being designed and written. This skill is for that
moment: before and while building. `project-audit` checks a codebase after the fact and is
read-only; the built-in `/security-review` checks a branch's diff once the change exists. The
three share one checklist, which lives here (`references/checklists.md`).

The failure modes are both ends: a contact form wrapped in bank-grade controls, and a payments
flow built with no threat model. Depth follows risk.

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts; a summary pointing to a reference takes its levels there.

## The flow

profile → threat model the feature → build with the checklist → verify → keep the tools running.

The flow follows NIST's Secure Software Development Framework (SSDF v1.1), used as vocabulary,
not certification: risk modeling (PW.1.1), well-secured components (PW.4), secure coding
(PW.5.1), review and testing (PW.7, PW.8), secure defaults (PW.9) and responding to
vulnerabilities (RV).

## 1. Profile

The project's risk sets the depth: light, standard or deep, and the OWASP ASVS level per area.
The classification lives in `project-audit` → `references/classify.md`; reuse it rather than
re-asking. If the project already has an audit report (the hub's `<project>/audit-<date>.md`),
its profile holds. A new feature can raise the depth: the first payment, the first identity
document, the first second organization sharing data. Say so when it does.

## 2. Threat model the feature (`references/threat-model.md`)

Four questions, a few minutes, written down in a few lines: what are we working on, what can
go wrong (STRIDE as the prompt list), what are we going to do about it, did we do a good enough
job.

- **SHOULD** at standard and deep depth: threat model any feature that adds an entry point,
  touches login, permissions, money, personal data, uploads, webhooks or another organization's
  data. At light depth, **MAY** (usually only the new form or the new third-party script).
- The result goes in the plan or the PR description: each threat → a control from the
  checklist, an accepted risk with its reason, or n/a. **MUST** In a public repo, unfixed threats
  don't go into issues or PRs (the same rule as `project-audit`'s findings).

## 3. Build with the checklist (`references/checklists.md`)

Open the checklist sections for the areas the feature touches, at the profile's depth. Each
section says where it applies, what to build, what never to do and how to test it.

- **SHOULD** Use what the project and its framework already provide (its auth middleware,
  validators, ORM, CSRF protection, the payment provider's SDK) before writing anything new:
  `implementation-discipline` (find what exists first).
- **MUST** Don't hand-roll cryptography, password hashing, session handling or webhook signature
  checks: use the framework's or a widely used library's implementation.
- **SHOULD** Read the framework's own security docs for the version in use rather than relying
  on memory: defaults change between versions.

## 4. Verify

- **SHOULD** Each control from the threat model has a test that would fail if the rule broke:
  user A can't read user B's record, a forged webhook gets 401, a replayed event doesn't credit
  twice, an amount sent by the client is ignored. Break the code once on purpose to prove the
  test catches it (the method's rule).
- **SHOULD** at deep depth (**MAY** otherwise) Run `/security-review` on the branch before
  merging (it needs a git `origin` remote and diffs the branch against it), and fold its findings
  into the work. Remember what it excludes by design: dependencies, rate limiting, audit logs,
  hardening (`project-audit` → `references/areas.md`, Security).
- Zero findings is a valid result, not proof: say what was checked.

## 5. Keep the tools running (`references/tools.md`)

Automated checks catch what people forget: secrets in commits, vulnerable dependencies, CI
tokens with too much access. The reference says what each tool does in plain words, the
commands, and which are free on private repos (several of GitHub's are paid there).

- **SHOULD** at every depth: a secret scan before commits or in CI, and the ecosystem's
  dependency audit in CI.
- **SHOULD** at standard and deep: Dependabot for dependencies and GitHub Actions; workflows
  declare `permissions:`; third-party actions pinned to a commit SHA.
- **SHOULD** Before installing or recommending a tool, check its README and latest release: tool
  facts in this skill are dated (`references/sources.md`) and a tool can be deprecated or
  replaced after the date. Name the tool's job first, then the tool, so the advice survives a
  replacement.

## A new project

When the repo is being created, set up once what is hard to add later (the commands are in
`references/tools.md`):

1. `.gitignore` covers env files before the first commit; an `.env.example` without values
   documents every variable (`web-project-standards` → `tooling.md`). The method's MUST on
   secrets applies from the first commit.
2. A secret scan as a pre-commit hook or in CI.
3. CI with `permissions:` declared, the dependency audit, and Dependabot.
4. The profile written down (depth and ASVS level), so the first feature with risk is threat
   modeled.

The rest of a new project's setup (tooling, tests, structure) is in `web-project-standards`.

## When a secret leaks or a vulnerability is reported

- **MUST** A secret that reached a commit, a log, a screenshot or a chat is exposed: revoke or
  rotate it first, at the provider. Removing it from the code or the history is not the fix.
- **MUST** Vulnerability details stay private until fixed: no public issue, PR or commit message
  that explains the hole before the release that closes it.
- **SHOULD** Fix the cause, then look for the same pattern elsewhere in the code (SSDF RV.3.3)
  and add a test for it.
- **MAY** On a public repo, a `SECURITY.md` saying how to report a vulnerability privately
  (SSDF RV.1.3: a disclosure policy).

## Model and effort

Security design (data model, payments, permissions) is judgment work: the token-economy table
(architecture or security design rows). Writing the code from an approved threat model fits a
cheaper model; the review someone will act on without checking does not.

Sources, their versions and when each was last checked: `references/sources.md`.
