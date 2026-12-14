// Blow detection: blowing into a phone mic makes loud, sustained low-frequency noise.
// The detector learns the room's background level first, then waits for a sustained burst well above it.

// Mean loudness (0–1) of the analyser bins whose centre frequency is within [loHz, hiHz].
export function bandLevel(freq, sampleRate, fftSize, loHz, hiHz) {
  const binHz = sampleRate / fftSize;
  let sum = 0;
  let count = 0;
  for (let i = 0; i < freq.length; i++) {
    const hz = i * binHz;
    if (hz < loHz || hz > hiHz) continue;
    sum += freq[i];
    count++;
  }
  return count ? sum / (count * 255) : 0;
}

export function createBlowDetector({ calibrationMs = 1000, factor = 2.5, minLevel = 0.18, sustainMs = 250 } = {}) {
  let start = null;
  let ambientSum = 0;
  let ambientCount = 0;
  let threshold = minLevel;
  let aboveSince = null;

  return {
    update(level, nowMs) {
      if (start === null) start = nowMs;
      if (nowMs - start < calibrationMs) {
        ambientSum += level;
        ambientCount++;
        threshold = Math.max(minLevel, (ambientSum / ambientCount) * factor);
        return { phase: 'calibrating', strength: 0 };
      }
      if (level < threshold) {
        aboveSince = null;
        return { phase: 'listening', strength: 0 };
      }
      if (aboveSince === null) aboveSince = nowMs;
      const strength = Math.min(1, Math.max(0, (level - threshold) / (1 - threshold)));
      return { phase: nowMs - aboveSince >= sustainMs ? 'blowing' : 'listening', strength };
    },
    threshold: () => threshold,
  };
}
