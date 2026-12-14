import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCandles } from '../../js/lib/candles.js';

test('candles start lit', () => {
  assert.equal(createCandles(5).litCount(), 5);
});

test('putOut reports whether it changed anything', () => {
  const c = createCandles(5);
  assert.equal(c.putOut(2), true);
  assert.equal(c.putOut(2), false);
  assert.equal(c.litCount(), 4);
});

test('putOutNext skips candles already out', () => {
  const c = createCandles(3);
  c.putOut(0);
  assert.deepEqual([c.putOutNext(), c.putOutNext(), c.putOutNext()], [1, 2, -1]);
  assert.ok(c.allOut());
});

test('relight lights everything again', () => {
  const c = createCandles(3);
  c.putOutNext();
  c.relight();
  assert.deepEqual(c.lit(), [true, true, true]);
});
