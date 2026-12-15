import { test, fixture, assert, assertEqual, until, loadStyles } from './runner.js';
import { renderMemories } from '../../js/memories.js';
import { observeReveal } from '../../js/reveal.js';
import { content } from '../../js/content.js';

function render(c = content, win = window) {
  const section = fixture('<section></section>').firstElementChild;
  renderMemories(section, c, win);
  return { section, q: (s) => section.querySelector(s), qa: (s) => [...section.querySelectorAll(s)] };
}

test('one strip frame per strip photo, one polaroid per polaroid', () => {
  const { q, qa } = render();
  assertEqual(qa('.film-strip img').length, content.memories.strip.length, 'strip frames');
  assertEqual(qa('figure.polaroid').length, content.memories.polaroids.length, 'polaroids');
  assertEqual(q('.memories__label')?.textContent ?? '', content.memories.label, 'label');
  assertEqual(q('h2.memories__heading').textContent, 'the camera roll', 'heading');
});

test('polaroids show date stamp, caption and alt text', () => {
  const { q } = render();
  const first = content.memories.polaroids[0];
  assertEqual(q('.polaroid .stamp').textContent, first.date, 'stamp');
  assertEqual(q('.polaroid figcaption').textContent, first.caption, 'caption');
  assertEqual(q('.polaroid img').alt, first.alt, 'alt');
});

test('captions with html characters show literally', () => {
  const c = structuredClone(content);
  c.memories.polaroids[0].caption = '<3 & "you"';
  const { q } = render(c);
  const cap = q('.polaroid figcaption');
  assertEqual(cap.textContent, '<3 & "you"', 'caption text');
  assertEqual(cap.children.length, 0, 'no elements created');
});

test('a missing photo shows a blank frame', async () => {
  const c = structuredClone(content);
  c.memories.polaroids[0].src = 'assets/photos/nope.jpg';
  const { q } = render(c);
  const fig = q('figure.polaroid');
  await until(() => fig.classList.contains('is-missing'));
});

test('reveal works without IntersectionObserver', () => {
  const el = fixture('<p></p>').firstElementChild;
  observeReveal([el], 'x', { IntersectionObserver: undefined, matchMedia: () => ({ matches: false }) });
  assert(el.classList.contains('x'), 'class added immediately');
});

// Headless Chrome's virtual clock doesn't reliably run IntersectionObserver after a scroll,
// so this drives a stand-in observer by hand.
class FakeObserver {
  constructor(callback) { this.callback = callback; this.observed = []; FakeObserver.last = this; }
  observe(el) { this.observed.push(el); }
  unobserve(el) { this.observed = this.observed.filter((e) => e !== el); }
  disconnect() { this.observed = []; }
  enter(el) { this.callback([{ target: el, isIntersecting: true }], this); }
}

test('a polaroid develops when it comes into view', () => {
  const { qa } = render(content, { IntersectionObserver: FakeObserver, matchMedia: () => ({ matches: false }) });
  const [first, second] = qa('figure.polaroid');
  assertEqual(FakeObserver.last.observed.length, content.memories.polaroids.length, 'every polaroid observed');
  assert(!first.classList.contains('is-developed'), 'not developed before it is in view');
  FakeObserver.last.enter(first);
  assert(first.classList.contains('is-developed'), 'developed once in view');
  assert(!second.classList.contains('is-developed'), 'others still waiting');
});

function imageDataUrl(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').fillRect(0, 0, width, height);
  return canvas.toDataURL('image/png');
}

test('each polaroid takes the shape of its photo', async () => {
  await loadStyles('/css/base.css', '/css/memories.css');
  const c = structuredClone(content);
  c.memories.polaroids = [
    { src: imageDataUrl(30, 40), alt: 'tall', date: '', caption: '' },
    { src: imageDataUrl(40, 30), alt: 'wide', date: '', caption: '' },
    { src: imageDataUrl(20, 60), alt: 'very tall', date: '', caption: '' },
  ];
  const { qa } = render(c);
  const frames = qa('.polaroid__photo');
  await until(() => frames.every((f) => f.style.aspectRatio !== ''));
  const ratio = (f) => f.offsetWidth / f.offsetHeight; // layout size, ignoring the polaroid's tilt
  const near = (a, b) => Math.abs(a - b) < 0.02;
  assert(near(ratio(frames[0]), 0.75), `tall photo gets a 3:4 frame (${ratio(frames[0]).toFixed(3)})`);
  assert(near(ratio(frames[1]), 4 / 3), `wide photo gets a 4:3 frame (${ratio(frames[1]).toFixed(3)})`);
  assert(near(ratio(frames[2]), 0.75), `very tall photo is cropped to 3:4 (${ratio(frames[2]).toFixed(3)})`);
});

test('an empty label shows nothing above the heading', () => {
  const c = structuredClone(content);
  c.memories.label = '';
  const { q } = render(c);
  assertEqual(q('.memories__label'), null, 'no label element');
  assertEqual(q('h2.memories__heading').textContent, c.memories.heading, 'heading still there');
});
