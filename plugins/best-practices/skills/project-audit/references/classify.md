# Classify the project → depth and ASVS level

## The five questions

Infer from the repo first (routes, models, env variables, dependencies, CI, commit history);
ask only what the code can't tell.

| Question | Look for | Values |
|---|---|---|
| What is it? | framework, routes, README | static site / content site with forms / web app / API / marketplace or platform |
| What data does it handle? | models, forms, env names (`STRIPE_`, `KYC`), uploads | public content only / contact data / accounts and personal data / payments, identity documents, health, minors, financial |
| Who uses it? | auth code, roles, tenant IDs | anonymous visitors / users with accounts / several organizations sharing it / staff only |
| Stage? | deploy config, commit history, users today | prototype or MVP / live / scaling or about to launch |
| Team? | contributors, CI, reviews | solo / small team / team with reviews and CI |

A question for the user, when needed, in plain words and their language: "Does the app store
people's data (names, documents, payments)? Who uses it today, and when do you plan to launch?"

## Depth

Pick by the highest-risk answer, not the average: one payments flow makes the whole project deep
in the areas it touches.

| Depth | Typical profile | Security (OWASP ASVS 5.0) | The other areas |
|---|---|---|---|
| **Light** | static or content site, contact form, no accounts | the kit's MUSTs, the chapters that apply to any site (V3 Web Frontend, V12 Secure Communication, V13 Configuration, V14 Data Protection) at L1 | accessibility (WCAG 2.2 AA), performance, the kit's web standards |
| **Standard** | app with accounts or personal data, live or about to launch | L1 across the chapters that apply; L2 on authentication, sessions, authorization and data protection (V6, V7, V8, V14) | every area, checklists at standard depth |
| **Deep** | payments, identity checks, health or financial data, several organizations sharing data | L2 across the chapters that apply; L3 on the money and identity flows | every area at deep depth, plus requirements traced to tests |

Why this mapping:
- ASVS doesn't prescribe a level: each organization picks one from its risk. Its own text says
  L1 holds "the minimum requirements", "most applications should be striving" for L2, and L3 is
  for the highest assurance (a bank "may have difficulty justifying anything less than Level 3";
  an early-stage startup may focus on L1). It also advises starting at L1 and moving up by risk.
- So the light depth uses L1 only where it applies (a site without accounts has no session or
  authorization chapters to check), and the deep one doesn't jump to L3 everywhere.
- A prototype with real personal data is not "light" because it's early: the data sets the
  depth. The stage changes the plan's order (what blocks the launch first), not the findings.

Cite ASVS requirements by versioned ID (`v5.0.0-14.2.1`) and chapter name; don't copy their
text (the standard is CC BY-SA 4.0, and the IDs are what lets someone look them up).

## Standards by profile

Every audit uses three: ISO/IEC 25010 (the areas), OWASP ASVS (the security level above) and
WCAG 2.2 AA (the accessibility floor). The others join only when the profile triggers them. Use
them as checklists and vocabulary: the audit never certifies compliance, and reading a law is a
lawyer's job (report the risk and name the law).

| When | Standard | What the audit adds |
|---|---|---|
| It takes card payments | PCI DSS v4.0.1 | Trace where card numbers travel. **Redirect** to the provider's payment page: the smallest scope (the merchant's questionnaire is SAQ A). **Embedded** provider form (iframe): also SAQ A, but since 2025-04-01 the merchant must confirm its site isn't open to script attacks, either with controls like requirements 6.4.3 and 11.6.1 (an inventory of the scripts on the page, their integrity, change detection) or with written confirmation from the provider. The project's **own card form**, or card numbers reaching its server, logs or database: a much larger scope (SAQ A-EP or the full standard), a deep-depth finding; the usual fix is the provider's hosted page. |
| It handles personal data | the data-protection law of the countries where its **users** are, not only the developer's | The user's profile names their region and what they know of its law; check the law there yourself if it isn't stated, and the kit's MUSTs apply anyway (consent for photos of minors, sensitive data out of URLs and file names). Users in the EU: GDPR (art. 3(2): offering them goods or services, or monitoring their behaviour). Check what data is collected and why, who can see it, how long it's kept, how a person asks for it to be deleted, and a privacy notice in plain words. |
| It has an AI feature that talks to people or generates content, and has users in the EU | EU AI Act art. 50 (applicable since 2026-08-02) | People are told they're interacting with an AI system unless it's obvious, at the latest at the first interaction (50(1), 50(5)); generated content marked machine-readable by the generating system's provider (50(2); systems on the market before 2026-08-02: by 2026-12-02, art. 111(4)). Check what the model provider already marks, and report the risk: whether the project is a provider or a deployer is a lawyer's call. Design side: `ux-ui-design`, `references/ai-features.md`. |
| It's deployed as a cloud app (containers, PaaS, several environments) | Twelve-Factor App | Config in environment variables, not in code; logs as a stream; dev and prod alike. A checklist, not a requirement (MAY). |
| The client wants the company certified | ISO/IEC 27001 | Outside a code audit: say so and point to a certified auditor. |

## Write it down

The report opens with the profile and the choice, so the user can correct it. Write it in the
reader's language, depth name included (`report.md`, "Labels"):

> Profile: web app with accounts and payments (Stripe), personal data and identity documents,
> MVP about to launch, one developer. → **Depth: deep.** ASVS L2 wherever it applies, L3 on
> payments and identity checks. Extra standards: PCI DSS (Stripe Checkout by redirect: SAQ A
> scope) and the data-protection law of its users' countries.
