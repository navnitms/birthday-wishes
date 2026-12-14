// Background music: starts when the card opens, fades in, loops, and can be muted.

const ICON_ON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_OFF =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

const TARGET_VOLUME = 0.6;
const FADE_MS = 2000;
const FADE_STEP_MS = 100;

export function initMusic(song, toggleEl, audio = new Audio()) {
  let started = false;
  let muted = false;
  let pausedWhilePlaying = false;

  function render() {
    toggleEl.setAttribute('aria-pressed', String(muted));
    toggleEl.setAttribute('aria-label', muted ? 'unmute music' : 'mute music');
    toggleEl.innerHTML = muted ? ICON_OFF : ICON_ON;
  }

  function play() {
    try {
      Promise.resolve(audio.play()).catch(() => {});
    } catch {
      // Some browsers throw synchronously when audio is unavailable; the page carries on silently.
    }
  }

  function fadeIn() {
    const step = TARGET_VOLUME / (FADE_MS / FADE_STEP_MS);
    const timer = setInterval(() => {
      const next = Math.min(TARGET_VOLUME, (audio.volume || 0) + step);
      try {
        audio.volume = next;
      } catch {
        clearInterval(timer);
      }
      if (next >= TARGET_VOLUME) clearInterval(timer);
    }, FADE_STEP_MS);
  }

  toggleEl.classList.add('music-toggle');
  toggleEl.addEventListener('click', () => {
    muted = !muted;
    audio.muted = muted;
    render();
  });
  render();

  return {
    async start() {
      if (started) return;
      started = true;
      audio.src = song.src;
      audio.loop = true;
      audio.volume = 0;
      toggleEl.hidden = false;
      play();
      fadeIn();
    },
    pause() {
      pausedWhilePlaying = !audio.paused;
      if (pausedWhilePlaying) audio.pause();
    },
    resume() {
      if (!pausedWhilePlaying) return;
      pausedWhilePlaying = false;
      play();
    },
    isMuted: () => muted,
  };
}
