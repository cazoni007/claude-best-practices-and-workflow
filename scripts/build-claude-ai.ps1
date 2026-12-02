# Builds what claude.ai (the browser/desktop chat) needs, into dist/ (git-ignored):
#   - one ZIP per skill, to upload in Settings > Capabilities > Skills
#   - personal-preferences.md: your profile (profile.md in your hub, if found) + method, to paste in Settings > Profile
# Usage (PowerShell, from the repo root):  .\scripts\build-claude-ai.ps1

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $repo 'dist'
$skills = Join-Path $repo 'plugins\best-practices\skills'

Remove-Item -Recurse -Force $dist -ErrorAction SilentlyContinue
New-Item -ItemType Directory $dist | Out-Null

# Each ZIP contains the skill folder itself (skill-name/SKILL.md ...), as claude.ai expects.
# Built entry by entry because Compress-Archive (Windows PowerShell 5.1) writes backslashes in
# the paths, and claude.ai rejects them ("Zip file contains path with invalid characters").
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
Get-ChildItem $skills -Directory | ForEach-Object {
  $zip = Join-Path $dist "$($_.Name).zip"
  $archive = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
  try {
    $root = $_.Parent.FullName.TrimEnd('\') + '\'
    Get-ChildItem $_.FullName -Recurse -File | ForEach-Object {
      $entry = $_.FullName.Substring($root.Length).Replace('\', '/')
      [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $entry)
    }
  } finally {
    $archive.Dispose()
  }
  Write-Host "Skill  -> $zip"
}

# Same content as ~/.claude/CLAUDE.md: profile (if found) + method
# The profile is personal and lives in the user's private hub: <hub>/profile.md, with the hub's
# path in ~/.claude/context-hub.json. global/profile.md (git-ignored) is the fallback for a
# computer without a hub.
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
$parts = @((Find-Profile), (Join-Path $repo 'global\method.md')) | Where-Object { $_ } |
  ForEach-Object { Get-Content $_ -Raw -Encoding utf8 }
[System.IO.File]::WriteAllText((Join-Path $dist 'personal-preferences.md'), ($parts -join "`n"), (New-Object System.Text.UTF8Encoding $false))
Write-Host "Prefs  -> $(Join-Path $dist 'personal-preferences.md')"
Write-Host "`nUpload only the skills you need in claude.ai > Customize > Skills (replace older copies)."
Write-Host "Turn them off there when you're done: enabled ones also sync into Claude Code and duplicate the plugin."
