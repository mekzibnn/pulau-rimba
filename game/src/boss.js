// Pulau Rimba v3 — boss.js
// Ancaman puncak: Beruang "Bromo". Muncul senja Hari 3 — besar, lambat,
// pukulannya berat, kadang menyeruduk. Api hanya memperlambatnya, bukan
// menakutinya seperti serigala. Mengalahkannya = 6 Daging + objektif bos.
const Boss = {
  bear: null,       // { x, y, hp, face, attackCd, walkPhase, state, stateT, chargeCd, chargeAngle, hitDone }
  warned: false,
  defeated: false,

  reset() { this.bear = null; this.warned = false; this.defeated = false; },

  warn() {
    if (this.warned || this.defeated) return;
    this.warned = true;
    Game.log('⚠ BERUANG BROMO DATANG! Raksasa itu lapar — jaga jarak!');
    AudioSys.howl();
    this.spawn();
  },

  spawn() {
    if (this.bear) return;
    const a = Math.random() * Math.PI * 2;
    const x = clamp(Player.x + Math.cos(a) * 650, 60, CFG.worldWidth - 60);
    const y = clamp(Player.y + Math.sin(a) * 650, 60, CFG.worldHeight - 60);
    this.bear = {
      x, y, hp: CFG.bossHp, face: 0, attackCd: 0,
      walkPhase: 0, state: 'chase', stateT: 0, chargeCd: 4,
      chargeAngle: 0, hitDone: false,
    };
    Game.addFloatText(x, y - 70, '🐻 BERUANG BROMO!', '#ffb84d');
  },

  update(dt, isNight) {
    const b = this.bear;
    if (!b || Player.dead) return;
    if (b.attackCd > 0) b.attackCd -= dt;
    const d = dist(b.x, b.y, Player.x, Player.y);
    const nearFire = World.litFireNear(b.x, b.y, 200);
    const slow = nearFire ? 0.5 : 1;
    if (b.state === 'windup') {
      b.stateT -= dt;
      b.face = b.chargeAngle;
      if (b.stateT <= 0) { b.state = 'charge'; b.stateT = 0.8; b.hitDone = false; }
      return;
    }
    if (b.state === 'charge') {
      b.stateT -= dt;
      b.x += Math.cos(b.chargeAngle) * 260 * dt;
      b.y += Math.sin(b.chargeAngle) * 260 * dt;
      b.walkPhase += dt * 14;
      if (!b.hitDone && dist(b.x, b.y, Player.x, Player.y) < CFG.bossRadius + CFG.playerRadius + 6) {
        b.hitDone = true;
        Player.hurt(CFG.bossDamage);
        Game.addFloatText(Player.x, Player.y - 34, '-' + CFG.bossDamage + ' HP (SERUDUK!)', '#ff5a5a');
      }
      if (b.stateT <= 0) { b.state = 'chase'; b.chargeCd = 6; }
      b.x = clamp(b.x, 40, CFG.worldWidth - 40);
      b.y = clamp(b.y, 40, CFG.worldHeight - 40);
      return;
    }
    // Chase: berjalan mengancam ke arah pemain, kadang bersiap menyeruduk.
    b.chargeCd -= dt;
    if (b.chargeCd <= 0 && d < 420 && d > 120) {
      b.state = 'windup'; b.stateT = 0.7;
      b.chargeAngle = angleTo(b.x, b.y, Player.x, Player.y);
      AudioSys.tone(90, 0.5, 'sawtooth', 0.2, 60);
      return;
    }
    const a = angleTo(b.x, b.y, Player.x, Player.y);
    b.face = a;
    if (d > CFG.bossRadius + CFG.playerRadius + 4) {
      b.x += Math.cos(a) * CFG.bossSpeed * slow * dt;
      b.y += Math.sin(a) * CFG.bossSpeed * slow * dt;
      b.walkPhase += dt * 9;
    } else if (b.attackCd <= 0) {
      b.attackCd = CFG.bossAttackCooldown;
      Player.hurt(CFG.bossDamage);
      Game.addFloatText(Player.x, Player.y - 34, '-' + CFG.bossDamage + ' HP', '#ff5a5a');
    }
    b.x = clamp(b.x, 40, CFG.worldWidth - 40);
    b.y = clamp(b.y, 40, CFG.worldHeight - 40);
  },

  // Serangan pemain: busur depan, radius besar, knockback kecil (dia berat).
  hitFromPlayer() {
    const b = this.bear;
    if (!b) return 0;
    const range = Player.attackRange();
    const dmg = Player.attackDamage();
    const d = dist(Player.x, Player.y, b.x, b.y);
    if (d > range + CFG.bossRadius) return 0;
    let da = Math.atan2(b.y - Player.y, b.x - Player.x) - Player.face;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    if (Math.abs(da) > 1.15) return 0;
    b.hp -= dmg;
    Game.addFloatText(b.x, b.y - 60, '-' + dmg, '#ffd23f');
    Game.spawnParticles(b.x, b.y, '#8a5a2b', 9);
    b.x += Math.cos(Player.face) * 2; b.y += Math.sin(Player.face) * 2; // berat: hampir tak bergeming
    if (b.hp <= 0) {
      this.bear = null;
      this.defeated = true;
      Game.addItem('meat', CFG.bossMeatDrop);
      Game.addFloatText(Player.x, Player.y - 44, 'BERUANG KALAH! +' + CFG.bossMeatDrop + ' Daging', '#ffd23f');
      Game.log('Beruang Bromo dikalahkan — dapat ' + CFG.bossMeatDrop + ' Daging!');
      Game.objectiveDone('boss');
      AudioSys.tone(70, 0.8, 'sawtooth', 0.25, 40);
      return 1;
    }
    return 1;
  },

  draw() {
    const b = this.bear;
    if (!b) return;
    const c = Render.ctx;
    const cam = Game.camera;
    const x = b.x - cam.x, y = b.y - cam.y;
    // Panah bahaya kalau di luar layar.
    if (x < -40 || x > CFG.canvasWidth + 40 || y < -40 || y > CFG.canvasHeight + 40) {
      const cx = clamp(x, 30, CFG.canvasWidth - 30), cy = clamp(y, 60, CFG.canvasHeight - 30);
      const a = Math.atan2(y - cy, x - cx);
      c.save();
      c.translate(cx, cy); c.rotate(a);
      c.fillStyle = '#b07a3f';
      c.beginPath(); c.moveTo(16, 0); c.lineTo(-12, -12); c.lineTo(-12, 12); c.closePath(); c.fill();
      c.restore();
      Render.text('BOS BERUANG!', cx, cy - 24, 13, '#ffb84d', 'center');
      return;
    }
    const dir = Math.cos(b.face) >= 0 ? 1 : -1;
    const rear = b.state === 'windup';
    const bob = Math.sin(b.walkPhase) * 3;
    const s = rear ? 1.08 : 1;
    // Bayangan besar.
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.beginPath(); c.ellipse(x, y + 22, 52 * s, 14, 0, 0, Math.PI * 2); c.fill();
    // Kaki.
    c.strokeStyle = '#4a2f1c'; c.lineWidth = 12; c.lineCap = 'round';
    const step = Math.sin(b.walkPhase) * 8;
    c.beginPath();
    c.moveTo(x - 26, y + 6); c.lineTo(x - 26 + step, y + 22);
    c.moveTo(x + 26, y + 6); c.lineTo(x + 26 - step, y + 22);
    c.moveTo(x - 10, y + 8); c.lineTo(x - 10 - step, y + 22);
    c.moveTo(x + 10, y + 8); c.lineTo(x + 10 + step, y + 22);
    c.stroke();
    // Badan besar coklat.
    c.fillStyle = '#6b4a2f';
    c.beginPath(); c.ellipse(x, y - (rear ? 8 : 0), 52 * s, 32 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#7d5a3a';
    c.beginPath(); c.ellipse(x, y + 8, 34 * s, 18 * s, 0, 0, Math.PI * 2); c.fill();
    // Kepala + telinga bulat + moncong.
    const hx = x + dir * 52 * s, hy = y - 18 - (rear ? 14 : 0) + bob * 0.4;
    c.fillStyle = '#6b4a2f';
    c.beginPath(); c.arc(hx, hy, 20 * s, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(hx - 12, hy - 14, 8, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(hx + 12, hy - 14, 8, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#8a6a42';
    c.beginPath(); c.arc(hx - 12, hy - 14, 4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(hx + 12, hy - 14, 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#a8814f';
    c.beginPath(); c.ellipse(hx + dir * 12, hy + 6, 11, 8, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a1a0c';
    c.beginPath(); c.arc(hx + dir * 18, hy + 4, 4, 0, Math.PI * 2); c.fill();
    // Mata marah.
    c.fillStyle = '#ff2e2e';
    c.beginPath(); c.arc(hx + dir * 2, hy - 6, 3.4, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(hx + dir * 10, hy - 7, 3, 0, Math.PI * 2); c.fill();
    // Cakar di kaki depan saat menyeruduk.
    if (b.state === 'charge') {
      c.strokeStyle = '#e8e0cc'; c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        c.moveTo(hx + dir * 14, hy + 16 + i * 5);
        c.lineTo(hx + dir * 26, hy + 18 + i * 5);
      }
      c.stroke();
    }
    if (rear) Render.text('!', x, y - 64, 30, '#ff3b30', 'center');
    // Bar HP + nama di atas beruang.
    Render.bar(x - 42, y - 78, 84, 8, Math.max(0, b.hp) / CFG.bossHp, '#e5484d');
    Render.text('🐻 BROMO', x, y - 88, 13, '#ffb84d', 'center');
  },

  // Bar bos di atas layar saat beruang hidup.
  drawBar() {
    const b = this.bear;
    if (!b || Game.state !== 'playing') return;
    const w = 420, x = (CFG.canvasWidth - w) / 2, y = 196; // di bawah panel objektif agar tak menutup teksnya
    Render.panel(x - 10, y - 8, w + 20, 44, 'rgba(24,14,8,0.85)', 'rgba(255,184,77,0.8)');
    Render.text('🐻  BERUANG BROMO — BOS HARI 3', CFG.canvasWidth / 2, y + 6, 14, '#ffb84d', 'center');
    Render.bar(x, y + 18, w, 10, Math.max(0, b.hp) / CFG.bossHp, '#e5484d');
  },
};
