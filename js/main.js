import { content } from './content.js';
import { initCard } from './card.js';
import { initMusic } from './music.js';
import { renderMemories } from './memories.js';
import { renderLetter } from './letter.js';
import { initCake } from './cake.js';
import { browserMic } from './mic.js';
import { launchConfetti } from './confetti-canvas.js';
import { parseRevealAt, waitsForReveal } from './lib/countdown.js';
import { initCountdown } from './countdown.js';

const music = initMusic(content.song, document.querySelector('#music-toggle'));
document.addEventListener('card:open', () => music.start());

initCard(document.querySelector('#card-screen'), content);

// Before the reveal time only the countdown shows; ?preview in the link skips it.
const revealAt = parseRevealAt(content.revealAt);
if (waitsForReveal(revealAt, Date.now(), window.location.search)) {
  const html = document.documentElement;
  html.classList.add('is-waiting');
  initCountdown(document.querySelector('#countdown'), revealAt, {
    onReveal: () => {
      html.classList.add('is-revealing');
      html.classList.remove('is-waiting');
    },
  });
}
renderMemories(document.querySelector('#memories'), content);
renderLetter(document.querySelector('#letter'), content);
initCake(document.querySelector('#cake'), content, music, browserMic);

document.addEventListener('cake:finale', () => {
  launchConfetti(document.querySelector('#confetti'), {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
});

window.dispatchEvent(new Event('app:ready'));
