// The waiting screen: a countdown to the reveal time, shown instead of the card until then.
import { el } from './dom.js';
import { timeLeft } from './lib/countdown.js';

const pad = (n) => String(n).padStart(2, '0');

function opensAt(targetMs) {
  const d = new Date(targetMs);
  return d.getHours() === 0 && d.getMinutes() === 0 ? 'midnight' : `${d.getHours()}:${pad(d.getMinutes())}`;
}

export function initCountdown(sectionEl, targetMs, { now = () => Date.now(), onReveal = () => {} } = {}) {
  sectionEl.classList.add('countdown');
  const units = [['days', 'days'], ['hours', 'hrs'], ['minutes', 'min'], ['seconds', 'sec']].map(([unit, label]) => {
    const box = el('div', 'countdown__unit');
    box.dataset.unit = unit;
    const num = el('b', 'countdown__num');
    box.append(num, el('span', 'countdown__label', label));
    return { unit, box, num };
  });
  const clock = el('div', 'countdown__clock');
  clock.append(...units.map((u) => u.box));
  const tag = el('div', 'countdown__tag');
  tag.append(
    el('span', 'countdown__tape'),
    el('p', 'countdown__title', 'not yet ✶'),
    clock,
    el('p', 'countdown__note', `it opens at ${opensAt(targetMs)}`),
  );
  sectionEl.replaceChildren(el('p', 'countdown__top', 'a small thing i made you'), tag, el('p', 'countdown__hint', 'come back then ♡'));

  let revealed = false;
  function tick() {
    const left = timeLeft(targetMs, now());
    for (const u of units) u.num.textContent = u.unit === 'days' ? String(left.days) : pad(left[u.unit]);
    units[0].box.hidden = left.days === 0;
    if (left.done) {
      if (!revealed) {
        revealed = true;
        onReveal();
      }
      return;
    }
    // Wake just after the next whole second; a phone that slept catches up on its first tick.
    setTimeout(tick, 1000 - (now() % 1000) + 5);
  }
  tick();
}
