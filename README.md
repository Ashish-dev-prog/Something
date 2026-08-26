# ✨ Interactive Confession & Appreciation Website

A premium, emotional, interactive confession website with a 3D animated character, ambient sound design, WebGL Three.js background, and fluid glassmorphic UI.

---

## 🌟 Features

- **7-Scene Narrative Journey**:
  1. **Opening Screen**: Interactive glowing 3D envelope with a wax seal.
  2. **3D Character Intro**: Animated cute girl character (waving, breathing, blinking, smiling, and eye tracking).
  3. **Little Appreciation**: 4 interactive 3D-tilt glassmorphic appreciation cards.
  4. **The Confession**: Sincere, honest Hindi/English confession with spotlight lighting and glowing fairy jar.
  5. **No Pressure**: Genuine, peaceful reassurance with respect badges.
  6. **One Last Thing**: Character comes closer with a warm birthday touch and gratitude.
  7. **Beautiful Ending**: Moonlit starry sky with floating sky lanterns, peaceful quotes, and sparkle reaction buttons.

- **Audio Engine (Web Audio API)**:
  - Procedurally generated soothing lofi piano and ambient harmonic pads.
  - Interactive sound effects (letter open chime, typewriter blips, heart pulse, reaction sparkles).
  - Mute/Unmute toggle (`🔊 / 🔇`) with browser autoplay policy compliance.

- **Three.js WebGL Dynamic Background**:
  - Fluttering 3D Sakura/rose petals with 3D rotation & wind physics.
  - Glowing bokeh & sparkle particles.
  - Floating sky lanterns with inner light emission.
  - Interactive mouse/touch camera parallax.

- **Fully Configurable (`config.js`)**:
  - All headings, paragraphs, cards, birthday touch, names, and dialogues are in one clean configuration file.

---

## 🛠️ How to Customize

Open `config.js` and modify any text or settings:

```javascript
const CONFIG = {
  meta: {
    title: "Something I've been meaning to tell you...",
    recipientName: "You",
    senderName: "Someone special",
    isBirthdayConfession: true
  },
  // Customize any scene's text, cards, or dialogue here!
};
```

---

## 🚀 How to Run Locally

1. Open a terminal in this folder.
2. Run any local web server:
   ```bash
   python -m http.server 8080
   ```
3. Open your browser at `http://localhost:8080` (or double click `index.html`).
