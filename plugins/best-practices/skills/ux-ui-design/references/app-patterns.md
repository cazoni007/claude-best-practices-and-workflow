# App patterns: tables, states, feedback, dashboards, onboarding

For web apps, SaaS, internal tools and admin panels (and the logged-in part of any site). Forms
have their own file (`forms.md`). Levels as in the method.

## Data tables

NN/g names four jobs a table serves: find records, compare them, view or edit one row, act on
several. Design for the ones the users actually do.

- **SHOULD** First column: a human-readable identifier (name, order number), not an internal ID.
- **SHOULD** Columns ordered by importance to the task; let users hide or reorder them when
  there are many.
- **SHOULD** Freeze the header row (and the first column on wide tables) so values keep their
  meaning while scrolling.
- **SHOULD** Sorting and filtering show their state: which column is sorted and which way, which
  filters are active, a way to clear them.
- **SHOULD** Zebra stripes or row hover so the eye can follow a row.
- **SHOULD** Inline row actions only for one or two actions; more go into a row menu. Batch
  actions with row checkboxes.
- **SHOULD** View or edit one record in a side panel, not a modal, so the table stays in sight.
- **MUST** A real `<table>` with `<th scope>` (or the grid ARIA pattern when cells are
  interactive), so screen readers announce headers (WCAG 1.3.1). Sort buttons are buttons, with
  `aria-sort` on the sorted header.
- On phones, a wide table becomes cards or a horizontal scroll region that is focusable and
  labelled (WCAG 2.1.1, 1.4.10 reflow allows two-dimensional tables to scroll).

## Empty, loading and error states

Every list, table, chart and page that loads data has four states: loading, empty, error, full.
Design all four; the full one is the only one people remember to draw.

- **SHOULD** Empty: never totally empty (NN/g). Say what will appear here and how to fill it,
  with a direct action ("No invoices yet. Create your first invoice"). Separate "nothing yet"
  from "nothing matches your filters" (offer to clear them).
- **MUST NOT** Show "No records" while data is still loading (NN/g: "particularly harmful":
  users believe it and leave).
- **SHOULD** Loading, by expected wait (NN/g, response-time limits 0.1 s / 1 s / 10 s):

| Wait | Show | Source |
|---|---|---|
| < 1 s | nothing (an indicator flashing is noise) | NN/g progress indicators |
| 2–10 s | a looped indicator: a spinner for one module, a skeleton for a full page load | NN/g skeleton screens |
| ≥ 10 s | percent done or steps done, plus a way to cancel | NN/g: "a clearly signposted way for the user to interrupt" |

Between 1 and 2 s the sources set no rule.

- **SHOULD** Skeletons only for full-page or full-region loads, matching the real layout; avoid
  heavy shimmer (it can distract); no static "Loading…" text without motion or progress.
- **MUST** Loading and result changes are announced to screen readers without moving focus
  (`role="status"` / `aria-live="polite"`; WCAG 4.1.3 Status Messages).
- **SHOULD** Error state: what failed, in plain words, and what to do (retry button, contact);
  keep whatever the user had on screen; wording in `writing.md`.

## Feedback: toasts, banners, inline messages

- **SHOULD** Toasts (snackbars) only for passive confirmations that need no action ("Saved").
- **MUST NOT** Errors in a toast: NN/g calls it "a bad way to implement an error message" (a
  user missed one that faded after 5 s and waited 5 minutes). Errors stay on screen, next to what
  failed (`forms.md`), or in a persistent banner for page-level failures.
- **SHOULD** A message that disappears on its own stays long enough to read, pauses on hover and
  focus, or can be kept open (often mapped to WCAG 2.2.1 Timing Adjustable). **MUST** One that
  contains an action (Undo) is reachable by keyboard before it goes (2.1.1).

## Destructive actions: confirm or undo

- **SHOULD** Prefer undo over confirmation: NN/g, "do go to great lengths to provide undo".
  An undo that vanishes in a couple of seconds doesn't count (NN/g criticizes it).
- **SHOULD** Confirmation dialogs only for serious, hard-to-undo consequences; never for routine
  actions (NN/g).
- **SHOULD** The dialog asks a specific question and the buttons name the outcomes ("Delete 3
  invoices" / "Keep invoices"), not "Yes / No" or "OK / Cancel"; the safe option is the default,
  never the destructive one. For the most dangerous actions (delete an account or a workspace),
  ask the user to type the item's name.
- **MUST** Dialogs move focus in, trap it, close with Escape and return focus (already in
  `accessibility.md`).

## Dashboards

- **SHOULD** Decide first whether it is operational (monitor now, act fast: few numbers, status,
  exceptions highlighted) or analytical (explore trends: filters, time ranges, comparisons)
  (NN/g).
- **SHOULD** Quantities by length and 2D position: bars, lines, scatter plots. Avoid pie, donut,
  gauge and radar charts "most of the time" and never 3D (NN/g: hard to read).
- **MUST** Color is never the only cue (WCAG 1.4.1): label series directly or add patterns;
  chart lines and bars meet 3:1 against the background (1.4.11).
- **SHOULD** Every number has its context: the period, the unit, the comparison (vs last month,
  vs target). A number alone doesn't tell whether to act.

## Navigation in an app

Evidence here is thinner than for websites; follow the platform and the conventions users know
(Jakob's law).

- **MAY** Few top-level sections: a top bar or tabs; many: a left sidebar with labelled groups
  (a common convention, no study behind it). **SHOULD** Icons carry a text label (recognition over recall; NN/g on icon-only navigation and
  hamburger menus).
- **SHOULD** The current location is always visible (selected item, page heading, breadcrumbs in
  deep hierarchies) (Nielsen heuristic 1, visibility of system status).
- **SHOULD** Every screen has a way out and back (Nielsen heuristic 3, user control and
  freedom).

## Onboarding

- **SHOULD** Avoid it by default: NN/g, "avoid creating app onboarding whenever possible";
  tutorials didn't improve task performance. Make the interface explain
  itself (empty states that teach, clear labels).
- **MAY** Use it only to collect data the app genuinely needs to start, for highly tailored
  experiences, or for a workflow that is genuinely new to users. Then: brief, skippable (a
  visible Skip), contextual (a hint at the moment of use beats a deck of cards up front), one
  concept per step, and re-findable later.

## How to check

Load each screen with an empty account, with a slow network (DevTools throttling) and with the
API failing; time the waits and match them to the loading table; tab through tables and dialogs
with the keyboard; axe on each state, not just the full one.
