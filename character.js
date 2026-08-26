/**
 * ============================================================
 * 3D BOY AVATAR CONTROLLER
 * Uses the user's 3D cartoon boy character with:
 * - Natural responsive scaling (never breaks layout on scroll)
 * - Automatic realistic eye blinking every few seconds
 * - Gentle floating / breathing micro-animations
 * - Expression and mood shifts
 * ============================================================
 */

class BoyAvatar {
  constructor(containerId) {
    this.el = document.getElementById(containerId);
    if (!this.el) return;

    this.expression = 'idle';
    this.blinkTimer = null;
    this.isBlinking = false;

    this._render();
    this._startBlinking();
  }

  _render() {
    this.el.innerHTML = `
      <div class="avatar-wrapper" id="av-wrap">
        <div class="avatar-halo" id="av-halo"></div>
        <div class="avatar-img-box" id="av-img-box">
          <!-- 3D Boy image asset -->
          <img src="boy_bust.png" alt="Boy character" id="av-img" class="avatar-3d-img" draggable="false" />

          <!-- High-precision SVG blinking overlay mapped to eye coordinates -->
          <svg class="avatar-blink-svg" viewBox="0 0 412 397" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="skinLid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fedac2"/>
                <stop offset="60%" stop-color="#f8cca9"/>
                <stop offset="100%" stop-color="#f0bc94"/>
              </linearGradient>
            </defs>

            <!-- LEFT EYELID (Eye center: ~168, 84) -->
            <g id="av-lid-left" class="eyelid-group">
              <ellipse cx="168" cy="84" rx="17" ry="17" fill="url(#skinLid)" />
              <path d="M 151 84 Q 168 90 185 84" stroke="#7a4628" stroke-width="2.5" stroke-linecap="round" fill="none" />
            </g>

            <!-- RIGHT EYELID (Eye center: ~227, 82) -->
            <g id="av-lid-right" class="eyelid-group">
              <ellipse cx="227" cy="82" rx="17" ry="17" fill="url(#skinLid)" />
              <path d="M 210 82 Q 227 88 244 82" stroke="#7a4628" stroke-width="2.5" stroke-linecap="round" fill="none" />
            </g>
          </svg>
        </div>
      </div>
    `;
  }

  // ── BLINKING ENGINE ───────────────────────────────────────
  _startBlinking() {
    const triggerBlink = () => {
      // Blink duration ~160ms, with occasional double-blink
      this._doBlink();
      
      // Random interval between 2.2 and 4.2 seconds
      const nextDelay = 2200 + Math.random() * 2000;
      this.blinkTimer = setTimeout(triggerBlink, nextDelay);
    };

    // First blink after 1.5 seconds
    this.blinkTimer = setTimeout(triggerBlink, 1500);
  }

  _doBlink() {
    const wrap = document.getElementById('av-wrap');
    if (!wrap) return;

    wrap.classList.add('is-blinking');
    setTimeout(() => {
      wrap.classList.remove('is-blinking');
      
      // 20% chance of an immediate quick second blink (natural human behavior)
      if (Math.random() < 0.22) {
        setTimeout(() => {
          wrap.classList.add('is-blinking');
          setTimeout(() => wrap.classList.remove('is-blinking'), 140);
        }, 120);
      }
    }, 160);
  }

  // ── EXPRESSIONS ───────────────────────────────────────────
  setExpression(name) {
    this.expression = name;
    const wrap = document.getElementById('av-wrap');
    if (!wrap) return;

    // Reset modifier classes
    wrap.className = 'avatar-wrapper';
    wrap.classList.add(`expr-${name}`);

    // Dynamic reaction micro-animations
    if (name === 'nervous' || name === 'embarrassed') {
      wrap.style.animation = 'avatarTilt 0.8s ease-in-out';
      setTimeout(() => { wrap.style.animation = ''; }, 800);
    } else if (name === 'sincere' || name === 'warm') {
      wrap.style.animation = 'avatarNod 0.6s ease-in-out';
      setTimeout(() => { wrap.style.animation = ''; }, 600);
    }
  }

  // Compatibility helpers
  _stopWaving() {}
  _startWaving() {}

  show() {
    if (this.el) {
      this.el.classList.add('av-visible');
      this.el.style.display = 'flex';
    }
  }

  hide() {
    if (this.el) {
      this.el.classList.remove('av-visible');
      this.el.style.display = 'none';
    }
  }
}

window.BoyAvatar = BoyAvatar;
