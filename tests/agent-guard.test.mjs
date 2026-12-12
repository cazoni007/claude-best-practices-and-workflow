// Tests for the PreToolUse hook (plugins/best-practices/hooks/agent-guard.mjs) and its
// registration in hooks.json. Why it exists: the token-economy skill's references/measurements.md,
// "Subagent cost guard" (generic agents with no model ran on Opus and used a 5-hour plan limit in
// about 12 minutes, twice; the second time by resuming them with SendMessage).
// Run from the repo root: node --test "tests/*.test.mjs"

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hooks = join(dirname(fileURLToPath(import.meta.url)), '..', 'plugins/best-practices/hooks');
const hook = join(hooks, 'agent-guard.mjs');

// This computer's settings never decide a test: the variables the hook reads are removed, and every
// run gets a temp home (HOME and USERPROFILE) and a temp project folder
const clean = { ...process.env };
for (const name of ['CLAUDE_CODE_SUBAGENT_MODEL', 'CLAUDE_CODE_SUBAGENT_MODEL_FORCE', 'BEST_PRACTICES_AGENT_GUARD']) delete clean[name];
const home = mkdtempSync(join(tmpdir(), 'agent-guard-home-'));
const project = mkdtempSync(join(tmpdir(), 'agent-guard-project-'));

function agentFile(dir, name, model) {
  mkdirSync(dir, { recursive: true });
  const line = model === undefined ? '' : `model: ${model}\n`;
  writeFileSync(join(dir, `${name}.md`), `---\nname: ${name}\ndescription: test agent\n${line}---\n\nDo the job.\n`);
}
agentFile(join(project, '.claude', 'agents'), 'deep-reviewer', 'opus');
agentFile(join(project, '.claude', 'agents'), 'quick-lister', 'haiku');
agentFile(join(project, '.claude', 'agents'), 'follower', 'inherit');
agentFile(join(project, '.claude', 'agents'), 'plain', undefined);
agentFile(join(home, '.claude', 'agents'), 'home-grader', '"claude-opus-5-5"');
// A project agent named like a built-in overrides it (sub-agents docs)
agentFile(join(project, '.claude', 'agents'), 'web-fetch', 'inherit');

function run(input, env = {}) {
  const result = spawnSync('node', [hook], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env: { ...clean, HOME: home, USERPROFILE: home, ...env },
  });
  return { code: result.status, out: result.stdout };
}

// The decision for one call ('none' when the hook prints nothing) and its reason
function decide(tool_input, env = {}, extra = {}) {
  const { code, out } = run({ hook_event_name: 'PreToolUse', tool_name: 'Agent', tool_input, cwd: project, ...extra }, env);
  assert.equal(code, 0);
  if (out === '') return { decision: 'none', reason: '' };
  const output = JSON.parse(out).hookSpecificOutput;
  assert.equal(output.hookEventName, 'PreToolUse');
  return { decision: output.permissionDecision, reason: output.permissionDecisionReason };
}
const decision = (tool_input, env, extra) => decide(tool_input, env, extra).decision;
const job = { description: 'Inventory', prompt: 'List the files' };

test("the kit's agents pass: their files name Haiku", () => {
  for (const name of ['scout', 'reader', 'checker', 'implementer']) {
    assert.equal(decision({ ...job, subagent_type: `best-practices:${name}` }), 'none', name);
  }
});

// The incident: five general-purpose agents launched with no model ran on the main model
test('a generic agent with no model is denied: general-purpose, Explore, Plan, claude, or no type', () => {
  for (const type of ['general-purpose', 'Explore', 'Plan', 'claude', undefined]) {
    assert.equal(decision({ ...job, subagent_type: type }), 'deny', String(type));
  }
  assert.equal(decision({ ...job, subagent_type: 'general-purpose', model: 'inherit' }), 'deny');
});

