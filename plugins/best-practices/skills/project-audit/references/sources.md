# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months.

| Source | Version | Checked | Used in |
|---|---|---|---|
| [OWASP ASVS](https://asvs.owasp.org/) (levels, chapters, ID format; CC BY-SA 4.0, so cite IDs, don't copy text) | 5.0.0, 2025-05-30 | 2026-11-16 (official CSV: 345 requirements, L1 70 · L2 183 · L3 92; the 17 chapter names) | `SKILL.md`, `references/classify.md`, `references/areas.md` |
| ISO/IEC 25010 (edition from the official IEC preview; the nine characteristics from [arc42](https://quality.arc42.org/standards/iso-25010)) | 2023, second edition, 2023-11 | 2026-11-16 (characteristic names secondary: the standard is paywalled; ISO's OBP and catalogue pages answered 403 on 2026-11-24) | `SKILL.md`, `references/areas.md` |
| [Claude Code `/code-review`](https://code.claude.com/docs/en/code-review-local) and [`/code-review ultra`](https://code.claude.com/docs/en/ultrareview) | 2.1.3xx | 2026-11-16 | `SKILL.md` |
| [`/security-review`](https://github.com/anthropics/claude-code-security-review) (prompt: diff only, exclusions, > 80% confidence) and the support article (complements, doesn't replace, manual review) | repo `main`; Claude Code 2.1.319 | 2026-11-16 (the CLI's built-in prompt matches the repo: diff against `origin/HEAD`, the same 17 exclusions and confidence rules) | `SKILL.md`, `references/areas.md`, `references/report.md` |
| ECC code-reviewer (confidence gate, "zero findings is valid", severity inflation), MIT | v2.2.3 | 2026-11-13 | `SKILL.md`, `references/report.md` |
| PCI DSS and the [PCI SSC FAQ on the SAQ A script criterion](https://blog.pcisecuritystandards.org/faq-clarifies-new-saq-a-eligibility-criteria-for-e-commerce-merchants) (iframe only, not redirects; 6.4.3/11.6.1 techniques or the provider's confirmation; effective 2025-04-01) | v4.0.1; SAQ A r1; FAQ 2025-02-28 | 2026-11-17 (FAQ read in full; v4.0.1 still the active version per secondary sources, an RFC on it ran 2026-06/07, no v5.0 published) | `references/classify.md` |
| [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj) art. 3(2) (territorial scope) | Regulation (EU) 2016/679 | 2026-11-17 (text read via gdpr-info.eu; EUR-Lex returned an empty page) | `references/classify.md` |
| [EU AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) art. 50 (transparency) and art. 111(4) as added by [Regulation (EU) 2026/1744](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601744); application date from the [Commission](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) | Regulation (EU) 2024/1689, art. 50 applicable 2026-08-02; amended by 2026/1744 (in force 2026-07-27) | 2026-11-17 (2026/1744 read on EUR-Lex: only 50(7) replaced, 111(4) added; 50(1) and 50(5) wording via EUR-Lex and an unofficial mirror) | `references/classify.md` |
| [The Twelve-Factor App](https://12factor.net/) (III Config, X Dev/prod parity, XI Logs) | | 2026-11-17 | `references/classify.md` |
