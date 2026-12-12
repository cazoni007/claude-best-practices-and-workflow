// UserPromptSubmit hook: puts the same short pre-flight note next to every user message, so Claude
// checks its setup before starting long work instead of only suggesting a switch at the end.
// History (token-economy skill, references/measurements.md: T17 and the "Pre-flight" sections):
// the method's rule alone was followed 0/7 times; a reminder without a Haiku line failed on Haiku
// interactively; a note that names the Haiku case stopped Haiku (hand test A1).
// The note carries no model: hooks don't receive it, and the transcript can't give it either
// (in VS Code a `/model` switch and the message are written after the hook runs, so a hook that
// read it stated the old model as a fact). Claude's own system prompt names the current model and
// updates on every switch, so the note tells Claude to use that.
// Over the measured `/clear` threshold it also states the chat's size, read from the transcript:
// the last main-chat reply's usage (input + cache read + cache write). That reply is already
// written when the hook runs, so the number is one turn old but real. The threshold follows that
// reply's model (Haiku 100K, else 130K; one message late after `/model`, which only moves the
// threshold). Below it the hook says nothing about size: a line on every message from 100K got
// the size mentioned whether or not a suggestion was due (9 of 12 unprompted mentions were noise,
// 5 of them at 100-130K; measurements, "Long chats").
// The same line states the chat's compactions. Claude Code's summary tells the model to resume
// "as if the break never happened", and a second compaction lost what only the conversation held
// (T22: 0/3). A standalone compaction line showed no benefit (mentioned 3/5 with it, 3/5 without),
// and the count only changes the advice once a second compaction is possible (idle compaction
// needs ~200K), so it rides on the size line. Claude Code compacts by itself near the window
// limit, and may when a chat over ~200K sits idle until just before the 1-hour cache expires
// (setting `idleCompaction`).
// Never fails the message: any problem drops the size line, never the note.
// One more line, for every install (not only the models module): a project CLAUDE.md over the
// memory docs' target ("under 200 lines per CLAUDE.md file") loads with every message and into
// every subagent. In a real session a ~136 KB one was ~35K tokens in each of five agents
// (measurements, "Subagent cost guard"). A session-start line about the hub drew 0 mentions in 4
// sessions there, while a per-message note did act (pre-flight 0/7 rule only, 7/7 with the note).
// Try it: node plugins/best-practices/hooks/preflight-reminder.mjs < input.json

import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const NOTE = [
  "Pre-flight (method, Models and effort): your model is the one your system prompt names now; your effort is `node -p process.env.CLAUDE_EFFORT`, run alone, not chained.",
  'On Haiku, if this message needs judgment (an audit or review someone will act on without checking, design or UX, security, money or personal data, a bug across layers), your first reply is the question, before any tool, even if the user just picked Haiku: AskUserQuestion (in text, then stop, if it is missing) with switch via `/model opus` and re-send, continue on Haiku, or stop.',
  "Otherwise, for many-step work: read the effort as your first tool call; if the method's fit is stronger than your setup (e.g. xhigh: a review acted on unchecked, design or UX), ask once before any other tool; a cheaper model for a short task goes in the report line. Skip it for questions, short tasks, mid-task, or if you already asked this session.",
];

// Measured break-even for `/clear` at a boundary (token-economy, references/measurements.md):
// Haiku reads the cache at 0.1x and costs 5x above 100K, so its threshold is lower
const THRESHOLD = 130_000;
const HAIKU_THRESHOLD = 100_000;
// Over this a `/clear` pays even before a short phase; idle compaction becomes possible
const ANY_PHASE = 200_000;
// Answer quality was measured up to ~294K (T11, T22); a new chat is ~84K after its re-reads
const MEASURED = 300_000;
const NEW_CHAT = 84_000;
// A chat that started heavy (its 20th reply: a new chat in the same project re-reads about as
// much) breaks even later: ~1.5x that start (126K at the 84K median, measured). Kit chats started
// at up to 142K, and a suggestion at 137K before a short step annoyed the user (2026-11-22)
const START_REPLY = 20;
const START_FACTOR = 1.5;
const TAIL_CHARS = 1024 * 1024;
// An automatic compaction after this long without a reply was an idle one (seen: 61-247 min);
// window-limit ones happen during work (seen: 2-3 min)
const IDLE_MS = 30 * 60 * 1000;
const BOUNDARY = '"compact_boundary"';

const usageTokens = (usage) =>
  (usage.input_tokens || 0) + (usage.cache_read_input_tokens || 0) + (usage.cache_creation_input_tokens || 0);

function parse(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null; // a cut or broken line
  }
}

