// The kit's files are in English (global/method.md, "Language"): instructions, docs and sample
// replies alike. Sample replies are written in English and say "in the user's language", so
// the kit works for anyone and Claude doesn't copy one user's language from the examples.
// This test fails on Spanish text in global/, plugins/, hooks and the status line, except the
// allowed cases below (a site's visible text in the templates, proper names).
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCANNED = ['global', 'plugins', 'statusline', 'README.md'];
const EXTENSIONS = /\.(md|mjs|js|ts|json|ps1|sh)$/;

// Spanish punctuation, ñ, accented vowels, and common Spanish words that aren't English words
export const SPANISH =
  /[¿¡ñáéíóú]|\b(que|para|los|las|una|del|el|lo|con|por|pero|cuando|esto|eso|dime|haz|pon|tiene|puedes|quieres|ya|muy)\b/i;

// Text that may stay in Spanish: an accented example domain and a site's visible
// text quoted as such (visible text is localized: the method's MUST)
const ALLOWED = [
  'café.example',
  '"Ver más →"',
];
const ALLOWED_FILES = [/web-project-standards\/templates\/tests\//];

function files(path) {
  const full = join(root, path);
  if (statSync(full).isFile()) return [full];
  return readdirSync(full, { recursive: true })
    .map((name) => join(full, name))
    .filter((file) => EXTENSIONS.test(file) && !/node_modules/.test(file) && statSync(file).isFile());
}

export function spanishLines(text) {
  return text
    .split('\n')
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => SPANISH.test(ALLOWED.reduce((rest, phrase) => rest.replaceAll(phrase, ''), line)));
}

test('the detector catches Spanish and lets English through', () => {
  assert.equal(spanishLines('Say it in one line: "Actualicé el contexto y lo subí."').length, 1);
  assert.equal(spanishLines('"¿Este proyecto tiene contexto?"').length, 1);
  assert.equal(spanishLines('`café.example` is really `xn--caf-dma.example`').length, 0);
  assert.equal(spanishLines('Say it in the user\'s language: "Updated the hub."').length, 0);
});

test('kit files have no Spanish outside the allowed cases', () => {
  const found = SCANNED.flatMap(files)
    .filter((file) => !ALLOWED_FILES.some((pattern) => pattern.test(relative(root, file).replaceAll('\\', '/'))))
    .flatMap((file) =>
      spanishLines(readFileSync(file, 'utf8')).map(
        ({ line, number }) => `${relative(root, file).replaceAll('\\', '/')}:${number}: ${line.trim().slice(0, 80)}`,
      ),
    );
  assert.deepEqual(found, [], `Spanish text found (write samples in English, "in the user's language"):\n${found.join('\n')}`);
});
