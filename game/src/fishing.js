// Pulau Rimba v2 — fishing.js
// Memancing di danau barat laut: butuh Pancingan (craft), lalu berdiri di
// tepi danau dan tahan E. Ikan = makanan baru (+30 lapar) dan alasan
// menjelajah ke sisi lain peta, jauh dari lapangan awal yang aman.
const Fishing = {
  progress: 0, // 0..1 menuju tangkapan
  caught: 0,

  reset() { this.progress = 0; this.caught = 0; },

  // Jarak elips ternormalisasi ke pusat danau: <1 di dalam, ~1 di tepi.
  pondFactor(x, y) {
    const dx = (x - World.pond.x) / World.pond.rx;
    const dy = (y - World.pond.y) / World.pond.ry;
    return dx * dx + dy * dy;
  },

  update(dt) {
    if (!Player.hasRod || Player.dead) { this.progress = 0; return; }
    const inZone = this.pondFactor(Player.x, Player.y) < 1.45;
    const gathering = !!Player.gatherTarget;
    if (inZone && !gathering && Input.down('e')) {
      this.progress += dt / CFG.fishCatchSec;
      // Gelembung air saat menunggu.
      if (Math.random() < dt * 6) {
        const bx = Player.x + (Math.random() * 60 - 30);
        const by = Player.y + 30 + Math.random() * 30;
        Game.spawnParticles(bx, by, '#7fd4e8', 2);
      }
      if (this.progress >= 1) {
        this.progress = 0;
        this.caught++;
        Game.addItem('fish', 1);
        Game.addFloatText(Player.x, Player.y - 44, '+1 Ikan!', '#7fd4e8');
        Game.spawnParticles(Player.x, Player.y + 20, '#7fd4e8', 10);
        AudioSys.pickup();
        Game.log('Dapat 1 Ikan! Tekan tombol ikan di inventory untuk makan.');
        Game.checkObjectives();
      }
    } else if (this.progress > 0) {
      this.progress = Math.max(0, this.progress - dt * 0.8);
    }
  },

  draw() {
    if (this.progress <= 0 || !Player.hasRod) return;
    const c = Render.ctx;
    const cam = Game.camera;
    const px = Player.x - cam.x, py = Player.y - cam.y;
    // Tali pancing ke arah danau.
    const a = angleTo(Player.x, Player.y, World.pond.x, World.pond.y);
    const bx = px + Math.cos(a) * 46, by = py + 26 + Math.sin(a) * 46;
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(px, py - 6); c.lineTo(bx, by); c.stroke();
    c.fillStyle = '#ff5a5a';
    c.beginPath(); c.arc(bx, by, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(bx, by - 2, 2, 0, Math.PI * 2); c.fill();
    Render.text('Memancing…', px, py - 56, 14, '#bfe8ff', 'center');
    // Cincin progress di atas pemain.
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 5;
    c.beginPath(); c.arc(px, py - 40, 12, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#7fd4e8';
    c.beginPath(); c.arc(px, py - 40, 12, -Math.PI / 2, -Math.PI / 2 + this.progress * Math.PI * 2); c.stroke();
  },
};
