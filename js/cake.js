// The cake ending: candles you tap (or, later, blow) out, then the finale.
import { el } from './dom.js';
import { createCandles } from './lib/candles.js';
import { createBlowDetector } from './lib/blow.js';
import { MIC_TUNING } from './mic.js';

const SMOKE_SVG =
  '<svg viewBox="0 0 14 30" aria-hidden="true"><path d="M7 30 C2 24 12 20 7 14 C2 8 11 5 7 0" fill="none" stroke="#9b918a" stroke-width="1.6" stroke-linecap="round"/></svg>';

// Piped beads along the front (or back) half of an ellipse.
function beads(cx, cy, rx, ry, count, r, front = true) {
  let out = '';
  for (let k = 0; k <= count; k++) {
    const t = Math.PI * (k / count) * (front ? 1 : -1);
    const x = (cx + rx * Math.cos(t)).toFixed(1);
    const y = (cy + ry * Math.sin(t)).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fdf9f1" stroke="#e3d6c2" stroke-width="1"/>`;
  }
  return out;
}

function swags() {
  let out = '';
  for (let k = 0; k < 5; k++) {
    const x0 = 50 + k * 40;
    out += `<path d="M${x0} 128 Q${x0 + 20} 152 ${x0 + 40} 128" fill="none" stroke="#d8a39a" stroke-width="3.5" stroke-linecap="round"/>`;
    out += `<path d="M${x0 + 6} 140 Q${x0 + 20} 156 ${x0 + 34} 140" fill="none" stroke="#e8c4bc" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/>`;
  }
  for (let k = 0; k <= 5; k++) {
    const x = 50 + k * 40;
    out += `<ellipse cx="${x - 6}" cy="124" rx="4" ry="2" fill="#9aa77f" transform="rotate(-25 ${x - 6} 124)"/>`;
    out += `<ellipse cx="${x + 6}" cy="124" rx="4" ry="2" fill="#9aa77f" transform="rotate(25 ${x + 6} 124)"/>`;
    out += `<circle cx="${x}" cy="127" r="5.5" fill="#d8a39a"/><circle cx="${x}" cy="127" r="2.2" fill="#c4877c"/>`;
  }
  return out;
}

function cherries() {
  let out = '';
  for (const f of [0.22, 0.5, 0.78]) {
    const t = Math.PI * f;
    const x = 150 + 100 * Math.cos(t);
    const y = 95 + 18 * Math.sin(t) - 7;
    out += `<path d="M${x.toFixed(1)} ${(y - 5).toFixed(1)} q3 -8 8 -10" fill="none" stroke="#6b7a4a" stroke-width="1.4" stroke-linecap="round"/>`;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="#b5523b"/><circle cx="${(x - 2).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="1.8" fill="#fff" opacity=".6"/>`;
  }
  return out;
}

const CAKE_SVG = `<svg class="cake__drawing" viewBox="0 0 300 260" aria-hidden="true">
  <defs>
    <linearGradient id="cake-side" x1="0" x2="1">
      <stop offset="0" stop-color="#e6dac7"/><stop offset=".35" stop-color="#fbf7ef"/><stop offset=".7" stop-color="#f4ecdf"/><stop offset="1" stop-color="#e3d6c2"/>
    </linearGradient>
  </defs>
  <path d="M128 222 L172 222 L182 248 L118 248 Z" fill="#e7dac6"/>
  <ellipse cx="150" cy="248" rx="46" ry="7" fill="#dccfba"/>
  <ellipse cx="150" cy="210" rx="130" ry="20" fill="#efe4d3" stroke="#d9cab4"/>
  <path d="M50 95 L50 195 A100 18 0 0 0 250 195 L250 95 Z" fill="url(#cake-side)"/>
  ${swags()}
  <ellipse cx="150" cy="95" rx="100" ry="18" fill="#fdf9f1" stroke="#eadfcd"/>
  ${beads(150, 95, 100, 18, 22, 5, false)}
  ${beads(150, 195, 100, 18, 18, 8)}
  ${beads(150, 95, 100, 18, 20, 6.5)}
  ${cherries()}
</svg>`;

// Candles share the middle 36% of the cake; each tap area is as wide as the gap between candles.
function candleSpacing(n) {
  return n > 1 ? Math.min(9, 36 / (n - 1)) : 9;
}

function candlePosition(i, n) {
  return 50 + (i - (n - 1) / 2) * candleSpacing(n);
}

