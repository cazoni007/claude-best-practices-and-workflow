// PreToolUse hook on Agent (Task is its older name) and SendMessage: stops subagents that would
// silently run on the main conversation's model. Why (token-economy skill, references/measurements.md,
// "Subagent cost guard"): in a real session five generic agents launched with no model ran on Opus
// at xhigh, and a plan's 5-hour limit was gone in about 12 minutes, twice: the second time when the
// same agents were resumed by message. The method's "delegate to Haiku agents" was only text.
//
// Which model an agent runs on (Claude Code's sub-agents docs, read 2026-12-12): the call's `model`
// > the agent definition's `model` (`inherit` included) > CLAUDE_CODE_SUBAGENT_MODEL > the parent's
// model. That variable alone doesn't move Explore or Plan; with CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1
// it beats definitions and the call's `model` too. A fork always runs on the parent's model.
// - Inherits the parent's model: denied, with a reason that tells Claude how to relaunch.
// - Opus or Fable, named or from a definition: `ask` (the user confirms; in `claude -p` it is denied
//   with the reason). A fork: `ask`, since it copies the whole conversation.
// - Haiku or Sonnet: no output, the call goes ahead.
// SendMessage resumes an agent with its whole context: the model is read from that agent's
// transcript, and Opus asks again on every message. Anything unknown there goes ahead.
// The hook can't see the main model (no hook input carries it), so "inherits" is denied whatever it
// is. It never fails a call: any error prints nothing and exits 0 (a crashing PreToolUse hook lets
// the call through anyway). Off: `"env": { "BEST_PRACTICES_AGENT_GUARD": "off" }` in
// ~/.claude/settings.json (settings env reaches hooks, observed in 5a).
// Try it: node plugins/best-practices/hooks/agent-guard.mjs < input.json

import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLUGIN = 'best-practices';
const PLUGIN_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// Built-in agents with a fixed model (sub-agents docs); every other built-in inherits
const BUILT_IN = { 'web-fetch': 'haiku', 'claude-code-guide': 'haiku', 'statusline-setup': 'sonnet' };
// Built-ins that CLAUDE_CODE_SUBAGENT_MODEL doesn't move unless it is forced
const NOT_MOVED_BY_DEFAULT = new Set(['Explore', 'Plan']);
const TAIL_BYTES = 2 * 1024 * 1024;

const DENY = [
  'Agent guard (best-practices): this agent names no `model`, so it would run on the main conversation\'s model and effort (usually Opus), reload CLAUDE.md and grow its own context. Launch it again with `model` named:',
  '- Judgment (review, analysis, design, grading): do it in this conversation, or pass `model: "opus"` (the user confirms). Never move judgment to a cheaper model to save cost.',
  '- Mechanical (search, reading, inventories, running checks): a kit agent (best-practices:scout, reader, checker, implementer) or `model: "haiku"`.',
  '- Many files or structured data (archives, JSONL, logs, CSV): first a script that writes a compact summary, then read that.',
  "Keep each agent's job small: Haiku's rates are 5x above 100K tokens, and in the kit's tests it slipped at 600K.",
].join('\n');

// 'expensive', 'cheap', 'inherit', or null when the value names no model
function kind(model) {
  const value = String(model ?? '').trim().toLowerCase();
  if (!value) return null;
  if (value === 'inherit') return 'inherit';
  if (/opus|fable|best/.test(value)) return 'expensive'; // `best` is Claude Code's alias for the strongest
  if (/haiku|sonnet/.test(value)) return 'cheap';
  return null;
}

// One plain `key: value` line of a frontmatter, without quotes or a trailing comment
const field = (frontmatter, key) =>
  new RegExp(`^${key}:\\s*['"]?([^'"\\n#]*?)['"]?\\s*(#.*)?$`, 'm').exec(frontmatter)?.[1] || '';

// { name, model } from an agent file's frontmatter (model '' when it names none)
function definitionModel(file) {
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const frontmatter = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] || '';
  return { name: field(frontmatter, 'name'), model: field(frontmatter, 'model') };
}

// A custom agent by its frontmatter `name`: the project's agents, then the user's
function customAgent(name, cwd) {
  for (const dir of [join(cwd, '.claude', 'agents'), join(homedir(), '.claude', 'agents')]) {
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir)) {
      if (!file.endsWith('.md')) continue;
      try {
        const agent = definitionModel(join(dir, file));
        if (agent.name === name) return agent;
      } catch {
        // an unreadable file is not this agent
      }
    }
  }
  return null;
}

