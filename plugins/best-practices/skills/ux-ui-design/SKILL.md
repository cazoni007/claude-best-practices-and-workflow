---
name: ux-ui-design
description: UX/UI and visual design decisions, each justified with a named principle, research or a measurement the user can debate (laws of UX, Gestalt, NN/g, Baymard, WCAG 2.2, Core Web Vitals), routed by product type (website, web app, SaaS, shop, native or hybrid mobile app, AI feature, game), mobile-first with real phone screenshots, accessibility, forms and errors, tables, dashboards, empty and loading states, checkout and trust, app store rules, design systems, UX writing, usability tests and metrics, outdated course claims. Use it whenever designing, critiquing or reviewing a page, landing, app screen, form, login, table, dashboard, cart, checkout or sign-up flow (also by reading its code), mobile app, chatbot or AI feature, game, layout, component, menu, hero, color/contrast, typography, animation, branding, design tokens or interface text, when users abandon or don't convert, or when the user shares screenshots and says something looks off, boring, cluttered or wrong, even if they don't say "UX".
---

# UX/UI design with evidence

Design doesn't rest on taste (the user's, anyone else's or yours). The user wants
arguments they can push back on, and they decide. When they cite a course or an older reference
(UX fundamentals courses teach heuristics, Gestalt, atomic design, typography), say which parts
still hold and which are outdated.

Levels (**MUST**, **SHOULD**, **MAY**) as defined in the method. Unlabeled lines are
explanations, process or known facts; a summary pointing to a reference takes its levels there.

## Route by product type

Find the product type first; it decides which references to load. A project can be several
(a shop with a marketing landing): load each part's row.

| Product type | Load | Main risks |
|---|---|---|
| Website or landing | this file, `references/mobile-patterns.md`, `references/principles.md` | first viewport on a phone, monotony, photos |
| Web app, SaaS, internal or desktop tool, admin panel | `references/app-patterns.md`, `references/forms.md` | missing empty/loading/error states, errors in toasts, tables nobody can scan |
| E-commerce, booking with payment, marketplace | `references/commerce.md`, `references/forms.md` | hidden costs, forced account, long checkout, card trust |
| Native or hybrid mobile app (store-installed) | `references/native-apps.md`, `references/app-patterns.md`, `references/forms.md` | store rejection (no in-app account deletion, forced permissions, a website in a frame), small targets, text that doesn't scale |
| AI or chat feature inside any product | `references/ai-features.md` | no AI disclosure (a MUST with EU users), no way to correct or undo, chat where a button would do |
| Game (light) | `references/games.md` | flashing, information by color or sound only, one fixed difficulty |

Across every type: `references/accessibility.md` (the floor), `references/writing.md` (the words
on screen), `references/design-system.md` (tokens and components, sized to the project) and
`references/research.md` (testing with users, metrics).

## How to present a design proposal

For each decision give: **what** you propose → **why** (named principle + source) →
**how to check it** (a measurement or test). When the user makes an observation, answer with
a verdict first ("agreed", "partly", "no, and here's why"), then evidence, then the
solution. Example from real work:

> **"Cascade" layout on mobile: partly agree.** Scrolling isn't the problem: it's the cheapest
> gesture on a phone and NN/g shows people scroll readily, while horizontal carousels get little
> engagement past the first item. The real problem is monotony: every section has the same shape.
> → Horizontal rails with the next card peeking (~15%) and a "1/4" indicator only for sets of
> equal-weight items; choices that must be compared stay visible together.

When comparing options, use a criteria table (criterion | option A | option B) with measurable
criteria: contrast (WCAG 1.4.3), LCP, target sizes, pause control (2.2.2), alignment/Prägnanz.

## Process

1. **Look at the real thing on a phone first.** Playwright with `devices['Pixel 7']` (and
   1366px desktop), scroll so lazy content loads, capture viewport + full page. Note what is
   above the fold.
2. **Measure:** page height in screens, text size and characters per line, contrast ratios
   (compute them), tap target sizes, image weights, how many times each photo repeats.
3. **Diagnose** each issue with its principle; separate real bugs from design opinions (e.g.
   an invisible hero turned out to be a paused entrance animation, not a layout problem).
   When the critique reads code: **MUST** say what the code does (it works, it's protected, "if
   it fails the user sees an error") only after following the code path that proves it,
   including failures returned without an exception (an error status nobody checks); otherwise
   say "not verified". **SHOULD** Cite `file:line` from that file's own numbering (one file
   per `cat -n` or Read, never two numbered together).
