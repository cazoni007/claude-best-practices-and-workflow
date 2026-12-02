// Called by the installers. Edits ~/.claude/settings.json, keeping every other setting and backing
// the file up once before the first change:
// - points Claude Code's status line (statusLine) at this kit's script, never replacing a status
//   line the user set up themselves;
// - allows the method's effort read (permissions.allow), which otherwise asks permission on every
//   pre-flight check and report line (3/3 on a Windows machine whose Claude Code had only
//   PowerShell). One command for every shell, since given `printenv` and `$env:` Haiku ran
//   `printenv` in PowerShell, where it doesn't exist. Exact command only. Measured in F4,
//   2026-11-24 (token-economy skill, references/measurements.md).

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Forward slashes: the command may run in Git Bash, which drops backslashes
const script = resolve(dirname(fileURLToPath(import.meta.url)), 'statusline.mjs').replaceAll('\\', '/');
const command = `node "${script}"`;
const EFFORT_READ = 'node -p process.env.CLAUDE_EFFORT';
const EFFORT_RULES = [`Bash(${EFFORT_READ})`, `PowerShell(${EFFORT_READ})`];
const dir = join(homedir(), '.claude');
const file = join(dir, 'settings.json');

let settings = {};
if (existsSync(file)) {
  try {
    settings = JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  } catch {
    console.log(`Settings skipped: ${file} is not valid JSON. Fix it and run the installer again.`);
    process.exit(0);
  }
}
let changed = false;

const current = settings.statusLine?.command;
if (current === command) {
  console.log('Status line -> already set');
} else if (current && !current.includes('statusline/statusline.mjs')) {
  console.log('Status line skipped: you already have your own (statusLine in settings.json).');
} else {
  settings.statusLine = { type: 'command', command };
  changed = true;
  console.log(`Status line -> ${command}`);
}

const allow = Array.isArray(settings.permissions?.allow) ? settings.permissions.allow : [];
const missing = EFFORT_RULES.filter((rule) => !allow.includes(rule));
if (missing.length) {
  settings.permissions = { ...settings.permissions, allow: [...allow, ...missing] };
  changed = true;
  console.log(`Effort read allowed -> ${missing.join(', ')}`);
} else {
  console.log('Effort read -> already allowed');
}

if (changed) {
  mkdirSync(dir, { recursive: true });
  if (existsSync(file) && !existsSync(`${file}.bak-kit`)) copyFileSync(file, `${file}.bak-kit`);
  writeFileSync(file, `${JSON.stringify(settings, null, 2)}\n`);
}
