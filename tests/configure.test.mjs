// Tests for the installers' settings step (statusline/configure.mjs): the status line and the
// allow rules for the method's effort read, written into ~/.claude/settings.json.
// Run from the repo root: node --test "tests/*.test.mjs"
// Each test runs the script against a throwaway home folder in the system temp directory.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'statusline/configure.mjs');
const RULES = ['Bash(node -p process.env.CLAUDE_EFFORT)', 'PowerShell(node -p process.env.CLAUDE_EFFORT)'];
const root = mkdtempSync(join(tmpdir(), 'configure-'));
after(() => rmSync(root, { recursive: true, force: true }));

let count = 0;
function home(settings) {
  const dir = join(root, `home${count++}`);
  mkdirSync(join(dir, '.claude'), { recursive: true });
  if (settings !== undefined) {
    writeFileSync(
      join(dir, '.claude', 'settings.json'),
      typeof settings === 'string' ? settings : JSON.stringify(settings),
    );
  }
  return dir;
}

function run(dir) {
  const result = spawnSync('node', [script], {
    encoding: 'utf8',
    env: { ...process.env, HOME: dir, USERPROFILE: dir },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

const read = (dir) => JSON.parse(readFileSync(join(dir, '.claude', 'settings.json'), 'utf8'));

test('a computer with no settings gets the status line and both effort-read rules', () => {
  const dir = home();
  run(dir);
  const settings = read(dir);
  assert.match(settings.statusLine.command, /statusline\/statusline\.mjs"$/);
  assert.deepEqual(settings.permissions.allow, RULES);
});

test('existing settings, rules and a status line of your own are kept; the file is backed up', () => {
  const mine = {
    model: 'opus',
    statusLine: { type: 'command', command: 'my-own-line' },
    permissions: { allow: ['Bash(npm test)'], deny: ['Read(./.env)'], defaultMode: 'default' },
  };
  const dir = home(mine);
  const out = run(dir);
  const settings = read(dir);
  assert.equal(settings.model, 'opus');
  assert.equal(settings.statusLine.command, 'my-own-line');
  assert.match(out, /you already have your own/);
  assert.deepEqual(settings.permissions.allow, ['Bash(npm test)', ...RULES]);
  assert.deepEqual(settings.permissions.deny, ['Read(./.env)']);
  assert.equal(settings.permissions.defaultMode, 'default');
  assert.deepEqual(JSON.parse(readFileSync(join(dir, '.claude', 'settings.json.bak-kit'), 'utf8')), mine);
});

test('running the installer again adds no duplicates and leaves the file as it was', () => {
  const dir = home({ permissions: { allow: [RULES[1]] } });
  run(dir);
  const first = readFileSync(join(dir, '.claude', 'settings.json'), 'utf8');
  const out = run(dir);
  assert.equal(readFileSync(join(dir, '.claude', 'settings.json'), 'utf8'), first);
  assert.deepEqual(read(dir).permissions.allow, [RULES[1], RULES[0]]);
  assert.match(out, /Status line -> already set/);
  assert.match(out, /Effort read -> already allowed/);
});

test('a settings file that is not valid JSON is left untouched', () => {
  const broken = '{ "model": "opus", ';
  const dir = home(broken);
  const out = run(dir);
  assert.match(out, /not valid JSON/);
  assert.equal(readFileSync(join(dir, '.claude', 'settings.json'), 'utf8'), broken);
  assert.equal(existsSync(join(dir, '.claude', 'settings.json.bak-kit')), false);
});

test('a settings file saved with a BOM (Windows editors) is read, its settings kept', () => {
  const dir = home('\uFEFF' + JSON.stringify({ model: 'opus' }));
  run(dir);
  const settings = read(dir);
  assert.equal(settings.model, 'opus');
  assert.deepEqual(settings.permissions.allow, RULES);
});
