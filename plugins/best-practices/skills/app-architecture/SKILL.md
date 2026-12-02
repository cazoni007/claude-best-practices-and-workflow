---
name: app-architecture
description: How to plan and build an app's backend and API in proportion to the project - checks before changing an API (follow each failure to the status code the client gets, each state change from every state, every caller), errors as problem details (RFC 9457) and status codes, pagination and breaking changes, OpenAPI, database migrations (EF Core), integration tests on the real database and through the HTTP pipeline, CI/CD gates and what each GitHub plan allows, OpenTelemetry and alerts, backups with restore tests, light docs (C4, ADRs) and the setup of a new backend. Any stack, with current .NET details. Use it whenever planning or proposing how to build a feature, endpoint, backend or new app ("plan how you'd do it in this repo", "propose the architecture", in any language), changing an endpoint, its errors or its lists, adding a state change (cancel, approve, refund), a migration, integration tests, deploys, monitoring or backups, even if they don't say "architecture".
---

# App architecture

Plans for a backend usually get the big shape right: one deployable before microservices, the
module's existing pattern, authorization and money flows. What they miss is narrower: what the
client really gets when something fails, a state change applied twice, a list that can't be
paginated later without breaking clients, migration and test details that changed in recent
framework versions, and operational limits (plan gates, backups). This skill holds those. In the
kit's baseline (six planning runs, on an existing codebase and on a new MVP), the big shape held
every time and these points were missed or half covered.

Other jobs live elsewhere: security controls and the threat model in `secure-development`;
auditing an existing codebase in `project-audit` (its areas point here); reuse and small diffs in
`implementation-discipline`; the front end in `web-project-standards`.

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts.

## Depth

Use the project's depth from `project-audit` → `references/classify.md` (light, standard, deep);
don't re-ask. A light project (a site without accounts) uses little of this skill: the error
lines if it has an API, backups if it has a database. Each section says when it applies.

- **SHOULD** Framework facts here are dated (`references/sources.md`): read the framework's docs
  for the version in use before relying on one, and use the equivalent on another stack.

## 1. Before planning a change to an API

Read the code first; the plan cites what it found with `file:line`.

