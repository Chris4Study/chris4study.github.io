import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const base = resolve('out');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};
http
  .createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let name = decodeURIComponent(url.pathname);
      if (!extname(name) && !name.endsWith('/')) {
        res.writeHead(308, { Location: url.pathname + '/' + url.search });
        return res.end();
      }
      const file = resolve(base, '.' + name + (name.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(base + sep)) throw Error();
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  })
  .listen(Number(process.env.PORT || 4396), '127.0.0.1', () =>
    console.log('Portfolio ready at http://127.0.0.1:' + (process.env.PORT || 4396)),
  );
