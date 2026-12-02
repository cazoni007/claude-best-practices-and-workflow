// Small Cloudinary client for the media scripts (upload, list, delete).
// Reads the credentials from .env.local (see .env.example). Never import it from the site:
// the API secret must not reach the browser.

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

process.loadEnvFile('.env.local');

const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;
if (!cloud || !apiKey || !apiSecret) {
  console.error(
    'Missing NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY or CLOUDINARY_API_SECRET in .env.local'
  );
  process.exit(1);
}

const api = `https://api.cloudinary.com/v1_1/${cloud}`;
const auth = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString('base64')}`;

// Upload API signature: parameters sorted alphabetically + secret, SHA-1
const sign = params =>
  createHash('sha1')
    .update(
      Object.keys(params)
        .sort()
        .map(k => `${k}=${params[k]}`)
        .join('&') + apiSecret
    )
    .digest('hex');

/** Uploads a file under an exact public ID (replaces it if it already exists) */
export async function upload(file, publicId, resourceType) {
  const params = {
    asset_folder: publicId.split('/').slice(0, -1).join('/'),
    overwrite: 'true',
    public_id: publicId,
    timestamp: Math.floor(Date.now() / 1000).toString(),
  };
  const body = new FormData();
  for (const [k, v] of Object.entries(params)) body.append(k, v);
  body.append('api_key', apiKey);
  body.append('signature', sign(params));
  body.append('file', new Blob([await readFile(file)]), basename(file));
  const res = await fetch(`${api}/${resourceType}/upload`, {
    method: 'POST',
    body,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message ?? res.statusText);
  return json;
}

/** Every asset of a type whose public ID starts with the prefix */
export async function listAssets(resourceType, prefix = '') {
  const assets = [];
  let cursor;
  do {
    const url = new URL(`${api}/resources/${resourceType}`);
    url.searchParams.set('max_results', '500');
    if (prefix) {
      url.searchParams.set('type', 'upload');
      url.searchParams.set('prefix', prefix);
    }
    if (cursor) url.searchParams.set('next_cursor', cursor);
    const res = await fetch(url, { headers: { Authorization: auth } });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message ?? res.statusText);
    assets.push(...json.resources);
    cursor = json.next_cursor;
  } while (cursor);
  return assets;
}

/** Deletes assets by public ID (up to 100 per call) */
export async function deleteAssets(resourceType, publicIds) {
  for (let i = 0; i < publicIds.length; i += 100) {
    const url = new URL(`${api}/resources/${resourceType}/upload`);
    for (const id of publicIds.slice(i, i + 100))
      url.searchParams.append('public_ids[]', id);
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { Authorization: auth },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error?.message ?? res.statusText);
  }
}
