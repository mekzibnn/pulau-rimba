// Pulau Rimba — util.js
// Pembantu kecil: RNG ber-seed, matematika, dan teks mengambang.

function makeRng(seed) {
  let s = seed >>> 0;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function dist(ax, ay, bx, by) { const dx = bx - ax, dy = by - ay; return Math.sqrt(dx * dx + dy * dy); }
function angleTo(ax, ay, bx, by) { return Math.atan2(by - ay, bx - ax); }

// Jam dunia (0..1) -> label fase: 'dawn' | 'day' | 'dusk' | 'night'.
function phaseOf(t) {
  if (t < 0.08) return 'dawn';
  if (t < CFG.duskStart) return 'day';
  if (t < CFG.nightStart) return 'dusk';
  return 'night';
}

// Jam dunia (0..1) -> tingkat cahaya 0 (gelap gulita) .. 1 (terang).
function lightOf(t) {
  if (t < 0.08) return lerp(0.45, 1, t / 0.08);
  if (t < CFG.duskStart) return 1;
  if (t < CFG.nightStart) return lerp(1, 0.16, (t - CFG.duskStart) / (CFG.nightStart - CFG.duskStart));
  if (t < 0.92) return 0.16;
  return lerp(0.16, 0.45, (t - 0.92) / 0.08);
}

function formatClock(t) {
  // t=0 adalah fajar ~06:00, t=0.25 tengah hari ~12:00, t=0.55 malam ~19:00.
  const total = (6 + t * 24) % 24;
  const hours = Math.floor(total);
  const mins = Math.floor((total - hours) * 60);
  return String(hours).padStart(2, '0') + ':' + String(mins).padStart(2, '0');
}

function fmt(n) { return String(Math.max(0, Math.floor(n))); }
