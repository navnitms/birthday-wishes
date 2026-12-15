// The letter: typewriter text on a sheet of paper; paragraphs fade in as they scroll into view.
import { el } from './dom.js';
import { observeReveal } from './reveal.js';

export function renderLetter(sectionEl, content) {
  sectionEl.classList.add('letter-section');
  const paper = el('div', 'letter');
  const paras = content.letter.paragraphs.map((text) => el('p', 'letter__para', text));
  const { greeting, closing, signOff } = content.letter;
  paper.append(el('p', 'letter__greeting', greeting || `dear ${content.name.toLowerCase()},`), ...paras);
  if (closing) paper.append(el('p', 'letter__closing', closing));
  paper.append(el('p', 'letter__signoff', `~${signOff}`));
  sectionEl.replaceChildren(paper);
  observeReveal(paras, 'is-shown');
}
