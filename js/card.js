// The first screen: a hand-made card that opens like a book when tapped.

import { el } from './dom.js';

const STAR_SVG =
  '<svg class="card__star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 L24 16 L37 16 L26 24 L30 37 L20 29 L10 37 L14 24 L3 16 L16 16 Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const ARROW_SVG =
  '<svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M4 24 C6 16 10 9 16 3 M16 3 L9 5 M16 3 L16 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

// Shrinks a one-line element's font until its text fits its width.
function fitText(node) {
  node.style.fontSize = '';
  let size = parseFloat(getComputedStyle(node).fontSize);
  while (node.scrollWidth > node.clientWidth && size > 8) {
    size *= 0.92;
    node.style.fontSize = `${size}px`;
  }
}

function lines(className, items) {
  const p = el('p', className);
  for (const item of items) p.append(el('span', 'line', item));
  return p;
}

export function initCard(screenEl, content) {
  const name = content.name.toLowerCase();
  screenEl.classList.add('card-screen');

  const card = el('div', 'card');
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', 'open the card');

  const inside = el('div', 'card__inside');
  inside.append(lines('card__greeting', ['happy birthday, ', `${name} ✶`]), el('p', 'card__more', "keep scrolling, there's more ↓"));

  const front = el('div', 'card__face card__front');
  const photo = el('div', 'card__photo');
  const img = el('img');
  img.addEventListener('error', () => photo.classList.add('is-missing'), { once: true });
  img.src = content.card.photo;
  img.alt = content.card.photoAlt;
  photo.append(img, el('span', 'stamp', content.card.dateStamp));
  const nameLine = el('p', 'card__name', content.card.frontText || `for ${name}`);
  nameLine.insertAdjacentHTML('beforeend', STAR_SVG);
  front.append(el('span', 'washi'), photo, nameLine);

  const back = el('div', 'card__face card__back');
  back.append(lines('card__note', content.card.insideLeft));

  const cover = el('div', 'card__cover');
  cover.append(front, back);
  card.append(inside, cover);

  const hint = el('p', 'tap-hint');
  hint.insertAdjacentHTML('afterbegin', ARROW_SVG);
  hint.append('tap it');
  const cue = el('p', 'scroll-cue', '↓');
  cue.setAttribute('aria-hidden', 'true');

  screenEl.replaceChildren(el('p', 'top-line', content.topLine), card, hint, cue);

  fitText(nameLine);
  if (document.fonts) document.fonts.ready.then(() => fitText(nameLine));
  window.addEventListener('resize', () => fitText(nameLine));

  // A reload (or the phone reloading a background tab) must not land below a locked, closed card.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  document.documentElement.classList.add('is-locked');

  let opened = false;
  function open() {
    if (opened) return;
    opened = true;
    card.classList.add('is-open');
    card.setAttribute('aria-label', 'the card, open');
    document.documentElement.classList.remove('is-locked');
    cue.classList.add('is-shown');
    document.dispatchEvent(new CustomEvent('card:open'));
  }

  card.addEventListener('click', open);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });

  return { open, isOpen: () => opened };
}