- **SHOULD** Follow each failure to the response. For every way the operation can fail (not
  found, not the user's, wrong state, invalid input, a dependency down), trace it from where it's
  raised to the status and body the client gets: exception middleware and filters, pipeline
  behaviors and decorators, and catch-alls that turn every failure into the same 500 or `false`.
  Say what the client gets today before proposing what it should get.
- **SHOULD** Check each state change from every state in the code, not in a diagram (section 4).
- **SHOULD** List every caller of what changes: the web app, mobile apps (installed versions
  can't all be updated at once), other services, and the system's own event handlers and jobs. A
  changed status code, field or default reaches all of them (sections 2 and 3).

## 2. Errors

Any project with an API.

- **SHOULD** One error format across the API. By default, problem details (RFC 9457, which
  obsoleted RFC 7807 in 2023: cite 9457), with `type`, `title`, `status`, `detail`, `instance`.
  In ASP.NET Core: `AddProblemDetails()` with `UseExceptionHandler()` and `UseStatusCodePages()`;
  expected business failures return `TypedResults.Problem` or `TypedResults.ValidationProblem`
  (with a `Results<...>` return type) instead of throwing. A project that already has its own
  format keeps it (Azure's API guidelines, for one, use an `error` object): one format beats the
  standard.
- **SHOULD** Map each expected failure to its status (RFC 9110):

  | Failure | Status |
  |---|---|
  | Malformed request, failed validation | 400 (ASP.NET Core's default, also with .NET 10's `AddValidation()`); 422 only where the project already uses it for well-formed but unprocessable requests |
  | No valid credentials | 401 |
  | Signed in but not allowed | 403, or 404 to hide that the record exists (another user's or tenant's) |
  | Not found | 404 |
  | The current state forbids it and the user could fix it and retry (cancel a shipped order) | 409 |
  | Unexpected | 500, with no internals in the body ("avoid making implementation details such as a stack dump available", RFC 9457); the details go to the logs |

- A business failure is not a 5xx: that class means the server "is aware that it has erred or is
  incapable of performing the requested method" (RFC 9110 §15.6). A 500 for a wrong state also
  makes alerts on the 5xx rate fire on users' mistakes (section 8).
- **SHOULD** Treat changing an existing status code as a contract change: usually compatible for
  clients that treat any non-2xx as a failure, not for one that branches on the old code (a retry
  on 5xx, a test asserting 500). Check the callers from section 1 and update the tests in the
  same change.
- ASP.NET Core 11 changed one path: `UseExceptionHandler` keeps the 4xx status of a
  `BadHttpRequestException`, which became a 500 in 10 and earlier unless handled. Check the
  version before saying what a failure returns.

## 3. Contract: lists, fields, documentation

Any project with an API.

- **SHOULD** Paginate every list that can grow, from its first version: adding pagination to an
  existing endpoint is a breaking change (Google AIP-158, Azure API guidelines).
- **SHOULD** Page over a unique order: end the sort with a unique key
  (`OrderBy(o => o.Date).ThenBy(o => o.Id)`). Relational databases apply no order by default,
  even on the primary key, and without a unique order pages repeat or skip rows (EF Core
  pagination docs, PostgreSQL's `LIMIT` docs).
- **MAY** at deep depth or for large lists: keyset pagination, the EF Core docs' recommended
  alternative to offset (a large offset still computes the skipped rows, and concurrent writes
  shift the pages). Page tokens given to clients are opaque; base64 of a readable value isn't
  (AIP-158).
- **SHOULD** Never add a required field to an existing request: add it as optional with a
  default, or in a new version or endpoint (AIP-180: new required fields "must not" be added;
  changing a default is breaking; a rename is a removal plus an addition). Old mobile app versions
  are the usual victims.
- **SHOULD** In ASP.NET Core, generate the OpenAPI document with the built-in
  `Microsoft.AspNetCore.OpenApi`, which the web API template uses since .NET 9 (not Swashbuckle),
  unless the project already uses another generator, and map it only in Development, as the
  template does
  "to minimize the risk of exposing sensitive information"; publishing it is a deliberate choice.
  The default document is OpenAPI 3.1 on .NET 10 and 3.2 on .NET 11: each upgrade moves
  Microsoft.OpenApi to a new major version and can break document transformers.

## 4. State changes

Standard and deep.

- **SHOULD** Check each operation that changes a state (cancel, approve, ship, refund) from every
  state, including the one it leads to: what does cancelling a cancelled order do? Decide per
  operation: a no-op that returns the current state, or a 409. Never a second side effect (a
  second refund, event or email). One test per decision.
- PUT and DELETE are idempotent by definition (RFC 9110 §9.2.2), so a request "can be repeated
  automatically if a communication failure occurs before the client is able to read the server's
  response". A PUT that does something twice when repeated breaks that promise.
- **SHOULD** Record who changed the state and when, and the reason when the user gives one (on
  the record or in a history table): support and disputes need it. Payment events and webhooks
  (idempotency, replays): `secure-development`.

## 5. Database migrations

Any project with a relational database. EF Core details from its current docs; for another ORM,
read its docs for the version in use.

- **SHOULD** Review each generated migration before applying it: a rename can come out as a drop
  plus an add, which loses the column's data.
- **SHOULD** Choose how migrations reach production by depth, and keep the project's current way
  unless the depth calls for a change (propose it apart):
  - simple deploys (light, small standard): applying them at startup with `Migrate()` "can be
    acceptable for applications that prefer simple deployment"; the docs set no instance limit,
    since EF Core 9's database-wide lock keeps several instances from migrating at once;
  - several instances, or deep depth: a separate step, "preferred when review, least-privilege
    credentials, coordinated rollout, or high availability is important". A migration bundle
    (`dotnet ef migrations bundle`) runs once as a job, not from each replica's entrypoint; a SQL
    script (`dotnet ef migrations script --idempotent`) when someone must review it. The deploy
    identity can change the schema; the app's identity can't.
- **SHOULD** CI runs `dotnet ef migrations has-pending-model-changes`, which fails when the model
  changed without a migration. Since EF Core 9, `Migrate()` throws on pending model changes, so
  without the check a forgotten migration fails at deploy time (at startup, where migrations run
  there).
- **SHOULD** When old and new code run against the same schema at once (several instances,
  zero-downtime deploys), split a breaking schema change into expand, migrate, contract (Fowler,
  ParallelChange): add the new column, deploy code that writes both, backfill, drop the old one
  in a later release. A single instance stopped during the deploy never runs old and new code
  at once, so it doesn't need the split.
- Traps (EF Core docs): don't call `EnsureCreated()` before `Migrate()`; SQLite can't generate
  idempotent scripts.

## 6. Tests

Standard and deep.

- **SHOULD** Test data access on the production database engine: the project's existing fixture,
  or Testcontainers (a throwaway database in Docker). EF Core's docs discourage the in-memory
  provider ("only supported for legacy applications") and say speed is "almost never" the reason
  for a fake. Trap: the ASP.NET Core integration-test page calls SQLite "the recommended choice
  for in-memory testing"; another engine can pass what production fails, so follow the EF Core
  page.
- **SHOULD** Test authorization through the HTTP pipeline: `WebApplicationFactory` (package
  `Microsoft.AspNetCore.Mvc.Testing`) sends real requests through authentication, middleware and
  policies. A test that calls an endpoint method or a handler directly never runs the
  authorization declared on the endpoint (`[Authorize]`, `RequireAuthorization`), so it passes
  with the policy missing.
- **SHOULD** Give the test authentication handler the claims each policy checks. Microsoft's
  sample handler issues only a name claim: a role- or claim-based policy then denies the test
  user, so the allowed path can't be tested, and a 403 test can pass because of the missing claim
  rather than the rule it means to check (ownership, say). One test user per role, and break the
  rule once to prove its test fails (the method's rule).

## 7. CI/CD and environments

Standard and deep. The security side of CI (token permissions, pinned actions, secret and
dependency scans) is in `secure-development`.

- **SHOULD** CI builds and runs the tests (with Docker if they use Testcontainers) and the
  pending-model check (section 5) on every pull request.
- **SHOULD** Before proposing a deployment gate on a private repo, check the GitHub plan: on Free,
  Pro and Team, environment required reviewers work only on public repos, and on Free so do
  environment secrets. Without them, a manual approval is a manual deploy workflow
  (`workflow_dispatch`: the workflow file must be on the default branch, and running it needs
  write access to the repo) with repository secrets. Protected branches on a private repo need
  GitHub Pro or Team (GitHub's plans page lists them there, not under Free); rulesets' availability by plan
  wasn't confirmed: check before relying on them.

## 8. Observability

- **SHOULD** at standard and deep: OpenTelemetry for logs, metrics and traces, all three stable in
  the .NET SDK. .NET code keeps its own APIs (`ILogger`, `Meter`, `ActivitySource`) and
  OpenTelemetry exports them over OTLP. The easiest setup, per Microsoft, is the Aspire Service
  Defaults project "even if not using the rest of Aspire" (it adds `/health` and `/alive`). The
  profiles signal is alpha: not for critical production.
- **SHOULD** Alert on symptoms users feel (errors, latency, traffic, saturation: the four golden
  signals), and page someone only when they must act ("Every page should be actionable", Google
  SRE). Causes (CPU, a queue's length) belong on dashboards.
- **SHOULD** at deep, **MAY** at standard: a few SLOs on what users need (an order goes through, a
  page answers in time), not set from current performance and never 100% (Google SRE).
- **MAY** at light: the host's logs and an uptime check, the smallest white-box and black-box
  pair (Google SRE: black-box monitoring is "symptom-oriented", "The system isn't working
  correctly, right now").
- What to log, and what never to log: `secure-development` (Logging and errors).

## 9. Backups

Wherever losing data matters: standard and deep, and a light site's database or CMS.

- **SHOULD** Keep a copy outside the provider account. Managed point-in-time restore lives with
  the database: on Azure SQL, for one, automatic backups can't be downloaded, and deleting the
  server deletes its databases (vendor docs). So it alone isn't 3-2-1 (three copies, two media,
  one offsite: US-CERT). Export an encrypted copy to storage the app's credentials can't delete
  (CISA: offline, encrypted backups). Uploaded files need the same as the database.
- **SHOULD** Agree RPO and RTO with the owner in plain words: "how much recent data can you
  afford to lose?" and "how long can the app be down?" (NIST SP 800-34's definitions). They set
  how often to back up and how fast a restore must be.
- **SHOULD** Test a restore before launch, and on a schedule at deep depth: NIST CSF 2.0 PR.DS-11
  ("Backups of data are created, protected, maintained, and tested"); CISA: "regularly test the
  availability and integrity of backups". A backup never restored is unverified.

## 10. Light documentation

- **SHOULD** at standard and deep: two C4 diagrams, system context and containers, "sufficient for
  most software development teams" (c4model.com). **MAY** Keep them as text in the repo (Mermaid
  or similar), so they change with the code.
- **SHOULD** An ADR only for a choice that affects the structure or key quality attributes, or is
  hard to reverse (Azure Well-Architected): the database, hosting, the auth or payment provider,
  module boundaries; not one per library. One or two pages (Nygard): context, decision and
  consequences, plus the options considered (MADR 4.0.0). Append-only: a changed decision is a new
  ADR that supersedes the old one. A usual place: `docs/adr/NNNN-title.md`.

## A new project

Decide once what is expensive to change later; the rest grows with the project.

1. The profile and depth (`project-audit` → `references/classify.md`) and the security setup
   (`secure-development` → "A new project").
2. One deployable split into modules, unless the system is too complex to manage as one (Fowler:
   MonolithFirst, MicroservicePremium). On .NET, a supported version: .NET 10 (LTS) or .NET 11
   (STS, now 24 months); both are supported until 2028-11-14, and .NET 8 and 9 ended on
   2026-11-10.
3. From the first endpoint: the error format and status map (section 2), pagination on lists and
   the OpenAPI document in Development only (section 3).
4. From the first table: how migrations deploy, and the CI check (section 5).
5. From the first test: the real engine, `WebApplicationFactory` and a test handler with roles
   (section 6).
6. CI, and the deploy gates the plan allows (section 7).
7. Before the first real user data: backups outside the provider account, RPO and RTO, a restore
   test (section 9).
8. OpenTelemetry through the service defaults (section 8); the two C4 diagrams and the first ADRs
   (section 10).

The front end's setup is in `web-project-standards`.

## Model and effort

Architecture design that is critical and hard to undo (the data model, payments) is the
token-economy table's architecture design row: stay on the strong model. Building an approved
plan fits a cheaper one.

Sources, their versions and when each was last checked: `references/sources.md`.
