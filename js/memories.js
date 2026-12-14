// "the camera roll": a film strip of small photos, then polaroids that develop as they scroll in.
import { el } from './dom.js';
import { observeReveal } from './reveal.js';

function photo(src, alt, frame) {
  const img = el('img');
  img.decoding = 'async';
  img.alt = alt;
  img.addEventListener('error', () => frame.classList.add('is-missing'), { once: true });
  img.src = src;
  return img;
}

export function renderMemories(sectionEl, content, win = window) {
  const m = content.memories;
  sectionEl.classList.add('memories');

  const track = el('div', 'film-strip__track');
  for (const s of m.strip) {
    const frame = el('div', 'film-strip__frame');
    frame.append(photo(s.src, s.alt, frame));
    track.append(frame);
  }
  const strip = el('div', 'film-strip');
  strip.append(track);

  const polaroids = el('div', 'polaroids');
  m.polaroids.forEach((p, i) => {
    const fig = el('figure', `polaroid polaroid--${i % 2 ? 'right' : 'left'}`);
    const pic = el('div', 'polaroid__photo');
    pic.append(photo(p.src, p.alt, fig), el('span', 'stamp', p.date));
    fig.append(pic, el('figcaption', '', p.caption));
    polaroids.append(fig);
  });

  sectionEl.replaceChildren(el('p', 'memories__label', m.label), el('h2', 'memories__heading', m.heading), strip, polaroids);
  observeReveal([...polaroids.children], 'is-developed', win);
}
