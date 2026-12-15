// Countdown logic: when the page may open, and how long is left.

// 'YYYY-MM-DDTHH:MM[:SS]' (or with a space) read as local time on the viewer's device.
// Parsed by hand because older Safari treats that format as UTC.
export function parseRevealAt(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(text ?? '').trim());
  if (!m) return null;
  const [, y, mo, d, h, mi, s = '0'] = m;
  return new Date(+y, +mo - 1, +d, +h, +mi, +s).getTime();
}

export function timeLeft(targetMs, nowMs) {
  const total = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  return {
    done: nowMs >= targetMs,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

// The page waits behind the countdown only for a future reveal, and never with ?preview in the link.
export function waitsForReveal(targetMs, nowMs, search) {
  if (targetMs === null || nowMs >= targetMs) return false;
  return !new URLSearchParams(search).has('preview');
}
