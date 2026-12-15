# a small thing i made you

A one-page birthday website. Your friend taps a card open, scrolls through photo memories and your letter, and blows out the candles on a cake for some confetti.

Everything you'll want to change lives in **`js/content.js`**. You don't need to touch any other code.

## 1. Edit the content

Open `js/content.js`. Every field has a comment above it. In short:

| Field | What it is |
|---|---|
| `name` | Your friend's name (shown in lowercase: "for thalleee", "dear thalleee,") |
| `topLine` | The small line above the card |
| `revealAt` | Until this local time on your friend's phone, a countdown shows instead of the card (`''` = no countdown) |
| `card.photo`, `card.photoAlt` | The photo taped on the card, and a short description of it |
| `card.frontText` | The handwritten line on the card's front, exactly as written (`''` = "for <name>") |
| `card.dateStamp` | The orange date stamp on that photo, like `'24 12 16` |
| `card.insideLeft` | The handwritten lines inside the card, one per line |
| `memories.strip` | Small photos in the film strip (as many as you like) |
| `memories.polaroids` | Bigger photos, each with a date stamp and a caption |
| `letter.paragraphs` | Your letter, one paragraph per item |
| `letter.signOff` | Your name, at the end of the letter and the cake |
| `cake.candles`, `cake.finalLine` | How many candles (1–12), and the line after they're out |
| `song.src` | The music file |

Text is always shown as plain text, so `<3`, `&` and quotes are fine.

### The countdown

Before `revealAt` the link shows a countdown, "not yet ✶", using the clock on your friend's phone. **It's paused right now** (`revealAt: ''`); to turn it back on, set `revealAt: '2026-12-16T00:00:00'` in `js/content.js` and push. At that moment it switches to the card by itself. To see the real page yourself before then, add `?preview` to the link (e.g. `…/birthday-wishes/?preview`).

## 2. Swap in your photos

- Put JPGs in `assets/photos/`, about 1200px on the long side and under about 250 KB each (any photo app's "export smaller" works, or `ffmpeg -i big.jpg -vf scale=1200:-1 -q:v 5 small.jpg`).
- Point the paths in `js/content.js` at them.
- Run `node --test tests/unit/` to check: it names any photo path that doesn't exist.

The site gives every photo the same faded film look, so mixed photos still look like one set.

## 3. Swap the song

Put an MP3 in `assets/music/` and change `song.src`. Keep it a few MB at most. It loops, starts when the card is opened, and there's a mute button.

iPhones ignore a web page's volume setting, so the song plays at whatever volume the file itself has. Make it gentle before you add it:

```bash
ffmpeg -i my-song.mp3 -af loudnorm=I=-23:TP=-2 -b:a 128k assets/music/my-song.mp3
```

## 4. Look at it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## 5. Try it on your phone (Pixel)

With the phone plugged in over USB:

```bash
python3 -m http.server 8000
adb reverse tcp:8000 tcp:8000
```

Then open http://localhost:8000 in Chrome on the phone. On `localhost` the page counts as secure, so the microphone works there (once it's added).
Opening `http://<your-computer's-ip>:8000` instead shows the version without the mic, which is what some in-app browsers get.

## 6. Tests and screenshots

```bash
scripts/test.sh    # unit tests + browser tests in headless Chrome
scripts/shoot.sh   # screenshots of every part of the page into shots/
```

## 7. Put it online

It needs an `https://` address (phones only allow the microphone on secure pages).

**Upload only the site, not this whole folder.** The project also holds tests and tools (and, on your computer only, the planning notes in `docs/`). Make a clean copy first:

```bash
scripts/dist.sh        # copies index.html, css/, js/ and assets/ into dist/
```

Then put `dist/` online. All of these are free:

- **Netlify Drop:** sign in to Netlify first, then go to https://app.netlify.com/drop and drag `dist/` in. (Drops made without an account are temporary and get deleted unless claimed, so don't skip signing in.) Only the files you drop are published.
- **Cloudflare Pages:** create a project with "direct upload" and upload `dist/`.
- **GitHub Pages:** works, but on a free account the repository must be **public**, so your photos, letter and the planning notes are visible to anyone on GitHub.
- **Your own server:** serve `dist/` as static files (with directory listing off) behind your Cloudflare tunnel.

Re-run `scripts/dist.sh` and re-upload after every change.

**This repo already deploys itself to GitHub Pages:** every push to `main` runs `.github/workflows/pages.yml`, which publishes only the `scripts/dist.sh` files to https://navnitms.github.io/birthday-wishes/. Note that the repository itself is public, so your photos and letter are readable on GitHub once you commit them.

**If you host it somewhere else:** in `index.html`, change the address in the two link-preview tags (`og:image`, `og:url`) to the new one. That makes WhatsApp show the preview picture. The preview picture (`assets/preview.jpg`) has no photo or name on purpose, so it never needs remaking. It's rendered from `tools/preview-card.html`:

```bash
google-chrome --headless=new --hide-scrollbars --window-size=1200,630 --screenshot=/tmp/p.png tools/preview-card.html
ffmpeg -y -i /tmp/p.png -q:v 4 assets/preview.jpg
```

## Mic tuning

The "blow them out" button listens through the microphone for loud, sustained low-frequency sound (80–800 Hz), which is what blowing on a phone's mic produces. The settings live in `MIC_TUNING` in `js/mic.js`. They were measured on a Pixel 11 with `tools/mic-tune.html` on 14 Dec 2026:

| Sound | Level (0–1) |
|---|---|
| Quiet room, phone on a table | ~0.01 |
| Holding the phone, not talking | 0.20–0.26 |
| Talking normally | peaks 0.40–0.60 (99% under 0.58) |
| Blowing like at candles | 0.87–0.97, staying above 0.7 for ~1.4 s |

First tuned to `minLevel` 0.65 / `sustainMs` 200 / `msPerCandle` 150: in the real cake on the Pixel, 10 seconds of talking put nothing out, one blow put out 3 candles and a second puff the other 2. Then made 10% easier on request: `minLevel` **0.585** (talking peaked at 0.60 but never stayed above 0.585 for 180 ms in the recording), `sustainMs` **180**, `msPerCandle` **135**. If the room is noisy, the threshold rises to 2.5× the background (`factor`); if nobody manages to blow for 30 seconds (`timeoutMs`), the mic switches off and tapping is suggested.

To retune for another phone: serve the folder, open `/tools/mic-tune.html` on it (via `adb reverse` so it's `localhost`), press start, talk, blow, and watch where the bar lands relative to the black line.

## Credits

- Placeholder photos: see `assets/photos/CREDITS.md` (free Unsplash photos via Lorem Picsum).
- Placeholder song: a music-box "Happy Birthday to You" (public-domain melody), generated by `tools/make-placeholder-song.py`.
- Fonts: Reenie Beanie, Special Elite, Instrument Serif and DM Mono from Google Fonts.