// A real main-chat reply (Claude Code writes plan-limit and error notices as `<synthetic>`, and a
// real transcript had replies with every usage count at 0 right after a compaction)
const isMainReply = (entry) =>
  entry?.type === 'assistant' &&
  !entry.isSidechain &&
  entry.message?.usage &&
  entry.message.model !== '<synthetic>' &&
  usageTokens(entry.message.usage) > 0;

// Size and model of the last main-chat reply, or null when unknown (no reply yet, just compacted)
function lastReply(text) {
  let reply = null;
  for (const line of text.slice(-TAIL_CHARS).split('\n')) {
    const entry = parse(line); // the first line of the tail is usually cut
    if (isMainReply(entry)) {
      reply = { tokens: usageTokens(entry.message.usage), model: String(entry.message.model || '') };
    } else if (entry?.type === 'system' && entry.subtype === 'compact_boundary') {
      reply = null; // the last size is from before the summary
    }
  }
  return reply;
}

// The whole line around a character index
function lineAt(text, index) {
  const start = text.lastIndexOf('\n', index) + 1;
  const end = text.indexOf('\n', index);
  return { start, end: end === -1 ? text.length : end };
}

// Every compaction of the main chat, searched in the whole transcript (only marked lines are parsed)
function compactions(text) {
  const found = [];
  for (let at = text.indexOf(BOUNDARY); at !== -1; at = text.indexOf(BOUNDARY, at + BOUNDARY.length)) {
    const { start, end } = lineAt(text, at);
    const entry = parse(text.slice(start, end));
    if (entry?.type === 'system' && entry.subtype === 'compact_boundary' && !entry.isSidechain) {
      found.push({ entry, start, end });
    }
    at = end;
  }
  return found;
}

// The nearest main-chat reply before (step -1) or after (step 1) a line, within a bounded search
function nearestReply(text, from, step) {
  let position = from;
  for (let lines = 0; lines < 5000; lines++) {
    let start;
    let end;
    if (step < 0) {
      if (position <= 0) return null;
      end = position - 1;
      start = text.lastIndexOf('\n', end - 1) + 1;
      position = start;
    } else {
      if (position >= text.length) return null;
      start = position + 1;
      end = text.indexOf('\n', start);
      if (end === -1) end = text.length;
      position = end;
    }
    const line = text.slice(start, end);
    if (line.includes('"assistant"')) {
      const entry = parse(line);
      if (isMainReply(entry)) return entry;
    }
  }
  return null;
}

function compactionPart(text) {
  const found = compactions(text);
  if (found.length === 0) return null;
  const { entry, start, end } = found.at(-1);
  const meta = entry.compactMetadata || {};
  const parts = [];
  const time = new Date(entry.timestamp);
  if (!Number.isNaN(time.getTime())) parts.push(time.toTimeString().slice(0, 5));
  if (meta.preTokens) parts.push(`from ~${Math.round(meta.preTokens / 1000)}K`);
  const after = nearestReply(text, end, 1);
  if (after) parts.push(`to ~${Math.round(usageTokens(after.message.usage) / 1000)}K`);
  let why = 'at the auto-compact limit';
  if (meta.trigger === 'manual') {
    why = 'by `/compact`';
  } else {
    const before = nearestReply(text, start, -1);
    const gap = before ? time - new Date(before.timestamp) : NaN;
    if (gap >= IDLE_MS) why = 'while idle';
  }
  const times = found.length === 1 ? 'once' : `${found.length} times`;
  return `Compacted ${times} already (the last: ${[...parts, why].join(', ')}); a second compaction lost what only the conversation held (measured).`;
}

// The context at the chat's 20th main reply, or 0 while the chat is younger than that
function startSize(text) {
  let count = 0;
  for (let at = 0; at < text.length; ) {
    let end = text.indexOf('\n', at);
    if (end === -1) end = text.length;
    const line = text.slice(at, end);
    at = end + 1;
    if (!line.includes('"assistant"')) continue;
    const entry = parse(line);
    if (isMainReply(entry) && ++count === START_REPLY) return usageTokens(entry.message.usage);
  }
  return 0;
}

