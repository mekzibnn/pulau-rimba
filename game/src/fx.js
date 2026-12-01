// Pulau Rimba v3 — fx.js
// Suasana malam: kunang-kunang beterbangan + bara api yang naik dari unggun.
// Murni visual — tidak mengubah gameplay, tapi malam terasa hidup.
const FX = {
  fireflies: [],
  embers: [],

  reset() {
    const rng = makeRng(CFG.worldSeed + 55);
    this.fireflies = [];
    for (let i = 0; i < 36; i++) {
      this.fireflies.push({
        x: 100 + rng() * (CFG.worldWidth - 200),
        y: 100 + rng() * (CFG.worldHeight - 200),
        ph: rng() * Math.PI * 2,
        sp: 12 + rng() * 22,
      });
    }
    this.embers = [];
  },

  update(dt) {
    const ph = phaseOf(Game.timeOfDay);
    const night = ph === 'night' || ph === 'dusk';
    for (const f of this.fireflies) {
      f.ph += dt * 0.7;
      f.x += Math.cos(f.ph) * f.sp * dt;
      f.y += Math.sin(f.ph * 1.3) * f.sp * dt;
      if (f.x < 40) f.x = 40; if (f.x > CFG.worldWidth - 40) f.x = CFG.worldWidth - 40;
      if (f.y < 40) f.y = 40; if (f.y > CFG.worldHeight - 40) f.y = CFG.worldHeight - 40;
    }
    // Bara naik dari setiap api yang menyala.
    for (const fire of World.fires) {
      if (!fire.lit) continue;
      if (Math.random() < dt * 7) {
        this.embers.push({ x: fire.x + (Math.random() * 24 - 12), y: fire.y - 8, vy: -(26 + Math.random() * 30), life: 1.1 + Math.random() * 0.6 });
      }
    }
    for (const e of this.embers) { e.y += e.vy * dt; e.vy -= 6 * dt; e.life -= dt; }
    this.embers = this.embers.filter((e) => e.life > 0);
    void night;
  },

  draw() {
    const c = Render.ctx;
    const cam = Game.camera;
    const ph = phaseOf(Game.timeOfDay);
    const night = ph === 'night' || ph === 'dusk';
    if (night) {
      for (const f of this.fireflies) {
        const d = dist(f.x, f.y, Player.x, Player.y);
        if (d > 620) continue;
        const x = f.x - cam.x, y = f.y - cam.y;
        if (x < -10 || x > CFG.canvasWidth + 10 || y < -10 || y > CFG.canvasHeight + 10) continue;
        const glow = 0.45 + 0.4 * Math.sin(Game.timeSec * 2.4 + f.ph * 3);
        c.fillStyle = 'rgba(220,255,140,' + glow.toFixed(2) + ')';
        c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill();
        c.fillStyle = 'rgba(220,255,140,' + (glow * 0.25).toFixed(2) + ')';
        c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fill();
      }
    }
    for (const e of this.embers) {
      const x = e.x - cam.x, y = e.y - cam.y;
      c.globalAlpha = clamp(e.life, 0, 1);
      c.fillStyle = '#ff9a3d';
      c.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
    c.globalAlpha = 1;
  },
};
