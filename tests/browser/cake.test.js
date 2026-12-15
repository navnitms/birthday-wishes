import { test, fixture, assert, assertEqual, until, wait, loadStyles } from './runner.js';
import { initCake } from '../../js/cake.js';
import { launchConfetti } from '../../js/confetti-canvas.js';
import { content } from '../../js/content.js';

function fakeMusic() {
  return { pauses: 0, resumes: 0, pause() { this.pauses++; }, resume() { this.resumes++; } };
}

function setup(c = content) {
  const section = fixture('<section></section>').firstElementChild;
  const cake = initCake(section, c, fakeMusic());
  return { cake, q: (s) => section.querySelector(s), qa: (s) => [...section.querySelectorAll(s)] };
}

function countFinales() {
  const counter = { count: 0 };
  const on = () => counter.count++;
  document.addEventListener('cake:finale', on);
  counter.stop = () => document.removeEventListener('cake:finale', on);
  return counter;
}

test('renders one candle per content.cake.candles', () => {
  assertEqual(setup().qa('.candle').length, 5, 'default candles');
  const c = structuredClone(content);
  c.cake.candles = 3;
  assertEqual(setup(c).qa('.candle').length, 3, 'three candles');
});

test('tapping a candle puts out only that candle', () => {
  const { qa } = setup();
  const candles = qa('.candle');
  candles[0].click();
  assert(candles[0].classList.contains('is-out'), 'first out');
  assert(candles.slice(1).every((c) => !c.classList.contains('is-out')), 'others lit');
});

test('finale appears once all candles are out and fires once', async () => {
  const counter = countFinales();
  try {
    const { q, qa } = setup();
    qa('.candle').forEach((c) => c.click());
    qa('.candle')[0].click();
    await until(() => q('.cake__finale').classList.contains('is-shown'));
    await wait(50);
    assertEqual(counter.count, 1, 'finale count');
    assertEqual(q('.cake__wish').textContent, 'make a wish ✶', 'wish');
    assertEqual(q('.cake__closing').textContent, `happy birthday, ${content.name.toLowerCase()}. — ${content.letter.signOff}`, 'closing');
  } finally {
    counter.stop();
  }
});

test('light them again relights and allows one more finale', async () => {
  const counter = countFinales();
  try {
    const { q, qa } = setup();
    qa('.candle').forEach((c) => c.click());
    await until(() => q('.cake__finale').classList.contains('is-shown'));
    q('.cake__relight').click();
    assert(qa('.candle').every((c) => !c.classList.contains('is-out')), 'all relit');
    assert(!q('.cake__finale').classList.contains('is-shown'), 'finale hidden');
    qa('.candle').forEach((c) => c.click());
    await until(() => q('.cake__finale').classList.contains('is-shown'));
    assertEqual(counter.count, 2, 'second finale');
  } finally {
    counter.stop();
  }
});

test('confetti finishes and clears the canvas', async () => {
  const canvas = fixture('<canvas width="200" height="200"></canvas>').firstElementChild;
  await Promise.race([
    // Headless Chrome's virtual clock never runs requestAnimationFrame, so frames come from timers here.
    launchConfetti(canvas, { reducedMotion: true, schedule: (cb) => setTimeout(() => cb(performance.now()), 16) }),
    wait(3000).then(() => { throw new Error('too slow'); }),
  ]);
  const ctx = canvas.getContext('2d');
  assertEqual(ctx.getImageData(100, 100, 1, 1).data[3], 0, 'canvas cleared');
});

test('with many candles each flame is tappable', async () => {
  await loadStyles('/css/base.css', '/css/cake.css');
  const c = structuredClone(content);
  c.cake.candles = 12;
  const { qa } = setup(c);
  const candles = qa('.candle');
  candles[0].scrollIntoView({ block: 'center' });
  candles.forEach((candle, i) => {
    const f = candle.querySelector('.flame').getBoundingClientRect();
    const hit = document.elementFromPoint(f.left + f.width / 2, f.top + f.height / 2);
    assert(hit && hit.closest('.candle') === candle, `flame ${i} hits candle ${hit && hit.closest('.candle')?.dataset.index}`);
  });
});

test('confetti fades out instead of vanishing mid-air', async () => {
  const canvas = fixture('<canvas width="200" height="400"></canvas>').firstElementChild;
  const ctx = canvas.getContext('2d');
  const maxAlpha = () => {
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let m = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > m) m = d[i];
    return m;
  };
  const done = launchConfetti(canvas, { reducedMotion: true, schedule: (cb) => setTimeout(() => cb(performance.now()), 16) });
  await wait(600);
  const early = maxAlpha();
  await wait(750);
  const late = maxAlpha();
  await done;
  assert(early > 200, `fully visible early (${early})`);
  // Without the fade every piece stays fully opaque (255) until it is wiped at the cutoff.
  assert(late > 0 && late < 200, `fading near the end (${late})`);
});
