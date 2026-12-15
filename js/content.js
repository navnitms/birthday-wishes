// Everything on the page that you'd want to change lives in this file.
// Edit the text between the quotes. Keep the commas and brackets as they are.
// Photo paths are relative to the project folder (put your photos in assets/photos/).

export const content = {
  // Your friend's name. It's shown in lowercase on the page ("for thalleee", "dear thalleee,").
  name: 'Thalleee',

  // The small typewriter line above the card.
  topLine: 'dec 16 · a small thing i made you',

  // Until this moment (local time on your friend's phone) the page shows a countdown instead of the card.
  // Format 'YYYY-MM-DDTHH:MM:SS'. Use '' to show the card straight away.
  // You can always skip the countdown yourself by adding ?preview to the link.
  // Paused for now. To turn it back on: revealAt: '2026-12-16T00:00:00',
  revealAt: '',

  card: {
    // The photo taped to the front of the card. A square-ish photo works best.
    photo: 'assets/photos/cover.jpg',
    // A short description of that photo, read out by screen readers.
    photoAlt: 'Thalleee in sunglasses, holding wildflowers',
    // The orange date stamp in the photo's corner, film-camera style: 'YY MM DD.
    dateStamp: "'24 12 16",
    // The handwritten lines on the inside-left page of the card, one line per item.
    insideLeft: ['okay so', 'i made you', 'a thing...'],
  },

  memories: {
    // The small label above the heading.
    label: 'roll 01 / 36',
    // The big heading of the photo section.
    heading: 'the camera roll',
    // Small photos in the film strip. Add or remove items; the strip scrolls sideways if needed.
    strip: [
      { src: 'assets/photos/strip-1.jpg', alt: 'friends jumping into a pool at sunset' },
      { src: 'assets/photos/strip-2.jpg', alt: 'a cup of coffee on a red table' },
      { src: 'assets/photos/strip-3.jpg', alt: 'yellow trams on an old street' },
      { src: 'assets/photos/strip-4.jpg', alt: 'a hot air balloon against the sky' },
      { src: 'assets/photos/strip-5.jpg', alt: 'walking through a busy market street' },
    ],
    // The bigger polaroid photos. Each has a date stamp and a short handwritten caption.
    polaroids: [
      { src: 'assets/photos/polaroid-1.jpg', alt: 'a rocky beach with waves', date: "'23 08 02", caption: 'goa, 2023' },
      { src: 'assets/photos/polaroid-2.jpg', alt: 'a crowded café counter', date: "'24 01 14", caption: 'that long chai break' },
      { src: 'assets/photos/polaroid-3.jpg', alt: 'a sparkler glowing in the dark', date: "'24 11 01", caption: 'that diwali, sparklers' },
      { src: 'assets/photos/polaroid-4.jpg', alt: 'paddling a canoe on a lake', date: "'24 10 05", caption: 'sunday, no plans' },
      { src: 'assets/photos/polaroid-5.jpg', alt: 'sunset over a field of tall grass', date: "'25 03 22", caption: 'golden hour, again' },
      { src: 'assets/photos/polaroid-6.jpg', alt: 'looking out over the sea', date: "'25 06 09", caption: 'the long way home' },
    ],
  },

  letter: {
    // Your message, one paragraph per item. "dear thalleee," is added above it automatically.
    // These are placeholders: replace them with your own words.
    paragraphs: [
      "okay, so i'm not great at saying this kind of thing out loud, so i made you a small website instead. very normal behaviour, i know.",
      'i still think about goa: you somehow found the one café that was still open at 2am, and then fell asleep in the cab before we had even left the street.',
      'and that never-ending chai break, when we were meant to be working and instead solved nothing at all but laughed the whole time. easily one of the best bits of this year.',
      "so, happy birthday. i hope this year is kind to you, that the plans you're excited about actually happen, and that there's plenty of good food, good people and long weekends along the way.",
    ],
    // Your name, written as the handwritten sign-off at the end of the letter.
    signOff: 'AmmaB',
  },

  cake: {
    // How many candles are on the cake (1 to 12).
    candles: 5,
    // The handwritten line that appears once every candle is out.
    finalLine: 'make a wish ✶',
  },

  song: {
    // The music file that plays once the card is opened. Put your own in assets/music/.
    src: 'assets/music/placeholder.mp3',
    // Optional, not shown anywhere for now.
    title: '',
    artist: '',
  },
};