4. **Propose** with evidence; label each point MUST / SHOULD / MAY (the WCAG 2.2 AA floor is MUST).
5. **Implement mobile first**, then verify with screenshots and the test suite (axe).

## Principles toolbox

Details and sources in `references/principles.md`. Most used:
Fitts (big, close targets; primary action in the thumb zone), Hick (fewer, clearer choices),
Jakob (follow conventions: logo top-left, a "Menu" label by the icon, the chat or contact button
where local sites put it, e.g. WhatsApp floating bottom-right where it's the norm),
Von Restorff (one element stands out per section; one CTA per section), peak-end rule (design
the emotional peak and the ending), Gestalt proximity/common region/similarity (group what
belongs together), Prägnanz, aesthetic-usability effect, redundancy (repeat the main action),
contour bias (rounded shapes), information scent (cards that show what's inside), progressive
disclosure (home as hub, details on their page), recognition over recall.

## Mobile patterns (summary; see `references/mobile-patterns.md`)

Websites seen on a phone. Apps installed from a store: `references/native-apps.md`.

- **SHOULD** Hero: deliver its impact in the first viewport on a phone: visual + title +
  2–3 lines + CTA within `100svh`; move long paragraphs to the next section. Don't let a desktop
  composition fall below the fold.
- **SHOULD** Text: body ≥ 16px (1rem); 45–75 characters per line on desktop (Bringhurst), about
  30–40 on mobile (a rule of thumb, no study behind it); no tiny text in narrow card columns.
- **SHOULD** Carousels/rails: only for homogeneous items; next item peeking + position
  indicator; never auto-advance. **MUST** Keyboard-focusable scroll region (2.1.1).
- **Menus:** **SHOULD** clear hierarchy and grouping. **MAY** Language switch near the close button, sections
  with a visual cue, primary CTA anchored in the thumb zone, social links as one row of icons.
  No big gap that breaks proximity.
- **SHOULD** Floating buttons don't cover content or CTAs (**MUST** when they would hide a
  focused element, 2.4.11); hide them over blocks that already
  contain the action.
- **SHOULD** Motion on touch: desktop hover effects don't exist on phones; replace with touch feedback
  (`:active`), scroll-driven motion and swipeable rails, all respecting reduced motion.

## Accessibility is not optional

**MUST** WCAG 2.2 AA for new work (in audits, a finding by impact), checked by axe on every
page and locale plus a manual pass. Checklist in
`references/accessibility.md`. Key numbers: contrast 4.5:1 text / 3:1 large text and UI;
targets ≥ 24px (2.5.8) and 44–48px recommended; visible focus; pause control for anything that
moves on its own > 5s (2.2.2); `prefers-reduced-motion` (**SHOULD**: AAA, above the floor).

## Photos

- **MAY** One photo, one place: never repeated on a page; at most two pages (the intended reuse: a home
  card showing the photo that opens the page it links to). Repetition reads as "they have few
  photos".
- **MAY** Every photo has a focal point so any frame shape crops around the faces.
- **MUST** People in vulnerable situations (children in treatment, minors in general): consent
  first, no visible signs of illness without explicit authorization. **SHOULD** Dignity over
  pity (show them playing, not suffering).
- When reviewing a batch of client photos, build numbered contact sheets and classify: usable /
  needs authorization / discard (screenshots, low quality).

## Outdated claims to flag

Common in UX courses: Miller's 7±2 as a menu rule (Cowan 2001: ~4 chunks, and menus are
recognition, not memory), golden ratio and the "Apple logo" myth (use a modular type scale),
the 400 ms threshold (use Core Web Vitals), atomic design taught as five build steps (its author
calls it "a mental model", not a linear process: `references/design-system.md`). More in
`references/principles.md`; older HTML/CSS advice in the web-project-standards skill.

## Branding work

**MUST** Keep the client's brand (logo, mascot, colors) unless they ask otherwise, and confirm
the license of mascots that look like stock art. **SHOULD** Check source quality (vector vs
small raster) and ask the agency for vector files and the brand manual. Brand shapes can drive the layout (e.g. a honeycomb
logo → hexagon frames and grids) for an original, non-template look.

Sources, their versions and when each was last checked: `references/sources.md`.