test('the deny reason tells Claude how to relaunch, without moving judgment to a cheaper model', () => {
  const { reason } = decide({ ...job, subagent_type: 'general-purpose' });
  assert.match(reason, /names no `model`, so it would run on the main conversation's model and effort/);
  assert.match(reason, /Judgment \(review, analysis, design, grading\): do it in this conversation, or pass `model: "opus"` \(the user confirms\)/);
  assert.match(reason, /Never move judgment to a cheaper model to save cost/);
  assert.match(reason, /Mechanical \(search, reading, inventories, running checks\): a kit agent \(best-practices:scout, reader, checker, implementer\) or `model: "haiku"`/);
  assert.match(reason, /Many files or structured data .*: first a script that writes a compact summary/);
  assert.match(reason, /Keep each agent's job small: Haiku's rates are 5x above 100K tokens/);
});

test('a named Haiku or Sonnet model passes, as an alias or a full id', () => {
  for (const model of ['haiku', 'sonnet', 'claude-haiku-5-5', 'claude-sonnet-5-5']) {
    assert.equal(decision({ ...job, subagent_type: 'general-purpose', model }), 'none', model);
  }
  assert.equal(decision({ ...job, subagent_type: 'Explore', model: 'haiku' }), 'none');
});

test('Opus or Fable asks the user, and the reason names the agent and the model', () => {
  for (const model of ['opus', 'fable', 'claude-opus-5-5']) {
    assert.equal(decision({ ...job, subagent_type: 'general-purpose', model }), 'ask', model);
  }
  const { reason } = decide({ ...job, subagent_type: 'general-purpose', model: 'opus' });
  assert.match(reason, /`general-purpose` will run on opus \(from this call's `model`\)/);
  assert.match(reason, /Each later message to this agent asks again/);
  // A named model beats the agent's own: a kit agent passed Opus asks
  assert.equal(decision({ ...job, subagent_type: 'best-practices:scout', model: 'opus' }), 'ask');
});

test('a fork asks, whatever model it is passed (it copies the conversation and its model)', () => {
  for (const model of [undefined, 'haiku']) {
    const { decision: d, reason } = decide({ ...job, subagent_type: 'fork', model });
    assert.equal(d, 'ask');
    assert.match(reason, /a fork copies this whole conversation/);
  }
});

test("a custom agent's own model decides: opus asks, haiku passes, inherit or none is denied", () => {
  assert.equal(decision({ ...job, subagent_type: 'deep-reviewer' }), 'ask');
  assert.match(decide({ ...job, subagent_type: 'deep-reviewer' }).reason, /`deep-reviewer` will run on opus \(from its definition\)/);
  assert.equal(decision({ ...job, subagent_type: 'quick-lister' }), 'none');
  assert.equal(decision({ ...job, subagent_type: 'follower' }), 'deny');
  assert.equal(decision({ ...job, subagent_type: 'plain' }), 'deny');
  assert.equal(decision({ ...job, subagent_type: 'home-grader' }), 'ask', "the user's own agents count too");
  assert.equal(decision({ ...job, subagent_type: 'quick-lister', model: 'opus' }), 'ask');
});

test('built-in agents with a fixed cheap model pass, unless a project agent overrides one', () => {
  const elsewhere = mkdtempSync(join(tmpdir(), 'agent-guard-empty-'));
  for (const type of ['web-fetch', 'claude-code-guide', 'statusline-setup']) {
    assert.equal(decision({ ...job, subagent_type: type }, {}, { cwd: elsewhere }), 'none', type);
  }
  assert.equal(decision({ ...job, subagent_type: 'web-fetch' }), 'deny', 'the project web-fetch inherits');
});

test('CLAUDE_CODE_SUBAGENT_MODEL moves generic agents, not Explore or Plan unless forced', () => {
  const env = { CLAUDE_CODE_SUBAGENT_MODEL: 'haiku' };
  assert.equal(decision({ ...job, subagent_type: 'general-purpose' }, env), 'none');
  assert.equal(decision({ ...job }, env), 'none');
  assert.equal(decision({ ...job, subagent_type: 'plain' }, env), 'none');
  assert.equal(decision({ ...job, subagent_type: 'follower' }, env), 'deny', '`model: inherit` beats the variable');
  assert.equal(decision({ ...job, subagent_type: 'Explore' }, env), 'deny');
  assert.equal(decision({ ...job, subagent_type: 'Plan' }, env), 'deny');
  const forced = { ...env, CLAUDE_CODE_SUBAGENT_MODEL_FORCE: '1' };
  assert.equal(decision({ ...job, subagent_type: 'Explore' }, forced), 'none');
  assert.equal(decision({ ...job, subagent_type: 'deep-reviewer' }, forced), 'none', 'forced beats definitions');
  assert.equal(decision({ ...job, subagent_type: 'general-purpose', model: 'opus' }, forced), 'none', 'and the call');
  assert.equal(decision({ ...job, subagent_type: 'fork' }, forced), 'ask', 'never forks');
  assert.equal(decision({ ...job, subagent_type: 'general-purpose' }, { CLAUDE_CODE_SUBAGENT_MODEL: 'opus' }), 'ask');
  assert.equal(decision({ ...job, subagent_type: 'Explore' }, { CLAUDE_CODE_SUBAGENT_MODEL_FORCE: '1' }), 'deny', 'FORCE alone moves nothing');
});

test('Task, the older name of the tool, gets the same rules', () => {
  const out = run({ tool_name: 'Task', tool_input: { ...job, subagent_type: 'general-purpose' }, cwd: project }).out;
  assert.equal(JSON.parse(out).hookSpecificOutput.permissionDecision, 'deny');
});

test('inside a subagent (agent_id set) nested launches get the same rules', () => {
  assert.equal(decision({ ...job, subagent_type: 'general-purpose' }, {}, { agent_id: 'a1', agent_type: 'general-purpose' }), 'deny');
  assert.equal(decision({ ...job, subagent_type: 'general-purpose', model: 'haiku' }, {}, { agent_id: 'a1' }), 'none');
});

// SendMessage: the agent's model is read from its transcript, next to the session's transcript
// (<session>.jsonl and <session>/subagents/agent-<id>.jsonl, as Claude Code writes them)
const sessions = mkdtempSync(join(tmpdir(), 'agent-guard-sessions-'));
const transcript = join(sessions, 'session-1.jsonl');
writeFileSync(transcript, '');
const agents = join(sessions, 'session-1', 'subagents');
mkdirSync(agents, { recursive: true });
const said = (model) => JSON.stringify({ type: 'assistant', isSidechain: true, message: { model, usage: { output_tokens: 5 } } });
writeFileSync(join(agents, 'agent-aopus1.jsonl'), [said('claude-opus-5-5'), said('<synthetic>')].join('\n') + '\n');
writeFileSync(join(agents, 'agent-ahaiku1.jsonl'), said('claude-haiku-5-5') + '\n');
// A big transcript: the model is found in its tail
writeFileSync(join(agents, 'agent-abig1.jsonl'), JSON.stringify({ type: 'user', message: { content: 'x'.repeat(3_000_000) } }) + '\n' + said('claude-opus-5-5') + '\n');

function message(to, extra = {}) {
  const { code, out } = run({ tool_name: 'SendMessage', tool_input: { to, message: 'please continue', summary: 'Resume' }, transcript_path: transcript, cwd: project, ...extra });
  assert.equal(code, 0);
  return out === '' ? { decision: 'none' } : { decision: JSON.parse(out).hookSpecificOutput.permissionDecision, reason: JSON.parse(out).hookSpecificOutput.permissionDecisionReason };
}

test('a message to an agent that ran on Opus asks every time; the reason names it and its model', () => {
  const { decision: d, reason } = message('aopus1');
  assert.equal(d, 'ask');
  assert.match(reason, /agent aopus1 runs on claude-opus-5-5; this message resumes it with its whole context/);
  assert.equal(message('abig1').decision, 'ask', 'read from the end of a big transcript');
});

test('a message to a Haiku agent, an unknown id, or a name passes', () => {
  assert.equal(message('ahaiku1').decision, 'none');
  assert.equal(message('anotthere').decision, 'none');
  assert.equal(message('team lead').decision, 'none');
  assert.equal(message('../session-1').decision, 'none');
});

test('the recipient field works too, and a hook inside an agent finds the same folder', () => {
  const recipient = run({ tool_name: 'SendMessage', tool_input: { recipient: 'aopus1', message: 'go' }, transcript_path: transcript });
  assert.equal(JSON.parse(recipient.out).hookSpecificOutput.permissionDecision, 'ask');
  assert.equal(message('aopus1', { transcript_path: join(agents, 'agent-ahaiku1.jsonl') }).decision, 'ask');
});

test('other tools, bad input or an empty one print nothing and exit 0', () => {
  for (const input of [
    '',
    'not json',
    '{}',
    { tool_name: 'Bash', tool_input: { command: 'ls' } },
    { tool_name: 'TaskStop', tool_input: { task_id: 'x' } },
    { tool_name: 'SendMessage', tool_input: { to: 'aopus1' } },
  ]) {
    const { code, out } = run(input);
    assert.equal(code, 0, JSON.stringify(input));
    assert.equal(out, '', JSON.stringify(input));
  }
});

test('BEST_PRACTICES_AGENT_GUARD=off turns it off; other values keep it on', () => {
  assert.equal(decision({ ...job, subagent_type: 'general-purpose' }, { BEST_PRACTICES_AGENT_GUARD: 'off' }), 'none');
  assert.equal(decision({ ...job, subagent_type: 'fork' }, { BEST_PRACTICES_AGENT_GUARD: 'off' }), 'none');
  assert.equal(decision({ ...job, subagent_type: 'general-purpose' }, { BEST_PRACTICES_AGENT_GUARD: 'on' }), 'deny');
});

test('hooks.json runs it before Agent, Task and SendMessage, from the plugin root', () => {
  const config = JSON.parse(readFileSync(join(hooks, 'hooks.json'), 'utf8'));
  const entry = config.hooks.PreToolUse.find((item) =>
    item.hooks.some((h) => h.command === 'node' && h.args?.[0] === '${CLAUDE_PLUGIN_ROOT}/hooks/agent-guard.mjs'),
  );
  assert.ok(entry, 'no PreToolUse entry runs agent-guard.mjs');
  assert.deepEqual(entry.matcher.split('|').sort(), ['Agent', 'SendMessage', 'Task']);
});
