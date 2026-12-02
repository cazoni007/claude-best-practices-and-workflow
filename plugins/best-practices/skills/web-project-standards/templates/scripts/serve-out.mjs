// Serves the static build (/out) like a static host does: folders resolve to index.html and
// unknown paths get 404.html with status 404. Used by the e2e tests (npm run test:e2e).
// Usage: node scripts/serve-out.mjs [port]
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = 'out';
const port = Number(process.argv[2] ?? 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

async function resolveFile(pathname) {
  // normalize + leading separator strip: no way out of /out
  const file = join(root, normalize(pathname).replace(/^([/\\]|\.\.)+/, ''));
  try {
    return (await stat(file)).isDirectory() ? join(file, 'index.html') : file;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  let file = await resolveFile(decodeURIComponent(pathname));
  if (!file) {
    res.statusCode = 404;
    file = join(root, '404.html');
  }
  try {
    const body = await readFile(file);
    res.setHeader(
      'content-type',
      types[extname(file)] ?? 'application/octet-stream'
    );
    res.end(body);
  } catch {
    res.statusCode = 404;
    res.end('Not found. Run `npm run build` first.');
  }
}).listen(port, () =>
  console.log(`Serving ./${root} at http://localhost:${port}`)
);
