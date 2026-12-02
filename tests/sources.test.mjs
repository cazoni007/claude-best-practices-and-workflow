// Checks each skill's references/sources.md: it exists, its table is well formed, every
// `Checked` cell is a date or `unchecked`, and every file named in `Used in` exists.
// Stale (older than MAX_AGE_DAYS) or unchecked sources, and `(watch: ...)` notes in a Version
// cell (an expected change, such as a stable release), don't fail: they are listed as
// diagnostics, so each release can review them.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const MAX_AGE_DAYS = 365;
const skillsDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'plugins/best-practices/skills',
);
const HEADER = ['Source', 'Version', 'Checked', 'Used in'];

function cells(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim());
}

// Returns the rows of the first table whose header is HEADER, or null.
function parseTable(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.startsWith('|') && cells(line).join() === HEADER.join());
  if (start === -1) return null;
  const rows = [];
  for (const line of lines.slice(start + 2)) {
    if (!line.startsWith('|')) break;
    rows.push(cells(line));
  }
  return rows;
}

const skills = readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

test('there are skills to check', () => {
  assert.ok(skills.length > 0);
});

for (const skill of skills) {
  test(`${skill}: references/sources.md is well formed`, (t) => {
    const file = join(skillsDir, skill, 'references', 'sources.md');
    assert.ok(existsSync(file), `missing ${skill}/references/sources.md`);

    const rows = parseTable(readFileSync(file, 'utf8'));
    assert.ok(rows, `no table with the header | ${HEADER.join(' | ')} |`);
    assert.ok(rows.length > 0, 'the table has no rows');

    const today = Date.now();
    for (const [i, row] of rows.entries()) {
      const where = `row ${i + 1} (${row[0].slice(0, 50)})`;
      assert.equal(row.length, HEADER.length, `${where}: expected ${HEADER.length} cells`);
      const [, version, checked, usedIn] = row;
      for (const note of version.matchAll(/\(watch: ([^)]+)\)/g)) {
        t.diagnostic(`watch: ${skill}: ${row[0].slice(0, 60)} -> check whether "${note[1]}" happened`);
      }

      const date = checked.match(/^(\d{4}-\d{2}-\d{2})\b/);
      assert.ok(date || /^unchecked\b/.test(checked), `${where}: Checked must start with YYYY-MM-DD or "unchecked"`);
      if (date) {
        const time = Date.parse(date[1]);
        assert.ok(!Number.isNaN(time), `${where}: invalid date ${date[1]}`);
        assert.ok(time <= today, `${where}: Checked date ${date[1]} is in the future`);
        const days = Math.floor((today - time) / 86_400_000);
        if (days > MAX_AGE_DAYS) t.diagnostic(`stale (${days} days): ${skill}: ${row[0]}`);
      } else {
        t.diagnostic(`unchecked: ${skill}: ${row[0]}`);
      }

      const files = [...usedIn.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
      assert.ok(files.length > 0, `${where}: Used in names no file`);
      for (const name of files) {
        assert.ok(existsSync(join(skillsDir, skill, name)), `${where}: Used in names a missing file: ${name}`);
      }
    }
  });
}
