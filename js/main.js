import { content } from './content.js';
import { initCard } from './card.js';

initCard(document.querySelector('#card-screen'), content);

window.dispatchEvent(new Event('app:ready'));