// Silent below the threshold; above it, one line that says when a suggestion is due
function sizeLine(reply, text) {
  const haiku = /haiku/i.test(reply.model);
  const start = startSize(text);
  const base = haiku ? HAIKU_THRESHOLD : THRESHOLD;
  const threshold = Math.max(base, Math.round(start * START_FACTOR));
  if (reply.tokens < threshold) return null;
  const anyPhase = Math.max(ANY_PHASE, threshold + 70_000);
  const k = Math.round(reply.tokens / 1000);
  const label =
    threshold > base
      ? `${Math.round(threshold / 1000)}K: 1.5x this chat's ~${Math.round(start / 1000)}K start`
      : haiku ? 'Haiku 100K' : '130K; Haiku 100K';
  const line = [`Chat size: ~${k}K tokens (as of the last reply), over the kit's \`/clear\` threshold (${label}).`];
  const compacted = compactionPart(text);
  if (compacted) line.push(compacted);
  const when =
    reply.tokens >= anyPhase
      ? 'even before a short phase'
      : `only before a long next phase (30+ steps; judge the work that comes right next, not a later phase); before a shorter one, or when unsure, wait until ~${Math.round(anyPhase / 1000)}K, even after a pause that expired the cache (the saving stays small; a new chat loses what the notes missed)`;
  line.push(
    `Only at a task or phase boundary, once: suggest saving the notes (hub or project; discoveries too: unfixed problems, traps, failed attempts, facts checked by hand; the next step ready to build), then \`/clear\`, stating this size, ${when}.`,
  );
  if (reply.tokens >= MEASURED) {
    line.push(`Also say answer quality past ~300K is unmeasured and each message here costs ~${Math.round(reply.tokens / NEW_CHAT)}x a fresh chat's.`);
  }
  line.push(
    `Mid-task, or after a decline with nothing new (past ${Math.round(anyPhase / 1000)}K, a compaction, a large next phase; say which), don't mention the size.` +
      " When a step fits a cheaper model (the report line too), name a way that keeps the cache: a Haiku subagent (\"ask me to hand it to a Haiku agent\") or `/effort`, not `/model` (it rewrites the cache).",
  );
  return line.join(' ');
}

function readInput() {
  if (process.stdin.isTTY) return {};
  return JSON.parse(readFileSync(0, 'utf8'));
}

// The note serves the models module's rules (method, Models and effort). Phase 6a: a plugin-only
// install or a core-only profile gets no note (only the CLAUDE.md line, when due), so the module's
// marker in ~/.claude/CLAUDE.md decides.
const MODELS_MARKER = '<!-- best-practices module: models -->';
function modelsModuleInstalled() {
  try {
    return readFileSync(join(homedir(), '.claude', 'CLAUDE.md'), 'utf8').includes(MODELS_MARKER);
  } catch {
    return false; // missing or unreadable: the module is not installed
  }
}

// The project's own CLAUDE.md files (not the parent folders' or ~/.claude's, which the user keeps
// on purpose), when one is over the memory docs' target
const CLAUDE_MD_LINES = 200;
const PROJECT_CLAUDE_MD = ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md'];
function bigClaudeMdLine(cwd) {
  const big = [];
  for (const name of PROJECT_CLAUDE_MD) {
    const file = join(cwd, name);
    if (resolve(file) === resolve(homedir(), '.claude', 'CLAUDE.md')) continue; // Claude opened in the home folder
    try {
      const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trimEnd().split('\n').length;
      if (lines > CLAUDE_MD_LINES) big.push(`\`${name}\` has ${lines} lines`);
    } catch {
      // missing or unreadable: nothing to say
    }
  }
  if (big.length === 0) return null;
  const where = existsSync(join(homedir(), '.claude', 'context-hub.json'))
    ? "to the user's private hub (project-context skill), leaving short pointers"
    : 'into files it links to (plain links, read when needed; `@` imports load anyway)';
  return `Project CLAUDE.md: ${big.join(', ')}, over the memory docs' target of under 200 lines; it loads with every message and into every subagent. Tell the user in this reply and offer to move the detail ${where}. Once told in this chat, skip it.`;
}

// Turned off by the user: `"env": { "BEST_PRACTICES_REMINDER": "off" }` in ~/.claude/settings.json
// (settings env reaches hooks). Then nothing is added to their messages.
if (process.env.BEST_PRACTICES_REMINDER === 'off') process.exit(0);

let input = {};
try {
  input = readInput();
} catch {
  // Bad input: the note goes out without the lines that need it
}
let claudeMd = null;
try {
  claudeMd = bigClaudeMdLine(input.cwd || process.cwd());
} catch {
  // No CLAUDE.md line
}

const lines = [];
if (modelsModuleInstalled()) {
  lines.push(...NOTE);
  try {
    const text = readFileSync(input.transcript_path, 'utf8');
    const reply = lastReply(text);
    const size = reply && sizeLine(reply, text);
    if (size) lines.push(size);
  } catch {
    // No size line: missing or bad input, no transcript
  }
}
if (claudeMd) lines.push(claudeMd);

try {
  if (lines.length > 0) console.log(lines.join('\n'));
} catch {
  // Never break the message
}
