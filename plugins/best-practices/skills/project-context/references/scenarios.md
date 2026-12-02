# Scenarios

Find the row that matches the session-start status, then act. Ask at most once per project per
machine, in one sentence, and write the `project-context.md` pointer afterwards.

| # | What the status shows | What to do |
|---|---|---|
| 1 | **New project**: no repo context, no memory, no hub folder | Ask once, in the user's language: "Does this project have context somewhere else (a browser chat, another computer)?". If not, start working and create `<hub>/<project>/` when the first fact worth keeping appears, not an empty folder up front |
| 2 | **Existing project, no context anywhere** (code and history, nothing for Claude) | Ask the same once. If there's nothing, offer to rebuild a draft `context.md` from the README, git log and code, marked "draft: confirm or correct" |
| 3 | **Only local memory** (the kit was installed after the work started) | Offer to move it into the hub: a table of each memory file → hub / stays local / already in the global instructions. Archive the originals, write the pointer |
| 4 | **Only the hub folder** (a new computer, or a new chat) | Pull, read it, summarize in 3 to 5 lines what you recovered and the open items, write the pointer |
| 5 | **Hub folder and local memory with project facts** | The hub wins for project facts. Offer to move what only memory has. If they contradict, ask which is current |
| 6 | **The repo already has context** (a team `CLAUDE.md`, docs) | Follow it: project rules first. Don't copy it into the hub. The hub holds only the user's private notes; if something there would help the team, propose adding it to the repo and let the team decide |
| 7 | **Client-owned repo** (AI notes stay out of git) | Shareable decisions → README. Everything else → hub |
| 8 | **Context in a claude.ai chat** | Browser side: the brief (`brief.md`). Claude Code side: file it in `<hub>/<project>/brief.md`, then split it: shareable → repo, private → `context.md`; ask about each "unconfirmed" |
| 9 | **Context in another computer's local memory**, no hub | Explain both ways: on that computer, move it into the hub (best); or copy its memory folder by hand |
| 10 | **The user chose "local only"** and says they're switching computers | Say the context won't travel and offer to set up the hub now |
| 11 | **Hub configured but missing on disk, or not reachable** (no SSH key, offline) | Offer to clone it. Without access, work with local context and note what needs syncing |
| 12 | **The user is about to continue elsewhere** ("I'm moving to the laptop", "I'll continue in another chat", in any language) | Update `<project>/context.md`, commit, push, one line |

The status shows "hub: not set up on this computer": if the profile names a hub, it's row 11
(offer to clone); if there is no profile, ask whether the user already has a hub ("Nothing set
up on this computer" in `SKILL.md`).
