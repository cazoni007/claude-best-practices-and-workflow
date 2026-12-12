# Sources

The external sources this skill relies on, the version used and when each was last checked
against the original. How to refresh one: open it, compare it with what the skill says, fix the
skill if the source changed, then update the date. `Checked` is a date or `unchecked`; the kit's
tests warn when a check is missing or older than 12 months. The kit's own measurements carry their
dates in `references/measurements.md` and aren't repeated here. Claude Code changes often: re-check
its rows whenever a release note touches models, effort, subagents or usage.

| Source | Version | Checked | Used in |
|---|---|---|---|
| Claude Code behavior: `/model` (saved default, `s` for this session), `/effort`, `opusplan`, `/usage`, `/context`, `claude -p --output-format json` | 2.1.3xx | 2026-11-16 (observed) | `SKILL.md`, `references/how-usage-works.md` |
| Claude Code behavior: `CLAUDE_EFFORT` env var follows `/effort` and `--effort`; `UserPromptSubmit`/`SessionStart` hooks get no effort, `Stop` gets `effort.level`; no hook gets the model; a model switch mid-chat rewrites the cache, an effort change keeps it (sent as a mid-conversation `role: system` message, 2026-11-19) | 2.1.319 | 2026-11-19 (observed) | `SKILL.md`, `references/measurements.md` |
| Claude Code best practices: "clear between unrelated tasks", "after two failed corrections, `/clear` and write a better prompt", "delegate verbose operations to subagents" (a fresh subagent has to gather context the chat already had) | | 2026-11-18 | `SKILL.md` |
| [Claude Code memory docs](https://code.claude.com/docs/en/memory) ("target under 200 lines per CLAUDE.md file"; "Files over 200 lines consume more context and may reduce adherence"; skills load only when relevant) | | 2026-12-12 | `references/how-usage-works.md`, `../../hooks/preflight-reminder.mjs` |
| claude-api skill: model windows (Haiku, Sonnet, Opus 5.5: 1M input), prices, prompt-caching invalidation table (a top-level effort change would invalidate the messages cache) | cached 2026-11-03 | 2026-11-19 | `SKILL.md`, `references/measurements.md` |
| Horvitz, "Principles of Mixed-Initiative User Interfaces" (act when expected value beats inaction; defer to a less distracting time; the cost of bothering needlessly; doing less but correctly under uncertainty) | CHI 1999 | 2026-11-18 | `SKILL.md` |
| Amershi et al., "Guidelines for Human-AI Interaction" (G3 time interruptions to the task, G8 easy to dismiss, G13 learn from the user's actions, G16 convey how actions change future behavior) | CHI 2019 | 2026-11-18 | `SKILL.md` |
| Adamczyk & Bailey, "If Not Now, When?" (interruptions at task breakpoints: less annoyance and mental effort) | CHI 2004 | 2026-11-18 | `SKILL.md` |
| Anthropic, Claude's constitution (clarify on genuine ambiguity; not checking in "more than necessary for simple agentic tasks") | | 2026-11-17 | `SKILL.md` |
| NN/g, Nielsen, "Confirmation Dialogs Can Prevent User Errors (If Not Overused)" | 2018, reviewed 2026-08 | 2026-11-17 | `SKILL.md` |
| Claude Code compaction: [best practices](https://code.claude.com/docs/en/best-practices) ("a session past about 200K tokens that sits idle is compacted shortly before the cache expires"), [how Claude Code works](https://code.claude.com/docs/en/how-claude-code-works) ("detailed instructions from early in the conversation may be lost"), the settings schema shipped with the VS Code extension (`idleCompaction`, `precomputeCompactionEnabled`, `autoCompactWindow`), the transcripts' `compact_boundary` records | 2.1.327 | 2026-11-18 | `SKILL.md`, `references/measurements.md` |
| [Claude Code sub-agents docs](https://code.claude.com/docs/en/sub-agents) (model order: the call's `model` > the definition's `model`, `inherit` included > `CLAUDE_CODE_SUBAGENT_MODEL` > the parent's model; that variable alone doesn't move `Explore` or `Plan`; `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` ignores definitions and the call's `model`; forks always run on the parent's model; `general-purpose`, `Explore`, `Plan` and `claude` inherit, `web-fetch` and `claude-code-guide` run on Haiku, `statusline-setup` on Sonnet; a project agent overrides a built-in of the same name; custom agents get CLAUDE.md unless `omitClaudeMd`, `Explore` and `Plan` start without it; plugin agents don't support `hooks`, `mcpServers`, `permissionMode`) | | 2026-12-12 | `SKILL.md`, `references/measurements.md`, `../../hooks/agent-guard.mjs` |
| [Claude Code hooks docs](https://code.claude.com/docs/en/hooks) (PreToolUse `hookSpecificOutput.permissionDecision` `deny` or `ask` with `permissionDecisionReason`; a hook that fails or times out doesn't block the call; `agent_id` and `agent_type` mark calls inside a subagent) | | 2026-12-12 | `references/measurements.md`, `../../hooks/agent-guard.mjs` |
| Claude Code behavior: PreToolUse fires on `Agent` and on `SendMessage` (`to`, `message`, `summary`; an agent's id in `to`); a deny reason reaches Claude verbatim; `ask` in `claude -p` comes back denied with the reason; an agent's transcript is `<session>/subagents/agent-<id>.jsonl` with each reply's `message.model`; settings `env` reaches hooks (seen in 5a, 2026-11-25) | 2.1.326 | 2026-12-12 (observed, Haiku probes with a logging hook) | `references/measurements.md`, `../../hooks/agent-guard.mjs` |
| [midudev/better-claude](https://github.com/midudev/better-claude) (`use-haiku`, `think-hard` mods, Claude Code ≥ 2.1.289) | | 2026-11-06 (README and versions; source code not read) | `SKILL.md`, `references/how-usage-works.md` |
| Chroma, "Context Rot" (18 models) | 2025-07 | 2026-11-14 | `SKILL.md` |
| Liu et al., "Lost in the Middle" | TACL 2023 | 2026-11-14 | `SKILL.md` |
| Anthropic, "Effective context engineering for AI agents" | 2025-09 | 2026-11-14 | `SKILL.md` |
