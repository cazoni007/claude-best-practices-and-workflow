# Mobile patterns

Learned reviewing a real landing site on a phone. Desktop compositions don't shrink into good
mobile ones; design the phone version on purpose.

The patterns below are **MAY** (a reference project's choices) unless marked.

## Diagnose with numbers

- Page height in screens (full-page height ÷ viewport height). 7 screens isn't wrong by itself;
  monotony is (every section the same shape: title, text, stacked cards).
- What is visible in the first viewport of each page.
- Body font size and characters per line inside cards.
- Overlaps: floating buttons over CTAs, decorative images covering each other.

## Hero (first viewport)

- **SHOULD** Everything that carries the impact fits in `100svh` minus the header: visual (capped ~35% of
  the height), title, 2–3 lines, CTA. Long intro paragraphs move to the next section (same
  content, no loss).
- If the hero's visual is decorative and sits below the text on desktop, on mobile put a compact
  version above or behind the text instead of letting it fall below the fold.

## Vertical vs horizontal

- Vertical scrolling is natural and cheap; don't fight it. Fix rhythm instead: alternate full-bleed
  photo bands, dark/light bands, different section shapes, "stacking cards" while scrolling.
- Horizontal rails (scroll-snap) for **homogeneous, equal-weight** sets (program stations,
  pillars, galleries): next item peeking 10–20%, position indicator ("1/4" or dots), full-bleed
  to the screen edges with gutter padding, **MUST** keyboard-focusable region with a label (2.1.1); **SHOULD** no autoplay.
- **SHOULD** Choices the visitor must compare (e.g. "who are you coming with?") stay visible together:
  compact cards in a column, not a carousel.

## Cards

- Full width on phones with the photo on top or as a background with a gradient: avoids narrow
  text columns (a 38% image column left ~20 characters per line).
- **SHOULD** Text ≥ 1rem. **MAY** Title with the brand display face; a clear "Ver más →" affordance; `:active`
  feedback.

## Menu (overlay)

- Header row: menu title/logo + close button; language switch as a compact `ES | EN` control
  near the close button (convention), not a loose link at the bottom.
- Section links large, each with a small brand cue (colored hexagon/icon), current page marked.
- Primary CTA anchored at the bottom (thumb zone); social links as one row of round icon buttons
  (≥ 48px, accessible names).
- Avoid a big empty gap between groups (proximity); staggered entrance of the links (respect
  reduced motion).

## Decorative image groups

Tessellate like the brand shape (a real honeycomb: pointy-top hexagons, row step = 75% of the
height, neighbors offset by half a width), larger, possibly bleeding off the screen edges to
suggest continuity, never overlapping randomly.

## Floating action button

Thumb zone bottom-right; hide it over blocks that already contain the same action
(`data-hide-fab`) and it **SHOULD** never cover a card's CTA.

## Motion on phones

No hover: replace with `:active` scale feedback, scroll-driven reveals (`animation-timeline:
view()`), swipe rails. **MUST** Keep the global pause control; **SHOULD** keep the reduced-motion behavior.