// mic: { supported(), open(tuning) } or null for tap-only. schedule: how frames are scheduled.
export function initCake(sectionEl, content, music, mic = null, { tuning = MIC_TUNING, schedule = (cb) => requestAnimationFrame(cb) } = {}) {
  const n = content.cake.candles;
  const state = createCandles(n);
  sectionEl.classList.add('cake-section');

  const cake = el('div', 'cake');
  cake.innerHTML = CAKE_SVG;
  const candles = [];
  for (let i = 0; i < n; i++) {
    const b = el('button', 'candle');
    b.type = 'button';
    b.dataset.index = String(i);
    b.setAttribute('aria-label', `candle ${i + 1} of ${n}`);
    b.style.left = `${candlePosition(i, n)}%`;
    b.style.width = `min(32px, ${candleSpacing(n)}%)`;
    b.style.setProperty('--delay', `${(i * 0.37) % 1.4}s`);
    b.innerHTML = `<span class="smoke">${SMOKE_SVG}</span><span class="flame"></span><span class="candle__stick"></span>`;
    b.addEventListener('click', () => putOut(i));
    candles.push(b);
  }
  cake.append(...candles);

  const TAP_ONLY_HINT = 'tap the candles to blow them out';
  let micAvailable = Boolean(mic && mic.supported());
  const hint = el('p', 'cake__hint', micAvailable ? '(or tap the candles)' : TAP_ONLY_HINT);
  const blowButton = el('button', 'cake__blow', 'blow them out');
  blowButton.type = 'button';
  blowButton.hidden = !micAvailable;
  const listening = el('p', 'cake__listening');
  listening.append(el('span', 'cake__dot'), 'listening...');
  listening.hidden = true;
  const relightButton = el('button', 'cake__relight', 'light them again');
  relightButton.type = 'button';
  const finale = el('div', 'cake__finale');
  finale.append(
    el('p', 'cake__wish', content.cake.finalLine),
    el('p', 'cake__closing', `happy birthday, ${content.name.toLowerCase()}. — ${content.letter.signOff}`),
    relightButton,
  );

  sectionEl.replaceChildren(
    el('p', 'cake__label', 'one last thing'),
    el('p', 'cake__prompt', 'make a wish, then blow 🌬'),
    cake,
    blowButton,
    listening,
    hint,
    finale,
  );

  let finaleShown = false;
  function putOut(i) {
    if (!state.putOut(i)) return;
    candles[i].classList.add('is-out');
    if (state.allOut() && !finaleShown) {
      finaleShown = true;
      blowButton.hidden = true;
      finale.classList.add('is-shown');
      hint.classList.add('is-done');
      document.dispatchEvent(new CustomEvent('cake:finale'));
    }
  }

  function relight() {
    state.relight();
    candles.forEach((b) => b.classList.remove('is-out'));
    finaleShown = false;
    finale.classList.remove('is-shown');
    hint.classList.remove('is-done');
    blowButton.hidden = !micAvailable || listening.hidden === false;
  }
  relightButton.addEventListener('click', relight);

  function giveUpOnMic() {
    micAvailable = false;
    blowButton.hidden = true;
    hint.textContent = TAP_ONLY_HINT;
    hint.classList.add('is-prominent');
  }

  async function listen() {
    blowButton.hidden = true;
    hint.classList.remove('is-prominent');
    listening.hidden = false;
    music.pause();

    let handle;
    try {
      handle = await mic.open(tuning);
    } catch {
      listening.hidden = true;
      giveUpOnMic();
      music.resume();
      return;
    }

    const detector = createBlowDetector(tuning);
    let startedAt = null;
    let lastAt = null;
    let blowingMs = 0;
    let stopped = false;
    // A hidden page gets no animation frames, so the timeout would never fire: switch off now.
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') stop(true);
    };
    document.addEventListener('visibilitychange', onVisibility);

    function stop(timedOut) {
      if (stopped) return;
      stopped = true;
      document.removeEventListener('visibilitychange', onVisibility);
      handle.close();
      listening.hidden = true;
      cake.style.setProperty('--lean', '0');
      music.resume();
      if (timedOut) {
        blowButton.hidden = false;
        hint.classList.add('is-prominent');
      }
    }

    function frame(now) {
      if (stopped) return;
      if (startedAt === null) startedAt = lastAt = now;
      const { phase, strength } = detector.update(handle.readLevel(), now);
      cake.style.setProperty('--lean', strength.toFixed(3));
      if (phase === 'blowing') {
        blowingMs += now - lastAt;
        while (blowingMs >= tuning.msPerCandle && !state.allOut()) {
          blowingMs -= tuning.msPerCandle;
          putOut(state.lit().indexOf(true));
        }
      } else {
        blowingMs = 0;
      }
      lastAt = now;

      if (state.allOut()) return stop(false);
      if (now - startedAt >= tuning.timeoutMs) return stop(true);
      schedule(frame);
    }
    schedule(frame);
  }
  blowButton.addEventListener('click', listen);

  return { relight };
}
