import { test, fixture, assertEqual } from './runner.js';
import { renderLetter } from '../../js/letter.js';
import { content } from '../../js/content.js';

function render(c = content) {
  const section = fixture('<section></section>').firstElementChild;
  renderLetter(section, c);
  return { q: (s) => section.querySelector(s), qa: (s) => [...section.querySelectorAll(s)] };
}

test('letter has greeting, every paragraph and the sign-off', () => {
  const { q, qa } = render();
  assertEqual(q('.letter__greeting').textContent, content.letter.greeting || `dear ${content.name.toLowerCase()},`, 'greeting');
  assertEqual(qa('.letter__para').length, content.letter.paragraphs.length, 'paragraph count');
  assertEqual(q('.letter__signoff').textContent, `~${content.letter.signOff}`, 'sign-off');
});

test('letter uses its own opening and closing lines when given', () => {
  const c = structuredClone(content);
  c.letter.greeting = 'Happy Birthday, you! ❤️';
  c.letter.closing = 'With truckloads of ❤️';
  const { q } = render(c);
  assertEqual(q('.letter__greeting').textContent, 'Happy Birthday, you! ❤️', 'own greeting');
  assertEqual(q('.letter__closing').textContent, 'With truckloads of ❤️', 'closing line');
});

test('without its own opening the letter starts with dear and the name', () => {
  const c = structuredClone(content);
  c.letter.greeting = '';
  c.letter.closing = '';
  const { q } = render(c);
  assertEqual(q('.letter__greeting').textContent, `dear ${c.name.toLowerCase()},`, 'default greeting');
  assertEqual(q('.letter__closing'), null, 'no closing line');
});

test('paragraphs with html characters show literally', () => {
  const c = structuredClone(content);
  c.letter.paragraphs[0] = '<b>hi</b> & "you"';
  const { q } = render(c);
  const p = q('.letter__para');
  assertEqual(p.textContent, '<b>hi</b> & "you"', 'paragraph text');
  assertEqual(p.children.length, 0, 'no elements created');
});
