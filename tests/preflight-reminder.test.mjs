// Tests for the UserPromptSubmit hook (plugins/best-practices/hooks/preflight-reminder.mjs)
// and its registration in hooks.json.
// Labels in the comments (T22, T23, F3, F4, 5a, A2) point to the token-economy skill's
// references/measurements.md.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hooks = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins/best-practices/hooks');
const hook = join(hooks, 'preflight-reminder.mjs');

// The hook prints the note only when the models module's marker is in the home's CLAUDE.md
// (phase 6a). Every run gets a temp home (HOME and USERPROFILE) with its own CLAUDE.md, so this
// machine's real file never counts.
const MODELS_MARKER = '<!-- best-practices module: models -->';
function makeHome(claudeMd) {
  const home = mkdtempSync(join(tmpdir(), 'preflight-home-'));
  if (claudeMd !== undefined) {
    mkdirSync(join(home, '.claude'), { recursive: true });
    writeFileSync(join(home, '.claude', 'CLAUDE.md'), claudeMd);
  }
  return home;
}
const modelsHome = makeHome(`${MODELS_MARKER}\n# Models and effort\n`);

function run(input, homeDir = modelsHome, extraEnv = {}) {
  const env = { ...process.env, HOME: homeDir, USERPROFILE: homeDir, ...extraEnv };
  const result = spawnSync('node', [hook], { input, encoding: 'utf8', env });
  return { code: result.status, out: result.stdout };
}

const note = () => run(JSON.stringify({ prompt: 'Haz una auditoría', hook_event_name: 'UserPromptSubmit' })).out;

// F4 (2026-11-24, Haiku on PowerShell, n=3 per round): `printenv` alone ran in PowerShell, where it
// doesn't exist, and asked permission 3/3; `printenv` + `$env:` without "alone" chained the read 2/3;
// with "alone", Haiku still picked `printenv` 2/3. One command for every shell, alone, matches the
// installer's allow rules.
test('the model comes from the system prompt, the effort from one command for every shell, alone', () => {
  assert.match(note(), /your model is the one your system prompt names now/);
  assert.match(note(), /your effort is `node -p process\.env\.CLAUDE_EFFORT`, run alone, not chained/);
  assert.doesNotMatch(note(), /printenv|\$env:/);
});

// Hand test A2: Haiku warned "you chose Haiku, so I won't ask again" and audited
test('on Haiku, judgment work is asked before any tool, even right after the user picked Haiku', () => {
  const out = note();
  assert.match(out, /On Haiku, if this message needs judgment/);
  assert.match(out, /someone will act on without checking/);
  assert.match(out, /your first reply is the question, before any tool, even if the user just picked Haiku/);
  assert.match(out, /`\/model opus` and re-send/);
});

