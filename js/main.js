import { content } from './content.js';
import { initCard } from './card.js';
import { initMusic } from './music.js';
import { renderMemories } from './memories.js';

const music = initMusic(content.song, document.querySelector('#music-toggle'));
document.addEventListener('card:open', () => music.start());

initCard(document.querySelector('#card-screen'), content);
renderMemories(document.querySelector('#memories'), content);

window.dispatchEvent(new Event('app:ready'));
