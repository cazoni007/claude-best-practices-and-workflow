# Principles catalog (with sources)

Use the name and the source when arguing a decision. This catalog is reference, not rules: it
carries no levels. "Course" in the sources = common UX/UI course
material with no study behind it.

## Laws of UX and cognition

| Principle | Use it for | Source / note |
|---|---|---|
| Fitts's law | primary actions big and near the thumb; tap targets ≥ 44–48px | Fitts 1954; Material 48dp, Apple 44pt default (28pt minimum) |
| Hick's law | fewer, clearer options per decision | Hick 1952 |
| Jakob's law | follow conventions users know from other sites | NN/g |
| Miller / Cowan | chunk content; working memory ≈ 4 chunks. **Not** a menu-length rule | Cowan 2001 (Miller's 7±2 is outdated) |
| Von Restorff (isolation) | one element stands out; one CTA per section ("if everything stands out, nothing does") | Restorff 1933 |
| Peak-end rule | design the emotional peak and the closing of the page | Kahneman |
| Serial position | important items first and last | Ebbinghaus |
| Aesthetic-usability effect | polish raises perceived usability (doesn't replace testing) | Kurosu & Kashimura 1995 |
| Doherty threshold → INP | responsiveness; measure with Core Web Vitals (INP ≤ 200 ms) | web.dev (the 400 ms rule is outdated) |
| Recognition over recall | visible options, labels on icons (a "Menu" label next to the hamburger) | Nielsen heuristic 6; NN/g on hamburger icons |
| Progressive disclosure | home as a hub with essentials; details on each page | NN/g |
| Information scent | cards and teasers say what's inside (e.g. list the three programs) | Pirolli & Card 1999 |
| Redundancy | repeat the main action in key places (e.g. the contact or WhatsApp button in header, hero, footer and floating) | course |

## Gestalt

Proximity (related things close, unrelated things apart: a big gap breaks a group), common
region (cards/backgrounds group), similarity (same style = same function), continuity,
Prägnanz (simple, stable shapes; alignment), figure-ground.

## Visual perception (common course material, still valid)

- **Contour bias:** people prefer rounded contours → rounded corners, hexagons with soft shadows.
- **Lighting bias / 3D projection:** light from above; shadows below elements.
- **No pure black/white:** soften ink and background.
- **Propositional density:** visual elements that carry meaning (e.g. the honeycomb of the logo
  as the page structure) beat decoration.
- **Animation principles:** ease in and out, entrances ≤ 600 ms decelerating, motion with
  purpose.

## Typography

Modular type scale with `clamp()` (not the golden ratio), 1–2 families self-hosted, body ≥ 16px,
line height ~1.5 for body, measure 45–75 characters desktop / 30–40 mobile, display face only
for headings.

## Research to cite

- NN/g: scrolling behavior (people scroll when there's a reason), in carousels many people
  see only the first slide or none, hamburger menus need a visible label, dark mode vs light for
  reading, F-pattern / layer-cake scanning, ~57% of viewing time above the fold (NN/g, 2018).
- Baymard: carousels and thumbnail strips need a visible cue (a cut-off next item, arrows), or
  users assume what is shown is all there is.
- WCAG 2.2 (see accessibility.md) and Core Web Vitals (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1).

## Outdated or myth (flag when they appear)

- Miller's 7±2 for menus → Cowan ~4 chunks; menus are recognition.
- Golden ratio everywhere / Apple logo built on it → myth; modular scales.
- 400 ms threshold → Core Web Vitals.
- (HTML/CSS course items: see web-project-standards → html-css-current-vs-outdated.md.)