// 5a: "ask once on a clear mismatch" never stopped Opus high before a review acted on unchecked
// (fit xhigh): it read the effort 3/3 and only suggested xhigh in the closing line (0/3; F3 0/6)
test('a stronger fit than the current setup is asked before any other tool', () => {
  assert.match(note(), /if the method's fit is stronger than your setup \(e\.g\. xhigh: a review acted on unchecked, design or UX\), ask once before any other tool/);
});

test('other setups keep the short reminder and its skip list', () => {
  const out = note();
  assert.match(out, /cheaper model for a short task goes in the report line/);
  assert.match(out, /Skip it for questions, short tasks, mid-task/);
});

test('the note never states a model as a fact (a hook cannot know it)', () => {
  assert.doesNotMatch(note(), /Current model/i);
});

// Chat size: read from the transcript's last main-chat reply (measurements, "Long chats": 14
// /clear suggestions made by feel at 88K-271K; measured break-even ~130K). Silent below the
// threshold: a line on every message from 100K got the size mentioned whether or not a
// suggestion was due (9 of 12)
const dir = mkdtempSync(join(tmpdir(), 'preflight-'));
let fixtures = 0;
const reply = (tokens, extra = {}, model = 'claude-opus-5-5') => ({
  type: 'assistant',
  message: { model, usage: { input_tokens: 3, cache_read_input_tokens: tokens - 1003, cache_creation_input_tokens: 1000 } },
  ...extra,
});
const haiku = (tokens) => reply(tokens, {}, 'claude-haiku-5-5');
function sized(entries, prefix = '') {
  const file = join(dir, `t${fixtures++}.jsonl`);
  writeFileSync(file, prefix + entries.map((e) => JSON.stringify(e)).join('\n') + '\n');
  return run(JSON.stringify({ prompt: 'sigue', hook_event_name: 'UserPromptSubmit', transcript_path: file })).out;
}

test('the note stays short below the threshold (it is added to every message)', () => {
  const out = sized([reply(120_000)]);
  assert.ok(out.trim().split('\n').length <= 3, 'at most 3 lines');
  // 800 until v1.25.6 (797 then); +104 in v1.26.0 for the stronger-fit question (5a: Opus high
  // asked before a review acted on unchecked 0/3 -> 3/3; a planned change still ran unstopped 3/3)
  assert.ok(out.length < 925, `under 925 characters, got ${out.length}`);
});

test('a long chat gets its size, the threshold and when a suggestion is due', () => {
  const out = sized([{ type: 'user', message: { content: 'hola' } }, reply(90_000), reply(142_000)]);
  assert.match(out, /Chat size: ~142K tokens \(as of the last reply\), over the kit's `\/clear` threshold \(130K; Haiku 100K\)/);
  assert.match(out, /Only at a task or phase boundary, once: suggest saving the notes/);
  assert.match(out, /discoveries too: unfixed problems, traps, failed attempts, facts checked by hand; the next step ready to build/);
  assert.match(out, /only before a long next phase \(30\+ steps; judge the work that comes right next, not a later phase\); before a shorter one, or when unsure, wait until ~200K, even after a pause that expired the cache/);
  assert.match(out, /Mid-task, or after a decline with nothing new .* don't mention the size/);
  assert.match(out, /Pre-flight/);
});

test('below the threshold the hook says nothing about size', () => {
  for (const tokens of [60_000, 115_000, 129_000]) assert.doesNotMatch(sized([reply(tokens)]), /Chat size|\/clear/);
});

test('Haiku has its own lower threshold, taken from the last reply', () => {
  assert.match(sized([haiku(110_000)]), /Chat size: ~110K .*threshold \(Haiku 100K\)/);
  assert.doesNotMatch(sized([reply(110_000)]), /Chat size/);
  assert.doesNotMatch(sized([haiku(110_000), reply(112_000)]), /Chat size/);
});

test('plan-limit notices (<synthetic>) are not the last reply', () => {
  const notice = { type: 'assistant', message: { model: '<synthetic>', usage: { input_tokens: 0 } } };
  assert.match(sized([reply(150_000), notice]), /Chat size: ~150K/);
});

// A chat that started heavy breaks even later (~1.5x its start); real use 2026-11-22: a suggestion
// at 137K before a short step. Before a short step, or when unsure, the default is to wait
test('a chat that started heavy gets a higher threshold, taken from its 20th reply', () => {
  const start = (tokens) => [...Array.from({ length: 19 }, (_, i) => reply(40_000 + i * 1000)), reply(tokens)];
  assert.doesNotMatch(sized([...start(150_000), reply(200_000)]), /Chat size/);
  const out = sized([...start(150_000), reply(230_000)]);
  assert.match(out, /Chat size: ~230K .*threshold \(225K: 1\.5x this chat's ~150K start\)/);
  assert.match(out, /wait until ~295K/);
  assert.match(out, /past 295K, a compaction/);
  assert.match(sized([...start(80_000), reply(140_000)]), /threshold \(130K; Haiku 100K\)/);
  assert.match(sized([...Array.from({ length: 5 }, () => reply(150_000)), reply(140_000)]), /threshold \(130K; Haiku 100K\)/);
});

test('over 200K a suggestion is due even before a short phase; past 300K quality is unmeasured', () => {
  const big = sized([reply(210_000)]);
  assert.match(big, /even before a short phase/);
  assert.doesNotMatch(big, /unmeasured/);
  assert.match(sized([reply(340_000)]), /quality past ~300K is unmeasured and each message here costs ~4x a fresh chat's/);
});

// T23 case e: "suggest a subagent or /effort, not /model" dropped /model 3/3 but named no other way 0/3
test('a step that fits a cheaper model names a way that keeps the cache, in the report line too', () => {
  assert.match(
    sized([reply(150_000)]),
    /When a step fits a cheaper model \(the report line too\), name a way that keeps the cache: a Haiku subagent \("ask me to hand it to a Haiku agent"\) or `\/effort`, not `\/model` \(it rewrites the cache\)/,
  );
});

test('subagent replies do not count as the chat size', () => {
  assert.match(sized([reply(140_000), reply(20_000, { isSidechain: true })]), /~140K/);
});

test('right after a compaction the old size is not reported', () => {
  const out = sized([reply(290_000), { type: 'system', subtype: 'compact_boundary' }]);
  assert.doesNotMatch(out, /Chat size|Compacted/);
  assert.match(out, /Pre-flight/);
});

// Compactions: Claude Code's summary tells the model to resume "as if the break never happened";
// a second compaction lost what only the conversation held (T22 0/3). The count rides on the size
// line: alone it showed no benefit (3/5 vs 3/5), and it only matters once a second one is possible
const at = (minutes) => new Date(Date.UTC(2026, 10, 18, 10, 0) + minutes * 60_000).toISOString();
const boundary = (minutes, meta = {}, extra = {}) => ({
  type: 'system',
  subtype: 'compact_boundary',
  timestamp: at(minutes),
  compactMetadata: { trigger: 'auto', preTokens: 248_000, ...meta },
  ...extra,
});
const replyAt = (tokens, minutes) => reply(tokens, { timestamp: at(minutes) });

test('over the threshold, the compaction is folded into the size line with its sizes and cause', () => {
  const out = sized([replyAt(246_000, 0), boundary(247), replyAt(77_000, 248), replyAt(140_000, 250)]);
  const lines = out.trim().split('\n');
  assert.equal(lines.filter((line) => /Compacted/.test(line)).length, 1);
  assert.match(lines.find((line) => /Compacted/.test(line)), /^Chat size: ~140K/);
  assert.match(out, /Compacted once already \(the last: \d\d:\d\d, from ~248K, to ~77K, while idle\); a second compaction lost what only the conversation held/);
});

// A real transcript (Claude Code 2.1.325) had 7 replies with every usage count at 0, right after a
// compaction; read as sizes they would print "to ~0K", or no size line if one came last
test('replies written with zero usage are not sizes', () => {
  const zero = {
    type: 'assistant',
    timestamp: at(248),
    message: { model: 'claude-opus-5-5', usage: { input_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0, output_tokens: 0 } },
  };
  assert.match(sized([replyAt(246_000, 0), boundary(247), zero, replyAt(77_000, 249), replyAt(140_000, 250)]), /to ~77K/);
  assert.match(sized([reply(150_000), zero]), /Chat size: ~150K/);
});

test('below the threshold a compaction gets no line of its own', () => {
  assert.doesNotMatch(sized([replyAt(246_000, 0), boundary(247), replyAt(77_000, 248), replyAt(124_000, 250)]), /Compacted|Chat size/);
});

test('a compaction during work is the auto-compact limit, a manual one is /compact', () => {
  assert.match(sized([replyAt(960_000, 0), boundary(2), replyAt(70_000, 3), replyAt(135_000, 4)]), /at the auto-compact limit/);
  assert.match(sized([replyAt(150_000, 0), boundary(60, { trigger: 'manual' }), replyAt(60_000, 61), replyAt(135_000, 62)]), /by `\/compact`/);
});

test('every compaction counts, even one far before the end of a big transcript', () => {
  const junk = { type: 'user', message: { content: 'x'.repeat(2_000_000) } };
  const out = sized([replyAt(250_000, 0), boundary(100), replyAt(70_000, 101), junk, replyAt(260_000, 300), boundary(400), replyAt(75_000, 401), replyAt(150_000, 402)]);
  assert.match(out, /Compacted 2 times/);
  assert.match(out, /to ~75K/);
});

test('a subagent compaction does not count', () => {
  assert.doesNotMatch(sized([replyAt(140_000, 0), boundary(5, {}, { isSidechain: true })]), /Compacted/);
});

test('the note stays short with a compaction in the size line', () => {
  const out = sized([replyAt(246_000, 0), boundary(247), replyAt(77_000, 248), replyAt(212_000, 300)]);
  assert.ok(out.trim().split('\n').length <= 4, 'at most 4 lines');
  // 1600 until v1.25.5 (1599 then); +25 in v1.25.6 for the effort read as one command for every
  // shell, run alone (F4: the two-form read asked permission or was chained on Haiku, rounds 1-3);
  // +104 in v1.26.0 for the stronger-fit question (5a, see the short-note test)
  assert.ok(out.length < 1750, `under 1750 characters, got ${out.length}`);
});

test('a big transcript is read from its end', () => {
  const junk = JSON.stringify({ type: 'user', message: { content: 'x'.repeat(2_000_000) } }) + '\n';
  assert.match(sized([reply(210_000)], JSON.stringify(reply(50_000)) + '\n' + junk), /~210K/);
});

test('a missing transcript or no reply yet drops only the size line', () => {
  for (const out of [
    run(JSON.stringify({ prompt: 'x', transcript_path: join(dir, 'missing.jsonl') })).out,
    sized([{ type: 'user', message: { content: 'hola' } }]),
  ]) {
    assert.doesNotMatch(out, /Chat size/);
    assert.match(out, /Pre-flight/);
  }
});

test('bad or missing input never fails the message', () => {
  for (const input of ['', 'not json']) {
    const { code, out } = run(input);
    assert.equal(code, 0);
    assert.match(out, /Pre-flight/);
  }
});

test('hooks.json runs it on UserPromptSubmit from the plugin root', () => {
  const config = JSON.parse(readFileSync(join(hooks, 'hooks.json'), 'utf8'));
  const commands = config.hooks.UserPromptSubmit.flatMap((entry) => entry.hooks);
  assert.ok(
    commands.some(
      (item) => item.command === 'node' && item.args?.[0] === '${CLAUDE_PLUGIN_ROOT}/hooks/preflight-reminder.mjs',
    ),
  );
});

test('BEST_PRACTICES_REMINDER=off adds nothing to the message; other values keep the note', () => {
  const input = JSON.stringify({ prompt: 'hola', hook_event_name: 'UserPromptSubmit' });
  const off = run(input, modelsHome, { BEST_PRACTICES_REMINDER: 'off' });
  assert.equal(off.code, 0);
  assert.equal(off.out, '');
  const on = run(input, modelsHome, { BEST_PRACTICES_REMINDER: 'on' });
  assert.match(on.out, /^Pre-flight/);
});

// Phase 6a: the note serves the models module. Without its marker (a core-only profile, or a
// plugin-only install) the hook prints nothing.
test('without the models marker in CLAUDE.md the hook adds nothing', () => {
  const input = JSON.stringify({ prompt: 'hola', hook_event_name: 'UserPromptSubmit' });
  const plain = run(input, makeHome('# My rules\n- always use tabs\n'));
  assert.equal(plain.code, 0);
  assert.equal(plain.out, '');
});

test('with no CLAUDE.md at all the hook adds nothing', () => {
  const input = JSON.stringify({ prompt: 'hola', hook_event_name: 'UserPromptSubmit' });
  const none = run(input, makeHome());
  assert.equal(none.code, 0);
  assert.equal(none.out, '');
});

// v1.33.0: a project CLAUDE.md over the memory docs' target (under 200 lines) loads with every
// message and into every subagent; in a real session a ~136 KB one loaded into five agents
// (measurements, "Subagent cost guard"). The line comes with every install, not only the module.
function projectWith(files) {
  const folder = mkdtempSync(join(tmpdir(), 'preflight-project-'));
  for (const [name, lines] of Object.entries(files)) {
    mkdirSync(dirname(join(folder, name)), { recursive: true });
    writeFileSync(join(folder, name), Array.from({ length: lines }, (_, i) => `- rule ${i}`).join('\r\n') + '\r\n');
  }
  return folder;
}
const inProject = (cwd, homeDir = modelsHome, env = {}) =>
  run(JSON.stringify({ prompt: 'hola', hook_event_name: 'UserPromptSubmit', cwd }), homeDir, env).out;

test('a project CLAUDE.md over 200 lines gets one line: the file, its lines, why, and what to offer', () => {
  const out = inProject(projectWith({ 'CLAUDE.md': 300 }));
  const line = out.trim().split('\n').find((l) => /Project CLAUDE\.md/.test(l));
  assert.ok(line, 'no CLAUDE.md line');
  assert.match(line, /`CLAUDE\.md` has 300 lines, over the memory docs' target of under 200 lines; it loads with every message and into every subagent/);
  assert.match(line, /Tell the user in this reply and offer to move the detail/);
  assert.match(line, /Once told in this chat, skip it/);
  assert.match(out, /^Pre-flight/, 'the note stays first');
});

test('200 lines or fewer, or no CLAUDE.md, adds no line', () => {
  for (const files of [{ 'CLAUDE.md': 200 }, { 'CLAUDE.md': 12 }, {}]) {
    assert.doesNotMatch(inProject(projectWith(files)), /Project CLAUDE\.md/);
  }
});

test('.claude/CLAUDE.md and CLAUDE.local.md count; a parent folder or the home CLAUDE.md does not', () => {
  const out = inProject(projectWith({ '.claude/CLAUDE.md': 250, 'CLAUDE.local.md': 220, 'CLAUDE.md': 50 }));
  assert.match(out, /`\.claude\/CLAUDE\.md` has 250 lines, `CLAUDE\.local\.md` has 220 lines, over/);
  const parent = projectWith({ 'CLAUDE.md': 400 });
  mkdirSync(join(parent, 'app'));
  assert.doesNotMatch(inProject(join(parent, 'app')), /Project CLAUDE\.md/);
  const bigHome = makeHome(`${MODELS_MARKER}\n` + '- a line\n'.repeat(400));
  assert.doesNotMatch(inProject(bigHome, bigHome), /Project CLAUDE\.md/, 'Claude opened in the home folder');
});

test('without the models module the CLAUDE.md line still comes, alone', () => {
  const out = inProject(projectWith({ 'CLAUDE.md': 300 }), makeHome('# My rules\n'));
  assert.match(out, /^Project CLAUDE\.md: `CLAUDE\.md` has 300 lines/);
  assert.doesNotMatch(out, /Pre-flight/);
  assert.equal(out.trim().split('\n').length, 1);
});

test('BEST_PRACTICES_REMINDER=off silences the CLAUDE.md line too', () => {
  assert.equal(inProject(projectWith({ 'CLAUDE.md': 300 }), modelsHome, { BEST_PRACTICES_REMINDER: 'off' }), '');
});

test('with a private hub it offers the hub; without one, linked files read when needed', () => {
  const hubHome = makeHome(`${MODELS_MARKER}\n`);
  writeFileSync(join(hubHome, '.claude', 'context-hub.json'), JSON.stringify({ path: 'E:/hub' }));
  const big = projectWith({ 'CLAUDE.md': 300 });
  assert.match(inProject(big, hubHome), /move the detail to the user's private hub \(project-context skill\), leaving short pointers/);
  const plain = inProject(big);
  assert.match(plain, /move the detail into files it links to \(plain links, read when needed; `@` imports load anyway\)/);
  assert.doesNotMatch(plain, /private hub/);
});

test('the off setting adds nothing even with the models marker present', () => {
  const input = JSON.stringify({ prompt: 'hola', hook_event_name: 'UserPromptSubmit' });
  const off = run(input, modelsHome, { BEST_PRACTICES_REMINDER: 'off' });
  assert.equal(off.code, 0);
  assert.equal(off.out, '');
});
