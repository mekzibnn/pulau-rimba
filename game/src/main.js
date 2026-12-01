// Pulau Rimba — main.js
// Boot + loop utama + routing klik/tombol antar layar + mode tangkapan & self-test.
const Main = {
  canvas: null,
  ctx: null,
  last: 0,
  raf: 0,

  boot() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    Input.init(this.canvas);
    Render.init(this.ctx);
    World.build();
    Scenery.build();
    Player.reset(CFG.worldWidth / 2, CFG.worldHeight / 2);
    Game.snapCamera();

    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    const selftest = params.get('selftest') === '1';
    if (shot) {
      Game.applyShot(shot);
    } else {
      Game.state = 'title';
    }
    // Klik pertama membangunkan audio (aturan browser).
    window.addEventListener('pointerdown', () => { AudioSys.init(); AudioSys.resume(); }, { once: false });

    this.last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    if (selftest) setTimeout(() => this.runSelfTest(), 600);
    window.__game = { Game, Player, Wolves, World, Crafting, CFG, Boss, Farming, Biomes, FX };
  },

  frame(dt) {
    // Tombol global per layar.
    if (Input.down('enter') && !this._enterDown) {
      if (Game.state === 'title') { AudioSys.init(); Game.newRun(); }
      else if (Game.state === 'gameover' || Game.state === 'win') Game.newRun();
    }
    this._enterDown = Input.down('enter');
    if (Input.down('r') && !this._rDown) {
      if (Game.state === 'gameover' || Game.state === 'win' || Game.state === 'paused') Game.newRun();
    }
    this._rDown = Input.down('r');
    if (Input.down('p') && !this._pDown2 && Game.state === 'paused') Game.state = 'playing';
    this._pDown2 = Input.down('p');

    const click = Input.consumeClick();
    if (click) {
      AudioSys.init(); AudioSys.resume();
      const action = Render.handleClick(click.x, click.y);
      if (action === 'start' || action === 'restart') Game.newRun();
      else if (action === 'resume') Game.state = 'playing';
      else if (action === 'continue') { Game.state = 'playing'; Game.won = true; }
      else if (action && action.indexOf('craft:') === 0) {
        const r = RECIPES.find((x) => x.id === action.slice(6));
        if (r) Crafting.craft(r);
      } else if (action && action.indexOf('eat:') === 0) {
        Crafting.eat(action.slice(4));
      }
    }
    // Craft lewat tombol angka 1-6 saat panel terbuka.
    if (Crafting.panelOpen && Game.state === 'playing') {
      for (const r of RECIPES) {
        const k = 'k' + r.key;
        if (Input.down(r.key) && !this[k]) Crafting.craft(r);
        this[k] = Input.down(r.key);
      }
    }
    Game.update(dt);
    Render.draw();
    Input.endFrame();
  },

  // Self-test headless (?selftest=1): memainkan loop sungguhan lewat API game,
  // lalu menulis hasilnya ke layar + console + document.title.
  runSelfTest() {
    const out = [];
    const check = (name, ok) => out.push((ok ? 'PASS' : 'FAIL') + ' ' + name);
    try {
      Game.newRun();
      check('newRun -> playing', Game.state === 'playing');
      try { Render.draw(); check('render draw() tanpa error', true); } catch (e) { check('render draw() tanpa error', false); }
      // 1. Jalan.
      const x0 = Player.x;
      Input.sim = { keys: { d: true }, mouseX: 640, mouseY: 360, mouseDown: false };
      for (let i = 0; i < 30; i++) Game.update(1 / 60);
      check('player bergerak (WASD)', Player.x > x0 + 50);
      Input.sim = null;
      // 2. Gather kayu: teleport ke pohon terdekat, tahan E.
      const tree = World.nodes.find((n) => n.kind === 'tree' && n.alive);
      Player.x = tree.x; Player.y = tree.y + 40;
      Input.sim = { keys: { e: true }, mouseX: 640, mouseY: 360, mouseDown: false };
      for (let i = 0; i < 60 * 6; i++) Game.update(1 / 60);
      check('gather kayu > 0', Crafting.count('wood') >= 3);
      Input.sim = null;
      // 3. Craft api + tombak (beri resource dulu).
      Crafting.inv.wood += 20; Crafting.inv.stone += 20;
      check('craft api unggun', Crafting.craft(RECIPES[0]) && World.fires.length === 1);
      check('craft tombak', Crafting.craft(RECIPES[1]) && Player.hasSpear);
      check('craft kapak', Crafting.craft(RECIPES[2]) && Player.hasAxe);
      check('craft shelter', Crafting.craft(RECIPES[3]) && World.shelters.length === 1);
      // 4. Serigala: bersihkan spawn liar saat gather, lalu spawn, serang sampai mati.
      Wolves.list = [];
      Wolves.spawn(Player.x + 60, Player.y);
      const w = Wolves.list[0];
      let guard = 0;
      while (Wolves.list.length && guard++ < 40) { Player.face = angleTo(Player.x, Player.y, w.x, w.y); Player.attackCd = 0; Player.tryAttack(); Wolves.hitFromPlayer(); }
      check('serigala bisa dibunuh tombak', Wolves.list.length === 0);
      check('daging dijatuhkan', Crafting.count('meat') >= 2);
      // 5. Makan & masak.
      Crafting.inv.berry = 3; Player.hunger = 50;
      check('makan buah +lapar', Crafting.eat('berry') && Player.hunger > 50);
      check('masak daging di dekat api', Crafting.craft(RECIPES[5]) && Crafting.count('cooked') >= 1);
      // 6. Siklus malam: paksa sebelum senja -> malam (lewat dusk, timer spawn dipersingkat), serigala spawn.
      Game.timeOfDay = 0.40;
      for (let i = 0; i < 60 * 20; i++) Game.update(1 / 60);
      check('malam: serigala muncul', Wolves.list.length >= 1);
      check('malam: cahaya gelap', lightOf(Game.timeOfDay) < 0.4);
      // 7. Lapar 0 -> HP turun; mati -> game over; restart.
      Player.hunger = 0; Player.hp = 5;
      for (let i = 0; i < 60 * 3; i++) Game.update(1 / 60);
      check('mati -> gameover', Game.state === 'gameover' || Player.dead);
      Game.newRun();
      check('restart -> playing', Game.state === 'playing' && Player.hp === 100);
      // 7b. Ular v2: spawn, gigit meracuni, racun menguras HP, lalu dibunuh tombak.
      Snakes.list = [];
      Snakes.spawn(Player.x + 60, Player.y);
      const sn = Snakes.list[0];
      sn.x = Player.x + 30; sn.y = Player.y;
      sn.attackCd = 0;
      Snakes.update(1 / 60, false);
      check('ular menggigit + meracuni', Player.poison > 0);
      // Setelah restart, tombak harus dibuat lagi (reset menghapusnya).
      Crafting.inv.wood += 10; Crafting.inv.stone += 10;
      Crafting.craft(RECIPES[1]);
      let guard2 = 0;
      while (Snakes.list.length && guard2++ < 40) { Player.face = angleTo(Player.x, Player.y, sn.x, sn.y); Player.attackCd = 0; Player.tryAttack(); Snakes.hitFromPlayer(); }
      check('ular bisa dibunuh tombak', Snakes.list.length === 0);
      for (let i = 0; i < 60; i++) Game.update(1 / 60);
      check('racun menguras HP', Player.hp < 96);
      // 7c. Pancingan + memancing di danau v2.
      Crafting.inv.wood += 5; Crafting.inv.stone += 5;
      check('craft pancingan', Crafting.craft(RECIPES[6]) && Player.hasRod);
      Player.x = World.pond.x + World.pond.rx + 30; Player.y = World.pond.y;
      World.nodes = World.nodes.filter((n) => dist(n.x, n.y, Player.x, Player.y) > 150);
      Input.sim = { keys: { e: true }, mouseX: 640, mouseY: 360, mouseDown: false };
      for (let i = 0; i < 60 * 4; i++) Game.update(1 / 60);
      Input.sim = null;
      check('memancing dapat ikan', Crafting.count('fish') >= 1);
      Player.hunger = 50;
      check('makan ikan +lapar', Crafting.eat('fish') && Player.hunger > 50);
      // 7d. Bos + kebun + biom v3.
      Game.day = 3;
      Boss.spawn();
      check('bos beruang muncul malam hari 3', !!Boss.bear && Boss.bear.hp === CFG.bossHp);
      Boss.bear.x = Player.x + 60; Boss.bear.y = Player.y;
      let guard3 = 0;
      while (Boss.bear && guard3++ < 40) { Player.face = angleTo(Player.x, Player.y, Boss.bear.x, Boss.bear.y); Player.attackCd = 0; Player.tryAttack(); Boss.hitFromPlayer(); }
      check('bos bisa dibunuh tombak', !Boss.bear && Boss.defeated);
      check('bos menjatuhkan 6 daging', Crafting.count('meat') >= 6);
      check('kebun bisa dibuat', Crafting.craft(RECIPES[7]) && Farming.plots.length === 1);
      const plot = Farming.plots[0];
      Player.x = plot.x; Player.y = plot.y + 40;
      Crafting.inv.berry = 1;
      Input.sim = { keys: { e: true }, mouseX: 640, mouseY: 360, mouseDown: false };
      for (let i = 0; i < 60 * 3; i++) Game.update(1 / 60);
      Input.sim = null;
      check('benih tertanam', plot.stage >= 1);
      plot.growAt = Game.timeSec - 1; plot.stage = 2;
      Farming.update(1 / 60);
      check('tanaman tumbuh jadi siap panen', plot.stage === 3);
      Input.sim = { keys: { e: true }, mouseX: 640, mouseY: 360, mouseDown: false };
      for (let i = 0; i < 60 * 3; i++) Game.update(1 / 60);
      Input.sim = null;
      check('panen dapat 3 buah', Crafting.count('berry') >= 3);
      check('biom hutan lebat di timur', Biomes.zoneAt(2200, 900) === 'Hutan Lebat');
      check('biom padang di tengah', Biomes.zoneAt(1300, 900) === 'Padang Rimba');
      check('biom pantai di selatan', Biomes.zoneAt(1300, 1750) === 'Pantai');
      // 8. Menang di fajar hari 4.
      Game.day = 3; Game.timeOfDay = 0.99;
      for (let i = 0; i < 60 * 3; i++) Game.update(1 / 60);
      check('fajar hari 4 -> win', Game.state === 'win');
    } catch (e) {
      out.push('FAIL exception: ' + e.message);
    }
    const fails = out.filter((l) => l.indexOf('FAIL') === 0).length;
    const summary = fails === 0 ? 'SELFTEST: ALL PASS (' + out.length + ' checks)' : 'SELFTEST: ' + fails + ' FAIL';
    out.push(summary);
    console.log(out.join('\n'));
    document.title = summary;
    const div = document.createElement('div');
    div.id = 'selftest';
    div.textContent = summary + ' — ' + out.join(' | ');
    div.style.cssText = 'position:fixed;left:0;top:0;background:#000;color:#0f0;font:14px monospace;z-index:99;padding:4px';
    document.body.appendChild(div);
    Game.selftest = { out, fails };
  },
};

window.addEventListener('DOMContentLoaded', () => Main.boot());
