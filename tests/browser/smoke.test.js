import { test, loadApp, assert, assertEqual } from './runner.js';

test('page loads and is ready', async () => {
  const { doc, win } = await loadApp();
  assertEqual(doc.title, 'a small thing i made you', 'title');
  assert(doc.querySelector('#card-screen'), 'card screen exists');
  assertEqual(win.getComputedStyle(doc.querySelector('main.page')).backgroundColor, 'rgb(239, 230, 214)', 'cream column');
});
