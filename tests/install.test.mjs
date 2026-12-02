// Tests for the installers (install/install.sh and install/install.ps1): the kit's block in
// ~/.claude/CLAUDE.md, the optional modules chosen by the profile's "Kit modules" line, and the
// CLAUDE.md cases of the 5d block test (bench, kit-side notes). Each case runs in its own temp home
// and against a throwaway copy of the kit, so a git-ignored global/profile.md never leaks in.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = mkdtempSync(join(tmpdir(), 'install-test-'));
after(() => rmSync(tmp, { recursive: true, force: true }));

// The kit copy: only what the installers read (install/, global/method.md, global/modules/, statusline/)
const kit = join(tmp, 'kit');
cpSync(join(repo, 'install'), join(kit, 'install'), { recursive: true });
mkdirSync(join(kit, 'global'), { recursive: true });
copyFileSync(join(repo, 'global', 'method.md'), join(kit, 'global', 'method.md'));
cpSync(join(repo, 'global', 'modules'), join(kit, 'global', 'modules'), { recursive: true });
cpSync(join(repo, 'statusline'), join(kit, 'statusline'), { recursive: true });

// A fake `claude` (does nothing) for the sh runner; the ps runner defines a `claude` function instead
const fakeBin = join(tmp, 'bin');
mkdirSync(fakeBin);
writeFileSync(join(fakeBin, 'claude'), '#!/usr/bin/env bash\nexit 0\n');
chmodSync(join(fakeBin, 'claude'), 0o755);

const BLOCK_PREFIX = '<!-- BEGIN claude-best-practices-and-workflow';
const BLOCK_END = '<!-- END claude-best-practices-and-workflow -->';
const marker = (name) => `<!-- best-practices module: ${name} -->`;
const normal = (text) => text.replace(/\r\n/g, '\n');
const count = (text, needle) => text.split('\n').filter((line) => line.includes(needle)).length;
const slash = (path) => path.replaceAll('\\', '/');

// Git Bash, never WSL's bash (C:\Windows\System32\bash.exe is on PATH on some Windows machines)
function findGitBash() {
  if (process.platform !== 'win32') return 'bash';
  const found = [];
  const execPath = spawnSync('git', ['--exec-path'], { encoding: 'utf8' });
  const match = execPath.status === 0 ? slash(execPath.stdout.trim()).match(/^(.*)\/(mingw64|usr)\/libexec\/git-core$/i) : null;
  if (match) found.push(`${match[1]}/bin/bash.exe`);
  found.push('C:/Program Files/Git/bin/bash.exe');
  return found.find((path) => existsSync(path)) || null;
}

// PowerShell: pwsh when installed, else Windows PowerShell 5.1 on Windows
function findPowerShell() {
  if (spawnSync('pwsh', ['-NoProfile', '-Command', 'exit 0']).status === 0) return 'pwsh';
  if (process.platform === 'win32') return 'powershell';
  return null;
}

const gitBash = findGitBash();
const powershell = findPowerShell();

