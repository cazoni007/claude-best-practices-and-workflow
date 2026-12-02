# Templates

Working files copied from a reference client site (Next.js 16 static export). Copy them into a new
project and adapt the marked points; don't copy blindly.

| File | Adapt |
|---|---|
| `config/.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.gitattributes` | ignore paths of the framework's build output |
| `config/eslint.config.mjs` | swap `eslint-config-next` for the framework preset (Angular: `angular-eslint` + template accessibility) |
| `config/stylelint.config.mjs` | the global stylesheet path in `overrides`; breakpoint values if the design needs others (then update `breakpoints.ts` too) |
| `config/.lintstagedrc.json`, `husky-pre-commit` | file globs |
| `config/vitest.config.mts` | the `@` alias and include globs |
| `config/playwright.config.ts` | `webServer` command (static server or framework preview), base URL/port |
| `ci/ci.yml` | branch names, build env vars (repository Variables) |
| `tests/dictionaries.test.ts` | import path of the dictionaries; the `experiences` anchor test checks the reference site's own content: replace or drop it |
| `tests/site.spec.ts`, `tests/accessibility.spec.ts`, `tests/photos.spec.ts` | they import `./pages` (every page × locale, built from the routes module) and match public IDs with `/site\/.../`: change the prefix. In `site.spec.ts`, the language-switch test's routes (`/es/colegios/` → `/en/schools/`) and menu button name |
| `scripts/serve-out.mjs` | output folder name |
| `scripts/media-sync.mjs`, `cloudinary-api.mjs` | the `site/` prefix and the content folder scanned |
| `scripts/cloudinary-loader.ts`, `breakpoints.ts` | none usually |

`e2e/pages.ts` in the reference site:

```ts
import { locales, type Locale } from '../src/i18n/config';
import { href, pageIds, type PageId } from '../src/i18n/routes';

export const allPages: { lang: Locale; page: PageId; path: string }[] =
  locales.flatMap(lang => pageIds.map(page => ({ lang, page, path: href(page, lang) })));
```
