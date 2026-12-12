// Size limits for what costs context (README, "Cost against benefit").
// - global/method.md is part of ~/.claude/CLAUDE.md, paid on every call of every chat; Claude
//   Code's memory docs: longer CLAUDE.md files "reduce adherence" (target under 200 lines). Its
//   limit is a ratchet: the size after the last cut. Lower it when the method shrinks; raising it
//   needs the addition's cost and measured benefit in the same commit.
// - global/modules/<name>.md are optional parts of that same CLAUDE.md, loaded only when the
//   profile's "Kit modules" line names them; each has its own ratchet (MODULE_MAX_CHARS).
// - Each SKILL.md loads whole when its skill triggers: at most 300 lines, detail in references/.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// History of the limit. Labels such as 5a, 5b.2 and 5b.3 are sections of
// plugins/best-practices/skills/token-economy/references/measurements.md.
// v1.24.0: 10,563 after trimming the method (was 11,756). 2026-11-24, each line tested with and
// without: +173 for the client-repo AI-notes line, whose cut broke it (0/6 without, 3/3 with; the
// skill holding it never loaded); -243 for the code-claim MUST (3/3 with and 3/3 without) and -94
// for the unapproved-proposal rule (3/3 with, 3/3 without, 3/3 without it and without an
// ask-first line in the profile): 10,403.
// 5a (2026-11-25): +291 for the profile-feedback line, moved from a profile (-179 there) into the
// method for everyone. Feedback messages: offered to save the preference 3/3 with, 0/3 without
// (2/3 without tried to save it unasked); neutral messages with it: 0/3 offers. 10,699.
// 2026-11-25: -6, critical design → Opus xhigh instead of "high or max" (a design choice: xhigh
// fixed high's misses on the closest measured tasks; max never measured). 10,693.
// 5b.2 (2026-11-25): -18, the delegation line names the `reader` and `web-fetch` agents in place
// of the generic heavy-reads clause. 10,675.
// 5b.3 (2026-11-30): +60, the delegation line names the `implementer` (a 7-file planned change
// cost 17% less at equal quality; with a profile line asking for all agents unasked, it was
// called 0/6 on a small change and a design question). 10,735, within the limit.
// 6a (2026-12-02): the method split into a core (global/method.md, 6,692) and two optional modules
// loaded by the profile's "Kit modules" line (hub 1,584, models 2,595): text moved, no rule added
// or cut; the two markers and one heading added, 10,871 in all against 10,749.
// v1.33.0 (2026-12-12): models 2,595 -> 2,600, within its limit: the delegation line now has other
// agents name a `model` (grading `opus`, never cheaper) and many files go to a script first; the
// agent guard hook enforces it (measurements, "Subagent cost guard").
const METHOD_MAX_CHARS = 6_700;
const MODULE_MAX_CHARS = { hub: 1_600, models: 2_600 };
const RATCHET_SLACK = 300; // further under than this: lower the limit in tests/sizes.test.mjs
const SKILL_MAX_LINES = 300;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

test('global/method.md stays within its ratchet', (t) => {
  const chars = read(join(root, 'global/method.md')).length;
  assert.ok(
    chars <= METHOD_MAX_CHARS,
    `global/method.md has ${chars} characters, over its limit of ${METHOD_MAX_CHARS}: cut or move ` +
      'something first, or state the addition\'s cost and measured benefit and raise the limit in the same commit',
  );
  if (chars < METHOD_MAX_CHARS - RATCHET_SLACK) {
    t.diagnostic(`global/method.md shrank to ${chars} characters: lower METHOD_MAX_CHARS in tests/sizes.test.mjs`);
  }
});

for (const [name, max] of Object.entries(MODULE_MAX_CHARS)) {
  test(`global/modules/${name}.md stays within its ratchet`, (t) => {
    const chars = read(join(root, 'global/modules', `${name}.md`)).length;
    assert.ok(
      chars <= max,
      `global/modules/${name}.md has ${chars} characters, over its limit of ${max}: cut or move ` +
        'something first, or state the addition\'s cost and measured benefit and raise the limit in the same commit',
    );
    if (chars < max - RATCHET_SLACK) {
      t.diagnostic(`global/modules/${name}.md shrank to ${chars} characters: lower its limit in MODULE_MAX_CHARS in tests/sizes.test.mjs`);
    }
  });
}

const skillsDir = join(root, 'plugins/best-practices/skills');
const skills = readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

test('there are skills to measure', () => {
  assert.ok(skills.length > 0);
});

for (const skill of skills) {
  test(`${skill}: SKILL.md has at most ${SKILL_MAX_LINES} lines`, () => {
    const lines = read(join(skillsDir, skill, 'SKILL.md')).trimEnd().split('\n').length;
    assert.ok(lines <= SKILL_MAX_LINES, `${skill}/SKILL.md has ${lines} lines: move detail to references/`);
  });
}
