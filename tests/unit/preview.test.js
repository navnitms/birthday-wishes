import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');

function meta(attr, key) {
  const m = html.match(new RegExp(`<meta\\s+${attr}="${key}"\\s+content="([^"]*)"`));
  return m && m[1];
}

test('link preview tags are in the page', () => {
  assert.equal(meta('property', 'og:title'), 'a small thing i made you');
  assert.equal(meta('property', 'og:description'), 'open it ✶');
  assert.ok(meta('property', 'og:image')?.endsWith('/assets/preview.jpg'), 'og:image');
  assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
  assert.ok(meta('name', 'description'), 'meta description');
});

test('preview image exists and is small', () => {
  const p = resolve(root, 'assets/preview.jpg');
  assert.ok(existsSync(p), 'assets/preview.jpg exists');
  assert.ok(statSync(p).size <= 300 * 1024, 'under 300 KB');
});
