// The kit's monthly check, run by .github/workflows/kit-check.yml (or by hand from the repo root):
// 1. sources to re-check: the stale, unchecked and watch lines of tests/sources.test.mjs, read
//    from its TAP output (the test stays the only parser of those rules);
// 2. dead links in the tracked Markdown files: only 404 and 410 count, since many sites answer
//    automated requests with 403, 429 or a timeout; placeholders are skipped;
// 3. newer releases: a `(release: owner/repo)` marker in a sources row's Version cell (several
//    repos separated by commas) is compared with GitHub's latest release, through `gh`. The
//    cell's first version token is the version the kit relies on; one number (`5`, `v7`)
//    compares only the major.
//
// node scripts/kit-check.mjs                    prints the report
// node scripts/kit-check.mjs --issue            also opens, updates or closes one issue titled
//                                               "Monthly kit check" (needs `gh` logged in)
// node scripts/kit-check.mjs --issue --dry-run  prints what it would do to the issue instead
//
// Each update edits the issue's body and adds a one-line comment: GitHub notifies on comments,
// not on edits, and the issue stays open while any watch note remains.

import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TITLE = 'Monthly kit check';
const SOURCES_TEST = 'tests/sources.test.mjs';
const DEAD = new Set([404, 410]);
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 8;
// No repo or person in it: the request goes to every linked site
const USER_AGENT = 'kit-check link checker';

// Hosts that never resolve to a real site: local addresses and RFC 2606's reserved names
const PLACEHOLDER_HOST =
  /^(localhost|127\.0\.0\.1|(.+\.)?example\.(com|net|org)|example|.+\.(example|test|invalid|localhost))$/i;

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
}

function gh(args, input) {
  return execFileSync('gh', args, {
    cwd: root,
    encoding: 'utf8',
    input,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

// 1. Sources to re-check ------------------------------------------------------------------

export function sourceNotes(tap) {
  return tap
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*# ((?:stale|unchecked|watch)\b.*)$/))
    .filter(Boolean)
    .map((match) => match[1]);
}

function checkSources() {
  const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', SOURCES_TEST], {
    cwd: root,
    encoding: 'utf8',
  });
  const errors = [];
  if (run.status !== 0) {
    errors.push(`\`${SOURCES_TEST}\` failed: run \`node --test ${SOURCES_TEST}\` to see why`);
  }
  return { notes: sourceNotes(run.stdout ?? ''), errors };
}

// 2. Dead links ---------------------------------------------------------------------------

// Returns [{ url, where }] for every link in the text, with where = 'file:line'
export function extractLinks(text, file) {
  const links = [];
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    for (const match of line.matchAll(/https?:\/\/[^\s)\]"'`>]+/g)) {
      const url = match[0].replace(/[.,;:!?]+$/, '');
      links.push({ url, where: `${file}:${i + 1}` });
    }
  }
  return links;
}

export function isPlaceholder(url) {
  // A template such as `.../domain/<domain>` or `${base}/path`
  if (/[<{]/.test(url)) return true;
  try {
    return PLACEHOLDER_HOST.test(new URL(url).hostname);
  } catch {
    return true;
  }
}

async function status(url) {
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,*/*' },
    });
    await response.body?.cancel();
    return { code: response.status };
  } catch (error) {
    return { error: error.cause?.code ?? error.name ?? 'error' };
  }
}

async function pool(items, worker) {
  const results = new Array(items.length);
  let next = 0;
  const run = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, run));
  return results;
}

async function checkLinks() {
  const byUrl = new Map();
  for (const file of git('ls-files', '*.md').split('\n').filter(Boolean)) {
    for (const { url, where } of extractLinks(readFileSync(join(root, file), 'utf8'), file)) {
      if (isPlaceholder(url)) continue;
      const key = url.split('#')[0];
      if (!byUrl.has(key)) byUrl.set(key, []);
      byUrl.get(key).push(where);
    }
  }
  const urls = [...byUrl.keys()];
  const results = await pool(urls, status);
  // A 404 or 410 is asked once more before it counts, in case it was a passing hiccup
  for (const [i, result] of results.entries()) {
    if (DEAD.has(result.code)) results[i] = await status(urls[i]);
  }
  const dead = [];
  const unclear = [];
  for (const [i, url] of urls.entries()) {
    const { code, error } = results[i];
    const entry = { url, where: byUrl.get(url), result: error ?? String(code) };
    if (DEAD.has(code)) dead.push(entry);
    else if (error || code >= 400) unclear.push(entry);
  }
  // Most links failing without any answer means the network or TLS broke, not the links:
  // without this, a broken run would look clean and close the issue
  const errors = [];
  const failed = results.filter((result) => result.error).length;
  if (failed > urls.length / 2) {
    errors.push(`${failed} of ${urls.length} links failed without an answer (network or TLS problem?), so dead links may be missing`);
  }
  return { checked: urls.length, dead, unclear, errors };
}

// 3. Newer releases -----------------------------------------------------------------------

export function versionToken(text) {
  const match = text.match(/\bv?(\d+(?:\.\d+)*)/);
  return match ? match[1].split('.').map(Number) : null;
}

// True when `latest` is newer than `kit`; a one-number kit version compares only the major
export function isNewer(latest, kit) {
  if (kit.length === 1) return latest[0] > kit[0];
  for (let i = 0; i < Math.max(latest.length, kit.length); i++) {
    const a = latest[i] ?? 0;
    const b = kit[i] ?? 0;
    if (a !== b) return a > b;
  }
  return false;
}

// Returns [{ repos, version, row, file }] for every Version cell with a release marker
export function releaseMarkers(text, file) {
  const markers = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.startsWith('|')) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
    const marker = cells[1]?.match(/\(release: ([^)]+)\)/);
    if (!marker) continue;
    markers.push({
      repos: marker[1].split(',').map((repo) => repo.trim()),
      version: versionToken(cells[1].replace(marker[0], '')),
      // The link text alone: a cut Markdown link would render as a broken one in the issue
      row: cells[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').slice(0, 60),
      file,
    });
  }
  return markers;
}

function checkReleases() {
  const files = git('ls-files', 'plugins/best-practices/skills/*/references/sources.md')
    .split('\n')
    .filter(Boolean);
  const newer = [];
  const errors = [];
  for (const file of files) {
    for (const { repos, version, row, file: where } of releaseMarkers(readFileSync(join(root, file), 'utf8'), file)) {
      if (!version) {
        errors.push(`${where}: "${row}" has a release marker but no version in its Version cell`);
        continue;
      }
      for (const repo of repos) {
        if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
          errors.push(`${where}: "${row}": "${repo}" isn't owner/repo`);
          continue;
        }
        let tag;
        try {
          tag = gh(['api', `repos/${repo}/releases/latest`, '--jq', '.tag_name']).trim();
        } catch (error) {
          const reason = String(error.stderr || error.message).trim().split('\n')[0];
          errors.push(`couldn't read the latest release of ${repo}: ${reason}`);
          continue;
        }
        const latest = versionToken(tag);
        if (!latest) errors.push(`${repo}: no version number in its latest tag "${tag}"`);
        else if (isNewer(latest, version)) {
          newer.push(`${repo}: ${tag} is out, the kit says ${version.join('.')} (${where}: ${row})`);
        }
      }
    }
  }
  return { newer, errors };
}

