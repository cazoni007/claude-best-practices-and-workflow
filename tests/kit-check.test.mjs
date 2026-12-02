// Tests for the monthly check's helpers (scripts/kit-check.mjs), offline: reading the sources
// test's notes, finding links and skipping placeholders, reading versions and release markers.
// Also checks that every `(release: ...)` marker in the real sources tables names owner/repo
// repos and a version, so a broken marker fails here instead of in next month's run.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  extractLinks,
  isNewer,
  isPlaceholder,
  releaseMarkers,
  sourceNotes,
  versionToken,
} from '../scripts/kit-check.mjs';

const skillsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins/best-practices/skills');

test('sourceNotes keeps only the stale, unchecked and watch lines of the TAP output', () => {
  const tap = [
    'TAP version 13',
    '# Subtest: app: references/sources.md is well formed',
    'ok 1 - app: references/sources.md is well formed',
    '# watch: app: Tool -> check whether "v2 stable" happened',
    '    # stale (400 days): app: Old page',
    '# unchecked: app: A book',
    '# watching is not a note',
    '# tests 1',
    '# pass 1',
  ].join('\r\n');
  assert.deepEqual(sourceNotes(tap), [
    'watch: app: Tool -> check whether "v2 stable" happened',
    'stale (400 days): app: Old page',
    'unchecked: app: A book',
  ]);
});

test('extractLinks finds each link with its file and line, without trailing punctuation', () => {
  const text = [
    'See [the docs](https://docs.example.org/a#part) and `https://b.example.org/x`.',
    'Plain https://c.example.org/y, then "https://d.example.org/z".',
  ].join('\n');
  assert.deepEqual(extractLinks(text, 'README.md'), [
    { url: 'https://docs.example.org/a#part', where: 'README.md:1' },
    { url: 'https://b.example.org/x', where: 'README.md:1' },
    { url: 'https://c.example.org/y', where: 'README.md:2' },
    { url: 'https://d.example.org/z', where: 'README.md:2' },
  ]);
});

test('isPlaceholder skips local addresses, reserved names and templates, not real sites', () => {
  for (const url of [
    'http://localhost:3000/',
    'http://127.0.0.1:8080/x',
    'https://example.com',
    'https://shop.example.org/cart',
    'https://café.example/',
    'https://site.test/',
    'https://rdap.verisign.com/com/v1/domain/<domain',
    'https://${host}/path',
  ]) {
    assert.equal(isPlaceholder(url), true, url);
  }
  for (const url of ['https://docs.github.com/en', 'https://examples.com/', 'https://example.community/']) {
    assert.equal(isPlaceholder(url), false, url);
  }
});

test('versionToken reads the first version in a cell or a tag', () => {
  assert.deepEqual(versionToken('v8.30.1, 2026-03-21'), [8, 30, 1]);
  assert.deepEqual(versionToken('5'), [5]);
  assert.deepEqual(versionToken('major v7: v7.0.1 / v7.1.0'), [7]);
  assert.deepEqual(versionToken('jscpd@5.4.3'), [5, 4, 3]);
  assert.equal(versionToken('docs'), null);
});

test('isNewer compares numbers, and only the major when the kit gives one number', () => {
  assert.equal(isNewer([8, 30, 2], [8, 30, 1]), true);
  assert.equal(isNewer([1, 10, 1], [1, 9, 9]), true);
  assert.equal(isNewer([8, 30, 1], [8, 30, 1]), false);
  assert.equal(isNewer([8, 29], [8, 30, 1]), false);
  assert.equal(isNewer([2, 0], [2, 0, 1]), false);
  assert.equal(isNewer([5, 4, 3], [5]), false);
  assert.equal(isNewer([7, 1, 0], [7]), false);
  assert.equal(isNewer([6, 0, 0], [5]), true);
});

test('releaseMarkers reads markers in the Version cell only', () => {
  const text = [
    '| Source | Version | Checked | Used in |',
    '|---|---|---|---|',
    '| [Tool](https://github.com/a/b) (MIT) | v1.2.3 (release: a/b) | 2026-11-17 | `SKILL.md` |',
    '| Actions | major v7: v7.0.1 (release: c/d, e/f) | 2026-11-24 | `ci.yml` |',
    '| Draft (release: g/h) | draft -09 (watch: RFC) | 2026-11-23 | `SKILL.md` |',
  ].join('\n');
  assert.deepEqual(releaseMarkers(text, 'sources.md'), [
    { repos: ['a/b'], version: [1, 2, 3], row: 'Tool (MIT)', file: 'sources.md' },
    { repos: ['c/d', 'e/f'], version: [7], row: 'Actions', file: 'sources.md' },
  ]);
});

test('every release marker in the sources tables names owner/repo repos and a version', () => {
  const markers = readdirSync(skillsDir).flatMap((skill) => {
    const file = join(skillsDir, skill, 'references', 'sources.md');
    try {
      return releaseMarkers(readFileSync(file, 'utf8'), `${skill}/references/sources.md`);
    } catch {
      return []; // a missing sources.md is the sources test's failure
    }
  });
  assert.ok(markers.length > 0, 'no release markers found');
  for (const { repos, version, row, file } of markers) {
    assert.ok(version, `${file}: "${row}" has a release marker but no version`);
    for (const repo of repos) assert.match(repo, /^[\w.-]+\/[\w.-]+$/, `${file}: "${row}"`);
  }
});
