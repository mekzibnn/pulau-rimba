// Pulau Rimba — render.js
// Semua yang terlihat: dunia, karakter, cahaya siang-malam, HUD, panel craft, dan layar.
const Render = {
  ctx: null,
  lightCanvas: null,
  buttons: [],   // { x, y, w, h, action } diisi tiap frame untuk klik
  craftRects: [],

  init(ctx) {
    this.ctx = ctx;
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = CFG.canvasWidth;
    this.lightCanvas.height = CFG.canvasHeight;
  },

  rr(x, y, w, h, r) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  },

  panel(x, y, w, h, fill, stroke) {
    const c = this.ctx;
    this.rr(x, y, w, h, 10);
    c.fillStyle = fill || 'rgba(20,28,18,0.78)';
    c.fill();
    c.strokeStyle = stroke || 'rgba(255,235,180,0.45)';
    c.lineWidth = 2;
    c.stroke();
  },

  text(str, x, y, size, color, align, weight) {
    const c = this.ctx;
    c.font = (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
    c.textAlign = align || 'left';
    c.textBaseline = 'middle';
    c.fillStyle = color || '#fff';
    c.fillText(str, x, y);
  },

  bar(x, y, w, h, frac, fill, bg) {
    const c = this.ctx;
    this.rr(x, y, w, h, h / 2);
    c.fillStyle = bg || 'rgba(0,0,0,0.55)'; c.fill();
    if (frac > 0) {
      this.rr(x + 2, y + 2, (w - 4) * clamp(frac, 0, 1), h - 4, (h - 4) / 2);
      c.fillStyle = fill; c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5; c.stroke();
  },

  onScreen(x, y, pad) {
    const p = pad || 80;
    return x > Game.camera.x - p && x < Game.camera.x + CFG.canvasWidth + p &&
      y > Game.camera.y - p && y < Game.camera.y + CFG.canvasHeight + p;
  },

  draw() {
    const c = this.ctx;
    c.clearRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    this.buttons = [];
    this.craftRects = [];
    c.save();
    if (Game.state === 'title') {
      this.drawTitleBackdrop();
    } else {
      this.drawWorld();
      Scenery.drawFlowers();
      this.drawEntities();
      Snakes.draw();
      Fishing.draw();
      Boss.draw();
      Farming.draw();
      this.drawParticles();
      FX.draw();
      this.drawLighting();
      this.drawWeather();
      this.drawDangerArrows();
      Scenery.drawSkyTint();
    }
    c.restore();
    if (Game.state === 'playing' || Game.state === 'paused') this.drawHUD();
    if (Game.state === 'playing') Boss.drawBar();
    if (Crafting.panelOpen && Game.state === 'playing') this.drawCraftPanel();
    if (Game.state === 'title') this.drawTitle();
    if (Game.state === 'paused') this.drawPaused();
    if (Game.state === 'gameover') this.drawGameOver();
    if (Game.state === 'win') this.drawWin();
    if (Game.flashRed > 0) {
      c.fillStyle = 'rgba(200,30,30,' + (Game.flashRed * 0.45) + ')';
      c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    }
  },

  // ---------- dunia ----------
  drawTitleBackdrop() {
    const c = this.ctx;
    if (World.groundCanvas) c.drawImage(World.groundCanvas, -Game.camera.x, -Game.camera.y);
    const t = Game.timeSec;
    for (let i = 0; i < 8; i++) {
      const x = 120 + i * 150 + Math.sin(t * 0.3 + i) * 12;
      this.drawTree(x, 300 + (i % 3) * 90, 1, t + i);
    }
    c.fillStyle = 'rgba(20,60,30,0.35)';
    c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
  },

  drawWorld() {
    const c = this.ctx;
    const cam = Game.camera;
    if (World.groundCanvas) c.drawImage(World.groundCanvas, -cam.x, -cam.y);
    // Bayangan awan yang melayang.
    c.fillStyle = 'rgba(30,50,30,0.10)';
    for (const cl of World.clouds) {
      if (!this.onScreen(cl.x, cl.y, 200)) continue;
      c.beginPath(); c.ellipse(cl.x - cam.x, cl.y - cam.y, cl.s, cl.s * 0.32, 0, 0, Math.PI * 2); c.fill();
    }
    for (const n of World.nodes) {
      if (!n.alive || !this.onScreen(n.x, n.y)) continue;
      if (n.kind === 'tree') this.drawTree(n.x - cam.x, n.y - cam.y, 1, Game.timeSec + n.sway, n.variant || 0);
      else if (n.kind === 'rock') this.drawRock(n.x - cam.x, n.y - cam.y, n);
      else this.drawBush(n.x - cam.x, n.y - cam.y, n);
    }
    for (const s of World.shelters) {
      if (this.onScreen(s.x, s.y)) this.drawShelter(s.x - cam.x, s.y - cam.y);
    }
    for (const f of World.fires) {
      if (this.onScreen(f.x, f.y)) this.drawFire(f.x - cam.x, f.y - cam.y, f);
    }
    Biomes.drawLabels();
  },

  drawTree(x, y, s, t, variant) {
    const c = this.ctx;
    const sway = Math.sin(t * 0.8) * 3;
    if (variant === 1) {
      // Pinus tinggi: kerucut berlapis.
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.beginPath(); c.ellipse(x, y + 8, 22 * s, 8 * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6e4518';
      c.fillRect(x - 5 * s, y - 22 * s, 10 * s, 28 * s);
      c.fillStyle = '#1f6b2a';
      for (let i = 0; i < 3; i++) {
        const ty = y - 20 * s - i * 20 * s, tw = (34 - i * 9) * s;
        c.beginPath(); c.moveTo(x - tw, ty); c.lineTo(x, ty - 30 * s); c.lineTo(x + tw, ty); c.closePath(); c.fill();
      }
      return;
    }
    if (variant === 2) {
      // Palem pantai: batang melengkung + pelepah.
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.beginPath(); c.ellipse(x, y + 8, 24 * s, 8 * s, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 8 * s; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + 10 * s + sway, y - 30 * s, x + 16 * s + sway, y - 52 * s); c.stroke();
      c.strokeStyle = '#3f9e44'; c.lineWidth = 5 * s;
      const tx = x + 16 * s + sway, ty = y - 52 * s;
      for (const [dx, dy] of [[-26, -6], [-20, -18], [0, -22], [22, -14], [28, 0]]) {
        c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + dx * 0.6, ty + dy * 0.5 - 8, tx + dx, ty + dy); c.stroke();
      }
      c.fillStyle = '#8a5a2b';
      c.beginPath(); c.arc(tx - 4, ty + 2, 4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(tx + 4, ty + 2, 4, 0, Math.PI * 2); c.fill();
      return;
    }
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.ellipse(x, y + 8, 26 * s, 9 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#7a4a22';
    c.fillRect(x - 6 * s, y - 34 * s, 12 * s, 40 * s);
    c.fillStyle = '#2f7d32';
    c.beginPath(); c.arc(x - 14 * s + sway, y - 44 * s, 20 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 14 * s + sway, y - 44 * s, 20 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3f9e44';
    c.beginPath(); c.arc(x + sway, y - 62 * s, 24 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.14)';
    c.beginPath(); c.arc(x - 8 + sway, y - 68 * s, 9 * s, 0, Math.PI * 2); c.fill();
  },

  drawRock(x, y, n) {
    const c = this.ctx;
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.ellipse(x, y + 6, 24, 8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8d939c';
    c.beginPath();
    c.moveTo(x - 24, y + 4); c.lineTo(x - 14, y - 22); c.lineTo(x + 6, y - 28); c.lineTo(x + 24, y - 8); c.lineTo(x + 18, y + 6); c.closePath(); c.fill();
    c.fillStyle = '#aab0b8';
    c.beginPath(); c.moveTo(x - 14, y - 22); c.lineTo(x + 6, y - 28); c.lineTo(x + 2, y - 8); c.lineTo(x - 16, y - 6); c.closePath(); c.fill();
    if (n.hits < n.maxHits) {
      this.text('▮'.repeat(n.hits) + '▯'.repeat(n.maxHits - n.hits), x, y - 38, 13, '#fff', 'center');
    }
  },

  drawBush(x, y, n) {
    const c = this.ctx;
    c.fillStyle = 'rgba(0,0,0,0.15)';
    c.beginPath(); c.ellipse(x, y + 6, 24, 8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2e7d32';
    c.beginPath(); c.arc(x - 12, y - 8, 14, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 12, y - 8, 14, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x, y - 16, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#e5484d';
    for (const [dx, dy] of [[-12, -12], [4, -20], [14, -6], [-2, -4]]) {
      c.beginPath(); c.arc(x + dx, y + dy, 4, 0, Math.PI * 2); c.fill();
    }
  },

  drawShelter(x, y) {
    const c = this.ctx;
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath(); c.ellipse(x, y + 10, 46, 10, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#c98f4e';
    c.beginPath(); c.moveTo(x - 44, y + 8); c.lineTo(x, y - 52); c.lineTo(x + 44, y + 8); c.closePath(); c.fill();
    c.fillStyle = '#a06a2e';
    c.beginPath(); c.moveTo(x, y - 52); c.lineTo(x + 44, y + 8); c.lineTo(x + 12, y + 8); c.closePath(); c.fill();
    c.fillStyle = '#5d3a17';
    c.beginPath(); c.moveTo(x - 12, y + 8); c.lineTo(x, y - 22); c.lineTo(x + 12, y + 8); c.closePath(); c.fill();
    c.strokeStyle = '#7a4a22'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x - 44, y + 8); c.lineTo(x, y - 52); c.lineTo(x + 44, y + 8); c.stroke();
  },

  drawFire(x, y, f) {
    const c = this.ctx;
    const t = Game.timeSec;
    // Cahaya api (glow) — digambar di bawah api.
    if (f.lit) {
      const flick = 0.75 + Math.sin(t * 9 + f.x) * 0.12 + Math.sin(t * 23) * 0.08;
      const g = c.createRadialGradient(x, y - 10, 8, x, y - 10, 150 * flick);
      g.addColorStop(0, 'rgba(255,170,60,0.55)');
      g.addColorStop(1, 'rgba(255,120,20,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y - 10, 150 * flick, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#8d939c';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath(); c.arc(x + Math.cos(a) * 24, y + Math.sin(a) * 8 + 2, 6, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = '#6e4518'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 16, y + 4); c.lineTo(x + 16, y - 2); c.moveTo(x + 16, y + 4); c.lineTo(x - 16, y - 2); c.stroke();
    if (f.lit) {
      const h = 34 + Math.sin(t * 11 + f.x) * 7;
      c.fillStyle = '#ff7a1a';
      c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 6, y - h, x, y - h - 8); c.quadraticCurveTo(x + 6, y - h, x + 14, y); c.closePath(); c.fill();
      c.fillStyle = '#ffd23f';
      c.beginPath(); c.moveTo(x - 8, y); c.quadraticCurveTo(x - 3, y - h * 0.6, x, y - h * 0.6 - 4); c.quadraticCurveTo(x + 3, y - h * 0.6, x + 8, y); c.closePath(); c.fill();
    } else {
      this.text('API PADAM — tekan F + 3 Kayu di dekatnya', x, y - 46, 13, '#ffd9a0', 'center');
    }
  },

  // ---------- makhluk ----------
  drawEntities() {
    const c = this.ctx;
    const cam = Game.camera;
    const all = [];
    for (const w of Wolves.list) all.push({ y: w.y, draw: () => this.drawWolf(w.x - cam.x, w.y - cam.y, w) });
    all.push({ y: Player.y, draw: () => this.drawPlayer(Player.x - cam.x, Player.y - cam.y) });
    all.sort((a, b) => a.y - b.y);
    for (const e of all) e.draw();
    // Cincin progress saat mengumpulkan.
    if (Player.gatherTarget && Player.gatherProgress > 0 && Game.state === 'playing') {
      const n = Player.gatherTarget;
      const x = n.x - cam.x, y = n.y - cam.y - 52;
      c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 5;
      c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#ffd23f';
      c.beginPath(); c.arc(x, y, 14, -Math.PI / 2, -Math.PI / 2 + Player.gatherProgress * Math.PI * 2); c.stroke();
    }
    void c;
  },

  drawPlayer(x, y) {
    const c = this.ctx;
    const bob = Math.sin(Player.walkPhase) * (Input.axisX() || Input.axisY() ? 2 : 0);
    const hurt = Player.hurtCd > 0.25;
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.ellipse(x, y + 14, 18, 7, 0, 0, Math.PI * 2); c.fill();
    // Kaki.
    c.strokeStyle = '#4a3220'; c.lineWidth = 6; c.lineCap = 'round';
    const step = Math.sin(Player.walkPhase) * 6;
    c.beginPath(); c.moveTo(x - 5, y + 2); c.lineTo(x - 5 + step, y + 14); c.moveTo(x + 5, y + 2); c.lineTo(x + 5 - step, y + 14); c.stroke();
    // Badan (tunika hijau khas Rimba).
    c.fillStyle = hurt ? '#ff8a8a' : '#3f8f3a';
    this.rr(x - 13, y - 16 + bob, 26, 26, 9); c.fill();
    c.fillStyle = '#2f6d2b';
    c.fillRect(x - 13, y + 2 + bob, 26, 8);
    // Kepala + rambut.
    c.fillStyle = hurt ? '#ffc9a8' : '#f2c79b';
    c.beginPath(); c.arc(x, y - 26 + bob, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#4a2f16';
    c.beginPath(); c.arc(x, y - 29 + bob, 12, Math.PI, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x - 10, y - 24 + bob, 5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 10, y - 24 + bob, 5, 0, Math.PI * 2); c.fill();
    // Mata ke arah hadap.
    const ex = Math.cos(Player.face) * 4, ey = Math.sin(Player.face) * 2.5;
    c.fillStyle = '#222';
    c.beginPath(); c.arc(x - 4 + ex, y - 26 + bob + ey, 1.8, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 4 + ex, y - 26 + bob + ey, 1.8, 0, Math.PI * 2); c.fill();
    // Senjata di tangan.
    const hx = x + Math.cos(Player.face) * 18, hy = y - 4 + bob + Math.sin(Player.face) * 14;
    if (Player.hasSpear) {
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 4;
      const a = Player.face + (Player.swing > 0 ? (1 - Player.swing) * 1.6 - 0.8 : 0);
      c.beginPath(); c.moveTo(hx - Math.cos(a) * 22, hy - Math.sin(a) * 22); c.lineTo(hx + Math.cos(a) * 26, hy + Math.sin(a) * 26); c.stroke();
      c.fillStyle = '#cfd6dd';
      c.beginPath(); c.moveTo(hx + Math.cos(a) * 34, hy + Math.sin(a) * 34); c.lineTo(hx + Math.cos(a) * 22 - Math.sin(a) * 5, hy + Math.sin(a) * 22 + Math.cos(a) * 5); c.lineTo(hx + Math.cos(a) * 22 + Math.sin(a) * 5, hy + Math.sin(a) * 22 - Math.cos(a) * 5); c.closePath(); c.fill();
    } else if (Player.hasAxe) {
      c.strokeStyle = '#8a5a2b'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 12, hy - 14); c.stroke();
      c.fillStyle = '#9aa0a8';
      c.beginPath(); c.arc(hx + 14, hy - 16, 7, 0, Math.PI * 2); c.fill();
    }
    // Busur ayunan saat menyerang.
    if (Player.swing > 0) {
      c.strokeStyle = 'rgba(255,255,255,' + (Player.swing * 0.7) + ')';
      c.lineWidth = 3;
      c.beginPath(); c.arc(x, y - 4, Player.attackRange(), Player.swingAngle - 0.9, Player.swingAngle + 0.9); c.stroke();
    }
  },

  drawWolf(x, y, w) {
    const c = this.ctx;
    const bob = Math.sin(w.walkPhase) * 2;
    const dir = Math.cos(w.face) >= 0 ? 1 : -1;
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.ellipse(x, y + 12, 22, 7, 0, 0, Math.PI * 2); c.fill();
    // Ekor.
    c.strokeStyle = '#6e6e74'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - dir * 22, y - 2); c.quadraticCurveTo(x - dir * 34, y - 8 + bob, x - dir * 30, y - 18 + bob); c.stroke();
    // Badan.
    c.fillStyle = '#7d7d84';
    c.beginPath(); c.ellipse(x, y, 24, 13, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#9a9aa2';
    c.beginPath(); c.ellipse(x, y + 4, 16, 8, 0, 0, Math.PI * 2); c.fill();
    // Kaki.
    c.strokeStyle = '#5d5d64'; c.lineWidth = 5;
    const step = Math.sin(w.walkPhase) * 5;
    c.beginPath();
    c.moveTo(x - 12, y + 6); c.lineTo(x - 12 + step, y + 13);
    c.moveTo(x + 12, y + 6); c.lineTo(x + 12 - step, y + 13);
    c.stroke();
    // Kepala + telinga.
    const hx = x + dir * 24;
    c.fillStyle = '#7d7d84';
    c.beginPath(); c.arc(hx, y - 6 + bob, 11, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(hx - 6, y - 14 + bob); c.lineTo(hx - 9, y - 24 + bob); c.lineTo(hx - 1, y - 16 + bob); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(hx + 2, y - 15 + bob); c.lineTo(hx + 6, y - 25 + bob); c.lineTo(hx + 9, y - 14 + bob); c.closePath(); c.fill();
    // Moncong.
    c.fillStyle = '#5d5d64';
    c.beginPath(); c.ellipse(hx + dir * 9, y - 2 + bob, 7, 5, 0, 0, Math.PI * 2); c.fill();
    // Mata merah menyala (malam) / kuning (siang).
    const night = phaseOf(Game.timeOfDay) === 'night';
    c.fillStyle = night ? '#ff2e2e' : '#ffd23f';
    c.beginPath(); c.arc(hx + dir * 2, y - 9 + bob, 2.4, 0, Math.PI * 2); c.fill();
    if (w.hp < CFG.wolfHp) {
      this.bar(x - 20, y - 36, 40, 6, w.hp / CFG.wolfHp, '#e5484d');
    }
    if (w.state === 'flee') this.text('!', x, y - 30, 20, '#ffd23f', 'center');
  },

  drawParticles() {
    const c = this.ctx;
    for (const p of Game.particles) {
      c.globalAlpha = clamp(p.life * 2, 0, 1);
      c.fillStyle = p.color;
      c.fillRect(p.x - Game.camera.x - 2, p.y - Game.camera.y - 2, 5, 5);
    }
    c.globalAlpha = 1;
    for (const f of Game.floats) {
      c.globalAlpha = clamp(f.life, 0, 1);
      this.text(f.text, f.x - Game.camera.x, f.y - Game.camera.y, 16, f.color, 'center');
    }
    c.globalAlpha = 1;
  },

  drawLighting() {
    const c = this.ctx;
    const light = lightOf(Game.timeOfDay);
    const dark = (1 - light) * 0.86;
    if (dark <= 0.02) return;
    const lc = this.lightCanvas.getContext('2d');
    lc.clearRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    lc.fillStyle = 'rgba(8,14,44,' + dark.toFixed(3) + ')';
    lc.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    lc.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => {
      const g = lc.createRadialGradient(x, y, 8, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g;
      lc.beginPath(); lc.arc(x, y, r, 0, Math.PI * 2); lc.fill();
    };
    hole(Player.x - Game.camera.x, Player.y - Game.camera.y, 190, 0.85);
    for (const f of World.fires) {
      if (!f.lit) continue;
      const fl = 0.8 + Math.sin(Game.timeSec * 9 + f.x) * 0.08;
      hole(f.x - Game.camera.x, f.y - Game.camera.y, CFG.fireLightRadius * fl, 0.95);
    }
    lc.globalCompositeOperation = 'source-over';
    c.drawImage(this.lightCanvas, 0, 0);
  },

  drawWeather() {
    const c = this.ctx;
    if (!World.rain) return;
    c.strokeStyle = 'rgba(180,200,230,0.5)';
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (i * 137 + Game.timeSec * 420) % (CFG.canvasWidth + 40) - 20;
      const y = (i * 211 + Game.timeSec * 900) % CFG.canvasHeight;
      c.moveTo(x, y); c.lineTo(x - 6, y + 16);
    }
    c.stroke();
    this.text('🌧 Hujan — api lebih cepat padam', CFG.canvasWidth / 2, 118, 15, '#cfe4ff', 'center');
  },

  drawDangerArrows() {
    const c = this.ctx;
    if (Game.state !== 'playing') return;
    for (const w of Wolves.list) {
      const sx = w.x - Game.camera.x, sy = w.y - Game.camera.y;
      if (sx > -20 && sx < CFG.canvasWidth + 20 && sy > -20 && sy < CFG.canvasHeight + 20) continue;
      const cx = clamp(sx, 30, CFG.canvasWidth - 30), cy = clamp(sy, 60, CFG.canvasHeight - 30);
      const a = Math.atan2(sy - cy, sx - cx);
      c.save();
      c.translate(cx, cy); c.rotate(a);
      c.fillStyle = '#ff3b30';
      c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -10); c.lineTo(-10, 10); c.closePath(); c.fill();
      c.restore();
      this.text('SERIGALA!', cx, cy - 22, 13, '#ff6b61', 'center');
    }
    for (const s of Snakes.list) {
      const sx = s.x - Game.camera.x, sy = s.y - Game.camera.y;
      if (sx > -20 && sx < CFG.canvasWidth + 20 && sy > -20 && sy < CFG.canvasHeight + 20) continue;
      const cx = clamp(sx, 30, CFG.canvasWidth - 30), cy = clamp(sy, 60, CFG.canvasHeight - 30);
      const a = Math.atan2(sy - cy, sx - cx);
      c.save();
      c.translate(cx, cy); c.rotate(a);
      c.fillStyle = '#7dff5a';
      c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -10); c.lineTo(-10, 10); c.closePath(); c.fill();
      c.restore();
      this.text('ULAR!', cx, cy - 22, 13, '#b6ff7a', 'center');
    }
  },

  // ---------- HUD ----------
  drawHUD() {
    const c = this.ctx;
    // Panel status kiri atas.
    this.panel(14, 12, 300, 96, 'rgba(18,26,16,0.78)');
    this.text('❤', 30, 36, 20, '#ff5a5a', 'center');
    this.bar(46, 26, 200, 16, Player.hp / CFG.playerMaxHp, '#e5484d');
    this.text(fmt(Player.hp) + '/100', 256, 35, 14, '#fff', 'left');
    this.text('🍖', 30, 64, 20, '#f0a35e', 'center');
    this.bar(46, 54, 200, 16, Player.hunger / CFG.playerMaxHunger, '#f08c1e');
    this.text(fmt(Player.hunger) + '/100', 256, 63, 14, '#fff', 'left');
    const statusText = Player.poison > 0 ? '☠ RACUN! HP terkuras ' + Math.ceil(Player.poison) + ' dtk' : Player.hunger < 25 ? 'LAPAR! Makan buah (1) / daging (2)' : 'Kenyang';
    const statusColor = Player.poison > 0 ? '#b6ff7a' : Player.hunger < 25 ? '#ffb84d' : '#bfe8b0';
    this.text(statusText, 46, 90, 13, statusColor, 'left');
    // Panel hari & jam kanan atas.
    this.panel(CFG.canvasWidth - 264, 12, 250, 96, 'rgba(18,26,16,0.78)');
    const ph = phaseOf(Game.timeOfDay);
    const icon = ph === 'night' ? '🌙' : ph === 'dusk' ? '🌇' : ph === 'dawn' ? '🌅' : '☀️';
    const label = ph === 'night' ? 'MALAM' : ph === 'dusk' ? 'SENJA' : ph === 'dawn' ? 'FAJAR' : 'SIANG';
    this.text(icon + '  Hari ' + Game.day + ' — ' + label, CFG.canvasWidth - 139, 36, 19, '#ffe9a8', 'center');
    this.text(formatClock(Game.timeOfDay) + '  ·  ' + Biomes.zoneAt(Player.x, Player.y), CFG.canvasWidth - 139, 64, 13, '#fff', 'center');
    const threatCount = Wolves.list.length + Snakes.list.length;
    this.text('Ancaman: ' + threatCount + ' di dekatmu', CFG.canvasWidth - 139, 90, 13, threatCount ? '#ff9a90' : '#bfe8b0', 'center');
    // Objektif.
    const obj = Game.OBJECTIVES[Game.objectiveIndex];
    if (obj) {
      this.panel(14, 118, 460, 34, 'rgba(30,44,20,0.82)');
      this.text('🎯 ' + obj.text, 26, 136, 15, '#ffe9a8', 'left');
    }
    // Inventaris bawah.
    const items = [
      { id: 'wood', icon: '🪵', key: '' },
      { id: 'stone', icon: '🪨', key: '' },
      { id: 'berry', icon: '🍒', key: '1' },
      { id: 'meat', icon: '🥩', key: '3' },
      { id: 'cooked', icon: '🍖', key: '2' },
      { id: 'fish', icon: '🐟', key: '' },
    ];
    const bw = 92, gap = 8, totalW = items.length * bw + (items.length - 1) * gap;
    let bx = (CFG.canvasWidth - totalW) / 2;
    const by = CFG.canvasHeight - 84;
    for (const it of items) {
      this.panel(bx, by, bw, 50, 'rgba(18,26,16,0.82)');
      this.text(it.icon, bx + 22, by + 26, 22, '#fff', 'center');
      this.text('×' + Crafting.count(it.id), bx + 46, by + 22, 18, '#fff', 'left');
      if (it.key) this.text('[' + it.key + ']', bx + 46, by + 40, 11, '#ffd23f', 'left');
      this.buttons.push({ x: bx, y: by, w: bw, h: 50, action: 'eat:' + it.id });
      bx += bw + gap;
    }
    // Senjata yang dimiliki.
    const tools = [];
    if (Player.hasSpear) tools.push('🗡 Tombak');
    if (Player.hasAxe) tools.push('🪓 Kapak');
    if (tools.length) this.text(tools.join('   '), CFG.canvasWidth - 16, CFG.canvasHeight - 84, 15, '#d8ffd0', 'right');
    this.text('C: Crafting    F: Isi Api    E: Kumpulkan (tahan)    Klik: Serang    P: Jeda    M: Suara', CFG.canvasWidth / 2, CFG.canvasHeight - 14, 13, 'rgba(255,255,255,0.85)', 'center');
    // Log.
    let ly = CFG.canvasHeight - 110;
    for (let i = Game.logs.length - 1; i >= 0; i--) {
      this.text(Game.logs[i], 16, ly, 14, 'rgba(255,255,255,0.9)', 'left');
      ly -= 20;
    }
    // Peringatan lapar / HP rendah.
    if (Player.hp <= 25) {
      this.text('⚠ HP RENDAH — makan / perban / berlindung di shelter!', CFG.canvasWidth / 2, 170, 17, '#ff6b61', 'center');
    }
  },

  drawCraftPanel() {
    const c = this.ctx;
    const px = CFG.canvasWidth - 330, py = 130, pw = 316;
    const rowH = 62;
    const ph = 52 + RECIPES.length * rowH + 30;
    this.panel(px, py, pw, ph, 'rgba(16,24,14,0.92)', 'rgba(255,210,120,0.7)');
    this.text('🛠  CRAFTING  (C untuk tutup)', px + pw / 2, py + 26, 18, '#ffd23f', 'center');
    let y = py + 52;
    for (const r of RECIPES) {
      const ok = Crafting.canCraft(r);
      const afford = Crafting.canAfford(r.cost);
      const reason = r.needsFire && !Crafting.nearLitFire() ? 'butuh api menyala di dekatmu' :
        (r.id === 'spear' && Player.hasSpear) ? 'sudah punya' :
        (r.id === 'axe' && Player.hasAxe) ? 'sudah punya' :
        (r.id === 'rod' && Player.hasRod) ? 'sudah punya' : '';
      this.rr(px + 10, y, pw - 20, rowH - 8, 8);
      c.fillStyle = ok ? 'rgba(90,140,70,0.55)' : 'rgba(60,60,60,0.5)';
      c.fill();
      c.strokeStyle = ok ? '#9be28a' : 'rgba(255,255,255,0.25)';
      c.lineWidth = 1.5; c.stroke();
      const costStr = Object.keys(r.cost).map((k) => Crafting.count(k) + '/' + r.cost[k] + ' ' + RESOURCE_NAMES[k]).join('  ');
      this.text('[' + r.key + '] ' + r.name, px + 22, y + 16, 16, ok ? '#fff' : '#cfcfcf', 'left');
      this.text(r.desc, px + 22, y + 36, 12, '#d8e8c8', 'left');
      this.text(costStr, px + 22, y + 50, 12, afford ? '#ffd23f' : '#ff9a90', 'left');
      if (reason) this.text(reason, px + pw - 22, y + 16, 11, '#ffb84d', 'right');
      this.craftRects.push({ x: px + 10, y, w: pw - 20, h: rowH - 8, action: 'craft:' + r.id });
      y += rowH;
    }
    this.text('Kayu dari pohon · Batu dari batu besar', px + pw / 2, y + 8, 11, '#bfe8b0', 'center');
    this.text('Buah dari semak · Ikan dari danau', px + pw / 2, y + 24, 11, '#bfe8b0', 'center');
  },

  bigButton(label, cx, cy, w, h, action) {
    this.panel(cx - w / 2, cy - h / 2, w, h, 'rgba(46,110,44,0.95)', '#ffe9a8');
    this.text(label, cx, cy + 1, 22, '#fff', 'center');
    this.buttons.push({ x: cx - w / 2, y: cy - h / 2, w, h, action });
  },

  drawTitle() {
    const c = this.ctx;
    c.fillStyle = 'rgba(8,20,10,0.55)';
    c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    this.text('🌴 PULAU RIMBA 🌴', CFG.canvasWidth / 2, 150, 64, '#ffe9a8', 'center');
    this.text('SURVIVAL — Bertahanlah Sampai Fajar', CFG.canvasWidth / 2, 205, 26, '#fff', 'center');
    this.text('Terdampar sendirian. Siang kumpulkan kayu, batu & buah —', CFG.canvasWidth / 2, 258, 18, '#e8f5d8', 'center');
    this.text('siang ular di semak, malam serigala — dan Beruang Bromo di Hari 3.', CFG.canvasWidth / 2, 284, 18, '#e8f5d8', 'center');
    this.text('Tanam kebun, lawan beruang, bertahan sampai fajar Hari 4!', CFG.canvasWidth / 2, 310, 18, '#ffd23f', 'center');
    this.bigButton('▶  MULAI PETUALANGAN  (Enter)', CFG.canvasWidth / 2, 390, 420, 62, 'start');
    this.panel(CFG.canvasWidth / 2 - 390, 450, 780, 132, 'rgba(18,26,16,0.8)');
    this.text('WASD / Panah — Bergerak        Mouse — Arah hadap & Klik — Serang', CFG.canvasWidth / 2, 478, 15, '#fff', 'center');
    this.text('Tahan E — Kumpulkan / pancing ikan di danau / tanam & panen di bedeng', CFG.canvasWidth / 2, 506, 15, '#fff', 'center');
    this.text('1 — Makan buah    2 — Daging panggang    3 — Daging mentah (putus asa)', CFG.canvasWidth / 2, 534, 15, '#fff', 'center');
    this.text('F — Isi bahan bakar api (3 Kayu)     P — Jeda     M — Suara', CFG.canvasWidth / 2, 562, 15, '#fff', 'center');
  },

  drawPaused() {
    const c = this.ctx;
    c.fillStyle = 'rgba(8,14,10,0.6)';
    c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    this.text('⏸  JEDA', CFG.canvasWidth / 2, 250, 52, '#fff', 'center');
    this.bigButton('▶  LANJUTKAN  (P)', CFG.canvasWidth / 2, 350, 340, 58, 'resume');
    this.bigButton('↻  MULAI ULANG  (R)', CFG.canvasWidth / 2, 430, 340, 58, 'restart');
  },

  drawGameOver() {
    const c = this.ctx;
    c.fillStyle = 'rgba(30,6,6,0.72)';
    c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    this.text('💀  KAMU TIDAK BERTAHAN  💀', CFG.canvasWidth / 2, 210, 46, '#ff8a80', 'center');
    this.text('Pulau Rimba menelan satu lagi petualang…', CFG.canvasWidth / 2, 262, 19, '#fff', 'center');
    this.panel(CFG.canvasWidth / 2 - 250, 300, 500, 130, 'rgba(18,26,16,0.85)');
    this.text('Bertahan sampai Hari ' + Game.day, CFG.canvasWidth / 2, 332, 19, '#ffe9a8', 'center');
    this.text('Serigala dikalahkan: ' + Game.kills + '    ·    Barang dikumpulkan: ' + Game.gathered, CFG.canvasWidth / 2, 364, 16, '#fff', 'center');
    this.text('Api dibuat: ' + World.fires.length + '    ·    Shelter: ' + World.shelters.length, CFG.canvasWidth / 2, 394, 16, '#fff', 'center');
    this.bigButton('↻  MAIN LAGI  (R)', CFG.canvasWidth / 2, 490, 340, 60, 'restart');
    this.text('Tips: nyalakan api sebelum senja — serigala takut cahaya.', CFG.canvasWidth / 2, 560, 15, '#ffd9a0', 'center');
  },

  drawWin() {
    const c = this.ctx;
    c.fillStyle = 'rgba(10,30,12,0.66)';
    c.fillRect(0, 0, CFG.canvasWidth, CFG.canvasHeight);
    this.text('🏆  KAMU BERTAHAN!  🏆', CFG.canvasWidth / 2, 200, 52, '#ffd23f', 'center');
    this.text('Tiga malam di Pulau Rimba kau lewati. Fajar Hari 4 milikmu!', CFG.canvasWidth / 2, 256, 20, '#fff', 'center');
    this.panel(CFG.canvasWidth / 2 - 250, 296, 500, 130, 'rgba(18,26,16,0.85)');
    this.text('Serigala dikalahkan: ' + Game.kills + '    ·    Barang dikumpulkan: ' + Game.gathered, CFG.canvasWidth / 2, 330, 17, '#fff', 'center');
    this.text('Api dibuat: ' + World.fires.length + '    ·    Shelter: ' + World.shelters.length, CFG.canvasWidth / 2, 362, 17, '#fff', 'center');
    this.text('HP tersisa: ' + fmt(Player.hp) + '    ·    Lapar: ' + fmt(Player.hunger), CFG.canvasWidth / 2, 394, 17, '#fff', 'center');
    this.text('Beruang Bromo: ' + (Boss.defeated ? 'DIKALAHKAN 🐻' : 'lolos…') + '    ·    Bedeng: ' + Farming.plots.length, CFG.canvasWidth / 2, 416, 15, '#ffd23f', 'center');
    this.bigButton('🌅  LANJUTKAN BERTAHAN', CFG.canvasWidth / 2, 480, 380, 58, 'continue');
    this.bigButton('↻  MAIN LAGI  (R)', CFG.canvasWidth / 2, 556, 380, 58, 'restart');
  },

  // Klik pada tombol layar / panel craft / slot inventaris. Kembalikan aksi atau null.
  handleClick(x, y) {
    for (const b of this.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.action;
    }
    if (Crafting.panelOpen && Game.state === 'playing') {
      for (const r of this.craftRects) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.action;
      }
    }
    return null;
  },
};
