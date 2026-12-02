---
name: web-project-standards
description: Standards for front-end web projects (Next.js, React, Angular, Vite, static sites) - tooling (Prettier, ESLint, stylelint, husky, lint-staged, GitHub Actions), strict TypeScript, i18n with typed per-locale dictionaries and translated URLs, CSS in rem with fixed breakpoints, unit tests with Vitest, accessibility/e2e tests with Playwright + axe, media in Cloudinary, and known gotchas. Use it whenever starting, setting up, auditing, refactoring or reviewing a web front-end project, adding linters, formatters, git hooks, CI or tests, adding a language, organizing CSS, or deciding project conventions, even if the user doesn't name these tools.
---

# Web project standards

Conventions distilled from two reference projects: an Angular 17 app (ngx-translate; the
reference for structure) and a client site (Next.js 16 static export, where every rule below got
enforced by tools and tested). Adapt to the stack in front of you; keep the intent.

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts; a summary pointing to a reference takes its levels there.

## Core principles (the why)

1. **SHOULD** Enforce with tools, not memory. The reference Angular app documents "no px, no
   !important" and still had hundreds of `!important` and dozens of `px`, because nothing checked
   them. Every rule here comes with the linter rule, type check or test that enforces it. If you add a convention, add its check.
2. **SHOULD** One language in the code: English. Files, folders, identifiers, CSS classes, dictionary
   keys, comments, commits. Only visible text is localized. **MAY** URLs are content, translated per
   locale.
3. **MUST** when multilingual (**MAY** otherwise): no visible text inside components. All copy lives in one dictionary per locale
   (e.g. `es.json` as the source, `en.json` typed against it). Content that isn't copy (photo IDs, colors,
   ids) lives in typed data files.
4. **SHOULD** Strict TypeScript, and types that make mistakes impossible (e.g. `en` typed as
   `typeof es`, so a missing key fails the build).
5. **SHOULD** Mobile first and static first: nothing that needs a server unless the project
   needs one. **MUST** Accessible by default: WCAG 2.2 AA is the floor for new work, checked by
   axe in CI.
6. **SHOULD** Verify in the real thing. Build, run the tests, take screenshots at phone width
   (Playwright, Pixel 7) before saying it works.

## Setting up a new project: checklist

Copy and adapt the files in `templates/` (they are the client site's working versions):

| Concern | Template | Notes |
|---|---|---|
| Formatting: **SHOULD** (options **MAY**) | `config/.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.gitattributes` | the reference Angular app's Prettier config (single quotes, 80 cols, `arrowParens: avoid`, `es5` commas, LF, organize-imports plugin) |
| Lint TS: **SHOULD** | `config/eslint.config.mjs` | framework config + `eslint-config-prettier/flat` last; `--max-warnings 0` |
| Lint CSS: **SHOULD** (each rule's level in `references/tooling.md`) | `config/stylelint.config.mjs` | camelCase classes (CSS Modules), no `!important`, no px except borders/outlines, mobile-first fixed breakpoints, `prefix` media notation |
| Git hooks: **MAY** | `config/.lintstagedrc.json`, `config/husky-pre-commit` | husky runs lint-staged on staged files |
| CI: **SHOULD** | `ci/ci.yml` | `npm ci` → `npm run check` → build → Playwright; uploads test results on failure |
| Unit tests: **SHOULD** (Vitest **MAY**) | `config/vitest.config.mts`, `tests/dictionaries.test.ts` | tests next to the code as `*.test.ts` |
| E2E + a11y: **SHOULD** (Playwright **MAY**) | `config/playwright.config.ts`, `tests/*.spec.ts`, `scripts/serve-out.mjs` | desktop + Pixel 7, `reducedMotion: 'reduce'`, axe WCAG 2.2 A/AA |
| Media: **MAY** | `scripts/media-sync.mjs`, `scripts/cloudinary-api.mjs`, `scripts/cloudinary-loader.ts` | Cloudinary driven by the code; see `references/media-cloudinary.md` |
| Breakpoints: **MAY** | `scripts/breakpoints.ts` | one source for TS (`matchMedia`, `sizes`); stylelint enforces the same values in CSS |

**MAY** `package.json` scripts to provide (names matter, CI and docs use them):
`lint` (`eslint --max-warnings 0`), `lint:css`, `typecheck`, `format`, `format:check`,
`test` (`vitest run`), `test:e2e` (`playwright test`), `check` (typecheck + lint + lint:css +
format:check + test: "run before committing"), `prepare` (`husky`).

Read `references/tooling.md` for the reasoning behind each config and the gotchas.

## Conventions in short

- **MAY** Structure: by area, mirroring the reference Angular app's `core/` (layout, global services), `shared/`
  (reusable UI/utils) and `features/`. In Next.js: `components/<area>/`, `components/ui/`,
  `components/layout/`, `content/` (typed data), `i18n/`, `lib/`.
- **i18n:** see `references/i18n.md` (dictionary typing, parity tests, translated slugs,
  hreflang + x-default, server vs client copy, language switch that keeps the page).
- **CSS:** see `references/css.md` (rem everywhere, px only for 1–2px borders, four breakpoints
  `35/40/48/60rem` min-width only, design tokens on `:root`, cascade layers, contrast measured,
  no pure black/white, no `!important` except documented accessibility overrides, motion rules).
- **Tests:** see `references/testing.md` (what to unit test, axe on every page and locale,
  regression tests for real bugs, content rules as tests, prove each test fails once).
- **Media:** **SHOULD** photos/videos out of git; the code lists public IDs; a local mirror for
  development; sync scripts; neutral file names. See `references/media-cloudinary.md`.
- **Older HTML/CSS advice:** what is still valid and what is outdated:
  `references/html-css-current-vs-outdated.md`.

## Auditing an existing project

1. Read the README, package.json, configs and folder tree. Compare against these standards
   (or a reference project the user's profile names) in a table: practice | reference | this project.
2. Measure instead of guessing: `grep` counts of `px`, `!important`, hard-coded strings in
   components, missing alt, tests present.
3. Propose phases the user can review one at a time, e.g. (1) tooling, (2) i18n + English code,
   (3) units/breakpoints, (4) tests, (5) design/content. Each phase ends green on `check` and
   with a commit message for the user (never commit yourself).

## Gotchas learned the hard way

- `prettier-plugin-organize-imports` reorders the global CSS import in root layouts and breaks
  the cascade layer order: put `// organize-imports-ignore` at the top of those files.
- `stylelint --fix` rewrites `(min-width: 48rem)` to `(width >= 48rem)`, which Safari/iOS before 16.4
  doesn't understand: if the project still supports those, set
  `media-feature-range-notation: 'prefix'` (range syntax is Baseline Widely Available since
  2025-09). It also removes
  `-webkit-text-size-adjust`; keep it with a disable comment.
- An entrance animation inside a pausable block (`animation-play-state: paused` for the
  motion toggle / reduced motion) freezes on frame 0 and stays invisible. Keep entrances outside
  the paused scope; only continuous motion inside.
- On Windows Git Bash, heredocs with accents or apostrophes can break (`unexpected EOF`): write
  files with the editor tool or a script file.
- Edge headless has a minimum window width (~500px): use Playwright device emulation for
  phone screenshots. Full-page captures taller than ~16k device pixels repeat content (capture
  artifact, not a bug).
- `next dev` regenerates `AGENTS.md`; git-ignore AI notes instead of deleting them.
- Commit messages with double quotes break when pasted into a shell: use `git commit -F file`.

Sources, their versions and when each was last checked: `references/sources.md`.
