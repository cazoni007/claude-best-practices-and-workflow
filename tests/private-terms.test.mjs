// The kit names no personal project, client, employer or person: examples use placeholders
// (`my-landing`, `acme-shop`, `site/`), and each project's details stay in its own repo and the
// private hub. The list of names to catch can't live here (that would write them into the
// repo), so it lives in the hub: <hub>/claude-kit/private-terms.txt, one term per line, `#` for
// comments, matched case-insensitively. The hub path comes from ~/.claude/context-hub.json.
// global/profile.md (git-ignored: the profile lives in the hub) is never scanned, even if a
// local fallback copy exists.
// Without the hub or the list (another computer, someone else's copy), the test is skipped.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const NOT_SCANNED = ['global/profile.md'];
const BINARY = /\.(png|jpe?g|gif|webp|ico|zip|pdf)$/i;

function termsFile() {
  const config = join(homedir(), '.claude', 'context-hub.json');
  if (!existsSync(config)) return null;
  try {
    const { path } = JSON.parse(readFileSync(config, 'utf8'));
    const file = path && join(path, 'claude-kit', 'private-terms.txt');
    return file && existsSync(file) ? file : null;
  } catch {
    return null;
  }
}

const file = termsFile();

test('kit files name no private project, client, employer or person', { skip: !file && 'no private-terms.txt in the hub' }, () => {
  const terms = readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  assert.ok(terms.length > 0, 'private-terms.txt has no terms');
  const pattern = new RegExp(terms.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i');
  const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((name) => name && !BINARY.test(name) && !NOT_SCANNED.includes(name) && existsSync(join(root, name)));
  // Report file:line only, never the matched term: the output may end up in a log
  const found = tracked.flatMap((name) =>
    readFileSync(join(root, name), 'utf8')
      .split('\n')
      .flatMap((line, index) => (pattern.test(line) ? [`${name}:${index + 1}`] : [])),
  );
  assert.deepEqual(found, [], `private names found (use a placeholder):\n${found.join('\n')}`);
});
