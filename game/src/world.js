// Pulau Rimba — world.js
// Dunia pulau: tanah, danau, pohon, batu, semak buah, dan bangunan pemain (api, shelter).
const World = {
  nodes: [],        // { kind: 'tree'|'rock'|'bush', x, y, hits, maxHits, alive, regrowAt, sway }
  fires: [],        // { x, y, fuel, lit }
  shelters: [],     // { x, y }
  groundCanvas: null,
  clouds: [],
  rain: null,       // { until } atau null
  nextRainAt: 45,

  build() {
    const rng = makeRng(CFG.worldSeed);
    this.nodes = [];
    this.fires = [];
    this.shelters = [];
    this.clouds = [];
    // Danau di barat laut, pantai berpasir di tepi selatan.
    this.pond = { x: 430, y: 360, rx: 210, ry: 140 };
    const inPond = (x, y) => {
      const dx = (x - this.pond.x) / this.pond.rx, dy = (y - this.pond.y) / this.pond.ry;
      return dx * dx + dy * dy < 1.15;
    };
    const scatter = (kind, count, minGap) => {
      let placed = 0, guard = 0;
      while (placed < count && guard++ < count * 40) {
        const x = 90 + rng() * (CFG.worldWidth - 180);
        const y = 90 + rng() * (CFG.worldHeight - 180);
        if (inPond(x, y)) continue;
        if (dist(x, y, CFG.worldWidth / 2, CFG.worldHeight / 2) < 150) continue; // lapangan awal bersih
        let ok = true;
        for (const n of this.nodes) if (dist(x, y, n.x, n.y) < minGap) { ok = false; break; }
        if (!ok) continue;
        this.nodes.push({
          kind, x, y,
          variant: Math.floor(rng() * 3),
          hits: kind === 'tree' ? CFG.treeHits : kind === 'rock' ? CFG.rockHits : CFG.bushHits,
          maxHits: kind === 'tree' ? CFG.treeHits : kind === 'rock' ? CFG.rockHits : CFG.bushHits,
          alive: true, regrowAt: 0, sway: rng() * Math.PI * 2,
        });
        placed++;
      }
    };
    scatter('tree', 64, 95);
    scatter('rock', 34, 110);
    scatter('bush', 30, 100);
    for (let i = 0; i < 6; i++) {
      this.clouds.push({ x: rng() * CFG.worldWidth, y: 60 + rng() * 500, s: 120 + rng() * 160, v: 6 + rng() * 8 });
    }
    this.paintGround();
  },

  paintGround() {
    const rng = makeRng(CFG.worldSeed + 7);
    const c = document.createElement('canvas');
    c.width = CFG.worldWidth; c.height = CFG.worldHeight;
    const g = c.getContext('2d');
    g.fillStyle = '#6fae4e'; g.fillRect(0, 0, c.width, c.height);
    // Bercak rumput gelap / terang.
    for (let i = 0; i < 900; i++) {
      const x = rng() * c.width, y = rng() * c.height, r = 14 + rng() * 42;
      g.fillStyle = rng() > 0.5 ? 'rgba(70,140,60,0.25)' : 'rgba(160,210,110,0.22)';
      g.beginPath(); g.ellipse(x, y, r, r * 0.6, rng() * 3, 0, Math.PI * 2); g.fill();
    }
    // Pantai selatan.
    g.fillStyle = '#e0c98f';
    g.beginPath();
    g.moveTo(0, CFG.worldHeight - 90);
    for (let x = 0; x <= CFG.worldWidth; x += 130) g.lineTo(x, CFG.worldHeight - 90 + Math.sin(x * 0.004) * 26);
    g.lineTo(CFG.worldWidth, CFG.worldHeight); g.lineTo(0, CFG.worldHeight); g.closePath(); g.fill();
    // Danau.
    g.fillStyle = '#4fa8c9';
    g.beginPath(); g.ellipse(this.pond.x, this.pond.y, this.pond.rx, this.pond.ry, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#6fc0dd';
    g.beginPath(); g.ellipse(this.pond.x - 30, this.pond.y - 20, this.pond.rx * 0.7, this.pond.ry * 0.6, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#d9c48a'; g.lineWidth = 10;
    g.beginPath(); g.ellipse(this.pond.x, this.pond.y, this.pond.rx + 4, this.pond.ry + 4, 0, 0, Math.PI * 2); g.stroke();
    // Rumput kecil.
    g.strokeStyle = 'rgba(40,110,40,0.55)'; g.lineWidth = 2;
    for (let i = 0; i < 1400; i++) {
      const x = rng() * c.width, y = rng() * c.height;
      if (y > CFG.worldHeight - 100) continue;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 8); g.moveTo(x + 3, y); g.lineTo(x + 5, y - 7); g.stroke();
    }
    this.groundCanvas = c;
  },

  nearestNode(x, y, kind, maxDist) {
    let best = null, bd = maxDist;
    for (const n of this.nodes) {
      if (!n.alive) continue;
      if (kind && n.kind !== kind) continue;
      const d = dist(x, y, n.x, n.y);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  },

  nearestFire(x, y, maxDist) {
    let best = null, bd = maxDist;
    for (const f of this.fires) {
      const d = dist(x, y, f.x, f.y);
      if (d < bd) { bd = d; best = f; }
    }
    return best;
  },

  litFireNear(x, y, radius) {
    return this.fires.some((f) => f.lit && dist(x, y, f.x, f.y) < radius);
  },

  update(dt, timeSec) {
    for (const n of this.nodes) {
      if (!n.alive && timeSec >= n.regrowAt) { n.alive = true; n.hits = n.maxHits; }
    }
    for (const f of this.fires) {
      if (f.lit) {
        f.fuel -= dt * (this.rain ? 1.6 : 1);
        if (f.fuel <= 0) { f.lit = false; f.fuel = 0; }
      }
    }
    for (const cl of this.clouds) {
      cl.x += cl.v * dt;
      if (cl.x - cl.s > CFG.worldWidth) cl.x = -cl.s;
    }
    if (!this.rain && timeSec >= this.nextRainAt) {
      this.rain = { until: timeSec + 12 };
      this.nextRainAt = timeSec + 55 + Math.random() * 45;
    }
    if (this.rain && timeSec >= this.rain.until) this.rain = null;
  },
};
