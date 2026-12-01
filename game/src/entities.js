// Pulau Rimba — entities.js
// Pemain "Rimba" dan serigala "Awo". Gerak, serang, lapar, dan luka tinggal di sini.
const Player = {
  x: 0, y: 0, vx: 0, vy: 0,
  face: 0,               // sudut hadap (ke mouse)
  walkPhase: 0,
  hp: CFG.playerMaxHp,
  hunger: CFG.playerMaxHunger,
  attackCd: 0,
  hurtCd: 0,
  swing: 0,              // 0..1 animasi ayunan senjata
  swingAngle: 0,
  hasSpear: false,
  hasAxe: false,
  gatherTarget: null,
  gatherProgress: 0,
  dead: false,
  poison: 0,              // detik racun ular tersisa
  hasRod: false,

  reset(x, y) {
    this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.face = -Math.PI / 2;
    this.walkPhase = 0; this.hp = CFG.playerMaxHp; this.hunger = CFG.playerMaxHunger;
    this.attackCd = 0; this.hurtCd = 0; this.swing = 0;
    this.hasSpear = false; this.hasAxe = false;
    this.gatherTarget = null; this.gatherProgress = 0; this.dead = false;
    this.poison = 0; this.hasRod = false;
  },

  move(dt) {
    const ax = Input.axisX(), ay = Input.axisY();
    const len = Math.hypot(ax, ay) || 1;
    const sp = CFG.playerSpeed;
    this.vx = (ax / len) * sp; this.vy = (ay / len) * sp;
    if (ax !== 0 || ay !== 0) {
      this.x = clamp(this.x + this.vx * dt, 30, CFG.worldWidth - 30);
      this.y = clamp(this.y + this.vy * dt, 30, CFG.worldHeight - 30);
      this.walkPhase += dt * 11;
    }
    const m = Input.mousePos();
    const wx = Game.camera.x + m.x, wy = Game.camera.y + m.y;
    if (dist(this.x, this.y, wx, wy) > 12) this.face = angleTo(this.x, this.y, wx, wy);
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.hurtCd > 0) this.hurtCd -= dt;
    if (this.swing > 0) this.swing = Math.max(0, this.swing - dt * 4);
  },

  attackRange() { return this.hasSpear ? CFG.spearRange : CFG.punchRange; },
  attackDamage() { return this.hasSpear ? CFG.spearDamage : CFG.punchDamage; },
  attackCooldown() { return this.hasSpear ? CFG.spearCooldown : CFG.punchCooldown; },

  tryAttack() {
    if (this.attackCd > 0 || this.dead) return false;
    this.attackCd = this.attackCooldown();
    this.swing = 1;
    this.swingAngle = this.face;
    return true;
  },

  // Mengumpulkan dari node terdekat saat menahan E. Mengembalikan teks hasil atau null.
  gather(dt, timeSec) {
    const node = World.nearestNode(this.x, this.y, null, CFG.gatherRange + 14);
    this.gatherTarget = node;
    if (!node || !Input.down('e')) { this.gatherProgress = 0; return null; }
    const rate = CFG.gatherRate * (this.hasAxe ? CFG.axeGatherMult : 1);
    this.gatherProgress += dt * rate;
    if (this.gatherProgress >= 1) {
      this.gatherProgress = 0;
      node.hits -= 1;
      if (node.kind === 'tree') AudioSys.chop(); else if (node.kind === 'rock') AudioSys.rockHit(); else AudioSys.pickup();
      Game.spawnParticles(node.x, node.y - 20, node.kind === 'rock' ? '#b9bec6' : node.kind === 'tree' ? '#8a5a2b' : '#e5484d', 8);
      if (node.hits <= 0) {
        node.alive = false;
        node.regrowAt = timeSec + CFG.nodeRegrowSec;
        if (node.kind === 'tree') { Game.addItem('wood', CFG.treeWoodYield); return '+3 Kayu'; }
        if (node.kind === 'rock') { Game.addItem('stone', CFG.rockStoneYield); return '+3 Batu'; }
        Game.addItem('berry', CFG.bushBerryYield); return '+2 Buah';
      }
      return node.kind === 'tree' ? 'Tok!' : node.kind === 'rock' ? 'Krek!' : 'Petik!';
    }
    return null;
  },

  hurt(amount) {
    if (this.hurtCd > 0 || this.dead) return false;
    this.hurtCd = 0.6;
    this.hp -= amount;
    AudioSys.hurt();
    Game.shake = 9;
    Game.flashRed = 0.35;
    if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    return true;
  },

  drain(dt, isNight) {
    this.hunger -= (isNight ? CFG.hungerDrainNight : CFG.hungerDrainDay) * dt;
    if (this.hunger <= 0) {
      this.hunger = 0;
      this.hp -= CFG.starveDamagePerSec * dt;
      if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    }
    // Racun ular: menguras HP perlahan sampai habis.
    if (this.poison > 0 && !this.dead) {
      this.poison -= dt;
      this.hp -= CFG.snakePoisonDps * dt;
      if (this.hp <= 0) { this.hp = 0; this.dead = true; }
    }
    // Hangat api + teduh shelter memulihkan sedikit.
    if (!this.dead && this.hunger > 40) {
      if (World.litFireNear(this.x, this.y, CFG.fireWarmRadius)) this.hp = Math.min(CFG.playerMaxHp, this.hp + CFG.fireHealPerSec * dt);
      const sh = World.shelters.find((s) => dist(this.x, this.y, s.x, s.y) < CFG.shelterHealRadius);
      if (sh) this.hp = Math.min(CFG.playerMaxHp, this.hp + CFG.shelterHealPerSec * dt);
    }
  },
};

