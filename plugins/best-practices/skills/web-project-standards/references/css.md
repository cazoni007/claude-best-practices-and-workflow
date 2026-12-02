# CSS conventions

## Units

- **SHOULD** `rem` for font sizes: browser zoom scales px too, but only rem also follows the
  visitor's default font-size setting.
- **MAY** `rem` for every other size (spacing, widths, radii, breakpoints), so the whole layout
  follows that setting.
- **MAY** `px` only for border and outline widths of 1–2px (hairlines must stay crisp). stylelint
  rejects any other px.
- **SHOULD** Don't set `html { font-size: 62.5% }` (an old course trick): it shrinks third-party
  components and forces compensation; think in rem over the 16px default.
- **MAY** Fluid type scale with `clamp()` tokens (`--step--1` … `--step-4`).

## Breakpoints

**SHOULD** Mobile first, `min-width` only. **MAY** Four values: `35rem` (560), `40rem` (640), `48rem` (768),
`60rem` (960). Defined once in `lib/breakpoints.ts` (`mediaQuery('xl')` for `matchMedia` and
image `sizes`), and stylelint allows only those values in CSS. **MAY** Write `(min-width: 48rem)`, not
range syntax, only while the project supports Safari/iOS before 16.4.

## Tokens and layers

- **SHOULD** Colors, radii, spacing, header height, minimum tap size as custom properties on `:root`.
- **MAY** `@layer base, components;` declared first in the global stylesheet, which must be the first
  import of every root layout. Reusable UI primitives go in `components`; section styles stay
  unlayered so they always win without specificity tricks.
- **MAY** CSS Modules (or framework-scoped styles) make BEM unnecessary: names are unique per component.

## Color and contrast

- **MUST** Measure contrast; don't eyeball it. The AA ratios live in the ux-ui-design skill's
  accessibility checklist (`references/accessibility.md`).
- **SHOULD** Brand palettes often have only one color fit for text on light backgrounds; the rest are
  surfaces/accents with dark text. Record measured ratios next to the tokens (e.g. "dark text on
  cyan = 4.24:1 → only large bold text").
- **MAY** No pure black or white: use a near-black ink and a warm off-white.

## `!important`

**SHOULD** Forbidden by stylelint. Accepted exceptions, each wrapped in `stylelint-disable` with the
reason: the `prefers-reduced-motion` override and the global "pause motion" control, which must
win over any component animation.

## Motion

Three kinds (timings and techniques are **MAY**):
1. **Entrance on scroll** (IntersectionObserver + class), once, ≤ 600ms, decelerating easing,
   using transitions.
2. **Scroll-driven** (`animation-timeline: view()`), moves only while the visitor scrolls, so it
   needs no pause control; small amplitudes; off with reduced motion.
3. **Autonomous** (floating, carousels, cycling photos): only while visible. **MUST** All paused by
   one global control (WCAG 2.2.2). **SHOULD** Start paused when `prefers-reduced-motion: reduce`. Mark
   containers with `data-auto-motion`; the pause sets `animation-play-state: paused` inside them.
   Keep entrance animations **outside** those containers, or they freeze invisible on frame 0.

**SHOULD** Global reduced-motion rule: durations to `0.01ms`, iteration count 1 (note: delays still apply).

## Images

- **MAY** Frames of any shape crop around a per-photo focal point (`object-position` from data), not the
  center.
- **SHOULD** `next/image` (or equivalent) with a CDN loader generates widths per screen; give accurate
  `sizes` so phones don't download desktop widths.
- **MAY** Loading state: placeholder while loading, fade in when loaded.
