import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRevealAt, timeLeft, waitsForReveal } from '../../js/lib/countdown.js';

test('reveal time is read as local time on the phone', () => {
  assert.equal(parseRevealAt('2026-12-16T00:00:00'), new Date(2026, 11, 16, 0, 0, 0).getTime());
  assert.equal(parseRevealAt('2026-12-16 07:30'), new Date(2026, 11, 16, 7, 30, 0).getTime());
});

test('an empty or broken reveal time means no countdown', () => {
  assert.equal(parseRevealAt(''), null);
  assert.equal(parseRevealAt(undefined), null);
  assert.equal(parseRevealAt('tomorrow'), null);
});

test('time left is split into days, hours, minutes and seconds', () => {
  const target = new Date(2026, 11, 16).getTime();
  const now = target - ((1 * 24 + 7) * 3600 + 12 * 60 + 33) * 1000 - 400;
  assert.deepEqual(timeLeft(target, now), { done: false, days: 1, hours: 7, minutes: 12, seconds: 33 });
});

test('time is up exactly at the reveal and after it', () => {
  const target = new Date(2026, 11, 16).getTime();
  assert.equal(timeLeft(target, target).done, true);
  assert.equal(timeLeft(target, target + 5000).done, true);
});

test('waits only for a future reveal, and never with ?preview', () => {
  const target = new Date(2026, 11, 16).getTime();
  assert.equal(waitsForReveal(target, target - 1000, ''), true);
  assert.equal(waitsForReveal(target, target + 1000, ''), false);
  assert.equal(waitsForReveal(null, 0, ''), false);
  assert.equal(waitsForReveal(target, target - 1000, '?preview'), false);
  assert.equal(waitsForReveal(target, target - 1000, '?x=1&preview'), false);
});
