# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months. What the profile holds follows the
kit's `global/profile.example.md`, not an external source.

| Source | Version | Checked | Used in |
|---|---|---|---|
| [Claude Code skills](https://code.claude.com/docs/en/skills): `disable-model-invocation: true` makes a skill one only the user starts | docs, 2026 | 2026-11-24 | `SKILL.md` |
| Claude Code's `~/.claude/plugins/known_marketplaces.json`: each marketplace's `installLocation` (a directory marketplace points to the kit's clone); not documented | Claude Code 2.1.326 | 2026-11-25 (observed) | `SKILL.md` |
| `git check-ignore -q <path>`: exit 0 when the path is ignored, also for a file that doesn't exist yet | git 2.x | 2026-11-25 (observed) | `SKILL.md` |
| The kit's runs on unasked agent use: a standing-request line in the profile 2/4, without it 0/6, asked by name 6/6 (`token-economy`, `references/measurements.md`, "5b.2") | Opus 5.5 high, Claude Code 2.1.326 | 2026-11-30 (measured) | `SKILL.md` |
