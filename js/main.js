import { content } from './content.js';
import { initCard } from './card.js';
import { initMusic } from './music.js';

const music = initMusic(content.song, document.querySelector('#music-toggle'));
document.addEventListener('card:open', () => music.start());

initCard(document.querySelector('#card-screen'), content);

window.dispatchEvent(new Event('app:ready'));
