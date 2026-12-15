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
  assertEqual(q('.letter__greeting').textContent, `dear ${content.name.toLowerCase()},`, 'greeting');
  assertEqual(qa('.letter__para').length, content.letter.paragraphs.length, 'paragraph count');
  assertEqual(q('.letter__signoff').textContent, `— ${content.letter.signOff}`, 'sign-off');
});

test('paragraphs with html characters show literally', () => {
  const c = structuredClone(content);
  c.letter.paragraphs[0] = '<b>hi</b> & "you"';
  const { q } = render(c);
  const p = q('.letter__para');
  assertEqual(p.textContent, '<b>hi</b> & "you"', 'paragraph text');
  assertEqual(p.children.length, 0, 'no elements created');
});
