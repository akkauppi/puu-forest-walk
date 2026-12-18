import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png', '.json': 'application/json', '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8'
};

const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    const parts = decodeURIComponent(pathname).slice(1).split('/');
    if (parts.some(part => part === '..' || /[\\:\0]/.test(part))) throw Error('Invalid path');
    if (pathname === '/esplanadi') {
      response.writeHead(302, { Location: '/esplanadi/' }).end();
      return;
    }
    if (!parts.at(-1)) parts[parts.length - 1] = 'index.html';
    const file = path.join(root, ...parts);
    const info = await stat(file);
    if (!info.isFile()) throw Error('Expected a file');
    response.writeHead(200, {
      'Content-Type': types[path.extname(file)] ?? 'application/octet-stream',
      'Content-Length': info.size
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end('Forest file unavailable. Run npm run build first.');
  }
});

server.listen(Number(process.env.PORT ?? 4176), '127.0.0.1', () => {
  console.log('Forest Walk at http://127.0.0.1:' + server.address().port + '/');
});
