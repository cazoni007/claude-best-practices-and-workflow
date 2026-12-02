// Keeps Cloudinary in step with the site. The code is the source of truth: every public ID
// written in src/content/*.ts ("site/...") is a photo or video the site shows, and its file
// lives in public/_media/<public ID>.jpg (photos) or .mp4 (videos).
//
// Usage:   npm run media:check                      only reports, changes nothing
//          npm run media:sync                       uploads what is missing or changed
//          npm run media:sync -- --delete-unused    also deletes site/ assets nobody uses
//
// Only the mp4 of each video is uploaded: Cloudinary makes the webm from it the first time
// someone asks for it, and keeps it.

import { existsSync, statSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { deleteAssets, listAssets, upload } from './cloudinary-api.mjs';

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const deleteUnused = args.includes('--delete-unused');

// 1) What the site uses
const contentDir = 'src/content';
const used = new Set();
for (const file of await readdir(contentDir)) {
  if (!file.endsWith('.ts') || file.endsWith('.test.ts')) continue;
  const source = await readFile(`${contentDir}/${file}`, 'utf8');
  for (const [, id] of source.matchAll(/'(site\/[a-z0-9/_-]+)'/g))
    used.add(id);
}

const local = [...used].sort().map(id => {
  for (const [ext, type] of [
    ['jpg', 'image'],
    ['mp4', 'video'],
  ]) {
    const file = `public/_media/${id}.${ext}`;
    if (existsSync(file)) return { id, type, file, bytes: statSync(file).size };
  }
  return { id, type: null };
});

// 2) What Cloudinary has
const remote = new Map();
for (const type of ['image', 'video'])
  for (const asset of await listAssets(type, 'site/'))
    remote.set(asset.public_id, { ...asset, type });

const missingLocally = local.filter(m => !m.type);
const toUpload = local.filter(m => m.type && !remote.has(m.id));
const changed = local.filter(
  m => m.type && remote.has(m.id) && remote.get(m.id).bytes !== m.bytes
);
const unused = [...remote.values()].filter(a => !used.has(a.public_id));
// Cloudinary shrinks every photo for each screen, but storage counts: a camera original
// (4000 px, 5 MB) should be resized first (about 2000 px on the long side is plenty)
const heavy = local.filter(
  m => m.type === 'image' && m.bytes > 1.5 * 1024 * 1024
);

const kb = bytes => `${(bytes / 1024).toFixed(0)} KB`;
console.log(
  `The site uses ${used.size} files; Cloudinary has ${remote.size} under site/.`
);
if (missingLocally.length) {
  console.log('\nUsed in the code but not in public/_media (add them):');
  for (const m of missingLocally) console.log(`  ${m.id}`);
}
for (const [title, list] of [
  ['Missing in Cloudinary (will be uploaded):', toUpload],
  ['Changed locally (will be replaced):', changed],
]) {
  if (!list.length) continue;
  console.log(`\n${title}`);
  for (const m of list) console.log(`  ${m.id}  ${m.type}  ${kb(m.bytes)}`);
}
if (heavy.length) {
  console.log('\nHeavy photos (over 1.5 MB), resize them before uploading:');
  for (const m of heavy) console.log(`  ${m.id}  ${kb(m.bytes)}`);
}
if (unused.length) {
  console.log('\nIn Cloudinary but no longer used by the site:');
  for (const a of unused)
    console.log(`  ${a.public_id}  ${a.type}  ${kb(a.bytes)}`);
}
if (!toUpload.length && !changed.length && !unused.length)
  console.log('Everything is in sync.');

if (!apply) {
  if (toUpload.length || changed.length)
    console.log('\nRun `npm run media:sync` to upload them.');
  process.exitCode = missingLocally.length ? 1 : 0;
} else {
  let failed = 0;
  for (const m of [...toUpload, ...changed]) {
    try {
      await upload(m.file, m.id, m.type);
      console.log(`  ok  ${m.id}`);
    } catch (err) {
      failed++;
      console.error(`  ERROR  ${m.id}: ${err.message}`);
    }
  }
  if (deleteUnused && unused.length) {
    for (const type of ['image', 'video']) {
      const ids = unused.filter(a => a.type === type).map(a => a.public_id);
      if (ids.length) await deleteAssets(type, ids);
    }
    console.log(`  deleted ${unused.length} unused asset(s)`);
  }
  console.log(failed ? `Finished with ${failed} error(s).` : 'Done.');
  process.exitCode = failed || missingLocally.length ? 1 : 0;
}
