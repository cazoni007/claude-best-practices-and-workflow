# UX writing: the words in the interface

Labels, buttons, messages, empty states, emails the product sends. The words are part of the
design and get the same evidence. Write in the users' language and register (formal or informal
"you" is a brand decision; keep it consistent). Error-message rules are in `forms.md`.

## Principles

- **SHOULD** Plain language (GOV.UK: "Plain English is mandatory"): common words, active voice,
  split sentences over about 25 words, at most five sentences per paragraph.
- **SHOULD** "Bigger ideas, fewer words" (Microsoft Writing Style Guide): cut what doesn't help
  the user act.
- **SHOULD** "Write like you speak" (Microsoft): "Invalid ID" becomes an example of a valid one.
- **SHOULD** Front-load: the words that matter first in headings, links, buttons and list items
  (Microsoft); people scan the start of lines (NN/g's F-pattern).
- **SHOULD** Sentence-style capitalization in headings, buttons and labels (Microsoft); only the
  first word and proper names capitalized.

## Buttons and links

- **SHOULD** Start with a verb and name the outcome: "Book appointment", "Delete 3 invoices",
  "Download the price list (PDF, 2 MB)". Avoid "OK", "Yes", "Submit", "Click here" (NN/g on
  OK/Cancel: name buttons for what they do).
- **SHOULD** Button order follows the platform's convention (NN/g); the default button is the
  most common choice, except for destructive actions (`app-patterns.md`).
- **MUST** Link text makes sense on its own or with its sentence (WCAG 2.4.4); the accessible
  name contains the visible label (2.5.3).

## Messages by state

| State | Say | Example |
|---|---|---|
| Empty | what will appear and how to start | "No bookings yet. Share your booking link to get the first one." |
| Error | what happened and how to fix it, no blame | "We couldn't save the changes. Check your connection and try again." |
| Success | what changed, briefly; a toast is fine | "Invoice sent to the client" |
| Loading over 10 s | what is happening and how long | "Importing 1,200 contacts, about 1 minute" |
| Destructive confirm | the specific consequence | "Delete this workspace? Its 48 projects will be deleted for everyone." |

- **SHOULD** No "oops", jokes or apologies in errors (GOV.UK lists "sorry" and "oops" among the
  words to avoid).
- **SHOULD** Use the users' words, not the database's: "client", not "entity"; "booking", not
  "reservation record". A card sort or the client's own messages show which words they use.

## For non-technical clients

Texts the client approves (landing copy, emails) go to them without jargon, with the visible
text as it will appear. A placeholder is marked as such so it never ships (`client-website-workflow`).

## How to check

Read every screen's text aloud; list all button labels on one page and check each starts with a
verb and names its outcome; search the code's dictionaries for "OK", "Submit", "Error", "invalid",
"oops"; in a usability test (`research.md`), note every word people hesitate on.
