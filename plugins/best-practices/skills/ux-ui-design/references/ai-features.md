# AI and chat features

For AI inside a product: a chat assistant, generated text or images, suggested replies,
automatic summaries or classification. The backbone is Microsoft's 18 guidelines for
human-AI interaction (HAX; Amershi et al., CHI 2019), cited as G1–G18. Loading, errors and
destructive actions follow `app-patterns.md`. Levels as in the method.

## Say it's an AI

- **MUST** With users in the EU: people are told they are interacting with an AI system, unless
  it's obvious from the context, at the latest at the first interaction (EU AI Act art. 50(1) and
  50(5), applicable since 2026-08-02). Who counts as "provider" or "deployer" and the other
  duties are a lawyer's call: `project-audit` names the law in its users'-countries check.
- **SHOULD** Everywhere else too: a visible label on the assistant and on generated content (HAX
  G1, make clear what the system can do; people calibrate trust only if they know).
- Marking generated images, audio, video or text in a machine-readable way (art. 50(2)) falls on
  the providers of the generating system; for systems on the market before 2026-08-02 the
  deadline is 2026-12-02 (art. 111(4), added by Regulation (EU) 2026/1744). When the project
  calls a model provider's API, check what that provider already marks.

## Set expectations

- **SHOULD** Say what it can do and how well (G1, G2): concrete examples of good requests, and
  where it can be wrong, next to the output that matters ("check amounts and dates before
  sending").
- **SHOULD** Don't make chat the default. NN/g: chat interfaces have "deep-rooted usability
  problems" and hybrid interfaces are expected; put the AI where the task already is (a
  "Summarize" button, a suggested reply, a pre-filled field) and keep chat for open-ended tasks
  (HAX G4: "Show contextually relevant information").
- **SHOULD** Prompt suggestions are specific to the screen and the user's data, or people ignore
  them; follow-up suggestions after an answer are the most useful (NN/g, prompt suggestions).

## When it's wrong (G7–G11)

It will be wrong sometimes; design for that case first.

- **SHOULD** Easy to call, easy to dismiss, easy to correct: a suggestion goes away with one
  action, the output can be edited before it's used, and it can be regenerated (G7, G8, G9).
- **SHOULD** When unsure, narrow down instead of guessing: ask a question or offer two or three
  options (G10, scope services when in doubt).
- **SHOULD** Show why: the sources or data it used, so people can check (G11).
- **MUST** The AI never performs an irreversible action (sending, paying, deleting, publishing)
  without the person confirming it or being able to undo it (the kit's MUST: harm that is hard
  to undo; how to choose confirm or undo: `app-patterns.md`, "Destructive actions").

## Waiting

- **SHOULD** Apply the loading table in `app-patterns.md`. A long generation shows progress
  and a Stop button (NN/g: over 10 s, "a clearly signposted way for the user to interrupt").
- **SHOULD** Screen readers get the answer when it's complete, not every fragment: the answer
  region carries `aria-busy="true"` while it streams and `false` when done (WAI-ARIA 1.2: it
  "Indicates an element is being modified and that assistive technologies MAY want to wait
  until the modifications are complete"). Check it with a screen reader.
- Errors (timeouts, refused requests, limits) follow `app-patterns.md`: never only in a toast,
  and what the person can do next.

## Over time (G12–G18)

- **SHOULD** Remember recent context within a session (G12); adapt slowly and say when the
  behavior changes (G14, G18).
- **SHOULD** Feedback per answer, not only a global rating (G15, granular feedback); global
  controls to turn the feature off or clear its history (G17).

## Data

What users type is sent to a model provider: that's personal data processing. Use the
`secure-development` skill (its personal data and logging checklists apply to prompts and
answers too) and the users'-countries law in `project-audit`.

## How to check

Feed it requests that make it fail on purpose: can a person notice the mistake, fix it and undo
its effect? Is the AI label visible before the first message? Can every AI action be dismissed
by keyboard and screen reader? Time a long answer against the loading table and press Stop.
Further patterns: Google PAIR Guidebook.
