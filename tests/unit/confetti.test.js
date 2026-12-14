import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONFETTI_COLORS, makePieces, stepPieces } from '../../js/lib/confetti.js';

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('pieces start above the screen in palette colours', () => {
  const ps = makePieces(100, 400, mulberry32(1));
  assert.equal(ps.length, 100);
  for (const p of ps) {
    assert.ok(CONFETTI_COLORS.includes(p.color), p.color);
    assert.ok(p.x >= 0 && p.x < 400, `x ${p.x}`);
    assert.ok(p.y < 0, `y ${p.y}`);
  }
});

test('pieces are small paper rectangles', () => {
  for (const p of makePieces(50, 400, mulberry32(3))) {
    assert.ok(p.w >= 6 && p.w <= 10, `w ${p.w}`);
    assert.ok(p.h >= 10 && p.h <= 16, `h ${p.h}`);
  }
});

test('pieces fall and leave the screen', () => {
  const ps = makePieces(10, 400, mulberry32(2));
  const moved = stepPieces(ps.map((p) => ({ ...p })), 0.5, 800);
  moved.forEach((p, i) => assert.ok(p.y > ps[i].y, 'fell'));
  assert.equal(stepPieces([{ ...ps[0], y: 850 }], 0.016, 800).length, 0);
});
