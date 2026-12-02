# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months. A `watch:` note in Version names an
event that should trigger a re-check before the date runs out.

| Source | Version | Checked | Used in |
|---|---|---|---|
| [OWASP ASVS](https://asvs.owasp.org/) (chapters; IDs cited: 2.3.1, 2.3.4, 3.4.3, 4.1.5, 9.1.1, 11.4.1, 14.2.1; no webhook requirement in the 345 rows; CC BY-SA 4.0, so cite IDs, don't copy text) | 5.0.0, 2025-05-30 (watch: 5.0.1 patch release) | 2026-11-23 (no 5.0.1 yet; IDs from the official CSV, 2026-11-17) | `references/checklists.md` |
| [OWASP Top 10](https://top10.owasp.org/2025) (A01, A02, A03, A05, A09, A10) | 2025 | 2026-11-16 | `references/checklists.md` |
| [OWASP API Security Top 10](https://api-security.owasp.org/editions/2023/en/0x11-t10) (API1, API3-API7) | 2023 | 2026-11-17 | `references/checklists.md` |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) (each sheet named in the checklist exists; read in full: Webhook Security, Third Party Payment Gateway Integration, File Upload, Multi-Tenant Security; Secrets Management first half) | live site, 139 sheets | 2026-11-17 | `references/checklists.md` |
| [OWASP Threat Modeling Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html) (four steps, STRIDE → property mapping, "originally developed by Microsoft employees") | live site | 2026-11-17 | `references/threat-model.md` |
| [Threat Modeling Manifesto](https://threatmodelingmanifesto.org/) (four questions verbatim, values, anti-patterns; CC BY 4.0) | no version shown | 2026-11-17 | `references/threat-model.md` |
| [Microsoft STRIDE definitions](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats) | page updated 2026-03-04 | 2026-11-17 | `references/threat-model.md` |
| [NIST SP 800-218 SSDF](https://csrc.nist.gov/pubs/sp/800/218/final) (groups PO/PS/PW/RV; PW.1.1, PW.4, PW.5.1, PW.7, PW.8, PW.9, RV.1.3, RV.3.3 titles from the PDF) | v1.1, 2022-02 (final); Rev. 1 / v1.2 initial public draft 2025-12-17, comments closed (watch: v1.2 final) | 2026-11-23 | `SKILL.md`, `references/checklists.md` |
| [`/security-review`](https://github.com/anthropics/claude-code-security-review) (diff against `origin`, exclusions) | repo `main`; Claude Code 2.1.319 | 2026-11-16 | `SKILL.md`, `references/tools.md` |
| [IETF Idempotency-Key header draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) | draft -09, 2026-11-21, not an RFC (watch: RFC published) | 2026-11-23 | `references/checklists.md` |
| Stripe docs: [webhooks](https://docs.stripe.com/webhooks), [signatures](https://docs.stripe.com/webhooks/signature), [idempotent requests](https://docs.stripe.com/api/idempotent_requests) (raw body, duplicates, up to 3 days of retries, a 4xx counts as a failed delivery, "return a `200` response before updating a customer's invoice as paid", no ordering guarantee; the signed string and default tolerance not confirmed) | docs, 2026-11 | 2026-11-17 | `references/checklists.md`, `references/threat-model.md` |
| [gitleaks](https://github.com/gitleaks/gitleaks) (MIT; `dir`/`git` commands; feature complete, security patches only) | v8.30.1, 2026-03-21 (release: gitleaks/gitleaks) | 2026-11-17 | `references/tools.md` |
| [Betterleaks](https://github.com/betterleaks/betterleaks) (MIT; same maintainers as gitleaks; config compatibility not claimed) | v1.10.1 stable, v2.0.0-rc.11 (watch: v2 stable) (release: betterleaks/betterleaks) | 2026-11-23 | `references/tools.md` |
| [TruffleHog](https://github.com/trufflesecurity/trufflehog) (license only) | AGPL-3.0 | 2026-11-17 | `references/tools.md` |
| [osv-scanner](https://github.com/google/osv-scanner) and [its docs](https://google.github.io/osv-scanner/) (Apache-2.0; `scan source -r`; lockfiles; osv.dev API, `--offline`; `osv-scanner-action`) | v2.7.1 (release: google/osv-scanner) | 2026-11-17 | `references/tools.md` |
| `npm audit --omit=dev`, `dotnet list package --vulnerable --include-transitive` (flags in the tools' help) | npm 9.3, .NET SDK 10.0 | 2026-11-16 | `references/tools.md` |
| [`npm audit signatures`](https://docs.npmjs.com/cli/v10/commands/npm-audit) | npm docs v10 (legacy page) | 2026-11-17 | `references/tools.md` |
| `pip-audit` (PyPA) | 2.10.1, 2026-06-10 | 2026-11-23 | `references/tools.md` |
| GitHub: [security features](https://docs.github.com/en/code-security/getting-started/github-security-features), [plans and prices](https://github.com/security/plans), [Advanced Security billing](https://docs.github.com/en/billing/concepts/product-billing/github-advanced-security) (free vs paid on private repos; Secret Protection $19, Code Security $30 per active committer per month, Team or Enterprise) | docs and pricing page, 2026-11 | 2026-11-17 | `references/tools.md` |
| GitHub Actions: [secure use reference](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) ("Pin references to actions to a commit SHA"), [Dependabot for actions](https://docs.github.com/en/code-security/dependabot/working-with-dependabot/keeping-your-actions-up-to-date-with-dependabot) (the `dependabot.yml` example) | docs, 2026-11 | 2026-11-17 | `references/tools.md` |
| [GitHub Actions `GITHUB_TOKEN`](https://docs.github.com/en/actions/concepts/security/github_token) and the [2023-02-02 changelog](https://github.blog/changelog/2023-02-02-github-actions-updating-the-default-github_token-permissions-to-read-only/) | | 2026-11-17 | `references/tools.md` |
