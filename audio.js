/**
 * ============================================================
 * WEB AUDIO API — LOUDER, LESS ROMANTIC
 * Light, neutral background music. Simple G major / C major
 * pentatonic — not emotional/dramatic, just pleasant & calm.
 * All volumes boosted significantly.
 * ============================================================
 */

class AudioEngine {
  constructor() {
    this.ctx        = null;
    this.masterGain = null;
    this.musicGain  = null;
    this.sfxGain    = null;
    this.isMuted    = false;
    this.isStarted  = false;
    this.chordIdx   = 0;
    this.chordTimer = null;

    // G Major pentatonic — bright, neutral, not dramatic
    // G3=196, A3=220, B3=246.94, D4=293.66, E4=329.63, G4=392
    this.chords = [
      [196.00, 246.94, 293.66, 392.00],       // Gmaj
      [220.00, 277.18, 329.63, 440.00],       // Amaj
      [246.94, 293.66, 369.99, 493.88],       // Bm
      [261.63, 329.63, 392.00, 523.25],       // Cmaj
      [196.00, 261.63, 329.63, 392.00],       // G-C blend
      [220.00, 293.66, 369.99, 440.00],       // Am
    ];
  }

  _ctx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Music bus — louder than before
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.55, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      // SFX bus
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  // ── Start music after first user click ───────────────────
  start() {
    if (this.isStarted) return;
    this.isStarted = true;
    const ctx = this._ctx();
    if (!ctx) return;

    // Fade in master
    this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + 2.2);

    this._startPad();
    this._scheduleChord();
  }

  // ── Mute toggle ──────────────────────────────────────────
  toggleMute() {
    this._ctx();
    this.isMuted = !this.isMuted;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0.0 : 1.0, this.ctx.currentTime, 0.12
      );
    }
    return this.isMuted;
  }

  // ── Scene mood (slightly adjust music volume) ─────────────
  setSceneMood(idx) {
    if (!this.musicGain || !this.ctx) return;
    const vols = [0.55, 0.58, 0.55, 0.52, 0.42, 0.38, 0.48, 0.50, 0.55];
    const v = vols[idx] ?? 0.5;
    this.musicGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.8);
  }

  // ── SFX ──────────────────────────────────────────────────

  playEnvelopeOpen() {
    this._arp([523.25, 659.25, 784, 1046.5], 0.07, 0.9, 0.045);
  }

  playClick() {
    this._tone(880, 'sine', 0.08, 0, 0.12);
  }

  playCardOpen() {
    this._arp([392, 494, 587, 740], 0.06, 0.8, 0.055);
  }

  playSceneTransition() {
    this._arp([261.63, 329.63, 392, 523.25], 0.07, 1.2, 0.06);
  }

  playHighlightReveal() {
    this._arp([523.25, 659.25, 880, 1046.5], 0.06, 1.6, 0.055);
  }

  playTypeBlip() {
    const ctx = this._ctx();
    if (!ctx || this.isMuted) return;
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(550 + Math.random() * 180, ctx.currentTime);
    gain.gain.setValueAtTime(0.014, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045);
    osc.connect(gain); gain.connect(this.sfxGain);
    osc.start(); osc.stop(ctx.currentTime + 0.06);
  }

  // ── Ambient pad ──────────────────────────────────────────
  _startPad() {
    const ctx = this.ctx;
    [196, 246.94, 293.66, 392].forEach((freq, i) => {
      const osc  = ctx.createOscillator();
      const filt = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.detune.setValueAtTime((i - 1.5) * 6, ctx.currentTime);
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(450, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 3.5);
      osc.connect(filt); filt.connect(gain); gain.connect(this.musicGain);
      osc.start();
    });
  }

  // ── Chord strum ──────────────────────────────────────────
  _scheduleChord() {
    if (!this.isStarted || !this.ctx) return;
    const chord = this.chords[this.chordIdx % this.chords.length];
    this.chordIdx++;
    const now = this.ctx.currentTime;
    chord.forEach((f, i) => this._pianoNote(f, now + i * 0.09, 3.2));
    // Occasional high sparkle
    if (Math.random() > 0.5) {
      const hi = chord[chord.length - 1] * 2;
      setTimeout(() => {
        if (this.ctx) this._pianoNote(hi, this.ctx.currentTime + 0.4, 1.6, 0.028);
      }, 800);
    }
    this.chordTimer = setTimeout(
      () => this._scheduleChord(),
      3800 + Math.random() * 1100
    );
  }

  // ── Single piano note ────────────────────────────────────
  _pianoNote(freq, at, dur = 3, peak = 0.09) {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc  = ctx.createOscillator();
    const sub  = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, at);
    sub.type = 'sine';     sub.frequency.setValueAtTime(freq * 0.5, at);
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(1100, at);
    filt.frequency.exponentialRampToValueAtTime(280, at + dur);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(filt); sub.connect(filt); filt.connect(gain); gain.connect(this.musicGain);
    osc.start(at); sub.start(at);
    osc.stop(at + dur + 0.1); sub.stop(at + dur + 0.1);
  }

  // ── Tone helper ──────────────────────────────────────────
  _tone(freq, type, peak, startOffset, dur) {
    const ctx = this._ctx();
    if (!ctx || this.isMuted) return;
    const t = ctx.currentTime + startOffset;
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(peak, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(this.sfxGain);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  // ── Arp helper ───────────────────────────────────────────
  _arp(freqs, step, dur, peak) {
    const ctx = this._ctx();
    if (!ctx || this.isMuted) return;
    freqs.forEach((f, i) => this._tone(f, 'sine', peak, i * step, dur));
  }
}

window.audioEngine = new AudioEngine();
