import { test, fixture, assert, assertEqual, wait } from './runner.js';
import { initMusic } from '../../js/music.js';

function fakeAudio() {
  return {
    src: '', loop: false, volume: 1, muted: false, paused: true,
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; },
    addEventListener() {},
  };
}

function setup(audio = fakeAudio(), src = 'assets/music/placeholder.mp3') {
  const toggle = fixture('<button hidden></button>').firstElementChild;
  const music = initMusic({ src }, toggle, audio);
  return { toggle, music, audio };
}

test('mute button is hidden until music starts', async () => {
  const { toggle, music } = setup();
  assert(toggle.hidden, 'hidden before start');
  await music.start();
  assert(!toggle.hidden, 'visible after start');
});

test('mute button toggles muted state and label', async () => {
  const { toggle, music, audio } = setup();
  await music.start();
  toggle.click();
  assert(music.isMuted(), 'isMuted after first click');
  assert(audio.muted, 'audio muted');
  assertEqual(toggle.getAttribute('aria-pressed'), 'true', 'aria-pressed');
  assertEqual(toggle.getAttribute('aria-label'), 'unmute music', 'label when muted');
  toggle.click();
  assert(!music.isMuted(), 'unmuted after second click');
  assert(!audio.muted, 'audio unmuted');
  assertEqual(toggle.getAttribute('aria-pressed'), 'false', 'aria-pressed after');
  assertEqual(toggle.getAttribute('aria-label'), 'mute music', 'label when playing');
});

test('a missing song file does not throw', async () => {
  const errors = [];
  const onError = (e) => errors.push(e.message || String(e.reason));
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onError);
  try {
    const { toggle, music } = setup(new Audio(), 'assets/music/nope.mp3');
    await music.start();
    await wait(300);
    assertEqual(errors.length, 0, `errors: ${errors.join('; ')}`);
    toggle.click();
    assertEqual(toggle.getAttribute('aria-pressed'), 'true', 'toggle still works');
  } finally {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onError);
  }
});

test('pause then resume continues playing, and keeps mute', async () => {
  const { toggle, music, audio } = setup();
  await music.start();
  assert(!audio.paused, 'playing after start');
  music.pause();
  assert(audio.paused, 'paused');
  music.resume();
  assert(!audio.paused, 'playing after resume');
  toggle.click();
  music.pause();
  music.resume();
  assert(audio.muted, 'still muted after pause/resume');
});

test('resume does nothing if music was not playing', () => {
  const { music, audio } = setup();
  music.resume();
  assert(audio.paused, 'still paused');
});
