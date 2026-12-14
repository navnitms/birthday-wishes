// The first screen: a hand-made card that opens like a book when tapped.

const STAR_SVG =
  '<svg class="card__star" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 L24 16 L37 16 L26 24 L30 37 L20 29 L10 37 L14 24 L3 16 L16 16 Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const ARROW_SVG =
  '<svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M4 24 C6 16 10 9 16 3 M16 3 L9 5 M16 3 L16 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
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
  img.src = content.card.photo;
  img.alt = content.card.photoAlt;
  photo.append(img, el('span', 'stamp', content.card.dateStamp));
  front.append(el('span', 'washi'), photo, el('p', 'card__name', `for ${name}`));
  front.insertAdjacentHTML('beforeend', STAR_SVG);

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