const Wolves = {
  list: [],
  spawnTimer: 6,
  idSeq: 1,

  reset() { this.list = []; this.spawnTimer = 6; this.idSeq = 1; },

  spawn(x, y) {
    this.list.push({
      id: this.idSeq++, x, y, hp: CFG.wolfHp, face: 0,
      attackCd: 0, walkPhase: Math.random() * 6, state: 'hunt', howled: false,
    });
    AudioSys.howl();
  },

  spawnAroundPlayer(isNight) {
    const a = Math.random() * Math.PI * 2;
    const r = 620 + Math.random() * 260;
    const x = clamp(Player.x + Math.cos(a) * r, 40, CFG.worldWidth - 40);
    const y = clamp(Player.y + Math.sin(a) * r, 40, CFG.worldHeight - 40);
    this.spawn(x, y);
  },

  update(dt, isNight) {
    const cap = isNight ? Math.min(CFG.wolfMaxNight, 1 + Game.day) : CFG.wolfMaxDay;
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = isNight ? CFG.wolfNightSpawnSec : CFG.wolfDaySpawnSec;
      if (this.list.length < cap) this.spawnAroundPlayer(isNight);
    }
    for (const w of this.list) {
      if (w.attackCd > 0) w.attackCd -= dt;
      const d = dist(w.x, w.y, Player.x, Player.y);
      const fireNear = World.litFireNear(w.x, w.y, CFG.wolfFireFleeRadius);
      if (fireNear && d < CFG.wolfFireFleeRadius + 60) {
        // Serigala takut api: menjauh.
        w.state = 'flee';
        const a = angleTo(Player.x, Player.y, w.x, w.y);
        w.x += Math.cos(a) * CFG.wolfSpeedDay * dt;
        w.y += Math.sin(a) * CFG.wolfSpeedDay * dt;
        w.face = a;
      } else {
        w.state = 'hunt';
        const a = angleTo(w.x, w.y, Player.x, Player.y);
        w.face = a;
        if (d > CFG.wolfRadius + CFG.playerRadius + 4) {
          const sp = isNight ? CFG.wolfSpeedNight : CFG.wolfSpeedDay;
          w.x += Math.cos(a) * sp * dt;
          w.y += Math.sin(a) * sp * dt;
          w.walkPhase += dt * 12;
        } else if (w.attackCd <= 0 && !Player.dead) {
          w.attackCd = CFG.wolfAttackCooldown;
          Player.hurt(CFG.wolfDamage);
          Game.addFloatText(Player.x, Player.y - 34, '-' + CFG.wolfDamage + ' HP', '#ff5a5a');
        }
      }
      w.x = clamp(w.x, 30, CFG.worldWidth - 30);
      w.y = clamp(w.y, 30, CFG.worldHeight - 30);
    }
    // Buang serigala yang kabur terlalu jauh.
    this.list = this.list.filter((w) => dist(w.x, w.y, Player.x, Player.y) < 1400);
  },

  // Serangan pemain: kena semua serigala dalam jangkauan & busur depan.
  hitFromPlayer() {
    const range = Player.attackRange();
    const dmg = Player.attackDamage();
    let hits = 0;
    for (const w of this.list) {
      const d = dist(Player.x, Player.y, w.x, w.y);
      if (d > range + CFG.wolfRadius) continue;
      let da = Math.atan2(w.y - Player.y, w.x - Player.x) - Player.face;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      if (Math.abs(da) > 1.15) continue;
      w.hp -= dmg;
      hits++;
      Game.addFloatText(w.x, w.y - 26, '-' + dmg, '#ffd23f');
      Game.spawnParticles(w.x, w.y, '#c94f4f', 7);
      const kb = 26;
      w.x += Math.cos(Player.face) * kb; w.y += Math.sin(Player.face) * kb;
      if (w.hp <= 0) {
        Game.addItem('meat', CFG.wolfMeatDrop);
        Game.addFloatText(w.x, w.y - 44, 'Serigala kalah! +2 Daging', '#ffb3b3');
        Game.log('Serigala dikalahkan — dapat 2 Daging mentah.');
        AudioSys.wolfDie();
      }
    }
    this.list = this.list.filter((w) => w.hp > 0);
    return hits;
  },
};
