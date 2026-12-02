# Installs (or updates) the kit on this computer. Safe to run again after every `git pull`.
#   1. Writes your profile (profile.md in your hub, if found) + global/method.md into a marked block
#      of ~/.claude/CLAUDE.md, keeping the rest of the file (backs up a CLAUDE.md of your own, once)
#   2. Registers this folder as a Claude Code marketplace and installs/updates the plugin
#   3. If Node.js is installed: sets the status line (model, effort, context, plan limits) unless
#      you have your own, and allows the method's effort read (two exact commands)
# Usage (PowerShell, from the repo root):  powershell -ExecutionPolicy Bypass -File install/install.ps1
#   (Bypass lifts Windows' script policy for this one run only; a policy set by Group Policy still wins)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$claudeDir = Join-Path $HOME '.claude'
$target = Join-Path $claudeDir 'CLAUDE.md'
# The profile is personal and lives in the user's private hub: <hub>/profile.md, with the hub's
# path in ~/.claude/context-hub.json. global/profile.md (git-ignored) is the fallback for a
# computer without a hub. Without either, only the method is installed.
function Find-Profile {
  $hubConfig = Join-Path $HOME '.claude\context-hub.json'
  if (Test-Path $hubConfig) {
    try { $hubPath = (Get-Content $hubConfig -Raw | ConvertFrom-Json).path } catch { $hubPath = $null }
    if ($hubPath -and (Test-Path (Join-Path $hubPath 'profile.md'))) { return (Join-Path $hubPath 'profile.md') }
  }
  $local = Join-Path $repo 'global\profile.md'
  if (Test-Path $local) { return $local }
  return $null
}
$profilePath = Find-Profile
$sources = @($profilePath, (Join-Path $repo 'global\method.md')) | Where-Object { $_ }
# The kit's part of CLAUDE.md sits between these two lines; the rest of the file is the user's and
# is kept. Older versions owned the whole file under a "Managed by" first line (matched by prefix).
$begin = '<!-- BEGIN claude-best-practices-and-workflow: written by the kit''s installer from your profile and global/method.md; edit those, then run the installer again. Your own lines go outside this block and are kept. -->'
$beginPrefix = '<!-- BEGIN claude-best-practices-and-workflow'
$end = '<!-- END claude-best-practices-and-workflow -->'
$managed = '<!-- Managed by claude-best'

New-Item -ItemType Directory -Force $claudeDir | Out-Null

# 1) Global instructions
$parts = $sources | ForEach-Object { Get-Content $_ -Raw -Encoding utf8 }
$block = "$begin`n`n" + ($parts -join "`n").TrimEnd() + "`n`n$end"
$existing = if (Test-Path $target) { [System.IO.File]::ReadAllText($target) } else { $null }
if ($null -eq $existing -or $existing.Contains($managed)) {
  # No file yet, or the whole file was written by an older version of the kit
  $content = "$block`n"
} elseif ($existing.Contains($beginPrefix)) {
  $start = $existing.IndexOf($beginPrefix)
  $stop = $existing.IndexOf($end, $start)
  if ($stop -lt 0) { throw "$target has the kit's BEGIN line but no END line: fix or remove that block, then run this again." }
  $content = $existing.Substring(0, $start) + $block + $existing.Substring($stop + $end.Length)
} else {
  # A CLAUDE.md of the user's own: backed up once, then kept below the kit's block
  $backup = "$target.bak-$(Get-Date -Format yyyyMMdd-HHmmss)"
  Copy-Item $target $backup
  Write-Host "Existing CLAUDE.md backed up to $backup; its lines are kept below the kit's block"
  $content = "$block`n`n" + $existing
}
[System.IO.File]::WriteAllText($target, $content, (New-Object System.Text.UTF8Encoding $false))
Write-Host "Global instructions -> $target"
if ($profilePath) { Write-Host "  profile: $profilePath" } else { Write-Host '  no profile found: type /best-practices:setup in Claude Code (a short interview writes it), then run this again' }

# 2) Marketplace + plugin
# A VS Code terminal can pass its debugger variable BUN_INSPECT to `claude`, which then failed with
# EADDRINUSE on that port (seen once, from the extension). Cleared for these calls, then restored:
# the script runs in the caller's PowerShell session.
$bunInspect = $env:BUN_INSPECT
$env:BUN_INSPECT = $null
# Windows PowerShell 5.1 turns a native command's stderr line into a terminating error under 'Stop'
# when it's redirected with 2>&1: relaxed for the two lookups whose output is only searched
$ErrorActionPreference = 'Continue'
$marketplaces = claude plugin marketplace list 2>&1 | Out-String
$plugins = claude plugin list 2>&1 | Out-String
$ErrorActionPreference = 'Stop'
if ($marketplaces -match 'cazoni007-kit') {
  claude plugin marketplace update cazoni007-kit
} else {
  claude plugin marketplace add $repo
}
if ($plugins -match 'best-practices') {
  claude plugin update best-practices@cazoni007-kit
} else {
  claude plugin install best-practices@cazoni007-kit
}
$env:BUN_INSPECT = $bunInspect

# 3) Status line and the effort-read allow rules (a plugin can't set them, so they go in ~/.claude/settings.json)
if (Get-Command node -ErrorAction SilentlyContinue) {
  node (Join-Path $repo 'statusline\configure.mjs')
} else {
  Write-Host 'Node.js not found: the kit''s hooks need it and fail without it. Status line and effort-read rules skipped. Install Node.js, then run this again.'
}

Write-Host "`nDone. Restart Claude Code (or open a new session) to load the changes."
