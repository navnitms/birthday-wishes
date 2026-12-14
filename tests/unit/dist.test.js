import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

test('the deploy folder holds only the site, not the notes, tests or tools', () => {
  const out = join(mkdtempSync(join(tmpdir(), 'dist-')), 'dist');
  execFileSync(join(root, 'scripts/dist.sh'), [out], { cwd: root });
  for (const keep of ['index.html', 'css/base.css', 'js/main.js', 'js/content.js', 'assets/preview.jpg', 'assets/music/placeholder.mp3']) {
    assert.ok(existsSync(join(out, keep)), `missing ${keep}`);
  }
  for (const drop of ['docs', 'tests', 'tools', 'scripts', '.superpowers', 'shots', '.git', 'README.md', 'package.json']) {
    assert.ok(!existsSync(join(out, drop)), `should not ship ${drop}`);
  }
});
