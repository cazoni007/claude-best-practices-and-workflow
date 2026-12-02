# A light threat model per feature

Threat modeling means looking at what you're about to build and asking how it could be abused,
early enough that the answer changes the design. The Threat Modeling Manifesto frames it as four
questions (verbatim, CC BY 4.0):

1. What are we working on?
2. What can go wrong?
3. What are we going to do about it?
4. Did we do a good enough job?

OWASP's Threat Modeling Cheat Sheet maps its four steps to those questions (decomposition,
threat identification and ranking, mitigations, review and validation) and recommends doing it
early, in design, and keeping it updated with the system. **Neither source gives a version for
a solo developer or a small team working feature by feature; the steps below are the kit's
adaptation**, sized so a feature's model fits in a plan or a PR description.

## When

| Depth | Threat model |
|---|---|
| Light | **MAY**: a new form, a new third-party script, or the first time data is stored |
| Standard | **SHOULD**: any feature that adds an entry point (route, endpoint, form, webhook) or touches login, permissions, personal data or uploads |
| Deep | **SHOULD**: every feature in the money, identity and permission flows, reviewed again before merge |

## 1. What are we working on? (3-5 lines)

- The feature in one sentence.
- Its **entry points**: routes, endpoints, forms, webhooks, files, scheduled jobs.
- The **data** it reads or writes, and how sensitive it is.
- Its **trust boundaries**: where data crosses from a less trusted side to a more trusted one
  (browser → server, payment provider → webhook handler, one tenant → the shared database, an
  uploaded file → storage). Threats live at these crossings.

A sketch or a list is enough. The Manifesto warns against "Perfect Representation": a precise
diagram is not the goal, a shared understanding is.

## 2. What can go wrong? (STRIDE at each boundary)

STRIDE is Microsoft's list of six threat types; each breaks one security property (OWASP's
mapping). Use it as prompts, not as a form to fill:

| Threat | Breaks | Questions for a web feature |
|---|---|---|
| **S**poofing | authentication | Can someone act as another user, or send a request that looks like it comes from the payment provider? |
| **T**ampering | integrity | Can the client change a price, a quantity, a status, a tenant ID or another user's ID in the request? |
| **R**epudiation | accounting | If a user denies doing something (a payment, a deletion), is there a record that shows it? |
| **I**nformation disclosure | confidentiality | Can the response, an error, a log, a URL or a file link expose someone else's data? |
| **D**enial of service | availability | Can one client exhaust it (no rate limit, unbounded upload, an expensive query on demand)? |
| **E**levation of privilege | authorization | Can a normal user reach an admin action, or one organization reach another's data? |

Two kinds of problem STRIDE doesn't prompt for well; ask them too:
- **Business logic abuse**: skipping a step (paying after shipping), repeating a step (applying
  a coupon twice, a webhook processed twice), racing two requests for the last unit.
- **Privacy**: is this data needed at all, who can see it, how long is it kept.

## 3. What are we going to do about it?

Each threat gets one answer:
- a **control**: a line from `checklists.md`, named so it can be tested;
- an **accepted risk**, with the reason and who accepted it (the user or the client decides,
  not Claude);
- **n/a**, with why (for example "no accounts in this feature").

## 4. Did we do a good enough job?

- Every control has a test or a check (`SKILL.md`, step 4).
- Someone who knows the domain looked at it: the Manifesto's "Hero Threat Modeler" anti-pattern
  is one person modeling alone. For a solo developer, that's the user or the client reading the
  list, not only Claude.
- Revisit it when the feature changes. A model written once and never touched again is a
  snapshot, which the Manifesto values less than continuous refinement.

## Where it goes

A short table in the plan or the PR description:

| Boundary | Threat | Answer | Test |
|---|---|---|---|

**MUST** In a public repo, threats that are not yet fixed stay out of public issues, PRs and
commit messages; keep them in the private hub until the fix ships.

## Example: a payment confirmation webhook (acme-shop)

1. *Working on:* the provider calls `POST /webhooks/payments` when a payment succeeds; the
   handler marks the order paid and sends the receipt. Boundary: provider → handler. Data: order
   ID, amount, payment status.
2. *What can go wrong:* a forged call marks an unpaid order as paid (S); the amount in the call
   differs from the order total (T); the provider retries and the order is fulfilled twice
   (business logic); a call replayed days later (S); errors in the handler leak the payload into
   logs (I).
3. *Answers:* verify the signature on the raw body with the provider's SDK; compare the amount
   and currency with the stored order total; store processed event IDs and skip repeats; reject
   timestamps outside the tolerance; log the event ID and type, never the body or the signature
   header (all in `checklists.md`, Webhooks and Payments).
4. *Tests:* a request with a bad signature gets 401 and changes nothing; the same event sent
   twice fulfills once; an event whose amount differs from the order isn't applied, gets 2xx (so
   the provider stops retrying) and raises an alert.
