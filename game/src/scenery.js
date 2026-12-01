// Pulau Rimba v2 — scenery.js
// Lapisan suasana: bunga liar di padang, gradasi langit per fase hari.
// Dibangun sekali (seed tetap) supaya stabil antar frame.
const Scenery = {
  flowers: [],

  build() {
    const rng = makeRng(CFG.worldSeed + 99);
    this.flowers = [];
    const colors = ['#ff8fb3', '#ffd23f', '#ffffff', '#c9a7ff', '#ff9a5a'];
    for (let i = 0; i < 130; i++) {
      const x = 40 + rng() * (CFG.worldWidth - 80);
      const y = 40 + rng() * (CFG.worldHeight - 80);
      const dx = (x - World.pond.x) / World.pond.rx;
      const dy = (y - World.pond.y) / World.pond.ry;
      if (dx * dx + dy * dy < 1.1) continue; // jangan tumbuh di danau
      if (y > CFG.worldHeight - 100) continue; // jangan di pantai
      this.flowers.push({ x, y, color: colors[Math.floor(rng() * colors.length)], s: 2.5 + rng() * 2 });
    }
  },

  drawFlowers() {
    const c = Render.ctx;
    const cam = Game.camera;
    for (const f of this.flowers) {
      if (!Render.onScreen(f.x, f.y, 20)) continue;
      const x = f.x - cam.x, y = f.y - cam.y;
      c.fillStyle = f.color;
      c.beginPath(); c.arc(x, y, f.s, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.85)';
      c.beginPath(); c.arc(x, y, f.s * 0.35, 0, Math.PI * 2); c.fill();
    }
  },

  // Gradasi langit tipis di atas dunia: fajar jingga, siang biru muda,
  // senja oranye pekat, malam biru gelap. Satu sapuan, tetap satu gaya.
  drawSkyTint() {
    const c = Render.ctx;
    const ph = phaseOf(Game.timeOfDay);
    let fill = null;
    if (ph === 'dawn') fill = 'rgba(255,150,90,0.10)';
    else if (ph === 'day') fill = 'rgba(120,180,255,0.05)';
    else if (ph === 'dusk') fill = 'rgba(255,110,40,0.15)';
    else fill = 'rgba(20,30,90,0.10)';
    c.fillStyle = fill;
    c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    // Matahari / bulan kecil di langit.
    if (ph === 'day' || ph === 'dawn') {
      c.fillStyle = 'rgba(255,230,120,0.9)';
      c.beginPath(); c.arc(CFG.canvasWidth - 180, 90, 26, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(255,230,120,0.25)';
      c.beginPath(); c.arc(CFG.canvasWidth - 180, 90, 40, 0, Math.PI * 2); c.fill();
    } else if (ph === 'night') {
      c.fillStyle = 'rgba(230,235,255,0.9)';
      c.beginPath(); c.arc(CFG.canvasWidth - 180, 90, 20, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(20,30,90,0.5)';
      c.beginPath(); c.arc(CFG.canvasWidth - 172, 84, 17, 0, Math.PI * 2); c.fill();
    }
  },
};
