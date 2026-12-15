import { test, fixture, assert, assertEqual, until, wait } from './runner.js';
import { initCountdown } from '../../js/countdown.js';

const midnight = new Date(2026, 11, 16, 0, 0, 0).getTime();

function setup(nowFn, target = midnight) {
  const section = fixture('<section></section>').firstElementChild;
  const reveals = { count: 0 };
  initCountdown(section, target, { now: nowFn, onReveal: () => reveals.count++ });
  const q = (s) => section.querySelector(s);
  const num = (unit) => q(`[data-unit="${unit}"] .countdown__num`).textContent;
  return { section, q, num, reveals };
}

test('shows the time left until the reveal', () => {
  const left = (7 * 3600 + 12 * 60 + 33) * 1000 + 400;
  const { num, q } = setup(() => midnight - left);
  assertEqual(num('hours'), '07', 'hours');
  assertEqual(num('minutes'), '12', 'minutes');
  assertEqual(num('seconds'), '33', 'seconds');
  assert(q('[data-unit="days"]').hidden, 'no days block on the last day');
});

test('shows days when more than a day is left', () => {
  const { num, q } = setup(() => midnight - (2 * 86400 + 60) * 1000);
  assert(!q('[data-unit="days"]').hidden, 'days block shown');
  assertEqual(num('days'), '2', 'days');
});

test('says when it opens', () => {
  assert(setup(() => midnight - 5000).q('.countdown__note').textContent.includes('midnight'), 'midnight');
  const morning = new Date(2026, 11, 16, 7, 30).getTime();
  assert(setup(() => morning - 5000, morning).q('.countdown__note').textContent.includes('7:30'), '7:30');
});

test('reveals the page once when the time comes', async () => {
  const start = performance.now();
  const base = midnight - 1200;
  const { reveals, num } = setup(() => base + (performance.now() - start));
  await until(() => reveals.count === 1, 4000);
  await wait(1500);
  assertEqual(reveals.count, 1, 'revealed once');
  assertEqual(num('seconds'), '00', 'clock shows zero');
});
