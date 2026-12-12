// Checks that the per-message hook (plugins/best-practices/hooks/preflight-reminder.mjs) still
// reads this computer's real Claude Code transcripts. The hook relies on transcript fields Claude
// Code doesn't document as an API: an assistant entry's `message.usage` and `message.model`,
// `isSidechain`, and the `compact_boundary` system entry. If a release renames them, the size line
// disappears without an error and nobody would notice (README, "Cost against benefit": upkeep).
// The test copies only the fields the hook reads, by their names (a renamed field arrives empty;
// no message text leaves the transcript), scales the usage over the threshold and runs the hook.
// Skipped where there are no transcripts (another computer, CI). Claude Code writes its own
// notices (plan limit, API errors) as `<synthetic>` replies: a real one must not replace the size.
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins/best-practices/hooks/preflight-reminder.mjs');
const projects = join(homedir(), '.claude', 'projects');
const RECENT = 40; // transcripts to look at, newest first
const MAX_BYTES = 80 * 1024 * 1024;
const USAGE = ['input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens'];

// Main-chat transcripts (one level down; subagent transcripts live deeper), newest first
function recentTranscripts(limit = RECENT) {
  if (!existsSync(projects)) return [];
  const files = [];
  for (const dir of readdirSync(projects, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const name of readdirSync(join(projects, dir.name))) {
      if (!name.endsWith('.jsonl')) continue;
      const file = join(projects, dir.name, name);
      const { mtimeMs, size } = statSync(file);
      if (size > 0 && size <= MAX_BYTES) files.push({ file, mtimeMs });
    }
  }
  return files.sort((a, b) => b.mtimeMs - a.mtimeMs).slice(0, limit).map((entry) => entry.file);
}

const parse = (line) => {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
};

// The fields the hook reads from a reply, with the usage scaled to `total` tokens
function replyCopy(entry, total) {
  const usage = entry.message?.usage || {};
  const sum = USAGE.reduce((acc, field) => acc + (Number(usage[field]) || 0), 0);
  assert.ok(sum > 0, `a real reply has no ${USAGE.join(' / ')} in message.usage: did Claude Code rename them?`);
  return {
    type: entry.type,
    isSidechain: entry.isSidechain,
    timestamp: entry.timestamp,
    message: {
      model: entry.message.model,
      usage: Object.fromEntries(USAGE.map((field) => [field, Math.round(((Number(usage[field]) || 0) * total) / sum)])),
    },
  };
}

// The hook prints only when the models marker is in the home's CLAUDE.md (phase 6a), so the runs
// get a temp home with that marker: this computer's real CLAUDE.md doesn't decide the test.
const modelsHome = mkdtempSync(join(tmpdir(), 'transcript-home-'));
mkdirSync(join(modelsHome, '.claude'));
writeFileSync(join(modelsHome, '.claude', 'CLAUDE.md'), '<!-- best-practices module: models -->\n');

function runHook(entries) {
  const file = join(mkdtempSync(join(tmpdir(), 'transcript-format-')), 't.jsonl');
  writeFileSync(file, entries.map((entry) => JSON.stringify(entry)).join('\n') + '\n');
  const env = { ...process.env, HOME: modelsHome, USERPROFILE: modelsHome };
  const result = spawnSync('node', [hook], { input: JSON.stringify({ transcript_path: file }), encoding: 'utf8', env });
  return result.stdout;
}

const transcripts = recentTranscripts();
const none = transcripts.length === 0 && 'no Claude Code transcripts on this computer';

// The newest real main-chat reply with a size
function realReply() {
  for (const file of transcripts) {
    const lines = readFileSync(file, 'utf8').split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      if (!lines[i].includes('"assistant"')) continue;
      const entry = parse(lines[i]);
      if (
        entry?.type === 'assistant' &&
        entry.isSidechain !== true &&
        entry.message?.model !== '<synthetic>' &&
        Number(entry.message?.usage?.output_tokens) > 0
      ) {
        return entry;
      }
    }
  }
  return null;
}

test('the hook still reads the size from a real reply', { skip: none }, () => {
  const reply = realReply();
  assert.ok(reply, `no assistant entry in the ${transcripts.length} newest transcripts: did Claude Code change its format?`);
  const out = runHook([replyCopy(reply, 150_000)]);
  assert.match(out, /Chat size: ~150K tokens/, 'the hook printed no size line for a real reply over the threshold');
});

test('a real Claude Code notice (<synthetic>) does not replace the size', (t) => {
  if (none) return t.skip(none);
  // Notices are rare (a plan limit, a lost connection): look further back than the other tests
  for (const file of recentTranscripts(Infinity)) {
    const text = readFileSync(file, 'utf8');
    if (!text.includes('"model":"<synthetic>"')) continue;
    const line = text.split('\n').find((l) => l.includes('"model":"<synthetic>"') && parse(l)?.type === 'assistant');
    if (!line) continue;
    const notice = parse(line);
    const copy = {
      type: notice.type,
      isSidechain: notice.isSidechain,
      timestamp: notice.timestamp,
      message: { model: notice.message.model, usage: notice.message.usage },
    };
    const out = runHook([replyCopy(realReply(), 150_000), copy]);
    assert.match(out, /Chat size: ~150K tokens/, `the hook took a real notice in ${file} as the last reply`);
    return;
  }
  t.skip('no Claude Code notice in any transcript on this computer');
});

