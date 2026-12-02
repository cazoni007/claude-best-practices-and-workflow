# Accessibility checklist (WCAG 2.2 AA)

Every item is **MUST** (most map to a WCAG A/AA criterion) unless marked **SHOULD**.
Automated: axe on every page × locale × desktop/mobile finds about 57% of issues by volume
(Deque 2021, the axe vendor's own data). Manual: the rest. Native and hybrid apps follow the
same criteria through WCAG2ICT (W3C Group Note); their checks are in `native-apps.md`.

## Structure

- `<html lang>` per locale; `lang` on inline text in another language (language switch names).
- Landmarks: header, nav (labelled if more than one), main (skip link target), footer.
- **SHOULD** One `h1`; no skipped heading levels; each section labelled by its heading.
- **SHOULD** Skip link is the first Tab stop and moves focus to main.

## Text and color

- Contrast 4.5:1 body, 3:1 large text (≥ 24px or ≥ 18.66px bold) and UI/graphics. Compute it.
  **SHOULD** Record ratios next to tokens. Brand accent colors are often only fit as surfaces.
- Text resizes to 200% without loss (rem units help); no horizontal scroll at 320px CSS width.

## Interaction

- Visible focus on every interactive element; focus order follows reading order.
- Targets ≥ 24×24px (2.5.8); **SHOULD** 44–48px for primary actions.
- Scrollable regions (carousels, rails) are focusable (`tabIndex={0}`) and labelled, so keyboard
  users can scroll with arrows (2.1.1).
- Carousels: previous/next buttons with names; dots with "Go to slide n" and `aria-current`.
  **SHOULD** Never auto-advance.
- Menus/dialogs: focus moves in and returns; Escape closes; background inert.

## Motion

- Anything moving on its own for > 5 s has a pause control (2.2.2): **SHOULD** one global toggle,
  remembered, starting paused with `prefers-reduced-motion: reduce`.
- **SHOULD** Reduced motion honored (2.3.3 is AAA, above this floor).
- Nothing flashes more than three times per second (2.3.1).
- Entrance animations must not leave content invisible when motion is paused.

## Media and forms

- Informative images: meaningful alt (what matters in context, not "photo of"). Decorative:
  `alt=""`. Alt texts in every locale.
- Videos: no autoplay with sound; a decorative background video is `aria-hidden` and pausable.
- Forms: visible labels, required fields identifiable before submitting (3.3.2) and marked with
  `required`, errors described in text and announced (`role="status"`/`aria-live`),
  `autocomplete` on fields about the user (1.3.5), nothing asked twice in one process (3.3.7),
  login without memory or transcription tests: paste and password managers work (3.3.8).
  Details and how to mark required fields by context: `forms.md`.

## Links

- Link text says where it goes; **SHOULD** external links that open new tabs say so if it matters.
- Language links: `hrefLang` + `lang`, language named in its own language (3.1.2).
