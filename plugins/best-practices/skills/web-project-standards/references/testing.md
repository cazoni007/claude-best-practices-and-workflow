# Testing

## Unit tests (Vitest)

**MAY** Next to the code as `*.test.ts`; `vitest.config.mts` with the `@` alias. **SHOULD** Test the logic that
can silently break content, not framework internals:

- Dictionaries: key parity across locales (including array items), no empty texts, same
  placeholders, unique anchors.
- Routes: every page produces a path and parses back; slugs unique, lowercase, no accents.
- Data integrity: every photo has alt text in every locale, no orphan alts, unique public IDs
  under the project prefix, focal points well-formed, no sensitive words in public IDs,
  decorative photos get `alt=""`, every referenced key exists.
- Pure helpers (link builders, formatters, geometry). Extract logic out of components to test it
  (e.g. an animation path into its own module).
- Env-dependent modules: `vi.resetModules()` + `vi.stubEnv()`.

## End to end + accessibility (Playwright + axe)

**MAY** Run against the **built** site (static server on `out/`), every page × every locale, two
projects: desktop and mobile (Pixel 7), with `reducedMotion: 'reduce'`. Locally on Windows use
the installed Edge (`channel: 'msedge'`, no download); Playwright's Chromium elsewhere and in CI.

- **SHOULD** `@axe-core/playwright` with tags `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`; expect zero
  violations. Axe finds only part of the issues (figure in the ux-ui-design accessibility
  checklist): keyboard flow, meaning of alt texts and reading order need a manual pass.
- **SHOULD** Site checks: `html[lang]`, hreflang (each locale + x-default), exactly one `h1`, no horizontal
  overflow, first Tab reaches the skip link, the language switch keeps the page (open the mobile
  menu first), root redirect, 404 status with the bilingual page.
- **MAY** Content rules as tests (e.g. `templates/tests/photos.spec.ts`: no photo twice on a page, at
  most two pages per photo; rotating components count as one slot via `data-photo-slot`).
- **SHOULD** A regression test for each real bug found (e.g. hero scene visible with motion paused:
  multiply the computed opacity of every ancestor; Playwright's `toBeVisible` ignores opacity).

## Prove the test works

**SHOULD** After writing a test, break the code on purpose once (remove a dictionary key, repeat a photo)
and confirm it fails with a useful message; then restore by editing back (not `git checkout`,
which reverts the whole file).

## Review screenshots (not tests)

Small throwaway Playwright scripts in a scratch folder: scroll through the page so lazy images
load, then capture viewport and full page at Pixel 7 and 1366px. Measure page height in
"screens" to discuss length on mobile with numbers.
