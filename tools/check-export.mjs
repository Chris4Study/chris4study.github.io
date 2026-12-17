import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const origin = 'https://chris4study.github.io';
const files = new Set();
const pages = ['/', '/projects/sc2/', '/projects/argo/'];

for (const page of pages) {
  const html = readFileSync(join('out', page, 'index.html'), 'utf8');
  assert.match(html, /<main\b/, 'Missing page content in ' + page);
  if (page !== '/') assert.ok(html.includes('id="demo"'), 'Missing demo on ' + page);
  for (const [, link] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const url = new URL(link, origin + page);
    if (url.origin !== origin) continue;
    const path = decodeURIComponent(url.pathname);
    files.add(path.endsWith('/') ? path + 'index.html' : path);
  }
}

for (const path of files) {
  const stats = statSync(join('out', path));
  assert.ok(stats.isFile() && stats.size > 0, 'Missing or empty file: ' + path);
}
console.log('Checked %d pages and %d linked files.', pages.length, files.size);
