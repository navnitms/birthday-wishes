// Everything on the page that you'd want to change lives in this file.
// Edit the text between the quotes. Keep the commas and brackets as they are.
// Photo paths are relative to the project folder (put your photos in assets/photos/).

export const content = {
  // Your friend's name. It's shown in lowercase on the page ("for thalleee", "dear thalleee,").
  name: 'Thalleee',

  // The small typewriter line above the card.
  topLine: 'dec 16 • a small thing I made for you',

  // Until this moment (local time on your friend's phone) the page shows a countdown instead of the card.
  // Format 'YYYY-MM-DDTHH:MM:SS'. Use '' to show the card straight away.
  // You can always skip the countdown yourself by adding ?preview to the link.
  // Paused for now. To turn it back on: revealAt: '2026-12-16T00:00:00',
  revealAt: '',

  card: {
    // The photo taped to the front of the card. A square-ish photo works best.
    photo: 'assets/photos/cover.jpg',
    // A short description of that photo, read out by screen readers.
    photoAlt: 'a smiling selfie',
    // The handwritten line on the front of the card, shown exactly as written.
    // Leave it '' to show "for <name>" instead.
    frontText: 'For PannaT',
    // The orange date stamp in the photo's corner, film-camera style: 'YY MM DD.
    dateStamp: "'26 12 16",
    // The handwritten lines on the inside-left page of the card, one line per item.
    insideLeft: ['okay so', 'i made you', 'a thing...'],
  },

  memories: {
    // The small label above the heading ('' for none).
    label: '',
    // The big heading of the photo section.
    heading: 'the camera roll',
    // Small photos in the film strip. Add or remove items; the strip scrolls sideways if needed.
    strip: [
      { src: "assets/photos/strip-1.jpg", alt: "a white piano in a lavender field" },
      { src: "assets/photos/strip-2.jpg", alt: "standing at the rail of a boat at sea" },
      { src: "assets/photos/strip-3.jpg", alt: "holding a big bouquet of flowers" },
      { src: "assets/photos/strip-4.jpg", alt: "smiling with eyes closed, holding a drawing" },
    ],
    // The bigger polaroid photos, top to bottom. Each frame takes its photo's shape.
    // date: the orange stamp, like "'24 08 02" ('' for none). caption: the handwritten line under it.
    polaroids: [
      { src: "assets/photos/polaroid-1.jpg", alt: "two friends in caps taking a selfie", date: '', caption: "Girls tripppp!!" },
      { src: "assets/photos/polaroid-2.jpg", alt: "two friends in sarees", date: '', caption: "Kinfra Onam" },
      { src: "assets/photos/polaroid-3.jpg", alt: "two friends in a garden at night", date: '', caption: "Outing before the fly!" },
      { src: "assets/photos/polaroid-4.jpg", alt: "two friends smiling together indoors", date: '', caption: "Couple goals❤️" },
      { src: "assets/photos/polaroid-5.jpg", alt: "four friends standing together", date: '', caption: "Default gang for Onam!!" },
      { src: "assets/photos/polaroid-6.jpg", alt: "a group of friends outdoors", date: '', caption: "Poovar karakkam!!🚘" },
    ],
  },

  letter: {
    // The letter's own first line. Leave it '' to start with "dear <name>," instead.
    greeting: "Happy Birthday, Thalle! ❤️🫂",
    // Your message, one paragraph per item.
    paragraphs: [
      "I honestly don't know where to start. Sometimes I think about how coincidentally we met and how that one random friendship has become such an important part of my life.",
      "You know you're not just a friend to me. You're more like an elder sister whom I can approach for literally anything and everything. Be it when I'm having a bad day, when I'm confused about something, when I have a problem to solve or even when something really good happens, you're always one call or message away. I know I can just come to you and tell you whatever is going on in my mind. And somehow, you always have something to say, some solution or some advice that makes things better🥹",
      "One thing I really want you to know is how much you've influenced me. You've always been that person who keeps motivating me to do better, learn more, grow and never settle for less. I genuinely don't think I would have pushed myself to switch jobs and explore better opportunities the way I did if you hadn't constantly motivated me. You kept reminding me that I was capable of much more, and I'm really grateful to have someone who pushes me to become a better version of myself.",
      "And of course, my personal, unpaid beauty consultant! 😂 I don't think I have ever bought a skincare product or any beauty-related thing without consulting you first. Every single time, I know you'll do your research, compare things and give me your expert opinion. 😂 And I love how we both are equally particular about keeping things pretty and aesthetic. It's such a small thing, but I love having someone who gets these little things just like I do.",
      "I also love how we never miss sharing our life updates. Literally everything, from the biggest decisions in life to the most random little things, has to be shared. Even with you being in Canada for the past two years, I never really feel like you're that far away. You're still such a constant part of my everyday life.",
      "And it's not just you, it's you and Aadi. Both of you have become such a family to me. Our little gang of four, you, Kadappuram, Vivek and me, is something I'll always cherish. I genuinely miss having you around, but I'm so happy that distance hasn't changed what we share.",
      "I don't know if I tell you this enough, but I'm genuinely so lucky to have you in my life. Thank you for being my support system, for listening to all my nonsense, for correcting me when needed, for pushing me when I'm not pushing myself enough and for being there through all the little and big things.",
      "On your birthday, I just wish that life gives you back all the happiness and goodness that you bring into other people's lives. I hope you achieve everything you wish for, keep growing, keep smiling and always have reasons to be happy.",
      "And yes, even though you're one year older, you'll always be my birthday twin! 😂❤️",
      "Love you so much, Thallee. Wouldn't trade this bond for anything. ❤️",
    ],
    // A line just above your handwritten name. Leave it '' for none.
    closing: "With truckloads of ❤️",
    // Your name, handwritten at the end of the letter ("~AmmaB") and in the cake's closing line.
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
