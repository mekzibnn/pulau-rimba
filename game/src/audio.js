// Pulau Rimba — audio.js
// Semua suara disintesis dengan WebAudio, tanpa file eksternal. Diam sampai interaksi pertama.
const AudioSys = {
  ctx: null,
  master: null,
  muted: false,

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch (e) { this.ctx = null; }
  },

  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },

  toggleMute() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.35; return this.muted; },

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  },

  noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.value = vol || 0.15;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lowpass || 1200;
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t0);
  },

  chop() { this.noise(0.08, 0.25, 900); this.tone(140, 0.09, 'triangle', 0.25, 70); },
  rockHit() { this.tone(220, 0.07, 'square', 0.12, 110); this.noise(0.05, 0.12, 2400); },
  pickup() { this.tone(660, 0.09, 'sine', 0.18, 990); },
  craft() { this.tone(523, 0.12, 'triangle', 0.2); setTimeout(() => this.tone(784, 0.16, 'triangle', 0.2), 90); },
  eat() { this.tone(300, 0.12, 'sine', 0.2, 420); },
  hurt() { this.tone(180, 0.25, 'sawtooth', 0.22, 60); },
  wolfDie() { this.tone(320, 0.4, 'sawtooth', 0.16, 50); },
  howl() { this.tone(620, 0.9, 'sine', 0.10, 880); setTimeout(() => this.tone(880, 0.7, 'sine', 0.07, 620), 250); },
  ignite() { this.noise(0.5, 0.2, 3000); this.tone(90, 0.4, 'sine', 0.2, 160); },
  click() { this.tone(800, 0.05, 'square', 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'triangle', 0.2), i * 130)); },
  lose() { [400, 320, 240, 160].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.18), i * 160)); },
};
