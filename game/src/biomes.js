// Pulau Rimba v3 — biomes.js
// Variasi dunia: Hutan Lebat di timur (tanah lebih gelap + pohon pinus rapat),
// Pantai di selatan (sudah ada), Padang Rimba di tengah. Zona terbaca dari
// warna tanah, kerapatan pohon, dan nama zona di HUD.
const Biomes = {
  FOREST_X: 1900,

  apply() {
    // Cat ulang sebagian groundCanvas: hutan timur lebih gelap + rimbun.
    const g = World.groundCanvas.getContext('2d');
    const rng = makeRng(CFG.worldSeed + 31);
    g.fillStyle = 'rgba(16,54,20,0.20)';
    g.fillRect(this.FOREST_X, 0, CFG.worldWidth - this.FOREST_X, CFG.worldHeight);
    for (let i = 0; i < 220; i++) {
      const x = this.FOREST_X + rng() * (CFG.worldWidth - this.FOREST_X);
      const y = rng() * CFG.worldHeight, r = 12 + rng() * 36;
      g.fillStyle = rng() > 0.5 ? 'rgba(10,50,16,0.22)' : 'rgba(40,100,40,0.18)';
      g.beginPath(); g.ellipse(x, y, r, r * 0.6, rng() * 3, 0, Math.PI * 2); g.fill();
    }
    // Pohon + semak ekstra di hutan lebat (pinus dominan).
    let placed = 0, guard = 0;
    while (placed < 26 && guard++ < 26 * 40) {
      const x = this.FOREST_X + 60 + rng() * (CFG.worldWidth - this.FOREST_X - 120);
      const y = 100 + rng() * (CFG.worldHeight - 200);
      let ok = true;
      for (const n of World.nodes) if (dist(x, y, n.x, n.y) < 80) { ok = false; break; }
      if (!ok) continue;
      World.nodes.push({
        kind: 'tree', x, y,
        variant: rng() > 0.3 ? 1 : 0,
        hits: CFG.treeHits, maxHits: CFG.treeHits,
        alive: true, regrowAt: 0, sway: rng() * Math.PI * 2,
      });
      placed++;
    }
    let bushes = 0; guard = 0;
    while (bushes < 8 && guard++ < 8 * 40) {
      const x = this.FOREST_X + 60 + rng() * (CFG.worldWidth - this.FOREST_X - 120);
      const y = 100 + rng() * (CFG.worldHeight - 200);
      let ok = true;
      for (const n of World.nodes) if (dist(x, y, n.x, n.y) < 80) { ok = false; break; }
      if (!ok) continue;
      World.nodes.push({
        kind: 'bush', x, y, variant: 0,
        hits: CFG.bushHits, maxHits: CFG.bushHits,
        alive: true, regrowAt: 0, sway: rng() * Math.PI * 2,
      });
      bushes++;
    }
  },

  zoneAt(x, y) {
    if (x >= this.FOREST_X) return 'Hutan Lebat';
    if (y >= CFG.worldHeight - 100) return 'Pantai';
    return 'Padang Rimba';
  },

  drawLabels() {
    const c = Render.ctx;
    const cam = Game.camera;
    const labels = [
      { x: 2250, y: 220, text: '🌲 HUTAN LEBAT' },
      { x: 1300, y: CFG.worldHeight - 48, text: '🏖 PANTAI' },
    ];
    for (const l of labels) {
      const x = l.x - cam.x, y = l.y - cam.y;
      if (x < -120 || x > CFG.canvasWidth + 120 || y < 0 || y > CFG.canvasHeight) continue;
      Render.text(l.text, x, y, 20, 'rgba(255,255,255,0.45)', 'center');
    }
    void c;
  },
};