// Runs one installer with HOME and USERPROFILE pointing at the case's home
function runInstaller(runner, home) {
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  for (const key of Object.keys(env)) if (/^path$/i.test(key)) delete env[key];
  let result;
  if (runner === 'sh') {
    env.PATH = `${fakeBin}${delimiter}${process.env.PATH || process.env.Path || ''}`;
    result = spawnSync(gitBash, [slash(join(kit, 'install', 'install.sh'))], { env, encoding: 'utf8' });
  } else {
    const script = join(kit, 'install', 'install.ps1');
    const command = `function claude {}; . '${script}'`;
    result = spawnSync(powershell, ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', command], { env, encoding: 'utf8' });
  }
  return { code: result.status, out: (result.stdout || '') + (result.stderr || '') };
}

// A case's home: .claude/ always; with a profile, context-hub.json and the hub's profile.md;
// with a CLAUDE.md, that file
let caseCount = 0;
function makeHome({ profile, claudeMd } = {}) {
  const home = join(tmp, `case-${caseCount++}`);
  mkdirSync(join(home, '.claude'), { recursive: true });
  if (profile !== undefined) {
    const hub = join(home, 'hub');
    mkdirSync(hub, { recursive: true });
    writeFileSync(join(hub, 'profile.md'), profile);
    writeFileSync(join(home, '.claude', 'context-hub.json'), JSON.stringify({ path: slash(hub) }));
  }
  if (claudeMd !== undefined) writeFileSync(join(home, '.claude', 'CLAUDE.md'), claudeMd);
  return home;
}
const claudeFile = (home) => join(home, '.claude', 'CLAUDE.md');
const backups = (home) => readdirSync(join(home, '.claude')).filter((name) => name.includes('.bak-'));
const PROFILE = '# My profile\n- Name: test\n';

const runners = [
  { name: 'sh', skip: gitBash ? false : 'Git Bash not found (checked git --exec-path and C:/Program Files/Git)' },
  { name: 'ps', skip: powershell ? false : 'no pwsh and no Windows PowerShell on this machine' },
];

for (const { name: runner, skip } of runners) {
  const t = (title, fn) => test(`${runner}: ${title}`, { skip }, fn);

  // Module selection (phase 6a)
  t('no profile: block has no module marker, says core only', () => {
    const home = makeHome();
    const { code, out } = runInstaller(runner, home);
    assert.equal(code, 0, out);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.match(text, /^<!-- BEGIN claude-best-practices-and-workflow/);
    assert.doesNotMatch(text, /<!-- best-practices module:/);
    assert.match(out, /modules: none/);
  });

  t('a profile without a Kit modules line: no module marker', () => {
    const home = makeHome({ profile: PROFILE });
    const { code, out } = runInstaller(runner, home);
    assert.equal(code, 0, out);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.doesNotMatch(text, /<!-- best-practices module:/);
    assert.match(out, /modules: none/);
  });

  t('"Kit modules: hub" loads hub only', () => {
    const home = makeHome({ profile: `${PROFILE}- Kit modules: hub\n` });
    const { code, out } = runInstaller(runner, home);
    assert.equal(code, 0, out);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    const hubText = normal(readFileSync(join(kit, 'global', 'modules', 'hub.md'), 'utf8'));
    assert.ok(text.includes(hubText), 'hub module content is in the block');
    assert.ok(text.includes(marker('hub')));
    assert.doesNotMatch(text, /<!-- best-practices module: models -->/);
    assert.match(out, /modules: hub\n/);
  });

  t('"Kit modules: models, hub" loads both, hub first whatever the profile order', () => {
    const home = makeHome({ profile: `${PROFILE}- Kit modules: models, hub\n` });
    const { code, out } = runInstaller(runner, home);
    assert.equal(code, 0, out);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.ok(text.indexOf(marker('hub')) > 0);
    assert.ok(text.indexOf(marker('hub')) < text.indexOf(marker('models')));
    assert.match(out, /modules: hub, models\n/);
  });

  t('an unknown name is warned about and skipped; the known one loads; exit 0', () => {
    const home = makeHome({ profile: `${PROFILE}- Kit modules: hub, foo\n` });
    const { code, out } = runInstaller(runner, home);
    assert.equal(code, 0, out);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.ok(text.includes(marker('hub')));
    assert.match(out, /unknown module "foo" in your profile's Kit modules line: skipped \(known: hub, models\)/);
    assert.match(out, /modules: hub\n/);
  });

  t('running twice gives the identical file with one BEGIN and one END line', () => {
    const home = makeHome({ profile: `${PROFILE}- Kit modules: hub, models\n` });
    assert.equal(runInstaller(runner, home).code, 0);
    const first = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.equal(runInstaller(runner, home).code, 0);
    assert.equal(normal(readFileSync(claudeFile(home), 'utf8')), first);
    assert.equal(count(first, BLOCK_PREFIX), 1);
    assert.equal(count(first, BLOCK_END), 1);
  });

  // The CLAUDE.md cases of the 5d block test
  t('no CLAUDE.md yet: the file is just the block, no backup', () => {
    const home = makeHome();
    assert.equal(runInstaller(runner, home).code, 0);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.ok(text.startsWith(BLOCK_PREFIX));
    assert.ok(text.trimEnd().endsWith(BLOCK_END));
    assert.equal(backups(home).length, 0);
  });

  t('an old kit file ("Managed by" first line) is replaced by the block, no backup', () => {
    const home = makeHome({ claudeMd: '<!-- Managed by claude-bests-practices old -->\n\nold method text\n' });
    assert.equal(runInstaller(runner, home).code, 0);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.ok(text.startsWith(BLOCK_PREFIX));
    assert.doesNotMatch(text, /old method text/);
    assert.equal(backups(home).length, 0);
  });

  t('a CLAUDE.md of the user is backed up once, the block goes first, own lines kept after END', () => {
    const home = makeHome({ claudeMd: '# My rules\n- always use tabs\n' });
    assert.equal(runInstaller(runner, home).code, 0);
    assert.equal(backups(home).length, 1);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.ok(text.startsWith(BLOCK_PREFIX));
    assert.ok(text.indexOf('always use tabs') > text.indexOf(BLOCK_END));
  });

  t('running again keeps the same file and makes no new backup', () => {
    const home = makeHome({ claudeMd: '# My rules\n- always use tabs\n' });
    runInstaller(runner, home);
    const after3 = readFileSync(claudeFile(home), 'utf8');
    assert.equal(runInstaller(runner, home).code, 0);
    assert.equal(readFileSync(claudeFile(home), 'utf8'), after3);
    assert.equal(backups(home).length, 1);
  });

  t('an own line added later is kept, and there is still one block', () => {
    const home = makeHome({ claudeMd: '# My rules\n- always use tabs\n' });
    runInstaller(runner, home);
    writeFileSync(claudeFile(home), readFileSync(claudeFile(home), 'utf8') + '\n- my new line\n');
    assert.equal(runInstaller(runner, home).code, 0);
    const text = normal(readFileSync(claudeFile(home), 'utf8'));
    assert.ok(text.includes('my new line'));
    assert.ok(text.includes('always use tabs'));
    assert.equal(count(text, BLOCK_PREFIX), 1);
    assert.equal(count(text, BLOCK_END), 1);
  });

  t('a BEGIN line without END: non-zero exit, file untouched, message says no END line', () => {
    const before = `${BLOCK_PREFIX} -->\nhalf a block\n`;
    const home = makeHome({ claudeMd: before });
    const { code, out } = runInstaller(runner, home);
    assert.notEqual(code, 0);
    assert.equal(readFileSync(claudeFile(home), 'utf8'), before);
    assert.match(out, /no END line/);
  });
}

// Kit-side checks that read the files as text (they run without an installer)
test('every file in global/modules/ starts with its marker line', () => {
  const dir = join(repo, 'global', 'modules');
  const files = readdirSync(dir).filter((name) => name.endsWith('.md'));
  assert.ok(files.length > 0);
  for (const file of files) {
    const name = file.replace(/\.md$/, '');
    assert.ok(normal(readFileSync(join(dir, file), 'utf8')).startsWith(`${marker(name)}\n`), `${file} starts with ${marker(name)}`);
  }
});

test('the known-module list in each script names exactly the files in global/modules/', () => {
  const files = readdirSync(join(repo, 'global', 'modules'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.replace(/\.md$/, ''))
    .sort();
  const lists = {
    'install/install.sh': /^known_modules="([^"]*)"/m,
    'install/install.ps1': /^\$knownModules\s*=\s*@\(([^)]*)\)/m,
    'scripts/build-claude-ai.ps1': /^\$knownModules\s*=\s*@\(([^)]*)\)/m,
  };
  for (const [file, pattern] of Object.entries(lists)) {
    const match = normal(readFileSync(join(repo, file), 'utf8')).match(pattern);
    assert.ok(match, `${file} has a known-module list`);
    const names = match[1].includes("'")
      ? [...match[1].matchAll(/'([^']*)'/g)].map((m) => m[1])
      : match[1].trim().split(/\s+/);
    assert.deepEqual([...names].sort(), files, `${file} known modules`);
  }
});
