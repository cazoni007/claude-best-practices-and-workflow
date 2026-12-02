# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months. Choices taken from the reference projects
are labeled **MAY** in the skill and aren't listed here: they rest on the project, not on a source.

| Source | Version | Checked | Used in |
|---|---|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (3.1.1, 3.1.2, 2.2.2) | W3C Recommendation | 2026-11-14 (levels of 2.4.11 and 2.5.8; these criteria not one by one) | `SKILL.md`, `references/i18n.md`, `references/css.md` |
| Deque, automated accessibility coverage report | 2021 | 2026-11-14 | `references/testing.md` |
| [Google Search Central, localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) (hreflang, x-default) | | 2026-11-14 | `references/i18n.md` |
| Google Search Central blog, mobile-first indexing completed | 2023-10-31 | 2026-11-14 | `SKILL.md`, `references/css.md` |
| [caniuse, media query range syntax](https://caniuse.com/css-media-range-syntax) and web-features (Baseline Widely Available) | Safari/iOS 16.4; Baseline since 2025-09-27 | 2026-11-14 | `SKILL.md`, `references/css.md`, `references/tooling.md` |
| OWASP ASVS V14.2.1 (sensitive data not in URLs) | 5.0 | 2026-11-14 | `references/media-cloudinary.md` |
| OWASP Secrets Management Cheat Sheet | | 2026-11-14 (intro only) | `references/tooling.md` |
| Vitest, Playwright, ESLint, Prettier, stylelint docs (options in the templates) | none pinned in `templates/`; npm latest 2026-11-23: vitest 5.1.1, @playwright/test 1.65.1, eslint 10.15.0, prettier 3.10.1, stylelint 18.1.0 | 2026-11-23 (versions only) | `references/tooling.md`, `references/testing.md` |
| [Cloudinary image optimization](https://cloudinary.com/documentation/image_optimization) (`f_auto`, `q_auto` as the final two URL components, joined with `/`; focal point); the loader's chain requested from the public `demo` cloud: AVIF, WebP or JPEG by the `Accept` header, `q_30` and `q_90` in that slot give different sizes, `c_limit` never enlarges | | 2026-11-24 | `references/media-cloudinary.md`, `templates/scripts/cloudinary-loader.ts` |
| GitHub Actions: `actions/checkout`, `actions/setup-node`, `actions/upload-artifact` releases (major v7, all `runs.using: node24`); [Node 20 removed from runners](https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/) ("Runners now use Node 24 for JavaScript actions"); setup-node README: turn caching off only for workflows with elevated privileges | major v7: v7.0.1 / v7.1.0 / v7.0.2 (release: actions/checkout, actions/setup-node, actions/upload-artifact); changelog 2026-09-23 | 2026-11-24 (the template run on a throwaway private repo: green run with the token at Contents and Metadata read, npm cache saved; a failing run uploaded `test-results/`) | `templates/ci/ci.yml` |
