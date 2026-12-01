// Pulau Rimba — config.js
// Satu-satunya tempat angka tuning game tinggal. Semua sistem lain membaca dari sini.
const CFG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  worldWidth: 2600,
  worldHeight: 1800,
  worldSeed: 1337,

  dayLengthSec: 150,          // satu hari penuh (siang + malam) dalam detik
  dayStartTime: 0.06,         // mulai pagi hari pertama
  nightStart: 0.55,           // t >= ini = malam
  duskStart: 0.42,

  playerSpeed: 215,
  playerRadius: 18,
  playerMaxHp: 100,
  playerMaxHunger: 100,
  hungerDrainDay: 0.34,       // per detik
  hungerDrainNight: 0.55,
  starveDamagePerSec: 3,
  shelterHealPerSec: 2.5,
  fireHealPerSec: 0.8,

  punchDamage: 6,
  punchRange: 52,
  punchCooldown: 0.45,
  spearDamage: 18,
  spearRange: 86,
  spearCooldown: 0.34,
  gatherRange: 78,
  gatherRate: 1.0,            // pukulan per detik saat menahan E
  axeGatherMult: 2.1,

  wolfHp: 30,
  wolfSpeedDay: 118,
  wolfSpeedNight: 168,
  wolfDamage: 9,
  wolfAttackCooldown: 1.0,
  wolfRadius: 17,
  wolfDaySpawnSec: 42,
  wolfNightSpawnSec: 9,
  wolfMaxDay: 1,
  wolfMaxNight: 3,
  wolfFireFleeRadius: 185,
  wolfMeatDrop: 2,

  snakeHp: 20,
  snakeSpeed: 62,
  snakeChaseRange: 280,
  snakeBiteDamage: 4,
  snakePoisonSec: 6,
  snakePoisonDps: 2,
  snakeAttackCooldown: 1.5,
  snakeRadius: 14,
  snakeSpawnSec: 26,
  snakeMax: 2,

  bossHp: 220,
  bossSpeed: 95,
  bossDamage: 18,
  bossAttackCooldown: 1.4,
  bossRadius: 34,
  bossSpawnDay: 3,
  bossMeatDrop: 6,

  farmGrowSec: 45,       // detik antar tahap tumbuh bedeng
  farmMaxPlots: 3,

  fishHunger: 30,
  fishCatchSec: 1.4,

  treeWoodYield: 3,
  treeHits: 3,
  rockStoneYield: 3,
  rockHits: 3,
  bushBerryYield: 2,
  bushHits: 2,
  nodeRegrowSec: 70,

  fireFuelSec: 120,
  fireRefuelWood: 3,
  fireRefuelSec: 60,
  fireLightRadius: 270,
  fireWarmRadius: 150,
  fireWolfRadius: 185,

  shelterHealRadius: 130,

  berryHunger: 22,
  cookedHunger: 48,
  cookedHeal: 8,
  rawHunger: 10,
  rawDamage: 5,
  bandageHeal: 30,

  winDay: 4,                  // fajar hari ke-4 = menang
};

// Resep crafting: kunci = id, nama, biaya, syarat, dan apa yang terjadi.
const RECIPES = [
  {
    id: 'campfire', name: 'Api Unggun', key: '1',
    desc: 'Cahaya + hangat. Serigala takut mendekat.',
    cost: { wood: 5, stone: 3 }, needsFire: false, place: 'campfire',
  },
  {
    id: 'spear', name: 'Tombak', key: '2',
    desc: 'Serangan jauh & kuat. Wajib lawan serigala.',
    cost: { wood: 3, stone: 2 }, needsFire: false, place: null,
  },
  {
    id: 'axe', name: 'Kapak', key: '3',
    desc: 'Menebang & memukul batu 2x lebih cepat.',
    cost: { wood: 2, stone: 2 }, needsFire: false, place: null,
  },
  {
    id: 'shelter', name: 'Shelter', key: '4',
    desc: 'Tenda. Berdiri di dekatnya memulihkan HP.',
    cost: { wood: 12, stone: 6 }, needsFire: false, place: 'shelter',
  },
  {
    id: 'bandage', name: 'Perban Daun', key: '5',
    desc: 'Pulihkan 30 HP seketika. Buah jadi obat.',
    cost: { berry: 3 }, needsFire: false, place: null,
  },
  {
    id: 'cooked', name: 'Masak Daging', key: '6',
    desc: 'Panggang 1 daging mentah di api unggun.',
    cost: { meat: 1 }, needsFire: true, place: null,
  },
  {
    id: 'rod', name: 'Pancingan', key: '7',
    desc: 'Pancing ikan di danau. Berdiri di tepi danau, tahan E.',
    cost: { wood: 2, stone: 1 }, needsFire: false, place: null,
  },
  {
    id: 'garden', name: 'Bedeng Tanam', key: '8',
    desc: 'Tanam 1 Buah (E), panen 3 Buah setelah tumbuh.',
    cost: { wood: 4, stone: 2 }, needsFire: false, place: 'garden',
  },
];

const RESOURCE_NAMES = { wood: 'Kayu', stone: 'Batu', berry: 'Buah', meat: 'Daging', cooked: 'Daging Panggang', fish: 'Ikan' };
const RESOURCE_COLORS = { wood: '#b07a3f', stone: '#9aa0a8', berry: '#e5484d', meat: '#d97b6c', cooked: '#f0a35e', fish: '#7fd4e8' };
