// Pulau Rimba v2 — snakes.js
// Musuh kedua: Ular Berbisa "Sisi". Beda total dari serigala —
// lambat, bersembunyi di semak, aktif di siang hari, gigitannya meracuni
// (HP terkuras perlahan) bukan damage besar seketika.
const Snakes = {
  list: [],
  spawnTimer: 18,
  idSeq: 1,

  reset() { this.list = []; this.spawnTimer = 18; this.idSeq = 1; },

  spawn(x, y) {
    this.list.push({
      id: this.idSeq++, x, y, hp: CFG.snakeHp, face: 0,
      attackCd: 0, walkPhase: Math.random() * 6,
      wa: Math.random() * Math.PI * 2, wt: 2,
    });
  },

  // Ular muncul dari semak buah — tempat yang sama pemain datangi untuk makan.
  spawnNearBush() {
    const bushes = World.nodes.filter((n) => n.kind === 'bush' && n.alive);
    if (bushes.length) {
      const b = bushes[Math.floor(Math.random() * bushes.length)];
      this.spawn(b.x + (Math.random() * 40 - 20), b.y + (Math.random() * 40 - 20));
    } else {
      this.spawn(
        clamp(Player.x + (Math.random() * 600 - 300), 40, CFG.worldWidth - 40),
        clamp(Player.y + (Math.random() * 600 - 300), 40, CFG.worldHeight - 40)
      );
    }
  },

  update(dt, isNight) {
    const phase = phaseOf(Game.timeOfDay);
    const canSpawn = phase === 'dawn' || phase === 'day' || phase === 'dusk';
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = CFG.snakeSpawnSec;
      if (canSpawn && this.list.length < CFG.snakeMax) this.spawnNearBush();
    }
    for (const s of this.list) {
      if (s.attackCd > 0) s.attackCd -= dt;
      const d = dist(s.x, s.y, Player.x, Player.y);
      const speed = isNight ? CFG.snakeSpeed * 0.5 : CFG.snakeSpeed;
      if (d < CFG.snakeChaseRange && !Player.dead) {
        // Mengejar perlahan — bahaya yang merayap, bukan menyerbu.
        const a = angleTo(s.x, s.y, Player.x, Player.y);
        s.face = a;
        if (d > CFG.snakeRadius + CFG.playerRadius + 2) {
          s.x += Math.cos(a) * speed * dt;
          s.y += Math.sin(a) * speed * dt;
          s.walkPhase += dt * 9;
        } else if (s.attackCd <= 0) {
          s.attackCd = CFG.snakeAttackCooldown;
          Player.hurt(CFG.snakeBiteDamage);
          Player.poison = CFG.snakePoisonSec;
          Game.addFloatText(Player.x, Player.y - 34, '-' + CFG.snakeBiteDamage + ' HP RACUN!', '#b6ff7a');
          Game.log('Ular menggigit! Racun menguras HP — makan / perban segera.');
          AudioSys.tone(140, 0.3, 'sawtooth', 0.18, 70);
        }
      } else {
        // Merayap santai di antara semak.
        s.wt -= dt;
        if (s.wt <= 0) { s.wa = Math.random() * Math.PI * 2; s.wt = 2 + Math.random() * 2; }
        s.face = s.wa;
        s.x += Math.cos(s.wa) * speed * 0.4 * dt;
        s.y += Math.sin(s.wa) * speed * 0.4 * dt;
        s.walkPhase += dt * 6;
      }
      s.x = clamp(s.x, 30, CFG.worldWidth - 30);
      s.y = clamp(s.y, 30, CFG.worldHeight - 30);
    }
    this.list = this.list.filter((s) => dist(s.x, s.y, Player.x, Player.y) < 1400);
  },

  // Serangan pemain: kena semua ular dalam jangkauan & busur depan.
  hitFromPlayer() {
    const range = Player.attackRange();
    const dmg = Player.attackDamage();
    let hits = 0;
    for (const s of this.list) {
      const d = dist(Player.x, Player.y, s.x, s.y);
      if (d > range + CFG.snakeRadius) continue;
      let da = Math.atan2(s.y - Player.y, s.x - Player.x) - Player.face;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      if (Math.abs(da) > 1.15) continue;
      s.hp -= dmg;
      hits++;
      Game.addFloatText(s.x, s.y - 26, '-' + dmg, '#ffd23f');
      Game.spawnParticles(s.x, s.y, '#5da244', 7);
      const kb = 26;
      s.x += Math.cos(Player.face) * kb; s.y += Math.sin(Player.face) * kb;
      if (s.hp <= 0) {
        Game.addItem('meat', 1);
        Game.addFloatText(s.x, s.y - 44, 'Ular kalah! +1 Daging', '#b6ff7a');
        Game.log('Ular dikalahkan — dapat 1 Daging.');
        AudioSys.tone(200, 0.35, 'sawtooth', 0.15, 50);
      }
    }
    this.list = this.list.filter((s) => s.hp > 0);
    return hits;
  },

  draw() {
    const c = Render.ctx;
    const cam = Game.camera;
    for (const s of this.list) {
      const x = s.x - cam.x, y = s.y - cam.y;
      if (x < -60 || x > CFG.canvasWidth + 60 || y < -60 || y > CFG.canvasHeight + 60) continue;
      const wiggle = Math.sin(s.walkPhase) * 3;
      const fx = Math.cos(s.face), fy = Math.sin(s.face);
      const px = -fy, py = fx; // tegak lurus arah hadap
      // Bayangan.
      c.fillStyle = 'rgba(0,0,0,0.20)';
      c.beginPath(); c.ellipse(x, y + 10, 22, 6, 0, 0, Math.PI * 2); c.fill();
      // Badan berliku 4 ruas hijau terang dengan outline gelap — harus
      // langsung kebaca beda dari serigala abu-abu di rumput hijau.
      for (let i = 0; i < 4; i++) {
        const bx = x - fx * (i * 13) + px * Math.sin(s.walkPhase + i * 1.4) * 5;
        const by = y - fy * (i * 13) + py * Math.sin(s.walkPhase + i * 1.4) * 5;
        c.fillStyle = '#58b368';
        c.beginPath(); c.arc(bx, by, 12 - i * 1.5, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#14511f'; c.lineWidth = 2; c.stroke();
        c.fillStyle = '#e8f26a';
        c.beginPath(); c.arc(bx, by + 5, 4.5, 0, Math.PI * 2); c.fill();
      }
      // Kepala segitiga + mata kuning + lidah merah bercabang.
      const hx = x + fx * 12, hy = y + fy * 12;
      c.fillStyle = '#46a34a';
      c.beginPath();
      c.moveTo(hx + fx * 10, hy + fy * 10);
      c.lineTo(hx + px * 8, hy + py * 8);
      c.lineTo(hx - px * 8, hy - py * 8);
      c.closePath(); c.fill();
      c.fillStyle = '#ffd23f';
      c.beginPath(); c.arc(hx + px * 4, hy + py * 4 - 2, 2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(hx - px * 4, hy - py * 4 - 2, 2, 0, Math.PI * 2); c.fill();
      if (Math.sin(Game.timeSec * 5 + s.id) > 0.2) {
        c.strokeStyle = '#ff3b30'; c.lineWidth = 2;
        c.beginPath();
        c.moveTo(hx + fx * 10, hy + fy * 10);
        c.lineTo(hx + fx * 20, hy + fy * 20);
        c.lineTo(hx + fx * 24 + px * 3, hy + fy * 24 + py * 3);
        c.moveTo(hx + fx * 20, hy + fy * 20);
        c.lineTo(hx + fx * 24 - px * 3, hy + fy * 24 - py * 3);
        c.stroke();
      }
      void wiggle;
      if (s.hp < CFG.snakeHp) {
        Render.bar(x - 18, y - 32, 36, 5, s.hp / CFG.snakeHp, '#7dff5a');
      }
    }
  },
};