// Report and issue ------------------------------------------------------------------------

function report({ sources, links, releases }, date) {
  const errors = [...sources.errors, ...links.errors, ...releases.errors];
  const dead = links.dead.map(({ url, where, result }) => `${url} (${result}) in ${where.join(', ')}`);
  const count = errors.length + sources.notes.length + dead.length + releases.newer.length;
  const lines = [`Run ${date}. Each item below is something to re-check or fix in the kit.`, ''];
  const section = (title, entries) => {
    if (entries.length === 0) return;
    lines.push(`## ${title}`, '', ...entries.map((entry) => `- ${entry}`), '');
  };
  section('Errors in the check itself', errors);
  // As code: the test cuts each row at 60 characters, often inside a Markdown link
  section(
    `Sources to re-check (from \`${SOURCES_TEST}\`)`,
    sources.notes.map((note) => `\`\` ${note} \`\``),
  );
  section('Dead links (404 or 410)', dead);
  section('Newer releases', releases.newer);
  if (count === 0) lines.push('Nothing to re-check.', '');
  lines.push(`Links checked: ${links.checked}.`);
  if (links.unclear.length > 0) {
    lines.push(
      '',
      `<details><summary>${links.unclear.length} link${links.unclear.length === 1 ? '' : 's'} didn't answer clearly (blocked, failing or timed out); not counted as dead</summary>`,
      '',
      ...links.unclear.map(({ url, result }) => `- ${url} (${result})`),
      '',
      '</details>',
    );
  }
  return { body: lines.join('\n'), count };
}

function updateIssue({ body, count }, date, dryRun) {
  const open = JSON.parse(gh(['issue', 'list', '--state', 'open', '--limit', '100', '--json', 'number,title']));
  const issue = open.find((entry) => entry.title === TITLE);
  const say = (text) => console.log(`${dryRun ? 'Would ' : ''}${text}`);

  if (count === 0) {
    if (!issue) return say('leave things as they are: no open issue and nothing to re-check.');
    say(`close issue #${issue.number}.`);
    if (!dryRun) gh(['issue', 'close', String(issue.number), '--comment', `Clean on ${date}: nothing to re-check.`]);
    return;
  }
  if (!issue) {
    say(`create the issue "${TITLE}" with the report above.`);
    if (!dryRun) console.log(gh(['issue', 'create', '--title', TITLE, '--body-file', '-'], body).trim());
    return;
  }
  const comment = `Updated ${date}: ${count} item${count === 1 ? '' : 's'} to re-check, listed above.`;
  say(`replace the body of issue #${issue.number} with the report above and comment "${comment}".`);
  if (dryRun) return;
  gh(['issue', 'edit', String(issue.number), '--body-file', '-'], body);
  gh(['issue', 'comment', String(issue.number), '--body', comment]);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const withIssue = dryRun || args.includes('--issue');
  const date = new Date().toISOString().slice(0, 10);

  const sources = checkSources();
  const releases = checkReleases();
  const links = await checkLinks();
  const result = report({ sources, links, releases }, date);
  console.log(`# ${TITLE}\n\n${result.body}\n`);
  if (withIssue) updateIssue(result, date, dryRun);
}

// Runs only when called directly, so a test can import the helpers
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
