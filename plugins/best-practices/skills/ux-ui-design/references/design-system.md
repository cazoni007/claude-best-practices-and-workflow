# A design system from zero, in proportion

NN/g: "A design system is a complete set of standards intended to manage design at scale using
reusable components and patterns": a style guide, a component library and a pattern library.
NN/g also says it pays off when "the company foresees years of future, replicable design work";
a prototype or an MVP gets no return from a full one.

## Pick the size first

| Project | What to build | Where it lives |
|---|---|---|
| Landing or small site | tokens only (color, type scale, spacing, radius) | custom properties on `:root` (`web-project-standards` → `references/css.md`) |
| App or MVP, one team | tokens + the handful of components the screens repeat (button, field, card, dialog, table, the four states) | the codebase; a short page that lists them |
| Several products or teams, years ahead | a full system: style guide, component library, pattern library, governance | its own package and docs |

- **SHOULD** Start at the smallest row that fits and grow when a component is built for the third
  time (the rule of three, `implementation-discipline`), not before.
- **SHOULD** Adopt or adapt before creating (NN/g lists the three options): an existing system or
  component library that fits the stack (the project's framework usually has one) beats a
  homemade one for an MVP. Creating is for when the brand or the domain really needs it.

## Order of work

1. **Brand discovery.** Gather what exists: logo (vector), colors, fonts, the brand manual, the
   mascot and its license (`client-website-workflow`); who the users are and the tone the brand
   wants. **MUST** Keep the client's brand unless they ask otherwise (SKILL.md, Branding work).
2. **Tokens.** Name them by role, not by value: `--color-surface`, `--color-text`,
   `--color-accent`, not `--blue-500` alone. A two-layer set is enough for most projects: raw
   values, then roles that point to them.
   **MUST** Measure contrast for each text/background pair the roles allow and record the ratio
   next to the token (WCAG 1.4.3, 1.4.11; `accessibility.md`). Brand accents often fail as text
   and only work as surfaces.
3. **Components.** Build each one once with all its states: default, hover, focus, active,
   disabled, loading, error. **MUST** Visible focus and 24px minimum targets are part of the
   component, not a later pass (WCAG 2.4.7, 2.5.8).
4. **Patterns.** Document how components combine for the project's recurring jobs: a form page
   (`forms.md`), a list with its empty and loading states (`app-patterns.md`), a checkout
   (`commerce.md`).

## Formats and tools

- **SHOULD** Tokens as CSS custom properties on `:root` by default: no build step, every
  framework reads them.
- **MAY** The Design Tokens Community Group format (DTCG 2025.10) when tokens must sync with a
  design tool (Figma plugins, Style Dictionary): JSON files `.tokens.json`, each token an object
  with `$value` and optional `$type` and `$description`, aliases as `"{group.token}"`. It is a
  "Final Community Group Report", "considered stable", "not a W3C Standard"; don't implement the
  later draft (its page: "Do not attempt to implement this version").

## Atomic design: a mental model, not steps

UX courses often teach atomic design (atoms → molecules → organisms → templates → pages) as the
way to build. Its author, Brad Frost: "Atomic design is not a linear process, but rather a
mental model". Use it as vocabulary for parts and wholes; don't force a project into five
folders or build atoms before knowing which pages need them.

## How to check

List the components the screens actually use and count repeats; every token pair has a recorded
ratio; each component's states are visible in one place (a demo page or Storybook) and pass axe
and a keyboard pass.
