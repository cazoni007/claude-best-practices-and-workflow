# The handoff brief

A single Markdown file, `brief.md`, written in English, so a new session with no access to the
original chat can continue without asking what was already decided.

## Sections

1. **Goal**: what the product is, for whom, and what the first version must do.
2. **Decisions made**: each one with the reason and the alternatives discarded.
3. **Stack and architecture**: what's chosen, what's still open.
4. **Constraints**: legal, security and data (personal or financial data, payments, consent),
   budget, deadlines.
5. **Team**: who does what. Roles and first names only, no contact details.
6. **Open questions**: what's still undecided, and who decides it.
7. **Glossary**: domain terms and what they mean in this project.
8. **Don't**: approaches rejected and why, so nobody proposes them again.
9. **Shareable or private**: for each section, whether it can go in the team's repository or
   must stay private (the hub).

## Rules

- Only what was actually agreed in the chat. Mark anything uncertain as **"unconfirmed"** instead
  of guessing.
- No secrets, no real personal or financial data, no contact details.
- At the top, one line with the date and where it came from ("From the claude.ai chat
  'acme-shop', 2026-11-06").

## Prompt for a chat without the kit

If the browser doesn't have this skill, the user can paste this in the old chat:

> We're moving this project to Claude Code. Write a project brief as a single Markdown file I
> can download (`brief.md`), in English, so a new Claude session with no access to this chat can
> continue without asking what we already decided. Use exactly these sections: 1. Goal,
> 2. Decisions made (with reasons and discarded alternatives), 3. Stack and architecture,
> 4. Constraints (legal, security, data, budget, deadlines), 5. Team (roles and first names
> only), 6. Open questions (and who decides), 7. Glossary, 8. Don't (rejected approaches and
> why), 9. Shareable or private (for each section). Write only what we actually agreed. Mark
> anything uncertain as "unconfirmed" instead of guessing.
