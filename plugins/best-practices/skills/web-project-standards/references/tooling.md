# Tooling: what each piece does and why

## Prettier (`templates/config/.prettierrc.json`)

**SHOULD** A formatter. **MAY** Same options as the reference Angular app: `singleQuote`, `semi`, `printWidth: 80`, `tabWidth: 2`,
`arrowParens: "avoid"`, `trailingComma: "es5"`, `endOfLine: "lf"`, plugin
`prettier-plugin-organize-imports` (sorts and removes unused imports on save/commit).

- `.prettierignore`: build output (`.next`, `out`, `dist`), `public`, lockfile, generated files.
- **SHOULD** `.gitattributes` with `* text=auto eol=lf` (plus binary types) so Windows checkouts don't flip
  line endings and Prettier never reports the whole repo as changed.
- Files whose import order matters (root layout importing global CSS first) start with
  `// organize-imports-ignore`.

## ESLint (`templates/config/eslint.config.mjs`)

**SHOULD** Flat config: the framework preset (`eslint-config-next`, `angular-eslint`, ...) plus
`eslint-config-prettier/flat` **last**, so ESLint never fights Prettier over formatting. **MAY** Run with
`--max-warnings 0`: a warning nobody fixes is noise. Angular: also
`angular.configs.templateAccessibility` for templates.

## stylelint (`templates/config/stylelint.config.mjs`)

`stylelint-config-standard` plus the project rules, each one with its reason in a comment:

| Rule | Level | Why |
|---|---|---|
| `selector-class-pattern` camelCase | MAY | CSS Modules classes are read as `styles.myClass` |
| `media-feature-range-notation: 'prefix'` | MAY | only while the project supports Safari/iOS before 16.4, which can't parse range syntax (Baseline Widely Available since 2025-09) |
| `declaration-no-important: true` | SHOULD | specificity wars; exceptions need a `stylelint-disable` comment with the reason |
| `unit-disallowed-list: px` except border/outline widths | MAY | rem follows the user's font size and zoom; hairlines stay crisp |
| `media-feature-name-disallowed-list: max-width, width` | SHOULD | mobile first: only `min-width` |
| `media-feature-name-value-allowed-list` `min-width: [35rem, 40rem, 48rem, 60rem]` | MAY | four breakpoints, same values as `lib/breakpoints.ts` |
| `custom-property-pattern` allowing `--step--1` | MAY | fluid type scale names |

Global (non-module) stylesheet override: kebab-case classes.

## husky + lint-staged

**MAY** `prepare: husky` installs the hook on `npm install`. `.husky/pre-commit` runs `npx lint-staged`,
which runs `eslint --fix` + `prettier --write` on staged TS, `stylelint --fix` + Prettier on CSS,
Prettier on JSON/MD/YAML. Fast because it only touches staged files.

## GitHub Actions (`templates/ci/ci.yml`)

**SHOULD** On push to the main branches and on PRs: checkout → Node 22 with npm cache → `npm ci` →
`npm run check` → build (public env vars from repository **Variables**, never secrets that the
site doesn't need) → `npx playwright install --with-deps chromium` → `npm run test:e2e` →
upload `test-results/` on failure.

## TypeScript

**SHOULD** `strict: true`. Typecheck script runs framework type generation first when needed
(`next typegen && tsc --noEmit`). **MAY** Use `as const satisfies Type` to keep literal types and still
validate shape. `@types/node` major should match the Node runtime (Vitest 5 requires Node 22.12+, 24 or 26+).

## Env files

**SHOULD** `.env.example` committed, documenting every variable (public vs secret, where to get it);
`.env.local` git-ignored. Public build variables (`NEXT_PUBLIC_*`) are fine in CI Variables and
hosting config. **MUST** Secrets used only by local scripts (e.g. Cloudinary API secret) never leave
`.env.local`. Use `||` (not `??`) when an empty CI variable must fall back to a default.

## Useful local helpers (MAY)

- `scripts/serve-out.mjs`: tiny static server for the built `out/` folder (directories →
  `index.html`, otherwise `404.html` with status 404). Playwright's `webServer` uses it.
- A `dev:lan` script (`next dev -H 0.0.0.0` + print the LAN URL) to test on a real phone.
