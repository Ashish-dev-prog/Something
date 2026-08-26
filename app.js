/**
 * ============================================================
 * MAIN APP — SCENE STATE MACHINE
 * ============================================================
 * Manages: 8 scenes, typewriter engine, card interactions,
 * cursor glow, touch ripple, progress dots, keyboard nav.
 * ============================================================
 */

// ─── Wait for DOM ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const app = new ConfessionApp();
  window._app = app;
});

// ─── TYPEWRITER ENGINE ───────────────────────────────────────
class TypewriterEngine {
  constructor() {
    this._timers = [];
    this._running = false;
  }

  write(el, text, speed = 28, onDone = null) {
    if (!el) return;
    this.stop();
    el.innerHTML = '';
    this._running = true;
    let i = 0;

    // Click anywhere on element to skip
    const skip = () => {
      this.stop();
      el.innerHTML = text.replace(/\n/g, '<br>');
      if (onDone) onDone();
      el.removeEventListener('click', skip);
      el.style.cursor = '';
    };
    el.style.cursor = 'pointer';
    el.addEventListener('click', skip, { once: true });

    const tick = () => {
      if (!this._running) return;
      if (i >= text.length) {
        this._running = false;
        el.removeEventListener('click', skip);
        el.style.cursor = '';
        if (onDone) onDone();
        return;
      }
      const ch = text[i];
      el.innerHTML += ch === '\n' ? '<br>' : ch;
      if (i % 4 === 0 && window.audioEngine) window.audioEngine.playTypeBlip();
      i++;
      const delay = '.?!…'.includes(ch) ? speed * 6 : speed;
      this._timers.push(setTimeout(tick, delay));
    };
    tick();
  }

  stop() {
    this._timers.forEach(clearTimeout);
    this._timers = [];
    this._running = false;
  }
}

// ─── CURSOR GLOW (desktop only) ──────────────────────────────
class CursorGlow {
  constructor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    this.el = document.createElement('div');
    this.el.id = 'cursor-glow';
    document.body.appendChild(this.el);
    this.x = 0; this.y = 0;
    this.tx = 0; this.ty = 0;

    window.addEventListener('mousemove', e => {
      this.tx = e.clientX; this.ty = e.clientY;
    });

    const move = () => {
      this.x += (this.tx - this.x) * 0.12;
      this.y += (this.ty - this.y) * 0.12;
      this.el.style.transform = `translate(${this.x - 14}px, ${this.y - 14}px)`;
      requestAnimationFrame(move);
    };
    move();
  }
}

// ─── TOUCH RIPPLE (mobile) ───────────────────────────────────
class TouchRipple {
  constructor() {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    document.addEventListener('touchstart', e => {
      const t = e.touches[0];
      const r = document.createElement('div');
      r.className = 'touch-ripple';
      r.style.left = t.clientX + 'px';
      r.style.top = t.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 700);
    }, { passive: true });
  }
}

// ─── MAIN APP ────────────────────────────────────────────────
class ConfessionApp {
  constructor() {
    this.currentScene = -1; // -1 = loader
    this.bg = null;
    this.avatar = null;
    this.tw = new TypewriterEngine();
    this.C = window.CONTENT;

    // Init subsystems
    new CursorGlow();
    new TouchRipple();
    this._initBg();
    this._initAvatar();
    this._buildProgressDots();
    this._showLoader();
    this._setupKeyboard();
    this._setupMusicBtn();
  }

  // ── INIT BACKGROUND ─────────────────────────────────────
  _initBg() {
    try {
      if (window.SceneBackground) {
        this.bg = new window.SceneBackground();
      }
    } catch(e) { console.warn('BG init failed:', e); }
  }

  // ── INIT AVATAR ─────────────────────────────────────────
  _initAvatar() {
    try { this.avatar = new window.BoyAvatar('avatar-container'); }
    catch(e) { console.warn('Avatar init failed:', e); }
  }

