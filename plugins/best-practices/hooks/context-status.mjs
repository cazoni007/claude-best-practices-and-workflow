// SessionStart hook: tells Claude what context this project has, so it can follow the
// project-context skill without the user having to remember where anything lives.
// Checks three places: the project repo, this machine's memory and the user's private hub
// (including how many open items its context.md lists and who wrote its last commit).
// Also says whether the optional `_`/`+` model shortcuts are installed (token-economy skill),
// and where requests go when ANTHROPIC_BASE_URL points outside anthropic.com (method, Privacy).
// Prints a few lines that Claude Code adds to the conversation (never shown as a chat message).
// Never fails the session: any error just means fewer lines.
// Try it: echo '{"cwd":"E:/my-landing"}' | node plugins/best-practices/hooks/context-status.mjs

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

const normalize = (path) => resolve(path).replaceAll('\\', '/').replace(/\/$/, '').toLowerCase();

function git(dir, ...args) {
  try {
    return execFileSync('git', ['-C', dir, ...args], {
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}

// git@github.com:owner/name.git or https://github.com/owner/name -> owner/name
function remoteSlug(url) {
  const match = url.match(/[:/]([^/:]+\/[^/]+?)(?:\.git)?\/?$/);
  return match ? match[1].toLowerCase() : '';
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

// Does the Repo: line of a context.md name exactly this owner/name? (Only that line: the rest of
// the file may mention other repos, and `owner/name-old` must not match `owner/name`.)
function namesRepo(contextFile, slug) {
  const line = readFileSync(contextFile, 'utf8')
    .split('\n')
    .find((text) => /\bRepo:/.test(text));
  if (!line) return false;
  const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\w./-])${escaped}($|[^\\w./-])`, 'i').test(line);
}

// The hub folder for this project: the one whose Repo: line names one of its remotes, else the
// one with the same folder name
function findHubFolder(hubPath, slugs, folderName) {
  const folders = readdirSync(hubPath, { withFileTypes: true }).filter(
    (entry) => entry.isDirectory() && !/^[._]/.test(entry.name),
  );
  for (const slug of slugs) {
    for (const folder of folders) {
      const file = join(hubPath, folder.name, 'context.md');
      if (existsSync(file) && namesRepo(file, slug)) {
        return { name: folder.name, how: `its Repo: line names ${slug}` };
      }
    }
  }
  const byName = folders.find((folder) => folder.name.toLowerCase() === folderName.toLowerCase());
  return byName ? { name: byName.name, how: 'same folder name' } : null;
}

// The `## Open items` list of a hub context.md (one `- YYYY-MM-DD · ...` line per item), so
// Claude reviews what was left unconfirmed, untested or deferred instead of forgetting it
function openItems(text) {
  const section = text.split(/^## /m).find((part) => /^Open items\s*\n/.test(part));
  if (section === undefined) {
    return '- open items: no `## Open items` list in context.md (project-context skill, hub layout)';
  }
  const items = section.split('\n').filter((line) => /^- /.test(line));
  if (!items.length) return '- open items: none';
  const oldest = items
    .map((line) => line.match(/^- (\d{4}-\d{2}-\d{2})/)?.[1])
    .filter(Boolean)
    .sort()[0];
  return (
    `- open items: ${items.length}` +
    (oldest ? `, oldest ${oldest}` : '') +
    '; review them at phase and task boundaries and report each as closed, still open or irrelevant'
  );
}

// The hub layout keeps State to 3-6 lines and deletes closed items (project-context skill, hub
// layout); nothing checked it, and the kit's own context.md grew to a 23.6K-char State and 10
// closed items that every new chat read (2026-11-22). Silent when the file follows the layout
function layoutCheck(text) {
  const section = (name) => text.split(/^## /m).find((part) => part.startsWith(`${name}\n`) || part.startsWith(`${name}\r\n`));
  const state = section('State');
  const stateLines = state ? state.split('\n').slice(1).filter((line) => line.trim()).length : 0;
  const closed = (section('Open items') || '').split('\n').filter((line) => /^- .*· closed\b/.test(line)).length;
  const problems = [];
  if (stateLines > 6) problems.push(`State has ${stateLines} lines (layout: 3 to 6)`);
  if (closed) problems.push(`${closed} closed item${closed > 1 ? 's' : ''} still in Open items`);
  if (!problems.length) return null;
  return `- context.md layout: ${problems.join(', ')}; trim it when you next update the hub (git keeps the history)`;
}

// The last hub commit that touched this project's folder, with the model and effort its trailers
// name (project-context skill, hub layout). Notes written on a weaker setup can hold wrong claims
// that later sessions trust (T12 false claims, token-economy's measurements: Haiku 3/3, Opus
// high 1/3, xhigh 0/3), so Claude compares that writer with its own setup. The hook only
// reports: it can't know the session's.
function lastWriter(hubPath, folder) {
  const out = git(hubPath, 'log', '-1', '--format=%h%x1f%cs%x1f%B', '--', folder);
  if (!out) return '';
  const [hash, date, body = ''] = out.split('\x1f');
  const model = body.match(/^Co-Authored-By:\s*Claude\s+([^<\n]+?)\s*</im)?.[1];
  const effort = body.match(/^Effort:\s*(\S+)/im)?.[1];
  const head = `- last hub commit for ${folder}/: ${hash} (${date})`;
  if (!model) return `${head}, model and effort not recorded`;
  return (
    `${head} by Claude ${model}, effort ${effort || 'not recorded'}; if that is a lower model or ` +
    `effort than yours, review its diff (\`git -C ${hubPath} show ${hash}\`) against the repo before ` +
    'building on it'
  );
}

// The models module's marker in the home's CLAUDE.md (phase 6a): the shortcut line serves that
// module's rules, so plugin-only installs and core-only profiles don't get it. Any read error = absent.
const MODELS_MARKER = '<!-- best-practices module: models -->';
function modelsModuleInstalled(home) {
  try {
    return readFileSync(join(home, '.claude', 'CLAUDE.md'), 'utf8').includes(MODELS_MARKER);
  } catch {
    return false;
  }
}

// The optional per-message model shortcuts (midudev's better-claude mods, not part of the kit),
// so Claude names a switch that works here. Later settings files win, as in Claude Code.
const SHORTCUTS = [
  { plugin: 'use-haiku', key: '`_`', instead: '`/model haiku`' },
  { plugin: 'think-hard', key: '`+`', instead: '`/effort max`' },
];

function shortcuts(home, root) {
  const enabled = {};
  const files = [
    join(home, '.claude', 'settings.json'),
    join(root, '.claude', 'settings.json'),
    join(root, '.claude', 'settings.local.json'),
  ];
  for (const file of files) {
    for (const [id, on] of Object.entries(readJson(file)?.enabledPlugins || {})) {
      enabled[id.split('@')[0]] = on === true;
    }
  }
  const installed = SHORTCUTS.filter((item) => enabled[item.plugin]);
  const missing = SHORTCUTS.filter((item) => !enabled[item.plugin]);
  const parts = [];
  if (installed.length) parts.push(`${installed.map((item) => item.key).join(' and ')} installed`);
  if (missing.length) {
    parts.push(
      `${missing.map((item) => item.key).join(' and ')} not installed: ` +
        `suggest ${missing.map((item) => item.instead).join(' or ')} instead`,
    );
  }
  return `- model shortcuts: ${parts.join('; ')}`;
}

// The method's MUST: no third-party AI gateway on a project with client, personal or financial
// data unless its owner agrees. ANTHROPIC_BASE_URL is the documented way to route Claude Code
// through one. Only the host is printed: a URL can carry a key (user:key@host). Silent when unset
// or on anthropic.com and its subdomains (not `anthropic.com.example`).
function gateway(value) {
  if (!value?.trim()) return null;
  let host = '';
  try {
    const url = value.includes('://') ? value.trim() : `http://${value.trim()}`;
    host = new URL(url).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    // Unreadable: reported below without the value
  }
  if (host === 'anthropic.com' || host.endsWith('.anthropic.com')) return null;
  const where = host ? `to ${host}` : "to an address this hook can't read (not printed: it may hold a key)";
  return (
    `- gateway: ANTHROPIC_BASE_URL sends this session's requests ${where}, not straight to Anthropic; ` +
    'if this project holds client, personal or financial data, ask the user whether its owner ' +
    'agreed before working on it (method, Privacy and safety)'
  );
}

function status(input) {
  const home = homedir();
  const cwd = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  if (normalize(cwd) === normalize(home)) return ''; // the home folder isn't a project

  const lines = [];

  // 1) The project repo: shared context
  const root = git(cwd, 'rev-parse', '--show-toplevel') || cwd;
  const found = ['CLAUDE.md', 'AGENTS.md', '.claude/CLAUDE.md', 'README.md'].filter((file) =>
    existsSync(join(root, file)),
  );
  const slug = remoteSlug(git(cwd, 'remote', 'get-url', 'origin'));
  lines.push(
    `- repo: ${found.length ? found.join(', ') : 'no CLAUDE.md, AGENTS.md or README'}` +
      (slug ? `; remote ${slug}` : '; this folder is not a git repo with a remote'),
  );
  // A parent folder that holds the repo next to other material (e.g. E:/my-landing/landing-site):
  // its subfolder repos also identify the project in the hub
  const slugs = slug ? [slug] : [];
  if (!slug) {
    const repos = readdirSync(cwd, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(join(cwd, entry.name, '.git')))
      .map((entry) => ({
        name: entry.name,
        slug: remoteSlug(git(join(cwd, entry.name), 'remote', 'get-url', 'origin')),
      }));
    slugs.push(...repos.map((repo) => repo.slug).filter(Boolean));
    if (repos.length) {
      const list = repos.map((repo) => (repo.slug ? `${repo.name}/ (${repo.slug})` : `${repo.name}/`));
      lines.push(`- git repos in subfolders: ${list.join(', ')}`);
    }
  }

  // 2) This machine's memory for this folder
  const memoryDir = input.transcript_path ? join(dirname(input.transcript_path), 'memory') : '';
  const memories =
    memoryDir && existsSync(memoryDir)
      ? readdirSync(memoryDir).filter((file) => file.endsWith('.md') && file !== 'MEMORY.md')
      : [];
  const pointer = memories.includes('project-context.md');
  lines.push(
    `- local memory: ${memories.length} file(s)` +
      (pointer ? ', with the project-context.md pointer' : ', no project-context.md pointer'),
  );

  // 3) The private hub
  const config = readJson(join(home, '.claude', 'context-hub.json'));
  if (!config?.path) {
    lines.push('- hub: not set up on this computer (no ~/.claude/context-hub.json)');
  } else if (!existsSync(config.path)) {
    lines.push(`- hub: ${config.path} is in context-hub.json but missing on disk`);
  } else {
    const folder = findHubFolder(config.path, slugs, basename(cwd));
    const dirty = git(config.path, 'status', '--porcelain').split('\n').filter(Boolean).length;
    const unpushed = Number(git(config.path, 'rev-list', '--count', '@{u}..HEAD')) || 0;
    const sync = `hub repo: ${dirty} uncommitted, ${unpushed} unpushed; pull before reading`;
    if (folder) {
      const context = join(config.path, folder.name, 'context.md');
      const text = existsSync(context) ? readFileSync(context, 'utf8') : '';
      const updated = text.match(/Updated:\s*([0-9-]+)/)?.[1];
      lines.push(
        `- hub ${config.path}: ${folder.name}/ (${folder.how})` +
          (updated ? `, updated ${updated}` : '') +
          `; ${sync}`,
      );
      lines.push(openItems(text));
      const layout = layoutCheck(text);
      if (layout) lines.push(layout);
      const writer = lastWriter(config.path, folder.name);
      if (writer) lines.push(writer);
    } else {
      lines.push(`- hub ${config.path}: no folder for this project; ${sync}`);
    }
  }

  // 4) Which model-switch shortcuts work on this computer (only with the models module)
  if (modelsModuleInstalled(home)) lines.push(shortcuts(home, root));

  // 5) Requests routed outside Anthropic (silent otherwise)
  const route = gateway(process.env.ANTHROPIC_BASE_URL);
  if (route) lines.push(route);

  return [
    `Project context (from the kit's SessionStart hook, ${input.source || 'startup'}):`,
    ...lines,
    'Act on it with the project-context skill: ask at most once, and never make the user remember where things live.',
  ].join('\n');
}

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  // No or bad input: use the environment
}
try {
  const text = status(input);
  if (text) console.log(text);
} catch {
  // Never break the session
}
