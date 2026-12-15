import { test, fixture, assert, assertEqual, wait, until, loadStyles } from './runner.js';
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
  assertEqual(q('.card__name').textContent, content.card.frontText || `for ${content.name.toLowerCase()}`, 'name');
  assert(q('.card__front img').src.endsWith('assets/photos/cover.jpg'), 'cover src');
  assertEqual(q('.card__front img').alt, content.card.photoAlt, 'cover alt');
  assertEqual(q('.card__front .stamp').textContent, content.card.dateStamp, 'date stamp');
  assert(q('.card__back').textContent.includes('okay so'), 'inside left');
  assert(q('.card__inside').textContent.includes(`happy birthday, ${content.name.toLowerCase()} ✶`), 'inside right greeting');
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

test('opening the page always starts at the top with the card', () => {
  fixture('<div style="height:3000px"></div>');
  window.scrollTo(0, 1500);
  setup();
  assertEqual(window.scrollY, 0, 'scrolled to the top');
  assertEqual(history.scrollRestoration, 'manual', 'browser does not restore an old scroll position');
});

test('real names fit on one line next to the star', async () => {
  await loadStyles('/css/base.css', '/css/card.css');
  for (const name of ['Riya', 'Ananya', 'Priyanka', 'Aishwarya Lakshmi']) {
    const c = structuredClone(content);
    c.name = name;
    const section = fixture('<section></section>').firstElementChild;
    initCard(section, c);
    await document.fonts.ready;
    await wait(50);
    const line = section.querySelector('.card__name');
    assert(line.querySelector('.card__star'), `${name}: star sits on the name line`);
    assert(line.scrollWidth <= line.clientWidth + 1, `${name}: fits (${line.scrollWidth} > ${line.clientWidth})`);
  }
});

test('a missing cover photo shows a blank frame', async () => {
  const c = structuredClone(content);
  c.card.photo = 'assets/photos/nope.jpg';
  const section = fixture('<section></section>').firstElementChild;
  initCard(section, c);
  const photo = section.querySelector('.card__photo');
  await until(() => photo.classList.contains('is-missing'));
});

test('the card front can show its own words, exactly as written', () => {
  const c = structuredClone(content);
  c.card.frontText = 'For PannaT';
  const section = fixture('<section></section>').firstElementChild;
  initCard(section, c);
  assertEqual(section.querySelector('.card__name').textContent, 'For PannaT', 'front text');
  assert(section.querySelector('.card__inside').textContent.includes(`happy birthday, ${c.name.toLowerCase()} ✶`), 'inside still uses the name');
});

test('without its own words the card front says for and the name', () => {
  const c = structuredClone(content);
  c.card.frontText = '';
  const section = fixture('<section></section>').firstElementChild;
  initCard(section, c);
  assertEqual(section.querySelector('.card__name').textContent, `for ${c.name.toLowerCase()}`, 'default front text');
});