  // ── PROGRESS DOTS ───────────────────────────────────────
  _buildProgressDots() {
    const wrap = document.getElementById('progress-dots');
    if (!wrap) return;
    wrap.innerHTML = '';
    // 8 main scenes (0=loader hidden, 1–8 shown as 8 dots)
    for (let i = 1; i <= 8; i++) {
      const d = document.createElement('button');
      d.className = 'progress-dot';
      d.setAttribute('aria-label', `Scene ${i}`);
      d.dataset.scene = i;
      wrap.appendChild(d);
    }
  }

  _updateDots(sceneIndex) {
    document.querySelectorAll('.progress-dot').forEach(d => {
      const s = +d.dataset.scene;
      d.classList.toggle('active', s === sceneIndex);
      d.classList.toggle('done', s < sceneIndex);
    });
  }

  // ── KEYBOARD NAV ────────────────────────────────────────
  _setupKeyboard() {
    document.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        const btn = document.querySelector('.scene-visible .scene-cta');
        if (btn && !btn.disabled && btn.style.visibility !== 'hidden') btn.click();
      }
    });
  }

  // ── MUSIC BUTTON ────────────────────────────────────────
  _setupMusicBtn() {
    const btn = document.getElementById('music-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const muted = window.audioEngine.toggleMute();
      btn.textContent = muted ? '🔇' : '🎵';
      btn.classList.toggle('muted', muted);
    });
  }

  // ── SCENE TRANSITION ────────────────────────────────────
  async goTo(sceneIndex) {
    if (sceneIndex === this.currentScene) return;

    // Fade out current scene
    const prev = document.querySelector('.scene-visible');
    if (prev) {
      prev.classList.add('scene-exit');
      await this._wait(380);
      prev.classList.remove('scene-visible', 'scene-exit');
    }

    this.currentScene = sceneIndex;
    this._updateDots(sceneIndex);
    if (this.bg) this.bg.setTheme(sceneIndex);
    if (window.audioEngine) window.audioEngine.setSceneMood(sceneIndex);

    // Bring in new scene
    const next = document.getElementById(`scene-${sceneIndex}`);
    if (!next) return;
    next.classList.add('scene-visible');

    // SFX
    if (sceneIndex > 0 && window.audioEngine) window.audioEngine.playSceneTransition();

    // Per-scene logic
    const handlers = {
      0: () => this._showLoader(),
      1: () => this._renderOpening(),
      2: () => this._renderIntro(),
      3: () => this._renderAppreciation(),
      4: () => this._renderBridge(),
      5: () => this._renderConfession(),
      6: () => this._renderNoPressure(),
      7: () => this._renderOnLastThing(),
      8: () => this._renderEnding(),
    };
    if (handlers[sceneIndex]) handlers[sceneIndex]();
  }

  _wait(ms) { return new Promise(r => setTimeout(r, ms)); }

  // ════════════════════════════════════════════════════════
  // SCENE 0: LOADER
  // ════════════════════════════════════════════════════════
  _showLoader() {
    this.currentScene = 0;
    if (this.bg) this.bg.setTheme(0);
    const el = document.getElementById('scene-0');
    if (el) el.classList.add('scene-visible');

    // Simulate asset load time then transition to opening
    const line1 = el.querySelector('.loader-line1');
    const line2 = el.querySelector('.loader-line2');

    if (line1) line1.textContent = this.C.loader.line1;
    if (line2) {
      setTimeout(() => {
        line2.textContent = this.C.loader.line2;
        line2.style.opacity = '1';
      }, 1100);
    }

    // After 2.6s, move to opening
    setTimeout(() => this.goTo(1), 2600);
  }

  // ════════════════════════════════════════════════════════
  // SCENE 1: OPENING
  // ════════════════════════════════════════════════════════
  _renderOpening() {
    const C = this.C.opening;
    this._setLines('opening', [C.line1, C.line2, C.line3]);
    document.getElementById('opening-btn').textContent = C.button;

    // Envelope animation
    const env = document.getElementById('envelope');
    if (env) {
      env.classList.remove('opened');
      // Pulse glow
      env.style.animation = 'none';
      setTimeout(() => { if (env) env.style.animation = ''; }, 10);
    }

    // Lines appear one by one
    const lines = document.querySelectorAll('#scene-1 .opening-line');
    lines.forEach((l, i) => {
      l.style.opacity = '0';
      l.style.transform = 'translateY(16px)';
      setTimeout(() => {
        l.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        l.style.opacity = '1';
        l.style.transform = 'translateY(0)';
      }, 400 + i * 600);
    });

    // Show button after lines
    const btn = document.getElementById('opening-btn');
    if (btn) {
      btn.style.opacity = '0';
      setTimeout(() => {
        btn.style.transition = 'opacity 0.6s ease';
        btn.style.opacity = '1';
      }, 400 + lines.length * 600 + 300);
    }

    document.getElementById('opening-btn').onclick = () => {
      window.audioEngine.start();
      window.audioEngine.playEnvelopeOpen();
      const env2 = document.getElementById('envelope');
      if (env2) env2.classList.add('opened');
      setTimeout(() => this.goTo(2), 700);
    };

    // Hide avatar
    if (this.avatar) this.avatar.hide();
    const navBar = document.getElementById('top-nav');
    if (navBar) navBar.style.opacity = '0';
  }

  _setLines(prefix, texts) {
    texts.forEach((t, i) => {
      const el = document.getElementById(`${prefix}-line${i + 1}`);
      if (el) el.textContent = t;
    });
  }

  // ════════════════════════════════════════════════════════
  // SCENE 2: INTRO
  // ════════════════════════════════════════════════════════
  _renderIntro() {
    this._showNav();
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('idle');
    }
    const lines = this.C.intro.lines;
    const dialogue = document.getElementById('intro-dialogue');
    if (!dialogue) return;
    dialogue.innerHTML = '';

    let delay = 400;
    lines.forEach((text, i) => {
      setTimeout(() => {
        const p = document.createElement('p');
        p.className = 'dialogue-line';
        p.textContent = text;
        p.style.opacity = '0';
        p.style.transform = 'translateY(12px)';
        dialogue.appendChild(p);
        setTimeout(() => {
          p.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
          p.style.opacity = '1';
          p.style.transform = 'translateY(0)';
          if (i === 2 && this.avatar) this.avatar.setExpression('embarrassed');
        }, 80);
      }, delay);
      delay += text.length * 38 + 500;
    });

    const btn = document.getElementById('intro-btn');
    if (btn) {
      btn.textContent = this.C.intro.buttonText;
      btn.style.opacity = '0';
      setTimeout(() => {
        btn.style.transition = 'opacity 0.5s ease';
        btn.style.opacity = '1';
      }, delay + 200);
      btn.onclick = () => { window.audioEngine.playClick(); this.goTo(3); };
    }
  }

  // ════════════════════════════════════════════════════════
  // SCENE 3: APPRECIATION
  // ════════════════════════════════════════════════════════
  _renderAppreciation() {
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('warm');
      this.avatar._stopWaving();
    }

    document.getElementById('appr-heading').textContent = this.C.appreciation.heading;
    document.getElementById('appr-sub').textContent = this.C.appreciation.subheading;

    const grid = document.getElementById('appr-cards');
    if (!grid) return;
    grid.innerHTML = '';
    this.C.appreciation.cards.forEach((card, idx) => {
      const el = document.createElement('button');
      el.className = 'appr-card glass-card';
      el.setAttribute('aria-label', card.title);
      el.style.animationDelay = `${idx * 0.12}s`;
      el.innerHTML = `
        <span class="card-icon">${card.icon}</span>
        <h3 class="card-title">${card.title}</h3>
        <p class="card-text">${card.text}</p>
      `;
      el.addEventListener('click', () => this._onCardClick(el, idx));
      grid.appendChild(el);
    });

    const btn = document.getElementById('appr-btn');
    if (btn) {
      btn.textContent = this.C.appreciation.buttonText;
      btn.onclick = () => { window.audioEngine.playClick(); this.goTo(4); };
    }

    // Card 3D tilt
    this._initCardTilt();
  }

  _initCardTilt() {
    document.querySelectorAll('.appr-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 16;
        const y = ((e.clientY - r.top) / r.height - 0.5) * -16;
        card.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${y}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  _onCardClick(el, idx) {
    window.audioEngine.playCardOpen();
    el.classList.toggle('expanded');
    // Avatar reacts
    const reactions = ['warm', 'thoughtful', 'warm', 'sincere'];
    if (this.avatar) this.avatar.setExpression(reactions[idx] || 'warm');
    // Particle burst from card position
    this._burstParticles(el);
  }

  _burstParticles(fromEl) {
    const r = fromEl.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (let i = 0; i < 8; i++) {
      const dot = document.createElement('div');
      dot.className = 'burst-dot';
      const angle = (i / 8) * Math.PI * 2;
      const dist = 35 + Math.random() * 30;
      dot.style.left = cx + 'px';
      dot.style.top = cy + 'px';
      dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      dot.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 800);
    }
  }

  // ════════════════════════════════════════════════════════
  // SCENE 4: PRE-CONFESSION BRIDGE
  // ════════════════════════════════════════════════════════
  _renderBridge() {
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('nervous');
    }

    const lines = this.C.bridge.lines;
    const container = document.getElementById('bridge-lines');
    if (!container) return;
    container.innerHTML = '';

    let delay = 500;
    lines.forEach((text, i) => {
      const p = document.createElement('p');
      p.className = 'bridge-line';
      p.textContent = text;
      p.style.opacity = '0';
      container.appendChild(p);
      setTimeout(() => {
        p.style.transition = 'opacity 0.8s ease';
        p.style.opacity = '1';
        if (i === lines.length - 1) {
          // Auto-advance to confession after final line
          setTimeout(() => this.goTo(5), 1600);
        }
      }, delay);
      delay += 1100;
    });
  }

  // ════════════════════════════════════════════════════════
  // SCENE 5: CONFESSION
  // ════════════════════════════════════════════════════════
  _renderConfession() {
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('nervous');
      this.avatar._stopWaving();
    }

    const container = document.getElementById('confession-lines');
    if (!container) return;
    container.innerHTML = '';

    const lines = this.C.confession.lines;
    let currentLine = 0;
    const btn = document.getElementById('confession-btn');
    if (btn) btn.style.visibility = 'hidden';

    const revealNext = () => {
      if (currentLine >= lines.length) {
        // All lines shown
        if (this.avatar) this.avatar.setExpression('sincere');
        if (btn) {
          btn.style.visibility = 'visible';
          btn.style.opacity = '0';
          btn.style.transition = 'opacity 0.6s ease';
          setTimeout(() => { if(btn) btn.style.opacity = '1'; }, 100);
          btn.onclick = () => { window.audioEngine.playClick(); this.goTo(6); };
        }
        return;
      }

      const lineData = lines[currentLine];
      const p = document.createElement('div');
      p.className = `confession-line style-${lineData.style}`;
      p.textContent = lineData.text;
      p.style.opacity = '0';
      p.style.transform = 'translateY(10px)';
      container.appendChild(p);

      // Scroll into view
      p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      setTimeout(() => {
        p.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        p.style.opacity = '1';
        p.style.transform = 'translateY(0)';

        // Special handling for highlight line
        if (lineData.style === 'highlight') {
          window.audioEngine.playHighlightReveal();
          if (this.avatar) this.avatar.setExpression('sincere');
        }
        if (lineData.style === 'aside' && this.avatar) {
          this.avatar.setExpression('embarrassed');
        }
        if (lineData.style === 'respect' && this.avatar) {
          this.avatar.setExpression('calm');
        }

        currentLine++;
        const nextDelay = lineData.style === 'highlight' ? 2200 :
                          lineData.style === 'closing' ? 1800 : 1100;
        setTimeout(revealNext, nextDelay);
      }, 300);
    };

    // Small pause before first line
    setTimeout(revealNext, 600);
  }

  // ════════════════════════════════════════════════════════
  // SCENE 6: NO PRESSURE
  // ════════════════════════════════════════════════════════
  _renderNoPressure() {
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('calm');
    }

    const lines = this.C.noPressure.lines;
    const container = document.getElementById('np-lines');
    if (!container) return;
    container.innerHTML = '';

    let delay = 600;
    lines.forEach((text, i) => {
      const p = document.createElement('p');
      p.className = 'np-line';
      p.textContent = text;
      p.style.opacity = '0';
      p.style.transform = 'translateY(12px)';
      container.appendChild(p);
      setTimeout(() => {
        p.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        p.style.opacity = '1';
        p.style.transform = 'translateY(0)';
      }, delay + i * 700);
    });

    const btn = document.getElementById('np-btn');
    if (btn) {
      btn.textContent = this.C.noPressure.buttonText;
      btn.style.opacity = '0';
      setTimeout(() => {
        btn.style.transition = 'opacity 0.6s ease';
        btn.style.opacity = '1';
      }, delay + lines.length * 700 + 400);
      btn.onclick = () => {
        window.audioEngine.playClick();
        // Show after-button message briefly
        const afterEl = document.getElementById('np-after');
        if (afterEl) {
          afterEl.textContent = this.C.noPressure.afterButton;
          afterEl.style.opacity = '1';
          afterEl.style.visibility = 'visible';
        }
        setTimeout(() => this.goTo(7), 1400);
      };
    }
  }

  // ════════════════════════════════════════════════════════
  // SCENE 7: ONE LAST THING
  // ════════════════════════════════════════════════════════
  _renderOnLastThing() {
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('thoughtful');
    }

    document.getElementById('olt-heading').textContent = this.C.onLastThing.heading;

    const lines = this.C.onLastThing.lines;
    const container = document.getElementById('olt-lines');
    if (!container) return;
    container.innerHTML = '';

    let delay = 600;
    lines.forEach((text, i) => {
      const p = document.createElement('p');
      p.className = 'olt-line';
      p.textContent = text;
      p.style.opacity = '0';
      container.appendChild(p);
      setTimeout(() => {
        p.style.transition = 'opacity 0.8s ease';
        p.style.opacity = '1';
        if (i === 2 && this.avatar) this.avatar.setExpression('embarrassed');
      }, delay + i * 900);
    });

    const btn = document.getElementById('olt-btn');
    if (btn) {
      btn.textContent = this.C.onLastThing.buttonText;
      btn.style.opacity = '0';
      setTimeout(() => {
        btn.style.transition = 'opacity 0.6s ease';
        btn.style.opacity = '1';
      }, delay + lines.length * 900 + 400);
      btn.onclick = () => { window.audioEngine.playClick(); this.goTo(8); };
    }
  }

  // ════════════════════════════════════════════════════════
  // SCENE 8: ENDING
  // ════════════════════════════════════════════════════════
  _renderEnding() {
    if (this.avatar) {
      this.avatar.show();
      this.avatar.setExpression('ending');
    }

    const lines = this.C.ending.lines;
    const container = document.getElementById('ending-lines');
    if (!container) return;
    container.innerHTML = '';

    let delay = 500;
    lines.forEach((text, i) => {
      const p = document.createElement('p');
      p.className = `ending-line ${i === 3 ? 'ending-sig' : ''}`;
      p.textContent = text;
      p.style.opacity = '0';
      p.style.transform = 'translateY(14px)';
      container.appendChild(p);
      setTimeout(() => {
        p.style.transition = 'opacity 0.9s ease, transform 0.9s ease';
        p.style.opacity = '1';
        p.style.transform = 'translateY(0)';
      }, delay + i * 900);
    });

    const replayBtn = document.getElementById('replay-btn');
    if (replayBtn) {
      replayBtn.textContent = this.C.ending.replayButton;
      replayBtn.style.opacity = '0';
      setTimeout(() => {
        replayBtn.style.transition = 'opacity 0.6s ease';
        replayBtn.style.opacity = '1';
      }, delay + lines.length * 900 + 500);
      replayBtn.onclick = () => {
        window.audioEngine.playClick();
        // Reset and replay
        document.querySelectorAll('.scene').forEach(s => {
          s.classList.remove('scene-visible', 'scene-exit');
        });
        this.currentScene = -1;
        this.goTo(1);
      };
    }
  }

  // ── SHOW NAV ─────────────────────────────────────────────
  _showNav() {
    const nav = document.getElementById('top-nav');
    if (nav) {
      nav.style.transition = 'opacity 0.6s ease';
      nav.style.opacity = '1';
    }
  }
}
