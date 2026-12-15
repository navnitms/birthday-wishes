import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { content } from '../../js/content.js';
import { parseRevealAt } from '../../js/lib/countdown.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

test('content has the fields the page needs', () => {
  assert.ok(content.name.trim().length > 0);
  assert.equal(content.topLine, 'dec 16 · a small thing i made you');
  assert.ok(content.card.insideLeft.length >= 1);
  assert.ok(content.memories.strip.length >= 1);
  assert.ok(content.memories.polaroids.length >= 1);
  for (const p of content.memories.polaroids) {
    for (const k of ['src', 'alt', 'date', 'caption']) assert.equal(typeof p[k], 'string', k);
  }
  assert.ok(content.letter.paragraphs.length >= 1);
  assert.ok(content.letter.signOff.trim().length > 0);
  assert.ok(Number.isInteger(content.cake.candles) && content.cake.candles >= 1 && content.cake.candles <= 12);
});

test('every file the content points to exists', () => {
  const paths = [
    content.card.photo,
    ...content.memories.strip.map((s) => s.src),
    ...content.memories.polaroids.map((p) => p.src),
    content.song.src,
  ];
  for (const p of paths) assert.ok(existsSync(resolve(root, p)), `missing file: ${p}`);
});

test('reveal time is empty or a valid local date and time', () => {
  assert.ok(content.revealAt === '' || parseRevealAt(content.revealAt) !== null, `revealAt: ${content.revealAt}`);
  assert.equal(content.revealAt, '2026-12-16T00:00:00');
});
