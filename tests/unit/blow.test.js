import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandLevel, createBlowDetector } from '../../js/lib/blow.js';

const FRAME = 16;

// Feeds `level` every 16ms from `from` up to (not including) `to`; returns the last result.
function feed(detector, level, from, to) {
  let last;
  for (let t = from; t < to; t += FRAME) last = detector.update(level, t);
  return last;
}

function calibrated(ambient) {
  const d = createBlowDetector();
  feed(d, ambient, 0, 1008);
  return d;
}

test('bandLevel is 1 for a full band and 0 for silence', () => {
  assert.equal(bandLevel(new Uint8Array(512).fill(255), 48000, 1024, 80, 800), 1);
  assert.equal(bandLevel(new Uint8Array(512), 48000, 1024, 80, 800), 0);
});

test('bandLevel ignores bins outside the band', () => {
  const freq = new Uint8Array(512);
  for (let i = 2; i <= 17; i++) freq[i] = 255; // 93.75–796.9 Hz at 46.875 Hz per bin
  assert.equal(bandLevel(freq, 48000, 1024, 80, 800), 1);
});

test('calibrates for the first second whatever the level', () => {
  const d = createBlowDetector();
  for (let t = 0; t < 1000; t += FRAME) {
    const r = d.update(0.9, t);
    assert.equal(r.phase, 'calibrating');
    assert.equal(r.strength, 0);
  }
});

test('quiet room uses the minimum threshold', () => {
  assert.equal(calibrated(0.02).threshold(), 0.18);
});

test('noisy room raises the threshold', () => {
  assert.ok(Math.abs(calibrated(0.1).threshold() - 0.25) < 1e-9);
});

test('a short burst is not a blow', () => {
  const d = calibrated(0.02);
  const phases = [];
  for (let t = 1008; t < 1208; t += FRAME) phases.push(d.update(0.9, t).phase);
  phases.push(d.update(0.02, 1208).phase);
  assert.ok(!phases.includes('blowing'), phases.join(','));
});

test('a sustained blow is detected, and stops when it stops', () => {
  const d = calibrated(0.02);
  const r = feed(d, 0.6, 1008, 1308);
  assert.equal(r.phase, 'blowing');
  assert.ok(r.strength > 0 && r.strength <= 1);
  const stronger = d.update(0.9, 1308);
  assert.ok(stronger.strength > r.strength);
  assert.equal(d.update(0.02, 1324).phase, 'listening');
});

test('blowing during the first second does not lock out the blow', () => {
  const d = createBlowDetector({ minLevel: 0.585, sustainMs: 180 });
  feed(d, 0.22, 0, 304); // holding the phone
  feed(d, 0.9, 304, 1008); // started blowing straight away
  assert.ok(d.threshold() <= 0.8, `threshold ${d.threshold()}`);
  assert.equal(feed(d, 0.9, 1008, 1300).phase, 'blowing');
});

test('the threshold never rises out of reach', () => {
  const d = createBlowDetector({ minLevel: 0.585 });
  feed(d, 0.95, 0, 1008); // blowing for the whole first second
  assert.equal(d.threshold(), 0.8);
  assert.ok(Number.isFinite(d.update(0.95, 1008).strength));
});
