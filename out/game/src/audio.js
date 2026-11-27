// audio.js — all sound is synthesised with WebAudio. No audio files, no network.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Must be called from a user gesture at least once; safe to call any time.
  ensure() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } catch { /* sound stays off; the game still plays */ }
  }

  toggleMute() { this.muted = !this.muted; return this.muted; }

  tone(freq, dur, type = 'sine', vol = 0.16, when = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch { /* ignore */ }
  }

  noise(dur, vol = 0.12, when = 0) {
    if (!this.ctx || this.muted) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.buffer = buf;
      src.connect(gain).connect(this.ctx.destination);
      src.start(t0);
    } catch { /* ignore */ }
  }

  gobble() { // Pip's happy gobble: three quick descending blips
    this.tone(520, 0.09, 'square', 0.10);
    this.tone(430, 0.09, 'square', 0.10, 0.09);
    this.tone(340, 0.16, 'square', 0.12, 0.18, 220);
  }
  pickup() { this.tone(880, 0.08, 'sine', 0.14); this.tone(1320, 0.12, 'sine', 0.12, 0.07); }
  dash() { this.noise(0.22, 0.16); this.tone(300, 0.2, 'sawtooth', 0.07, 0, 900); }
  hurt() { this.tone(220, 0.25, 'sawtooth', 0.16, 0, 70); this.noise(0.15, 0.12); }
  spotted() { this.tone(180, 0.12, 'square', 0.14, 0, 520); this.tone(520, 0.1, 'square', 0.12, 0.12); }
  stageClear() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.15, i * 0.11)); }
  escapeFanfare() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.15, i * 0.13)); }
  caughtSting() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.13, i * 0.16)); }
  click() { this.tone(660, 0.06, 'sine', 0.10); }

  // A tiny cheerful loop: banjo-ish plucks over a walking bass, Thanksgiving-hoedown style.
  startMusic() {
    if (this.musicTimer || !this.ctx) return;
    const melody = [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 523, 659, 587, 523];
    const bass = [131, 131, 196, 165, 175, 196, 165, 131];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const m = melody[this.musicStep % melody.length];
      const b = bass[Math.floor(this.musicStep / 2) % bass.length];
      this.tone(m, 0.22, 'triangle', 0.05);
      if (this.musicStep % 2 === 0) this.tone(b, 0.4, 'sine', 0.06);
      this.musicStep++;
    }, 240);
  }
  stopMusic() { if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; } }
}
