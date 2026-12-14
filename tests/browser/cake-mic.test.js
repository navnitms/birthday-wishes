import { test, fixture, assert, assertEqual, until, wait } from './runner.js';
import { initCake } from '../../js/cake.js';
import { MIC_TUNING } from '../../js/mic.js';
import { content } from '../../js/content.js';

// Headless Chrome's virtual clock never runs requestAnimationFrame, so frames come from timers here.
const timerSchedule = (cb) => setTimeout(() => cb(performance.now()), 16);

function fakeMusic() {
  return { pauses: 0, resumes: 0, pause() { this.pauses++; }, resume() { this.resumes++; } };
}

// levelFn gets milliseconds since the mic was opened and returns a 0–1 level.
function fakeMic(levelFn, { reject = false, supported = true } = {}) {
  const mic = {
    handle: null,
    supported: () => supported,
    open() {
      if (reject) return Promise.reject(new Error('denied'));
      const t0 = performance.now();
      mic.handle = { closed: false, readLevel: () => levelFn(performance.now() - t0), close() { this.closed = true; } };
      return Promise.resolve(mic.handle);
    },
  };
  return mic;
}

function setup(mic, tuning = {}) {
  const section = fixture('<section></section>').firstElementChild;
  const music = fakeMusic();
  initCake(section, content, music, mic, { tuning: { ...MIC_TUNING, ...tuning }, schedule: timerSchedule });
  const q = (s) => section.querySelector(s);
  return { music, q, qa: (s) => [...section.querySelectorAll(s)], visible: (s) => q(s) && !q(s).hidden };
}

test('no blow button when the mic is not supported', () => {
  for (const mic of [null, fakeMic(() => 0, { supported: false })]) {
    const { visible, q } = setup(mic);
    assert(!visible('.cake__blow'), 'no visible blow button');
    assertEqual(q('.cake__hint').textContent, 'tap the candles to blow them out', 'tap hint');
  }
});

test('blow button pauses music and starts listening', async () => {
  const { q, music, visible } = setup(fakeMic(() => 0.02));
  assertEqual(q('.cake__hint').textContent, '(or tap the candles)', 'hint next to the button');
  q('.cake__blow').click();
  assertEqual(music.pauses, 1, 'music paused');
  await until(() => visible('.cake__listening'));
});

test('a sustained blow puts out every candle and resumes music', async () => {
  const mic = fakeMic((t) => (t < 1000 ? 0.02 : 0.9));
  const { q, music } = setup(mic);
  q('.cake__blow').click();
  await until(() => q('.cake__finale').classList.contains('is-shown'), 5000);
  await wait(50);
  assertEqual(music.resumes, 1, 'music resumed');
  assert(mic.handle.closed, 'mic closed');
});

test('a quiet room puts out nothing', async () => {
  const { q, qa } = setup(fakeMic(() => 0.02));
  q('.cake__blow').click();
  await wait(2000);
  assert(qa('.candle').every((c) => !c.classList.contains('is-out')), 'all still lit');
});

// Levels measured on a Pixel 11 (tools/mic-tune.html): talking peaked at 0.60, blowing at 0.88–0.97.
test('talking near the phone puts nothing out', async () => {
  const { q, qa } = setup(fakeMic((t) => (t < 1000 ? 0.01 : 0.55 + 0.05 * Math.sin(t / 40))));
  q('.cake__blow').click();
  await wait(2500);
  assert(qa('.candle').every((c) => !c.classList.contains('is-out')), 'all still lit');
});

test('a softer steady blow still puts the candles out', async () => {
  const { q } = setup(fakeMic((t) => (t < 1000 ? 0.01 : 0.62)));
  q('.cake__blow').click();
  await until(() => q('.cake__finale').classList.contains('is-shown'), 5000);
});

test('switching away from the page switches the mic off', async () => {
  const mic = fakeMic(() => 0.01);
  const { q, music, visible } = setup(mic);
  q('.cake__blow').click();
  await until(() => mic.handle);
  Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
  try {
    document.dispatchEvent(new Event('visibilitychange'));
    await until(() => mic.handle.closed && !visible('.cake__listening'));
    assertEqual(music.resumes, 1, 'music resumed');
  } finally {
    delete document.visibilityState;
  }
});

test('refused permission falls back to tapping', async () => {
  const { q, qa, music, visible } = setup(fakeMic(() => 0, { reject: true }));
  q('.cake__blow').click();
  await until(() => !visible('.cake__blow') && q('.cake__hint').classList.contains('is-prominent'));
  assertEqual(q('.cake__hint').textContent, 'tap the candles to blow them out', 'tap hint');
  assertEqual(music.resumes, 1, 'music resumed');
  qa('.candle')[0].click();
  assert(qa('.candle')[0].classList.contains('is-out'), 'tapping still works');
});

test('gives up after the timeout', async () => {
  const mic = fakeMic(() => 0.02);
  const { q, music, visible } = setup(mic, { timeoutMs: 500 });
  q('.cake__blow').click();
  await until(() => !visible('.cake__listening') && visible('.cake__blow') && q('.cake__hint').classList.contains('is-prominent'));
  assert(mic.handle.closed, 'mic closed');
  assertEqual(music.resumes, 1, 'music resumed');
});
