// Pulau Rimba v3 — farming.js
// Kebun: bedeng tanam yang dibuat dari crafting. Tanam 1 Buah (tahan E),
// tunggu tumbuh (kecambah -> rimbun -> berbuah), panen 3 Buah (tahan E).
// Loop jangka panjang: gather hari ini memberi makan hari besok.
const Farming = {
  plots: [],   // { x, y, stage: 0 kosong | 1 kecambah | 2 rimbun | 3 berbuah, growAt, progress }

  reset() { this.plots = []; },

  nearestPlot(x, y, maxDist) {
    let best = null, bd = maxDist;
    for (const p of this.plots) {
      const d = dist(x, y, p.x, p.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  },

  update(dt) {
    for (const p of this.plots) {
      if (p.cooldown > 0) p.cooldown -= dt;
      if ((p.stage === 1 || p.stage === 2) && Game.timeSec >= p.growAt) {
        p.stage++;
        p.growAt = Game.timeSec + CFG.farmGrowSec;
        Game.spawnParticles(p.x, p.y - 12, '#7dff8a', 5);
      }
    }
  },

  // Interaksi E di dekat bedeng: tanam (butuh 1 Buah) atau panen (3 Buah).
  // Mengembalikan teks hasil atau null (null = tidak ada bedeng / masih proses).
  interact(dt) {
    const p = this.nearestPlot(Player.x, Player.y, 95);
    if (!p || Player.dead) return null;
    if (p.cooldown > 0) { p.progress = 0; return null; } // jeda singkat setelah tanam/panen
    if (!Input.down('e')) { p.progress = 0; return null; }
    if (p.stage === 3) {
      p.progress += dt * 1.2;
      if (p.progress >= 1) {
        p.progress = 0; p.stage = 0; p.cooldown = 1.2;
        Game.addItem('berry', 3);
        Game.spawnParticles(p.x, p.y - 12, '#e5484d', 8);
        Game.log('Panen 3 Buah dari bedeng!');
        return '+3 Buah (panen)';
      }
      return null;
    }
    if (p.stage === 0) {
      if (Crafting.count('berry') < 1) return null;
      p.progress += dt;
      if (p.progress >= 1) {
        p.progress = 0; p.cooldown = 1.2;
        Crafting.inv.berry -= 1;
        p.stage = 1;
        p.growAt = Game.timeSec + CFG.farmGrowSec;
        Game.log('Benih buah ditanam — tunggu tumbuh.');
        return 'Benih ditanam!';
      }
      return null;
    }
    return null;
  },

  draw() {
    const c = Render.ctx;
    const cam = Game.camera;
    for (const p of this.plots) {
      const x = p.x - cam.x, y = p.y - cam.y;
      if (x < -80 || x > CFG.canvasWidth + 80 || y < -80 || y > CFG.canvasHeight + 80) continue;
      // Tanah bedeng.
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.beginPath(); c.ellipse(x, y + 10, 40, 10, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#5d3a1a';
      c.beginPath(); c.ellipse(x, y + 4, 38, 12, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#7a4a22';
      c.beginPath(); c.ellipse(x, y + 2, 34, 9, 0, 0, Math.PI * 2); c.fill();
      // Tanaman per tahap.
      if (p.stage === 1) {
        c.strokeStyle = '#4caf50'; c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 6, y - 12); c.moveTo(x, y); c.lineTo(x + 6, y - 12); c.stroke();
      } else if (p.stage === 2) {
        c.fillStyle = '#2e7d32';
        c.beginPath(); c.arc(x - 12, y - 8, 12, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(x + 12, y - 8, 12, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(x, y - 16, 14, 0, Math.PI * 2); c.fill();
      } else if (p.stage === 3) {
        c.fillStyle = '#2e7d32';
        c.beginPath(); c.arc(x - 12, y - 8, 13, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(x + 12, y - 8, 13, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(x, y - 18, 15, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#e5484d';
        for (const [dx, dy] of [[-12, -12], [4, -22], [14, -6], [-2, -4], [8, -14]]) {
          c.beginPath(); c.arc(x + dx, y + dy, 4.5, 0, Math.PI * 2); c.fill();
        }
      }
      // Cincin progress saat tanam / panen.
      if (p.progress > 0) {
        c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 5;
        c.beginPath(); c.arc(x, y - 34, 12, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = '#7dff8a';
        c.beginPath(); c.arc(x, y - 34, 12, -Math.PI / 2, -Math.PI / 2 + p.progress * Math.PI * 2); c.stroke();
      }
      // Hint saat pemain dekat.
      const near = dist(Player.x, Player.y, p.x, p.y) < 120;
      if (near && Game.state === 'playing') {
        if (p.stage === 0) Render.text('E: Tanam 1 Buah', x, y - 44, 13, '#ffd23f', 'center');
        else if (p.stage === 3) Render.text('E: Panen!', x, y - 44, 13, '#7dff8a', 'center');
        else Render.text('Tumbuh…', x, y - 44, 13, '#bfe8b0', 'center');
      }
    }
  },
};
