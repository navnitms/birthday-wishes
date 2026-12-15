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

// A polaroid frame follows its photo's shape, between 3:4 (tall) and 4:3 (wide).
function shapeFrame(frame, img) {
  img.addEventListener(
    'load',
    () => {
      const ratio = Math.min(4 / 3, Math.max(3 / 4, img.naturalWidth / img.naturalHeight));
      frame.style.aspectRatio = String(ratio);
    },
    { once: true },
  );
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
    const img = photo(p.src, p.alt, fig);
    shapeFrame(pic, img);
    pic.append(img, el('span', 'stamp', p.date));
    fig.append(pic, el('figcaption', '', p.caption));
    polaroids.append(fig);
  });

  sectionEl.replaceChildren(el('h2', 'memories__heading', m.heading), strip, polaroids);
  if (m.label) sectionEl.prepend(el('p', 'memories__label', m.label));
  observeReveal([...polaroids.children], 'is-developed', win);
}
