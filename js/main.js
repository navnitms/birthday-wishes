import { content } from './content.js';
import { initCard } from './card.js';
import { initMusic } from './music.js';
import { renderMemories } from './memories.js';
import { renderLetter } from './letter.js';
import { initCake } from './cake.js';
import { browserMic } from './mic.js';
import { launchConfetti } from './confetti-canvas.js';

const music = initMusic(content.song, document.querySelector('#music-toggle'));
document.addEventListener('card:open', () => music.start());

initCard(document.querySelector('#card-screen'), content);
renderMemories(document.querySelector('#memories'), content);
renderLetter(document.querySelector('#letter'), content);
initCake(document.querySelector('#cake'), content, music, browserMic);

document.addEventListener('cake:finale', () => {
  launchConfetti(document.querySelector('#confetti'), {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
});

window.dispatchEvent(new Event('app:ready'));
