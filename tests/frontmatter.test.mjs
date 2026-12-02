// Checks the YAML frontmatter of every SKILL.md and agent file: it opens and closes with `---`,
// has `name` and `description`, and no unquoted value holds what breaks a YAML plain scalar
// (`: `, ` #`, a leading indicator character). Claude Code's parser tolerated `: ` with LF line
// endings but failed with CRLF, which git on Windows (core.autocrlf=true) checks out, and the
// skill then loaded with no description. So the rule is checked on the text, whatever the
// line endings.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const pluginDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins/best-practices');

// Returns the problems found in one file's frontmatter (empty when it's fine).
export function frontmatterProblems(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return ['the file must start with a `---` line'];
  const end = lines.indexOf('---', 1);
  if (end === -1) return ['no closing `---` line'];

  const problems = [];
  const keys = new Set();
  for (const line of lines.slice(1, end)) {
    if (line.trim() === '') continue;
    const match = line.match(/^([A-Za-z][\w-]*):(?: (.*))?$/);
    if (!match) {
      problems.push(`not a single-line "key: value": ${line.slice(0, 60)}`);
      continue;
    }
    const [, key, value = ''] = match;
    keys.add(key);
    if (/^(['"]).*\1$/.test(value)) continue; // quoted: YAML escaping rules apply, not checked here
    const where = `${key}: unquoted value`;
    if (value.includes(': ')) problems.push(`${where} contains ": " (quote it or use " - ")`);
    if (value.includes(' #')) problems.push(`${where} contains " #" (YAML reads the rest as a comment)`);
    if (/^[-?:,[\]{}#&*!|>'"%@`]/.test(value)) problems.push(`${where} starts with a YAML indicator character`);
    if (value.endsWith(':')) problems.push(`${where} ends with ":"`);
  }
  for (const key of ['name', 'description']) {
    if (!keys.has(key)) problems.push(`missing \`${key}\``);
  }
  return problems;
}

const skillsDir = join(pluginDir, 'skills');
const files = [
  ...readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(skillsDir, entry.name, 'SKILL.md')),
  ...readdirSync(join(pluginDir, 'agents'))
    .filter((name) => name.endsWith('.md'))
    .map((name) => join(pluginDir, 'agents', name)),
];

test('there are skills and agents to check', () => {
  assert.ok(files.length > 0);
});

for (const file of files) {
  const label = file.slice(pluginDir.length + 1).replaceAll('\\', '/');
  test(`${label}: frontmatter parses with LF and CRLF`, () => {
    assert.ok(existsSync(file), `missing ${label}`);
    const text = readFileSync(file, 'utf8');
    assert.deepEqual(frontmatterProblems(text), []);
    assert.deepEqual(frontmatterProblems(text.replace(/\r?\n/g, '\r\n')), [], 'with CRLF line endings');
  });
}

// `setup` writes the user's profile: only the user starts it (`/best-practices:setup`), never
// Claude on its own when a profile seems missing.
test('skills/setup/SKILL.md is user-only', () => {
  const text = readFileSync(join(skillsDir, 'setup', 'SKILL.md'), 'utf8');
  const frontmatter = text.split(/\r?\n---\r?\n/)[0];
  assert.match(frontmatter, /^disable-model-invocation: true$/m);
});

test('the checker catches the v1.15.0 bug and its relatives', () => {
  const doc = (description) => `---\nname: x\ndescription: ${description}\n---\n`;
  assert.deepEqual(frontmatterProblems(doc('quality areas (ISO/IEC 25010 - security, reliability)')), []);
  assert.equal(frontmatterProblems(doc('quality areas (ISO/IEC 25010: security, reliability)')).length, 1);
  assert.equal(frontmatterProblems(doc('ends with a note #1')).length, 1);
  assert.equal(frontmatterProblems(doc('*bold* start')).length, 1);
  assert.deepEqual(frontmatterProblems(doc('"quoted: fine"')), []);
  assert.deepEqual(frontmatterProblems('---\nname: x\n---\n'), ['missing `description`']);
  assert.deepEqual(frontmatterProblems('no frontmatter'), ['the file must start with a `---` line']);
});
