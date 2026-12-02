# Older HTML/CSS advice: still valid vs outdated

Older HTML/CSS courses and tutorials still circulate. When the user cites one, apply what is
still valid and say clearly what changed.

## Still valid (apply)

- Semantic landmarks: `header`, `nav`, `main`, `footer`; `section` with an associated heading.
- One `h1` per page; heading levels without jumps.
- `lang` on `<html>`; a "skip to content" link as the first focusable element.
- `alt` on informative images, `alt=""` on decorative ones.
- Every form field with a visible `label`; success/error messages announced (`aria-live` /
  `role="status"`).
- Type in `rem`; mobile first.

## Outdated (say so and use the replacement)

| Course says | Today | Why |
|---|---|---|
| `html { font-size: 62.5% }` | rem over the 16px default | shrinks third-party components, forces compensation |
| One CSS file per breakpoint with `<link media>` | breakpoints inside each component's styles | the browser downloads all of them anyway |
| BEM naming | CSS Modules / scoped styles | names are already unique per component |
| `title` attribute as accessibility help | visible text or `aria-label` when needed | not keyboard/touch accessible, read inconsistently |
| `preconnect` to Google Fonts | self-hosted fonts (`next/font`), subset | no third-party connection, better privacy and LCP |
| "Only one font per project" | 1–2 self-hosted families, subset; measure | the cost is measurable, not a rule |
| "SVG was developed by Google" | it's a W3C standard | factual error |
| Hand-written `picture`/`srcset`, "max 70 KB per image" | image component + CDN (`f_auto`, `q_auto`, widths per screen); measure LCP | real loading speed (Core Web Vitals) instead of a fixed size |
| 400 ms response threshold | Core Web Vitals: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | current, field-measured metrics |
