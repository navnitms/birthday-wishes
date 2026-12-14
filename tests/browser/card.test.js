import { test, fixture, assert, assertEqual, wait } from './runner.js';
import { initCard } from '../../js/card.js';
import { content } from '../../js/content.js';

function setup() {
  const section = fixture('<section></section>').firstElementChild;
  const card = initCard(section, content);
  return { section, card, q: (s) => section.querySelector(s) };
}

test('card shows the name, top line and cover photo', () => {
  const { q } = setup();
  assertEqual(q('.top-line').textContent, content.topLine, 'top line');
  assertEqual(q('.card__name').textContent, 'for riya', 'name');
  assert(q('.card__front img').src.endsWith('assets/photos/cover.jpg'), 'cover src');
  assertEqual(q('.card__front img').alt, content.card.photoAlt, 'cover alt');
  assertEqual(q('.card__front .stamp').textContent, "'24 12 16", 'date stamp');
  assert(q('.card__back').textContent.includes('okay so'), 'inside left');
  assert(q('.card__inside').textContent.includes('happy birthday, riya ✶'), 'inside right greeting');
  assert(q('.card__inside').textContent.includes("keep scrolling, there's more ↓"), 'inside right hint');
});

test('page is locked until the card opens', () => {
  const { q } = setup();
  assert(document.documentElement.classList.contains('is-locked'), 'locked before');
  q('.card').click();
  assert(!document.documentElement.classList.contains('is-locked'), 'unlocked after');
  assert(q('.card').classList.contains('is-open'), 'card open');
  assert(q('.scroll-cue').classList.contains('is-shown'), 'scroll cue shown');
});

test('card:open fires once even with rapid taps', async () => {
  const { q, card } = setup();
  let count = 0;
  const onOpen = () => count++;
  document.addEventListener('card:open', onOpen);
  try {
    q('.card').click();
    q('.card').click();
    q('.card').click();
    q('.card').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await wait(50);
    assertEqual(count, 1, 'card:open count');
    assert(card.isOpen(), 'isOpen');
  } finally {
    document.removeEventListener('card:open', onOpen);
  }
});

test('Space opens the card from the keyboard', () => {
  const { q } = setup();
  q('.card').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  assert(q('.card').classList.contains('is-open'), 'open after Space');
});