// The agent guard (hooks/agent-guard.mjs) reads a SendMessage recipient's model from
// <session>/subagents/agent-<id>.jsonl, next to <session>.jsonl: the last assistant
// `message.model` that isn't `<synthetic>`. Same idea: copy only that field, by name, and run it.
const guard = join(dirname(hook), 'agent-guard.mjs');
function recentAgentTranscripts(limit = RECENT) {
  if (!existsSync(projects)) return [];
  const files = [];
  for (const dir of readdirSync(projects, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    for (const session of readdirSync(join(projects, dir.name), { withFileTypes: true })) {
      const agents = join(projects, dir.name, session.name, 'subagents');
      if (!session.isDirectory() || !existsSync(agents)) continue;
      for (const name of readdirSync(agents)) {
        if (!/^agent-.+\.jsonl$/.test(name)) continue;
        const file = join(agents, name);
        const { mtimeMs, size } = statSync(file);
        if (size > 0 && size <= MAX_BYTES) files.push({ file, mtimeMs, session: join(projects, dir.name, `${session.name}.jsonl`) });
      }
    }
  }
  return files.sort((a, b) => b.mtimeMs - a.mtimeMs).slice(0, limit);
}

test("the agent guard still reads a real subagent's model", (t) => {
  const agents = recentAgentTranscripts();
  if (agents.length === 0) return t.skip('no subagent transcripts on this computer');
  // Prefer an agent that ran on Opus (the case that asks); any real one checks the field
  let found = null;
  for (const agent of agents) {
    const lines = readFileSync(agent.file, 'utf8').split('\n');
    const entry = lines
      .map((line) => (line.includes('"assistant"') ? parse(line) : null))
      .filter((e) => e?.type === 'assistant' && Number(e.message?.usage?.output_tokens) > 0 && e.message?.model !== '<synthetic>')
      .at(-1);
    if (!entry) continue;
    found = { agent, entry };
    if (/opus/.test(String(entry.message?.model))) break;
  }
  assert.ok(found, `no assistant reply in the ${agents.length} newest subagent transcripts: did Claude Code change their format?`);
  const model = found.entry.message.model;
  assert.ok(typeof model === 'string' && /claude|opus|sonnet|haiku/.test(model), `a subagent reply has no model in message.model (got ${model}): did Claude Code rename it?`);
  assert.ok(existsSync(found.agent.session), `${found.agent.file} is not next to its session's transcript: did Claude Code move the subagents folder?`);
  const session = join(mkdtempSync(join(tmpdir(), 'transcript-guard-')), 'session.jsonl');
  writeFileSync(session, '');
  mkdirSync(join(session.replace(/\.jsonl$/, ''), 'subagents'), { recursive: true });
  const copy = { type: found.entry.type, isSidechain: found.entry.isSidechain, message: { model } };
  writeFileSync(join(session.replace(/\.jsonl$/, ''), 'subagents', 'agent-areal1.jsonl'), JSON.stringify(copy) + '\n');
  const env = { ...process.env, HOME: modelsHome, USERPROFILE: modelsHome };
  delete env.BEST_PRACTICES_AGENT_GUARD;
  const input = JSON.stringify({ tool_name: 'SendMessage', tool_input: { to: 'areal1', message: 'go' }, transcript_path: session });
  const out = spawnSync('node', [guard], { input, encoding: 'utf8', env }).stdout;
  if (/opus|fable/.test(model)) {
    assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, 'ask', `the guard let a message to a real ${model} agent through`);
  } else {
    assert.equal(out, '', `the guard stopped a message to a real ${model} agent`);
  }
});

test('the hook still finds a real compaction', (t) => {
  if (none) return t.skip(none);
  // Compactions are rarer than replies, and short test runs can fill the newest transcripts
  for (const file of recentTranscripts(Infinity)) {
    const text = readFileSync(file, 'utf8');
    const summary = text.includes('"isCompactSummary":true');
    if (!summary && !text.includes('"compact_boundary"')) continue;
    const lines = text.split('\n');
    const at = lines.findIndex((line) => {
      if (!line.includes('"compact_boundary"')) return false;
      const entry = parse(line);
      return entry?.type === 'system' && entry.subtype === 'compact_boundary';
    });
    if (at === -1 && !summary) continue; // the words only, not an entry
    assert.ok(at !== -1, `${file} has a compaction summary but no compact_boundary system entry: did Claude Code rename it?`);
    const boundary = parse(lines[at]);
    // The first reply with a size (some right after a compaction carry every usage count at 0)
    const after = lines
      .slice(at + 1)
      .map((line) => (line.includes('"assistant"') ? parse(line) : null))
      .find(
        (entry) =>
          entry?.type === 'assistant' &&
          entry.isSidechain !== true &&
          entry.message?.model !== '<synthetic>' &&
          Number(entry.message?.usage?.output_tokens) > 0,
      );
    assert.ok(after, `${file} has no assistant reply after its compaction`);
    const copy = {
      type: boundary.type,
      subtype: boundary.subtype,
      isSidechain: boundary.isSidechain,
      timestamp: boundary.timestamp,
      compactMetadata: { trigger: boundary.compactMetadata?.trigger, preTokens: boundary.compactMetadata?.preTokens },
    };
    const out = runHook([copy, replyCopy(after, 150_000)]);
    assert.match(out, /Compacted once already/, 'the hook missed a real compaction');
    return;
  }
  t.skip('no compacted chat in any transcript on this computer');
});
