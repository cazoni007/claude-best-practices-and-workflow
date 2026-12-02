#!/usr/bin/env bash
# macOS/Linux version of install.ps1. Safe to run again after every `git pull`.
# Usage (from the repo root): bash install/install.sh
set -euo pipefail
repo="$(cd "$(dirname "$0")/.." && pwd)"
target="$HOME/.claude/CLAUDE.md"
# Matched by prefix, so markers written by earlier versions of the kit still count as the kit's
managed='<!-- Managed by claude-best'
marker='<!-- Managed by claude-best-practices-and-workflow: edit your profile (profile.md in your hub) or global/method.md in the kit, then run install/install.sh -->'

mkdir -p "$HOME/.claude"
if [ -f "$target" ] && ! grep -qF "$managed" "$target"; then
  cp "$target" "$target.bak-$(date +%Y%m%d-%H%M%S)"
  echo "Existing CLAUDE.md backed up"
fi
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
{
  printf '%s\n\n' "$marker"
  if [ -n "$profile" ]; then cat "$profile"; echo; fi
  cat "$repo/global/method.md"
} > "$target"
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
