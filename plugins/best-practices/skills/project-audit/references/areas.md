# Audit by area

Areas follow ISO/IEC 25010:2023's quality characteristics, used as a checklist and vocabulary,
not as certification. The names come from arc42's summary of the standard (a secondary source:
the standard is paywalled and ISO's preview pages refused automated reads on 2026-11-24). Check an area at the depth from `classify.md`: light checks only the light
column, standard adds its column, deep adds all. Skip an area that doesn't apply and say why in
the scorecard ("n/a: no accounts").

Detailed rules live in other skills; this file says what to look at and where the rule is.

## Security

The checklist lives in `secure-development` → `references/checklists.md`, one copy for building
and auditing: each section says where it applies, what should be there and how to test it. The
tools and their commands are in its `references/tools.md`.

- **SHOULD** Open the checklist now: `../../secure-development/references/checklists.md` from
  this file. Read the sections the table below marks for the profile's depth; this table alone
  only says where to look.
- **SHOULD** Cite a kit checklist, an ASVS ID or a cheat sheet only after reading it in this
  session; otherwise name the rule in plain words without a source.

**†** marks what the built-in `/security-review` excludes by design or can't see (it reads only
the branch's diff): check it yourself.

| Checklist section | Depth | What the audit adds |
|---|---|---|
| Secrets and configuration | all | **†** Secrets ever committed. Without installing anything: `git ls-files` for `.env*` (an `.env.example` without values is fine), search tracked files for key patterns, and `git log --all --diff-filter=A --name-only --format=` for env or key files ever added. A secret scanner (`tools.md`) only once the plan allows installs. A secret ever committed is exposed: rotating it is the fix. CI `permissions:` missing is low unless a workflow with write access runs code from pull requests. |
| Dependencies and supply chain | standard, deep | **†** All of it: the ecosystem's audit (read-only, nothing to install; osv-scanner only once the plan allows installs); report high and critical issues that reach production code. |
| Authentication and sessions | standard, deep | **†** Rate limiting on login, sign-up, password reset, OTP. |
| Authorization and multi-tenancy | standard, deep | Try the ID swap where it can run safely (a local or test environment): user A's session against user B's record. |
| Input and output | all, where there's input | |
| Business logic and money | standard; deep with money | Rate a flaw that can cause financial harm high (Safety, below). |
| Webhooks | when it receives them; deep with money | |
| Payments | deep | PCI DSS scope: `classify.md`. |
| File uploads | when there are uploads | |
| Personal data | all | The law of the users' countries: `classify.md`. |
| Logging and errors | standard, deep | **†** Security events logged and someone would notice them. |
| Frontend and transport hardening | all | **†** Security headers and CORS. |

## Reliability

- Light: forms and external calls fail with a message, not a blank page.
- Standard: data is persisted (not in memory) wherever losing it matters; external calls have
  timeouts and handled errors; migrations are versioned.
- Deep: backups exist **and** a restore was tested; retries are safe (idempotent); what
  happens when the payment or identity provider is down is defined.
- The rules for errors, state changes, migrations, observability and backups:
  `app-architecture` (sections 2, 4, 5, 8, 9).

## Performance

- Sites: Core Web Vitals on a phone (thresholds in `ux-ui-design` → `principles.md`), image
  weight and format, fonts. Measure with Lighthouse or real field data, don't guess.
- Apps, standard: no N+1 queries on lists, pagination on lists that grow (over a unique order:
  `app-architecture`, section 3), indexes on hot queries.
- Deep: a load test only when the stage is scaling.

## Interaction capability (UX and accessibility)

- All depths: WCAG 2.2 AA is the floor; the checklist is `ux-ui-design` → `accessibility.md`,
  with an axe run plus a manual keyboard pass. Look at it on a real phone viewport.
- Standard and deep: forms (labels, errors in text, autocomplete), empty, loading and error
  states, and the main flows reviewed against `ux-ui-design`.

## Maintainability

- All depths: lint, type check, tests and build pass (delegate long runs to `checker`);
  README says how to run it.
- Standard: tests cover the core flows; one structure followed consistently; duplication on the
  main source folders with jscpd (`implementation-discipline`).
- Deep: the money, identity and permission paths have tests that would fail if the rule broke.
- Backend tests (the real database engine, authorization through the HTTP pipeline) and light
  docs (C4, ADRs): `app-architecture`, sections 6 and 10.

## Functional suitability

The requirements table (SKILL.md step 3). Standard: every core flow implemented. Deep: every
core flow also tested end to end.

## Compatibility

Integrations keep third-party contracts (field names, webhook versions); browser and device
targets are declared and match what the CSS and build use (`web-project-standards`). The
project's own API keeps its contract for its clients (`app-architecture`, sections 2 and 3).

## Flexibility

Configuration comes from environment variables; the build is reproducible (lockfile, pinned
runtime version); deploying is written down (CI/CD and plan limits: `app-architecture`,
section 7). Scalability only when the stage is scaling.

## Safety

Usually covered by security and data protection; check the kit's MUSTs on photos of minors
and sensitive data. Deep: if a failure can cause financial harm (a double charge, money sent
to the wrong account), rate those findings high even when they aren't security bugs.
