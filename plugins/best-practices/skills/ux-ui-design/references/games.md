# Games (light)

A starting point for small games (browser games, educational games, a game inside an app), not
a game design guide. Menus, settings and forms around the game follow the rest of this skill.
Levels as in the method.

The idea behind all of it (AbleGamers, Accessible Player Experiences): "accessibility is not
about eliminating challenge; it is about adding flexibility to challenge". The player picks how
hard; the game doesn't decide they can't play.

## The floor

- **MUST** Nothing flashes more than three times per second (WCAG 2.3.1; for a native game,
  through WCAG2ICT). It can trigger seizures, so it's a MUST in any game.
- **MUST** No essential information only by a fixed color or only by sound (Game Accessibility
  Guidelines, basic; WCAG 1.4.1): an enemy, a correct answer or a warning also has a shape, an
  icon or a text.
- **MUST** Important speech has subtitles (Game Accessibility Guidelines, basic: "Provide
  subtitles for all important speech"; WCAG 1.2.2 for prerecorded video).
- **MUST** Anything that moves on its own in the menus and screens around play has a pause
  control (WCAG 2.2.2). **SHOULD** Precise timing isn't essential to play (Game Accessibility
  Guidelines, motor, advanced: "offer alternatives, actions that can be carried out while paused,
  or a skip mechanism").

## Basic options (Game Accessibility Guidelines, basic level)

- **SHOULD** Controls can be remapped, and sensitivity adjusted.
- **SHOULD** A wide choice of difficulty levels. **MAY** Changeable during play, by a setting or
  adaptive difficulty (the guidelines' intermediate level).
- **SHOULD** Teach by playing (interactive tutorials) rather than a wall of text up front;
  consistent with avoiding onboarding decks in `app-patterns.md`.
- **SHOULD** Simple, clear language; high contrast between text or interface and the
  background; an easily readable default font size. **MAY** Adjustable font size and contrast
  (advanced and intermediate levels).
- **SHOULD** No flickering images or repetitive patterns (basic, cognitive), beyond the 2.3.1
  limit above.

## For more

The Game Accessibility Guidelines (basic / intermediate / advanced × motor, cognitive, vision,
hearing, speech, general) and the Xbox Accessibility Guidelines, which Microsoft says are "not
intended to act as a checklist to validate any type of compliance": use them as ideas, sized to
the game.

## How to check

Play the first minutes in grayscale and with the sound off: is anything lost? Run the flashes
through a photosensitivity analyzer if the game has flashes or fast effects (no specific tool
checked here). Remap a control and change the difficulty. Play with a keyboard only on the web.
