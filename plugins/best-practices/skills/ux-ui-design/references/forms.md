# Forms, errors and login

Applies to every form: a contact form on a landing, a booking flow, a checkout, a settings page
in an app. Levels as in the method; the accessibility floor (MUST) is WCAG 2.2 AA. Server-side
validation and what the form must never trust are security rules: `secure-development` →
`references/checklists.md` (Input and output).

## Structure

- **SHOULD** Question protocol (GOV.UK): ask a question only if you know why you need the answer
  and what you will do with it. Every field cut is one less chance to abandon (checkout data in
  `commerce.md`).
- **SHOULD** Long or branching forms: start with one thing per page and merge pages only when
  research shows it helps (GOV.UK form structure). Eligibility questions first, so nobody fills
  ten fields to learn they don't qualify.
- **SHOULD** Each page's heading is the question (`<h1>`); a back link; the button says what
  happens next ("Continue", "Book appointment"), not "Next" or "Submit" (wording in `writing.md`).
- **MUST** Don't ask for the same information twice in one process: offer "same as shipping",
  keep entered data after a failed submit (WCAG 3.3.7 Redundant Entry, A).
- **MUST** `autocomplete` on fields about the user (name, email, tel, address, cc-number...)
  (WCAG 1.3.5 Identify Input Purpose, AA).

## Labels, hints and placeholders

- **MUST** A visible label for every field (WCAG 3.3.2); a placeholder is not a label.
- **SHOULD** Hints (format, example) outside the field, under the label; placeholders "often
  hurt usability more than help it" (NN/g: they vanish while typing, look like filled values,
  low contrast).

## Required and optional fields: decide by context

The sources disagree. GOV.UK: "Never mark mandatory fields with asterisks"; ask only what you
need and mark the rest "(optional)". NN/g (Budiu, 2019): "mark all the required fields", the
asterisk is familiar; marking optional fields too is "a nice perk"; "Only marking optional fields
makes it difficult for people to fill out the form". Both agree on the floor:

- **MUST** Users can tell which fields are required before submitting (WCAG 3.3.2), and required
  fields carry the `required` attribute (or `aria-required="true"`) so screen readers announce
  it. **MUST** The marker is not color alone (1.4.1) and meets 3:1 against its background.
- **SHOULD NOT** An instruction at the top ("all fields are required") as the only cue: NN/g,
  "People don't read instructions at the top of forms".

Default by context (the project's existing convention wins over all of these):

| Context | Default | Why |
|---|---|---|
| Login; a sign-up that looks like a login (2–3 fields) | no marks | NN/g: "Either design is acceptable for login forms" |
| One question per page (GOV.UK pattern) | "(optional)" on the rare optional page, no asterisk | every page is required by default; an asterisk tells nothing |
| Public service or a broad audience with low digital experience | GOV.UK style: question protocol, "(optional)", no asterisk | GOV.UK Service Standard, point 5: "Government services must work for everyone who needs to use them", including people who lack digital skills or confidence |
| Everything else (contact, booking, checkout, app forms) | asterisk on each required field + "(optional)" on optional ones | meets NN/g's rule and GOV.UK's optional marking; only breaks GOV.UK's asterisk ban |

Say in the proposal which row applies and why; the user decides.

## Validation timing: decide by form

Both sources: **MUST NOT** validate while the user is still typing (GOV.UK: it causes "problems -
especially for users who type more slowly"; NN/g: "avoid prematurely displaying errors").
Exceptions both accept: a live character count; requirements of a new password shown as you type.

- **SHOULD** Short forms (one screen, few fields): validate when the user leaves the field (NN/g:
  "avoid showing an error until the user has finished with the field and moved to the next
  field").
- **SHOULD** Long or multi-step forms: validate on submit / Continue and show an error summary
  (GOV.UK: "Do not validate when the user moves away from a field").
- **MUST** Validate on the server too, whatever the client does (GOV.UK: "You'll always need to
  carry out server side validation"; `secure-development`). **MAY** `novalidate` on the form so
  the browser's own bubbles don't compete with the designed messages (GOV.UK).

## Error messages

- **MUST** Errors are identified and described in text (WCAG 3.3.1) and, where a fix is known,
  suggested (3.3.3); never shown by color or animation alone (NN/g, WCAG 1.4.1).
- **SHOULD** Next to the field, above it or below the label; the same wording at the field and in
  the summary (GOV.UK). Never in a tooltip (NN/g) or a toast (`app-patterns.md`).
- **SHOULD** Say what happened and how to fix it: "Enter your first name", "Name must be 35
  characters or less", "The date your passport was issued must be in the past". Too generic:
  "This field is required", "An error occurred". No "please", "sorry", "oops", "invalid",
  "forbidden", "you forgot" (GOV.UK); no blame (NN/g).
- **MUST** Keep what the user typed (3.3.7 for re-entry; NN/g: preserve input); never clear the
  form on error.
- **SHOULD** Error summary (GOV.UK), even for one error: at the top, heading "There is a
  problem", one link per error that moves focus to the field; focus moves to the summary on
  submit; the page title gets an "Error: " prefix. It is never the only indicator (NN/g): each
  field shows its own message too.

## Login and authentication (WCAG 3.3.8, AA)

- **MUST** No step that requires remembering, transcribing or solving something unless there's an
  alternative: allow paste in password and code fields, let password managers fill the form
  (proper `autocomplete="username"` / `"current-password"` / `"new-password"` /
  `"one-time-code"`), no "type the 3rd character of your password", no math or puzzle CAPTCHA
  without an alternative.
- **MUST** One-time code fields accept a pasted code, also when split into one box per digit.
- Passkeys, WebAuthn, biometrics and QR scanning are not cognitive tests and pass 3.3.8.

## How to check

Tab through the form with the keyboard only; submit it empty and with each error; read it with
a screen reader (NVDA or VoiceOver) once; paste into every password and code field; let the
browser's password manager fill it; axe on each error state.

Reviewing from the code instead of running it: go field by field and check its label, its
required marking on screen plus `required` / `aria-required` (validation that only runs on
submit is not a marking), its `autocomplete` token, its error text and whether that text is
tied to the field (`aria-describedby`), then where the error summary sits.
