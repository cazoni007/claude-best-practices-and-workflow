// Tests for the SessionStart hook (plugins/best-practices/hooks/context-status.mjs).
// Run from the repo root: node --test "tests/*.test.mjs"
// Each test builds a throwaway hub, projects and home folder in the system temp directory.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const hook = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'plugins/best-practices/hooks/context-status.mjs',
);
// The model-shortcut line is printed only when the home's CLAUDE.md has the models marker (phase 6a)
const MODELS_MARKER = '<!-- best-practices module: models -->';
let root;
let home;

function write(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

function gitRepo(dir, remote) {
  mkdirSync(dir, { recursive: true });
  spawnSync('git', ['init', '-q', dir]);
  if (remote) spawnSync('git', ['-C', dir, 'remote', 'add', 'origin', remote]);
}

function run(input, homeDir = home, extraEnv = {}) {
  const env = { ...process.env, HOME: homeDir, USERPROFILE: homeDir, ...extraEnv };
  if (!('ANTHROPIC_BASE_URL' in extraEnv)) delete env.ANTHROPIC_BASE_URL; // the runner's own must not leak in
  const result = spawnSync('node', [hook], {
    input: typeof input === 'string' ? input : JSON.stringify(input),
    encoding: 'utf8',
    env,
  });
  return { code: result.status, out: result.stdout };
}

before(() => {
  root = mkdtempSync(join(tmpdir(), 'context-status-'));
  home = join(root, 'home');
  const hub = join(root, 'hub');
  write(join(home, '.claude', 'context-hub.json'), JSON.stringify({ path: hub }));
  write(join(home, '.claude', 'CLAUDE.md'), `${MODELS_MARKER}\n# Models and effort\n`);

  // Decoys: listed before my-landing/ alphabetically, so a loose match would pick them first
  write(
    join(hub, 'archive-old', 'context.md'),
    '# Old\n\nUpdated: 2026-01-01 · Repo: `someone/landing-site-old`\n',
  );
  write(
    join(hub, 'claude-kit', 'context.md'),
    '# Kit\n\nUpdated: 2026-11-08 · Repo: `someone/claude-kit`\n\n' +
      'Tested on `someone/landing-site`.\n',
  );
  write(
    join(hub, 'my-landing', 'context.md'),
    '# My landing\n\nUpdated: 2026-11-08 · Repo: `someone/landing-site` (private)\n',
  );
  write(join(hub, '_template', 'context.md'), 'Repo: <owner/name>\n');
  // Open items: three items (Windows line endings, dates out of order), then an empty list
  write(
    join(hub, 'with-items', 'context.md'),
    [
      '# With items',
      '',
      'Updated: 2026-11-17 · Repo: none',
      '',
      '## Open items',
      '',
      '- 2026-11-16 · T11 at 300K · optional, expensive · next: decide',
      '- 2026-11-06 · claude.ai build stale · never rebuilt · next: rebuild',
      '- undated item · why · next',
      '',
      '## Private notes',
      '',
      '- 2026-01-01 · not an open item',
    ].join('\r\n'),
  );
  write(join(hub, 'no-items', 'context.md'), '# No items\n\n## Open items\n\n## Private notes\n');
  mkdirSync(join(root, 'with-items'));
  mkdirSync(join(root, 'no-items'));
  // A context.md grown into a diary: a long State and closed items left in the list
  write(
    join(hub, 'diary', 'context.md'),
    [
      '# Diary',
      '',
      '## State',
      '',
      ...Array.from({ length: 8 }, (_, i) => `- step ${i}`),
      '',
      '## Open items',
      '',
      '- 2026-11-10 · done thing · closed 2026-11-12: shipped',
      '- 2026-11-11 · other · closed 2026-11-13: dropped',
      '- 2026-11-12 · still open · why · next: x',
      '',
    ].join('\r\n'),
  );
  mkdirSync(join(root, 'diary'));

  // A parent folder whose name doesn't match the hub folder, holding the repo in a subfolder
  gitRepo(
    join(root, 'project_landing', 'landing-site'),
    'git@github.com:someone/landing-site.git',
  );
  mkdirSync(join(root, 'project_landing', 'media-original'));
  mkdirSync(join(root, 'my-landing'));
  gitRepo(join(root, 'unknown'), 'https://github.com/someone/unknown.git');

  // Hub history: everything without trailers, then my-landing by Haiku medium, then another
  // folder by Opus xhigh (it must not count for my-landing)
  const hubGit = (...args) => spawnSync('git', ['-C', hub, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args]);
  hubGit('init', '-q');
  hubGit('add', '-A');
  hubGit('commit', '-q', '-m', 'docs: seed');
  write(join(hub, 'my-landing', 'context.md'), '# My landing\n\nUpdated: 2026-11-09 · Repo: `someone/landing-site` (private)\n');
  hubGit('commit', '-q', '-am', 'docs: state\n\nCo-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>\nEffort: medium');
  write(join(hub, 'claude-kit', 'context.md'), '# Kit\n\nUpdated: 2026-11-10 · Repo: `someone/claude-kit`\n');
  hubGit('commit', '-q', '-am', 'docs: kit\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nEffort: xhigh');
});

after(() => rmSync(root, { recursive: true, force: true }));

test('a parent folder finds the hub folder through the repo in its subfolder', () => {
  const { out } = run({ cwd: join(root, 'project_landing') });
  assert.match(out, /git repos in subfolders: landing-site\/ \(someone\/landing-site\)/);
  assert.match(out, /hub .*: my-landing\/ \(/);
});

test('the remote matches only the Repo line, exactly', () => {
  const { out } = run({ cwd: join(root, 'project_landing', 'landing-site') });
  assert.match(out, /remote someone\/landing-site/);
  assert.match(out, /hub .*: my-landing\/ \(/);
  assert.doesNotMatch(out, /claude-kit\/|archive-old\//);
});

test('without a remote, the folder name still matches', () => {
  const { out } = run({ cwd: join(root, 'my-landing') });
  assert.match(out, /hub .*: my-landing\/ \(same folder name\)/);
});

test('a repo the hub doesn\'t know gets "no folder"', () => {
  const { out } = run({ cwd: join(root, 'unknown') });
  assert.match(out, /no folder for this project/);
});

test('the hub folder\'s open items are counted, with the oldest date', () => {
  const { out } = run({ cwd: join(root, 'with-items') });
  assert.match(out, /- open items: 3, oldest 2026-11-06; review them/);
});

test('an empty open items list says none', () => {
  const { out } = run({ cwd: join(root, 'no-items') });
  assert.match(out, /- open items: none\n/);
});

test('a State over 6 lines and closed items left in the list are flagged', () => {
  const { out } = run({ cwd: join(root, 'diary') });
  assert.match(out, /- context\.md layout: State has 8 lines \(layout: 3 to 6\), 2 closed items still in Open items; trim it/);
  assert.match(out, /- open items: 3, oldest 2026-11-10/);
});

test('a context.md that follows the layout gets no layout line', () => {
  for (const cwd of ['with-items', 'no-items']) assert.doesNotMatch(run({ cwd: join(root, cwd) }).out, /context\.md layout/);
});

test('a context.md without the list says so', () => {
  const { out } = run({ cwd: join(root, 'my-landing') });
  assert.match(out, /- open items: no `## Open items` list/);
});

// Hub provenance (project-context skill, "Keeping it in sync"): notes from a weaker setup get reviewed before a stronger one builds on them
test('the last hub commit for the project folder names its model and effort, and what to do', () => {
  const { out } = run({ cwd: join(root, 'my-landing') });
  assert.match(
    out,
    /- last hub commit for my-landing\/: [0-9a-f]{7,} \(\d{4}-\d{2}-\d{2}\) by Claude Haiku 5\.5, effort medium; if that is a lower model or effort than yours, review its diff \(`git -C .+ show [0-9a-f]{7,}`\) against the repo before building on it/,
  );
});

test('a commit without trailers says the writer was not recorded', () => {
  const { out } = run({ cwd: join(root, 'with-items') });
  assert.match(out, /- last hub commit for with-items\/: [0-9a-f]{7,} \(\d{4}-\d{2}-\d{2}\), model and effort not recorded\n/);
});

test('a computer without context-hub.json says the hub is not set up', () => {
  const emptyHome = join(root, 'empty-home');
  mkdirSync(emptyHome, { recursive: true });
  const { out } = run({ cwd: join(root, 'my-landing') }, emptyHome);
  assert.match(out, /hub: not set up on this computer/);
});

test('without the shortcut mods, Claude is told to name /model and /effort', () => {
  const { out } = run({ cwd: join(root, 'my-landing') });
  assert.match(
    out,
    /model shortcuts: `_` and `\+` not installed: suggest `\/model haiku` or `\/effort max` instead/,
  );
});

test('a home without the models marker gets no shortcut line, and the other lines stay', () => {
  const plainHome = join(root, 'plain-home');
  write(join(plainHome, '.claude', 'context-hub.json'), JSON.stringify({ path: join(root, 'hub') }));
  write(join(plainHome, '.claude', 'CLAUDE.md'), '# My rules\n- always use tabs\n');
  const { out } = run({ cwd: join(root, 'my-landing') }, plainHome);
  assert.doesNotMatch(out, /model shortcuts/);
  assert.match(out, /- repo: /);
  assert.match(out, /- hub .*: my-landing\/ \(same folder name\)/);
});

test('only the installed shortcut is offered', () => {
  const modHome = join(root, 'mod-home');
  write(join(modHome, '.claude', 'CLAUDE.md'), `${MODELS_MARKER}\n`);
  write(
    join(modHome, '.claude', 'settings.json'),
    JSON.stringify({ enabledPlugins: { 'use-haiku@better-claude': true } }),
  );
  const { out } = run({ cwd: join(root, 'my-landing') }, modHome);
  assert.match(out, /model shortcuts: `_` installed; `\+` not installed: suggest `\/effort max` instead/);
});

test('a project that disables a mod overrides the user settings', () => {
  const modHome = join(root, 'mod-home-2');
  write(join(modHome, '.claude', 'CLAUDE.md'), `${MODELS_MARKER}\n`);
  write(
    join(modHome, '.claude', 'settings.json'),
    JSON.stringify({
      enabledPlugins: { 'use-haiku@better-claude': true, 'think-hard@better-claude': true },
    }),
  );
  const project = join(root, 'no-haiku');
  write(
    join(project, '.claude', 'settings.local.json'),
    JSON.stringify({ enabledPlugins: { 'use-haiku@better-claude': false } }),
  );
  const { out } = run({ cwd: project }, modHome);
  assert.match(out, /model shortcuts: `\+` installed; `_` not installed: suggest `\/model haiku` instead/);
});

// Method, Privacy and safety: no third-party AI gateway on a project with client, personal or
// financial data unless its owner agrees
const withBaseUrl = (value) => run({ cwd: join(root, 'my-landing') }, home, { ANTHROPIC_BASE_URL: value });

test('no ANTHROPIC_BASE_URL, an empty one or an anthropic.com one gets no gateway line', () => {
  assert.doesNotMatch(run({ cwd: join(root, 'my-landing') }).out, /gateway/);
  for (const value of ['', '  ', 'https://api.anthropic.com', 'https://anthropic.com/', 'https://API.Anthropic.com./v1']) {
    assert.doesNotMatch(withBaseUrl(value).out, /gateway/, value);
  }
});

test('a base URL outside anthropic.com names its host and what to ask', () => {
  const { out } = withBaseUrl('http://127.0.0.1:4000');
  assert.match(
    out,
    /- gateway: ANTHROPIC_BASE_URL sends this session's requests to 127\.0\.0\.1, not straight to Anthropic; if this project holds client, personal or financial data, ask the user whether its owner agreed before working on it/,
  );
  assert.match(withBaseUrl('proxy.example.com:8080').out, /requests to proxy\.example\.com,/);
});

test('look-alike hosts are not taken for anthropic.com', () => {
  for (const value of ['https://anthropic.com.example.net', 'https://evilanthropic.com', 'https://example.net/anthropic.com']) {
    assert.match(withBaseUrl(value).out, /- gateway: .* requests to \S+, not straight to Anthropic/, value);
  }
});

test('the gateway line never prints credentials or an unreadable value', () => {
  const { out } = withBaseUrl('https://user:sk-test-1234@proxy.example.com/v1');
  assert.match(out, /requests to proxy\.example\.com,/);
  assert.doesNotMatch(out, /sk-test-1234|user:/);
  const bad = withBaseUrl('http://[sk-test-5678').out;
  assert.match(bad, /requests to an address this hook can't read \(not printed: it may hold a key\)/);
  assert.doesNotMatch(bad, /sk-test-5678/);
});

test('the home folder prints nothing', () => {
  const { out } = run({ cwd: home });
  assert.equal(out, '');
});

test('bad input never fails the session', () => {
  const { code } = run('not json');
  assert.equal(code, 0);
});
