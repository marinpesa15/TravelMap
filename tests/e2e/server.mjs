// Test server for the e2e suite: node tests/e2e/server.mjs <app|landing> <port>
//
// `app` serves the real app from the repo root, but swaps Firebase and the two
// gitignored config files for the in-memory stubs of the store screenshots.
// No test ever reaches the real project, and a fresh clone needs no secrets.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [mode, port] = process.argv.slice(2);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const stubs = path.join(root, 'scripts/store-screenshots/stubs');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.geojson': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain',
};

function resolve(url) {
  if (mode === 'landing') return path.join(root, 'landing', url);
  if (url === '/js/config.js') return path.join(stubs, 'config.js');
  if (url === '/js/constants.js') return path.join(root, 'js/constants.example.js');
  if (url.startsWith('/demo/')) return path.join(stubs, url);
  const vendor = path.join(stubs, 'vendor', path.basename(url));
  if (url.startsWith('/vendor/firebase/') && existsSync(vendor)) return vendor;
  return path.join(root, url);
}

createServer((req, res) => {
  let url = path.posix.normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (url.endsWith('/')) url += 'index.html';
  // The screenshot driver would jump around the map on its own.
  if (url === '/demo/driver.js') return res.writeHead(200, { 'Content-Type': TYPES['.js'] }).end('export {};');
  const file = resolve(url);
  if (!existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();

  const { size } = statSync(file);
  const headers = { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
  // The PMTiles basemap is read in ranges.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (!range) {
    res.writeHead(200, { ...headers, 'Content-Length': size });
    return createReadStream(file).pipe(res);
  }
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
  res.writeHead(206, { ...headers, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${size}` });
  createReadStream(file, { start, end }).pipe(res);
}).listen(Number(port), '127.0.0.1');