// { model, kind, source } of an Agent/Task call; kind 'fork' for a fork
function effectiveModel(input, cwd) {
  const type = String(input.subagent_type || 'general-purpose');
  if (type === 'fork') return { kind: 'fork', type };
  const forced = process.env.CLAUDE_CODE_SUBAGENT_MODEL_FORCE === '1' && kind(process.env.CLAUDE_CODE_SUBAGENT_MODEL);
  if (forced && forced !== 'inherit') {
    return { kind: forced, type, model: process.env.CLAUDE_CODE_SUBAGENT_MODEL, source: 'CLAUDE_CODE_SUBAGENT_MODEL (forced)' };
  }
  const named = kind(input.model);
  if (named && named !== 'inherit') return { kind: named, type, model: input.model, source: 'this call\'s `model`' };

  let definition = null;
  if (type.startsWith(`${PLUGIN}:`)) {
    const file = join(PLUGIN_ROOT, 'agents', `${type.slice(PLUGIN.length + 1)}.md`);
    if (existsSync(file)) definition = definitionModel(file);
  } else if (!type.includes(':')) {
    definition = customAgent(type, cwd); // a project or user agent overrides a built-in of that name
    if (!definition && BUILT_IN[type]) return { kind: 'cheap', type, model: BUILT_IN[type], source: 'built-in' };
  }
  const defined = kind(definition?.model);
  if (defined === 'inherit') return { kind: 'inherit', type };
  if (defined) return { kind: defined, type, model: definition.model, source: 'its definition' };

  const envModel = kind(process.env.CLAUDE_CODE_SUBAGENT_MODEL);
  if (envModel && envModel !== 'inherit' && !(NOT_MOVED_BY_DEFAULT.has(type) && !definition)) {
    return { kind: envModel, type, model: process.env.CLAUDE_CODE_SUBAGENT_MODEL, source: 'CLAUDE_CODE_SUBAGENT_MODEL' };
  }
  return { kind: 'inherit', type };
}

// The last real model in an agent's transcript (Claude Code's notices are `<synthetic>`)
function lastModel(text) {
  let model = null;
  for (const line of text.split('\n')) {
    if (!line.includes('"assistant"')) continue;
    try {
      const entry = JSON.parse(line);
      const value = entry?.type === 'assistant' && entry.message?.model;
      if (value && value !== '<synthetic>') model = String(value);
    } catch {
      // the tail's first line is usually cut
    }
  }
  return model;
}

function readTail(file) {
  const { size } = statSync(file);
  if (size <= TAIL_BYTES) return readFileSync(file, 'utf8');
  const buffer = Buffer.alloc(TAIL_BYTES);
  const fd = openSync(file, 'r');
  try {
    readSync(fd, buffer, 0, TAIL_BYTES, size - TAIL_BYTES);
  } finally {
    closeSync(fd);
  }
  return buffer.toString('utf8');
}

// The model a SendMessage's recipient ran on, or null when unknown (a name, no transcript yet)
function recipientModel(input, transcriptPath) {
  const id = String(input.to || input.recipient || '');
  if (!/^[A-Za-z0-9_-]+$/.test(id) || !transcriptPath) return null;
  // Agents live under the session's folder; a hook inside an agent may get that agent's own path
  const folder = basename(dirname(transcriptPath)) === 'subagents'
    ? dirname(transcriptPath)
    : join(transcriptPath.replace(/\.jsonl$/, ''), 'subagents');
  const file = join(folder, `agent-${id}.jsonl`);
  if (!existsSync(file)) return null;
  return lastModel(readTail(file)) || lastModel(readFileSync(file, 'utf8'));
}

const decide = (permissionDecision, permissionDecisionReason) =>
  JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason } });

function guard(data) {
  const tool = data.tool_name;
  const input = data.tool_input || {};
  if (tool === 'Agent' || tool === 'Task') {
    const agent = effectiveModel(input, data.cwd || process.cwd());
    if (agent.kind === 'fork') {
      return decide(
        'ask',
        'Agent guard (best-practices): a fork copies this whole conversation and runs on its model and effort (usually Opus), whatever `model` says. Allow it only if the job needs that.',
      );
    }
    if (agent.kind === 'expensive') {
      return decide(
        'ask',
        `Agent guard (best-practices): \`${agent.type}\` will run on ${agent.model} (from ${agent.source}), about 40x Haiku's price per token, and it reloads CLAUDE.md and builds its own context. Allow it only if the job needs that model's judgment. Each later message to this agent asks again.`,
      );
    }
    if (agent.kind === 'inherit') return decide('deny', DENY);
    return null;
  }
  if (tool === 'SendMessage') {
    const model = recipientModel(input, data.transcript_path);
    if (kind(model) !== 'expensive') return null;
    return decide(
      'ask',
      `Agent guard (best-practices): agent ${input.to || input.recipient} runs on ${model}; this message resumes it with its whole context, which can be hundreds of thousands of tokens. Allow it only if the job still needs that model; a new, smaller job on Haiku or a script is cheaper. Each later message to it asks again.`,
    );
  }
  return null;
}

try {
  if (process.env.BEST_PRACTICES_AGENT_GUARD !== 'off' && !process.stdin.isTTY) {
    const output = guard(JSON.parse(readFileSync(0, 'utf8')));
    if (output) process.stdout.write(output);
  }
} catch {
  // Never break a call: no output lets it through (the exit code stays 0)
}
