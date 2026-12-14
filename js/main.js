import { content } from './content.js';
import { initCard } from './card.js';
import { initMusic } from './music.js';
import { renderMemories } from './memories.js';
import { renderLetter } from './letter.js';

const music = initMusic(content.song, document.querySelector('#music-toggle'));
document.addEventListener('card:open', () => music.start());

initCard(document.querySelector('#card-screen'), content);
renderMemories(document.querySelector('#memories'), content);
renderLetter(document.querySelector('#letter'), content);

window.dispatchEvent(new Event('app:ready'));
