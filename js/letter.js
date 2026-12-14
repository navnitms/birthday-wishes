// The letter: typewriter text on a sheet of paper; paragraphs fade in as they scroll into view.
import { el } from './dom.js';
import { observeReveal } from './reveal.js';

export function renderLetter(sectionEl, content) {
  sectionEl.classList.add('letter-section');
  const paper = el('div', 'letter');
  const paras = content.letter.paragraphs.map((text) => el('p', 'letter__para', text));
  paper.append(
    el('p', 'letter__greeting', `dear ${content.name.toLowerCase()},`),
    ...paras,
    el('p', 'letter__signoff', `— ${content.letter.signOff}`),
  );
  sectionEl.replaceChildren(paper);
  observeReveal(paras, 'is-shown');
}
