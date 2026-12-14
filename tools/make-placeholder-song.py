"""Generate the placeholder song: a soft music-box "Happy Birthday to You".

The melody is in the public domain. Standard library only; encodes to MP3 with ffmpeg.
Usage: python3 tools/make-placeholder-song.py
"""

import array
import math
import os
import subprocess
import tempfile
import wave

RATE = 44100
BPM = 92
BEAT = 60 / BPM
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "music", "placeholder.mp3")

NOTE = {"F2": 87.31, "G2": 98.00, "C3": 130.81, "G4": 392.00, "A4": 440.00, "B4": 493.88,
        "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46, "G5": 783.99}

# (note, beats) for one pass of the melody.
MELODY = [
    ("G4", .75), ("G4", .25), ("A4", 1), ("G4", 1), ("C5", 1), ("B4", 2),
    ("G4", .75), ("G4", .25), ("A4", 1), ("G4", 1), ("D5", 1), ("C5", 2),
    ("G4", .75), ("G4", .25), ("G5", 1), ("E5", 1), ("C5", 1), ("B4", 1), ("A4", 2),
    ("F5", .75), ("F5", .25), ("E5", 1), ("C5", 1), ("D5", 1), ("C5", 3),
]
# (beat offset within a pass, note): one soft bass note per bar-ish.
BASS = [(1, "C3"), (4, "G2"), (7, "G2"), (10, "C3"), (13, "C3"), (16, "F2"), (19.5, "C3"), (22, "G2"), (24, "C3")]
GAP_BEATS = 2


def pluck(buf, start_s, freq, gain, decay, ring_s):
    """Add one music-box note: a sine with quieter 2nd/3rd harmonics and exponential decay."""
    start = int(start_s * RATE)
    n = int(ring_s * RATE)
    attack = int(0.005 * RATE)
    w = 2 * math.pi * freq / RATE
    for i in range(n):
        idx = start + i
        if idx >= len(buf):
            break
        env = math.exp(-i / (decay * RATE)) * (i / attack if i < attack else 1.0)
        buf[idx] += gain * env * (math.sin(w * i) + 0.35 * math.sin(2 * w * i) + 0.12 * math.sin(3 * w * i))


def main():
    pass_beats = sum(b for _, b in MELODY) + GAP_BEATS
    total_s = 2 * pass_beats * BEAT + 2.5
    buf = array.array("f", [0.0]) * int(total_s * RATE)

    for p in range(2):
        t0 = p * pass_beats * BEAT
        t = t0
        for note, beats in MELODY:
            pluck(buf, t, NOTE[note], 0.5, 1.2, 2.4)
            t += beats * BEAT
        for offset, note in BASS:
            pluck(buf, t0 + offset * BEAT, NOTE[note], 0.28, 1.6, 3.0)

    # Two soft echoes for a little room.
    for delay_s, g in ((0.11, 0.22), (0.23, 0.12)):
        d = int(delay_s * RATE)
        for i in range(len(buf) - 1, d - 1, -1):
            buf[i] += g * buf[i - d]

    peak = max(abs(x) for x in buf) or 1.0
    scale = 0.316 / peak  # -10 dBFS: iPhones ignore the page's volume, so the file itself is gentle
    pcm = array.array("h", (int(max(-1.0, min(1.0, x * scale)) * 32767) for x in buf))

    with tempfile.TemporaryDirectory() as tmp:
        wav_path = os.path.join(tmp, "song.wav")
        with wave.open(wav_path, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            w.writeframes(pcm.tobytes())
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav_path,
                        "-codec:a", "libmp3lame", "-b:a", "96k", os.path.abspath(OUT)], check=True)


if __name__ == "__main__":
    main()
