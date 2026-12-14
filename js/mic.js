// The microphone, reduced to one number per frame: how loud the low "blowing" frequencies are.
import { bandLevel } from './lib/blow.js';

// Tuning knobs for blow detection. See README ("Mic tuning") for how they were chosen.
export const MIC_TUNING = {
  loHz: 80,
  hiHz: 800,
  factor: 2.5,
  minLevel: 0.585,
  sustainMs: 180,
  maxThreshold: 0.8,
  msPerCandle: 135,
  timeoutMs: 30000,
};

export const browserMic = {
  supported() {
    return Boolean(
      window.isSecureContext &&
        navigator.mediaDevices &&
        navigator.mediaDevices.getUserMedia &&
        (window.AudioContext || window.webkitAudioContext),
    );
  },

  async open(tuning = MIC_TUNING) {
    // Create the audio context while still inside the tap, which iPhones require.
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    ctx.resume().catch(() => {});
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
      });
    } catch (e) {
      ctx.close().catch(() => {});
      throw e;
    }
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.2;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);

    return {
      readLevel() {
        analyser.getByteFrequencyData(data);
        return bandLevel(data, ctx.sampleRate, analyser.fftSize, tuning.loHz, tuning.hiHz);
      },
      close() {
        stream.getTracks().forEach((t) => t.stop());
        ctx.close().catch(() => {});
      },
    };
  },
};
