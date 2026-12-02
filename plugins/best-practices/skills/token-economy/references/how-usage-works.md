# How usage works, in plain words

Use this when someone asks why their limits run out or how to save. Explain it in their language,
without jargon, and with an example from their own session when possible.

## The four costs

1. **The conversation is re-sent every turn.** Claude doesn't "remember" between messages: each
   time, it reads the whole conversation again, including every file it opened and every log it
   saw. The cache stores what was already sent so re-reading costs much less than reading it the
   first time, but it isn't free, and it expires after a while without activity. A long chat
   costs more with every message. Answer quality held better than that suggests: in the kit's
   tests Opus kept it up to ~300K tokens, and Haiku was the first to slip (1 of 3 runs at 600K).
2. **The model.** Haiku is the cheapest and fastest, Sonnet is in the middle, Opus is the
   strongest and the most expensive. Opus earns its cost on hard problems; for reading,
   searching or summarizing, a smaller model is enough.
3. **Effort.** It's how much the model thinks before answering, from `low` to `max`. That
   thinking is made of tokens too. Leaving `high` on all the time means paying for deep thinking
   even to rename a variable.
4. **Subscription or API.** With Pro or Max there's no per-token bill, but there are usage
   limits. Saving means the limits last longer. With an API key, every token is billed.

## What always loads

Some text is paid on every call of every chat, before any work: the global `CLAUDE.md`, each
skill's and agent's description, each MCP server's tools, and what hooks print (a hook's text
stays in the chat and is re-sent on every later call). `/context` shows what each one takes. For
this kit it was at most ~12.7K tokens at the start of a chat (2026-11-18), about 2–3% of a Pro
5-hour window over a 150-call chat (derived from one calibration: ~$0.30 API-equivalent per 1%,
`measurements.md`, "Method"). It also costs attention:
Claude Code's docs say longer `CLAUDE.md` files "reduce adherence" and suggest under 200 lines.

Before adding a line, a hook or a plugin there, state:

1. **Cost**: characters or tokens per message or per chat, and upkeep (what breaks when Claude
   Code changes, and whether anyone would notice).
2. **Benefit**: what went wrong without it and how often, compared with runs without it, or
   "not measured". One bad experience is a reason to test, not yet a rule.
3. **How it stays checked**: a test or a re-run anyone can repeat ("watch in real use" isn't a
   check: nobody audits their own chats); anything not measured is measured or removed before a
   release, and with no benefit shown, removed.

The cheapest place that still works wins. A skill loads only when its topic comes up, so a rule
needed before that stays always-loaded: in the kit's tests the model-fit check worked only from
the always-loaded text and a hook note, while its skill loaded 0 of 6 times when it was due.

## Habits that save the most

From most to least impact:

- **`/clear` between unrelated tasks.** It starts a new conversation with empty context. Save
  what matters first (memory, a notes file, the README).
- **At the end of a long task, save the notes, then `/clear`**, rather than `/compact` (which
  replaces the conversation with a summary): in the kit's tests one compaction was about the same
  as continuing, and a second one lost details. Below ~100K tokens, continuing is cheaper.
- **Point, don't paste.** Give `file:line` or the five relevant lines of an error, not the whole
  file or the whole log.
- **Delegate noisy work.** A subagent can read a long log or search the whole repo and bring back
  only the conclusion, so the noise never enters the main conversation.
- **Keep always-loaded files short.** `CLAUDE.md` is read every turn; detailed playbooks belong in
  skills, which load only when their topic comes up.
- **Plan on a strong model, implement on a cheaper one** (`/model opusplan` does it on its own).
- **Pick the model by the task, not by habit**, using the table in `SKILL.md`.

## The status line

The kit's status line (`statusline/statusline.mjs`, needs Node.js; the installer sets it and
never replaces one the user already has). Illustrative values:
`Opus 5.5 · high | context 34% | limits 5h 12% · week 40%`.

- **context** is how full the conversation is: the skill's "Long chats" says when to suggest
  `/clear`.
- **limits** is how much of the plan's 5-hour and weekly limits is used (Pro/Max, after the first
  reply). With an API key it shows the session's cost instead.
- When you show an example like the one above, say the numbers are made up.

## Common questions

- **"How do I get the `_` and `+` shortcuts?"** They are optional (the kit works without them)
  and come from midudev's `better-claude` plugins (MIT, github.com/midudev/better-claude):

  ```
  /plugin marketplace add midudev/better-claude
  /plugin install use-haiku@better-claude
  /plugin install think-hard@better-claude
  ```

  They are mods (Claude Code 2.1.289 or newer) that act on every request of the marked turn.
  They only switch between Anthropic models, so nothing goes to another provider. As with any
  third-party code, read their source before installing.

- **"Does the model button change by itself?"** No. It shows the model of the main conversation,
  which stays the one the user chose. Automatic switching happens inside: a subagent with its own
  model, or a mod like `use-haiku` that changes the model of one turn and says which one answered.
- **"Does Claude measure and learn which model fits while it works?"** No. Claude doesn't learn
  between sessions. Measuring means running the same tasks with different models, comparing
  quality and cost, and writing the result into the kit.
- **"Should I use a router that sends the work to cheaper models from other providers?"** Not on
  projects with client, personal or financial data: the code goes to whatever provider the
  router picks, the savings claims are usually not measured, and Claude Code is tuned for Claude
  models.
