# Security checklists by area

One checklist for building (this skill) and auditing (`project-audit` → `references/areas.md`
reads these same sections at the audit's depth). Each section says where it applies, what to
build, and how to test it. Depth names come from `project-audit` → `references/classify.md`.

Citations: OWASP ASVS 5.0 chapters in brackets, versioned IDs only where checked against the
standard (`v5.0.0-14.2.1`); OWASP Top 10:2025 (`A01:2025`); OWASP API Security Top 10 2023
(`API1:2023`). The OWASP cheat sheet named in each section has the detail; open it when building
that area. Don't copy ASVS text (CC BY-SA 4.0): cite the ID.

## Secrets and configuration [V13]

Applies: every depth.
- **MUST** Secrets only in git-ignored env files or the host's secret store; never in tracked
  files, client bundles, logs, CI or hosting config unless meant to be public (the method's
  MUST). An `.env.example` without values documents them.
- **MUST** A secret ever committed is exposed: rotate it (`SKILL.md`, "When a secret leaks").
- **SHOULD** Separate secrets per environment; the production ones only where production runs.
- **SHOULD** Debug mode and verbose errors off in production; error pages without stack traces
  [A02:2025].
- Test: the secret scan in `tools.md` passes on the working tree and the history.
- Detail: Secrets Management Cheat Sheet.

## Authentication and sessions [V6, V7]

Applies: standard and deep (any project with accounts).
- **MUST** Login, password storage, OTP and session handling come from the framework or a
  widely used library or provider, not hand-rolled. Passwords are hashed with a password-hashing
  algorithm from the Password Storage Cheat Sheet; never stored plain or with a general-purpose
  hash (MD5 is disallowed outright: `v5.0.0-11.4.1`).
- **MUST** Every protected route and endpoint checks the session on the server.
- **SHOULD** Session cookies `HttpOnly`, `Secure`, `SameSite`; logout and expiry invalidate the
  session on the server.
- **SHOULD** Self-contained tokens (JWT) are verified by signature before their contents are
  trusted (`v5.0.0-9.1.1`, L1).
- **SHOULD** Rate limiting on login, sign-up, password reset, OTP and costly endpoints
  (`API4:2023` Unrestricted Resource Consumption).
- **SHOULD** Forms that change state with cookie sessions are protected against CSRF (the
  framework's protection; Cross-Site Request Forgery Prevention Cheat Sheet).
- Test: a protected endpoint without a session returns 401; after logout the old session fails.
- Detail: Authentication and Session Management Cheat Sheets.

## Authorization and multi-tenancy [V8; A01:2025]

Applies: standard and deep.
- **MUST** Checked on the server for every request **and every object**: user A can't read or
  change user B's record by changing an ID in the URL or the body (`API1:2023` Broken Object
  Level Authorization). Hiding a button is not authorization.
- **MUST** With several organizations: the tenant comes from the server-verified identity and
  membership; a tenant ID sent by the client is a selector, never proof. Every query, cache key
  and storage path is scoped by tenant (Multi-Tenant Security Cheat Sheet).
- **SHOULD** Admin and staff actions checked by role on the server (`API5:2023` Broken Function
  Level Authorization); responses don't return fields the user may not see or change
  (`API3:2023` Broken Object Property Level Authorization).
- **SHOULD** at deep depth: database-level isolation (row-level security or separate databases)
  as a second line, not the only one.
- Test: user A's session against user B's record → 403 or 404, and the record unchanged; the
  same for tenant A against tenant B. Write these as automated tests (Authorization Testing
  Automation Cheat Sheet).

## Input and output [V1, V2; A05:2025]

Applies: every depth where there's input.
- **MUST** Queries parameterized or through the ORM; no SQL or shell commands built from
  strings with user input (SQL Injection Prevention Cheat Sheet).
- **MUST** Output encoded by the framework; no raw HTML from users (`innerHTML`,
  `dangerouslySetInnerHTML`, `[innerHTML]`, `@Html.Raw`) unless sanitized by a maintained
  library.
- **SHOULD** Input validated on the server against an allow-list schema (type, length, range);
  client-side validation is for usability only (Input Validation Cheat Sheet).
- **SHOULD** When the server fetches a URL the user supplied, allow only known hosts and block
  private addresses (Server Side Request Forgery Prevention Cheat Sheet; `API7:2023`).
- Test: a payload with a quote, a script tag and an oversized field is rejected or stored inert.

## Business logic and money [V2]

Applies: standard; every item at deep depth when money, stock or bookings are involved.
- **MUST** Prices, totals, discounts, quantities and states are computed or checked on the
  server; values sent by the client are never trusted.
- **SHOULD** Multi-step flows can't be skipped or reordered (`v5.0.0-2.3.1`): a state machine on
  the server decides what step comes next.
- **SHOULD** Limited resources (the last unit, a time slot, a balance) are protected against two
  requests racing, with locking or a transaction (`v5.0.0-2.3.4`).
- **SHOULD** Operations that move money are idempotent: a retried request with the same key
  returns the first result instead of repeating it (the `Idempotency-Key` header pattern, used
  by payment providers; the IETF draft defining it is not an RFC yet).
- Test: two concurrent purchases of the last unit → one succeeds; a request with a changed price
  is rejected or recalculated.
- Detail: Business Logic Security Cheat Sheet; `API6:2023` Unrestricted Access to Sensitive
  Business Flows.

## Webhooks

Applies: when the project receives webhooks; deep depth when they move money or change access.
ASVS 5.0 has no requirement on webhooks (only `v5.0.0-4.1.5`, L3, per-message signatures for
highly sensitive requests); the source is OWASP's Webhook Security Cheat Sheet plus the
provider's docs.
- **MUST** Verify the signature on every delivery, over the **raw** body (before any JSON
  parsing changes it), with the provider's SDK or a constant-time comparison; reject with 401
  without saying why.
- **MUST** Idempotent handling: store processed event IDs and skip repeats (providers retry, and
  may send the same event more than once); return 200 for an authenticated duplicate.
- **SHOULD** Reject deliveries whose timestamp is outside a tolerance window (replay protection).
  The cheat sheet cites five minutes as the default of a major provider's libraries; use the
  provider's SDK, which applies its own.
- **SHOULD** Don't assume order: providers don't guarantee it; read the object's current state
  from the provider when order matters.
- **SHOULD** Return 2xx only after the event is safely queued or processed; heavy work goes to a
  queue so the handler answers fast. A maximum body size and a strict schema: a valid signature
  doesn't make the content safe.
- **SHOULD** Once the signature is valid, a business outcome a retry can't change (the amount
  doesn't match, the order is cancelled or unknown) is not a delivery failure: record it, alert
  someone, and answer 2xx. Providers count any 4xx as a failed delivery and retry it (Stripe: up
  to three days in live mode), so the same event keeps coming back and the real problem waits in
  a retry log. Keep 4xx for what the request itself got wrong: malformed (400), bad signature
  (401).
- **SHOULD** One secret per webhook endpoint, rotated with an overlap where both secrets are
  accepted; IP allowlisting only as an extra layer.
- **SHOULD** Log the event ID, type and result; never the body, the secret or the signature
  header. Alert on a spike of signature failures.
- When the project **sends** webhooks: https only, block private addresses at connection time,
  no redirects (the cheat sheet's publisher section).
- Test: a bad signature → 401 and nothing changes; the same event twice → processed once; an old
  timestamp → rejected; a signed event whose amount differs from the order → 2xx, the order
  unchanged, an alert recorded.

## Payments

Applies: deep. PCI DSS scope (redirect, embedded form, own form) is decided in `project-audit` →
`references/classify.md`; this section is about the integration code.
- **MUST** Use the provider's hosted page or embedded form; card numbers never touch the
  project's server, logs or database.
- **MUST** Before fulfilling, confirm the payment server to server (the provider's API or a
  verified webhook) and match amount, currency and order ID with the stored order.
- **MUST** The browser's return or redirect parameters are not proof of payment: they can be
  changed by the user.
- **SHOULD** Each order is fulfilled once, however many callbacks arrive (see Webhooks); late or
  retried notifications are verified and reconciled with the order's current state, not dropped.
- **SHOULD** A periodic reconciliation compares the provider's records with the project's orders
  and alerts on mismatches (an order "paid" without a confirmed payment, a payment without an
  order).
- Test: a return URL with `status=paid` but no confirmed payment → the order stays unpaid.
- Detail: Third Party Payment Gateway Integration Cheat Sheet.

## File uploads [V5]

Applies: when there are uploads.
- **MUST** Only authorized users upload; type checked on the server by an allow-list of
  extensions plus the real content (not the client's `Content-Type`); size capped.
- **MUST** Stored privately (a private bucket or outside the web root), under a name the server
  generates; never served as executable content from the app's origin.
- **SHOULD** Images re-encoded; files that other users will open scanned when the risk warrants
  it.
- **MUST** Photos of minors only with parents' consent; sensitive data never in file names or
  public IDs (the method's MUSTs).
- Test: an `.html` or `.svg` renamed to `.jpg` is rejected or served inert; another user's file
  URL returns 403 or 404.
- Detail: File Upload Cheat Sheet.

## Personal data [V14]

Applies: every depth.
- **MUST** Sensitive data never in URLs or query strings (`v5.0.0-14.2.1`, L1) and never in file
  names or public IDs (the method's MUST).
- **SHOULD** Collect only what the feature needs; decide who can see it and how long it's kept;
  a way to delete a person's data on request.
- **SHOULD** Logs don't carry personal data beyond an ID.
- The law that applies depends on where the users are: `project-audit` → `references/classify.md`.

## Logging and errors [V16; A09:2025, A10:2025]

Applies: standard and deep.
- **SHOULD** Security events are logged: failed logins, permission denials, signature failures,
  payment mismatches; someone gets an alert or reads them.
- **SHOULD** Errors are handled; on failure the code denies (fails closed), never allows.
- **SHOULD** No secrets, tokens, full request bodies or personal data in logs.
- Detail: Logging and Error Handling Cheat Sheets.

## Frontend and transport hardening [V3, V12]

Applies: every depth.
- **SHOULD** HTTPS only, with HSTS; security headers: `Content-Security-Policy`
  (`v5.0.0-3.4.3`, L2), `X-Content-Type-Options: nosniff`, frame protection.
- **SHOULD** CORS limited to known origins; never `*` with credentials.
- **SHOULD** Third-party scripts kept to the ones needed; on a page with an embedded payment form
  they are inventoried (PCI scope: `classify.md`).
- Detail: HTTP Headers and Content Security Policy Cheat Sheets.

## Dependencies and supply chain [A03:2025; SSDF PW.4]

Applies: every depth for the audit in CI; standard and deep for the rest.
- **SHOULD** A lockfile committed; no dependency from an unpinned URL or a personal fork.
- **SHOULD** The ecosystem's audit in CI; high and critical issues that reach production code
  fixed or explained.
- **SHOULD** Dependabot (or an equivalent) keeps dependencies and CI actions updated.
- **SHOULD** CI hardened: `permissions:` declared, third-party actions pinned to a commit SHA,
  MFA on the source-control accounts, reviews before merge on team repos.
- Tools and commands: `tools.md`. Detail: Software Supply Chain Security, Vulnerable Dependency
  Management and NPM Security Cheat Sheets.
