// Runs the site and its functions on this computer, the way the host does: node site/functions/serve.mjs
//
//   --site FOLDER   the built site, out/ beside this folder when it is left out
//   --port N        3346 when it is left out
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import check from './api/check.mjs';
import repo from './api/repo.mjs';
import shelter from './api/shelter.mjs';

const arg = (name, usual) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : usual; };
const root = resolve(arg('site', join(dirname(fileURLToPath(import.meta.url)), '..', 'out')));
const port = Number(arg('port', '3346'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };

async function file(path) {
  for (const one of [path, path + '.html', join(path, 'index.html')]) {
    if (!one.startsWith(root)) return null;
    const found = await stat(one).catch(() => null);
    if (found?.isFile()) return one;
  }
  return null;
}

createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  const answers = url.pathname === '/api/check' ? check : url.pathname.startsWith('/api/shelter/') ? shelter : /^\/github\.com(?:\/|$)/.test(url.pathname) ? repo : null;
  if (answers) {
    const gone = new AbortController();
    response.on('close', () => gone.abort());
    const headers = new Headers(Object.entries(request.headers).filter(([, value]) => typeof value === 'string'));
    headers.set('x-real-ip', request.socket.remoteAddress ?? '');
    const body = request.method === 'GET' || request.method === 'HEAD' ? undefined : Readable.toWeb(request);
    const answer = await answers.fetch(new Request(url, { method: request.method, headers, body, duplex: 'half', signal: gone.signal }));
    response.writeHead(answer.status, Object.fromEntries(answer.headers));
    if (answer.body) Readable.fromWeb(answer.body).on('error', () => response.destroy()).pipe(response);
    else response.end();
    return;
  }
  const found = await file(join(root, normalize(decodeURIComponent(url.pathname)))).catch(() => null);
  const missing = found ? null : await file(join(root, '404.html'));
  response.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[extname(found ?? '.html')] ?? 'application/octet-stream' });
  response.end(found || missing ? await readFile(found ?? missing) : 'Not found');
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/tools`));
