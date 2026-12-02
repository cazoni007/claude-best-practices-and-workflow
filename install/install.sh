#!/usr/bin/env bash
# macOS/Linux version of install.ps1. Safe to run again after every `git pull`.
# Usage (from the repo root): bash install/install.sh
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
target="$HOME/.claude/CLAUDE.md"
# The kit's part of CLAUDE.md sits between these two lines; the rest of the file is the user's and
# is kept. Older versions owned the whole file under a "Managed by" first line (matched by prefix).
begin="<!-- BEGIN claude-best-practices-and-workflow: written by the kit's installer from your profile and global/method.md; edit those, then run the installer again. Your own lines go outside this block and are kept. -->"
begin_prefix='<!-- BEGIN claude-best-practices-and-workflow'
end='<!-- END claude-best-practices-and-workflow -->'
managed='<!-- Managed by claude-best'

mkdir -p "$HOME/.claude"
# The profile is personal and lives in the user's private hub: <hub>/profile.md, with the hub's
# path in ~/.claude/context-hub.json. global/profile.md (git-ignored) is the fallback for a
# computer without a hub. Without either, only the method is installed.
hub_path=""
if [ -f "$HOME/.claude/context-hub.json" ]; then
  hub_path="$(sed -n 's/.*"path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$HOME/.claude/context-hub.json" | head -n 1)"
fi
profile=""
if [ -n "$hub_path" ] && [ -f "$hub_path/profile.md" ]; then
  profile="$hub_path/profile.md"
elif [ -f "$repo/global/profile.md" ]; then
  profile="$repo/global/profile.md"
fi
block="$(mktemp)"
{
  printf '%s\n\n' "$begin"
  if [ -n "$profile" ]; then cat "$profile"; echo; fi
  cat "$repo/global/method.md"
  printf '\n%s\n' "$end"
} | tr -d '\r' > "$block" # plain line ends, so a second run writes the same file (Git Bash's awk drops \r)
if [ ! -f "$target" ] || grep -qF "$managed" "$target"; then
  # No file yet, or the whole file was written by an older version of the kit
  cp "$block" "$target"
elif grep -qF "$begin_prefix" "$target"; then
  if ! grep -qF "$end" "$target"; then
    rm -f "$block"
    echo "$target has the kit's BEGIN line but no END line: fix or remove that block, then run this again." >&2
    exit 1
  fi
  awk -v blockfile="$block" -v b="$begin_prefix" -v e="$end" '
    !done && index($0, b) == 1 { while ((getline line < blockfile) > 0) print line; inside = 1; next }
    inside { if (index($0, e) == 1) { inside = 0; done = 1 } next }
    { print }
  ' "$target" > "$target.tmp" && mv "$target.tmp" "$target"
else
  # A CLAUDE.md of the user's own: backed up once, then kept below the kit's block
  backup="$target.bak-$(date +%Y%m%d-%H%M%S)"
  cp "$target" "$backup"
  echo "Existing CLAUDE.md backed up to $backup; its lines are kept below the kit's block"
  { cat "$block"; echo; cat "$backup"; } > "$target"
fi
rm -f "$block"
echo "Global instructions -> $target"
if [ -n "$profile" ]; then echo "  profile: $profile"; else echo "  no profile found: type /best-practices:setup in Claude Code (a short interview writes it), then run this again"; fi

# A VS Code terminal can pass its debugger variable BUN_INSPECT to `claude`, which then failed with
# EADDRINUSE on that port (seen once, from the extension). This script runs in its own shell.
unset BUN_INSPECT
if claude plugin marketplace list 2>&1 | grep -q cazoni007-kit; then
  claude plugin marketplace update cazoni007-kit
else
  claude plugin marketplace add "$repo"
fi
if claude plugin list 2>&1 | grep -q best-practices; then
  claude plugin update best-practices@cazoni007-kit
else
  claude plugin install best-practices@cazoni007-kit
fi
# Status line and the effort-read allow rules (a plugin can't set them, so they go in ~/.claude/settings.json)
if command -v node >/dev/null 2>&1; then
  node "$repo/statusline/configure.mjs"
else
  echo "Node.js not found: the kit's hooks need it and fail without it. Status line and effort-read rules skipped. Install Node.js, then run this again."
fi
echo "Done. Restart Claude Code to load the changes."
