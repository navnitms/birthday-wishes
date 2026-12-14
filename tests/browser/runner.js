// Tiny in-browser test runner. Results go into <pre id="results"> for scripts/test.sh to read.
const tests = [];
let cleanups = [];

export function test(name, fn) {
  tests.push({ name, fn });
}

export function fixture(html = '') {
  const el = document.createElement('div');
  el.className = 'fixture';
  el.innerHTML = html;
  document.body.appendChild(el);
  cleanups.push(() => el.remove());
  return el;
}

// Module scripts run before the iframe's load event, so the app is ready once it fires.
export function loadApp() {
  return new Promise((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = 'width:412px;height:915px;border:0';
    frame.addEventListener('load', () => resolve({ doc: frame.contentDocument, win: frame.contentWindow }), { once: true });
    frame.addEventListener('error', reject, { once: true });
    frame.src = '/index.html';
    document.body.appendChild(frame);
    cleanups.push(() => frame.remove());
  });
}

// Loads the site's stylesheets into the test page for layout tests; removed after the test.
export function loadStyles(...hrefs) {
  return Promise.all(
    hrefs.map(
      (href) =>
        new Promise((resolve, reject) => {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = href;
          link.onload = resolve;
          link.onerror = () => reject(new Error(`could not load ${href}`));
          document.head.append(link);
          cleanups.push(() => link.remove());
        }),
    ),
  );
}

export function assert(cond, message) {
  if (!cond) throw new Error(message);
}

export function assertEqual(actual, expected, message) {
  if (actual !== expected) throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function until(predicate, timeoutMs = 3000) {
  const start = performance.now();
  while (!predicate()) {
    if (performance.now() - start > timeoutMs) throw new Error(`timed out: ${predicate.toString()}`);
    await wait(20);
  }
}

export async function run() {
  const lines = [];
  let pass = 0;
  let fail = 0;
  for (const { name, fn } of tests) {
    try {
      await fn();
      lines.push(`ok - ${name}`);
      pass++;
    } catch (e) {
      lines.push(`not ok - ${name}: ${e && e.message}`);
      fail++;
    } finally {
      cleanups.forEach((c) => c());
      cleanups = [];
      document.documentElement.className = '';
      window.scrollTo(0, 0);
    }
  }
  lines.push(`# pass ${pass} fail ${fail}`);
  document.querySelector('#results').textContent = lines.join('\n');
}
