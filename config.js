/**
 * ============================================================
 * CONFESSION WEBSITE — CONTENT CONFIGURATION
 * ============================================================
 * Edit ALL text here. Nothing is hardcoded elsewhere.
 * Change any line freely without breaking the website.
 * ============================================================
 */

const CONTENT = {

  // ── LOADING SCREEN ──────────────────────────────────────────
  loader: {
    line1: "Just a second…",
    line2: "I put a little effort into this. 😅",
  },

  // ── SCENE 1: OPENING ────────────────────────────────────────
  opening: {
    line1: "I could have just sent you a message…",
    line2: "…but I wanted to tell you this a little differently.",
    line3: "So, if you have a few minutes… stay till the end.",
    button: "Open ✨",
  },

  // ── SCENE 2: BOY INTRO ──────────────────────────────────────
  intro: {
    lines: [
      "Hi…",
      "I have something I've been meaning to tell you.",
      "And yes, I know making a whole website for this is probably a little unnecessary. 😂",
    ],
    buttonText: "What is it? →",
  },

  // ── SCENE 3: APPRECIATION ───────────────────────────────────
  appreciation: {
    heading: "Before I say it…",
    subheading: "There are a few things I wanted you to know.",
    cards: [
      {
        id: "card-1",
        icon: "💬",
        title: "The little conversations.",
        text: "Even our random conversations have genuinely made me happy. The kind of talks you don't plan but end up thinking about later.",
      },
      {
        id: "card-2",
        icon: "✨",
        title: "The unexpected moments.",
        text: "Sometimes it's the smallest interactions that stay in your mind. You're one of those.",
      },
      {
        id: "card-3",
        icon: "🙂",
        title: "Your genuine side.",
        text: "I like the moments when you let your real personality show. It's the part of you that's actually really interesting.",
      },
      {
        id: "card-4",
        icon: "💡",
        title: "The reason I'm here.",
        text: "Somewhere along the way, talking to you started meaning more to me than I expected. That's kind of what led to all of this.",
      },
    ],
    buttonText: "Keep going →",
  },

  // ── SCENE 4: PRE-CONFESSION BRIDGE ──────────────────────────
  bridge: {
    lines: [
      "Okay…",
      "Enough suspense.",
      "Here's the honest part.",
    ],
  },

  // ── SCENE 5: THE CONFESSION ──────────────────────────────────
  // Each item is one line / paragraph, revealed one at a time.
  confession: {
    lines: [
      { text: "Mujhe aapko kuch batana tha.", style: "normal" },
      { text: "Shayad ye pehli aur aakhri baar hai jab main kisi ladki ko directly ye bol raha hoon, but main bas apne mann ki baat honestly kehna chahta hoon.", style: "normal" },
      { text: "Actually, I like you.", style: "normal" },
      { text: "Mujhe nahi pata aap mujhe uss way mein dekhti ho ya nahi, aur honestly main aapse koi expectation bhi nahi rakh raha.", style: "normal" },
      { text: "Main bas chahta tha ki ye baat aapko bata doon, taaki mere mann mein ye baat na reh jaaye.", style: "normal" },
      { text: "Aapke saath jitni bhi baat hui, mujhe genuinely achha laga.", style: "normal" },
      { text: "Aur shayad agar aap apna genuine side mere saath thoda aur share karti, toh mujhe aur achha lagta.", style: "normal" },
      { text: "Whatever your answer is, it's completely okay. Main uski respect karunga.", style: "respect" },
      { text: "Aur haan… aaj mera birthday hai, toh socha apne birthday par ek honest confession hi kar deta hoon. 😅", style: "aside" },
      { text: "Bas itna hi kehna tha.", style: "closing" },
    ],
  },

  // ── SCENE 6: NO PRESSURE ────────────────────────────────────
  noPressure: {
    lines: [
      "You don't have to answer immediately.",
      "And you don't have to say anything just because I made this.",
      "I just wanted you to know.",
      "Whatever you feel, I'll respect it.",
    ],
    buttonText: "Take your time 🌷",
    afterButton: "That's all I wanted to say.",
  },

  // ── SCENE 7: ONE LAST THING ──────────────────────────────────
  onLastThing: {
    heading: "One last thing…",
    lines: [
      "Thank you for being a genuinely nice part of my life.",
      "Whatever happens after this, I'm glad I was honest.",
      "And yes… I really made an entire website just to say 'I like you.' 😂",
    ],
    buttonText: "To the end →",
  },

  // ── SCENE 8: FINAL ENDING ────────────────────────────────────
  ending: {
    lines: [
      "That's it.",
      "Thank you for staying till the end.",
      "Stay happy. Stay yourself. ✨",
      "— From someone who genuinely thinks you're special.",
    ],
    replayButton: "Replay ↻",
  },

};

// Make globally accessible
window.CONTENT = CONTENT;
