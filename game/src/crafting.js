// Pulau Rimba — crafting.js
// Inventaris + resep. Crafting adalah jantung loop gather -> craft -> survive.
const Crafting = {
  inv: { wood: 0, stone: 0, berry: 0, meat: 0, cooked: 0, fish: 0 },
  panelOpen: false,

  reset() {
    this.inv = { wood: 0, stone: 0, berry: 0, meat: 0, cooked: 0, fish: 0 };
    this.panelOpen = false;
  },

  count(id) { return this.inv[id] || 0; },

  canAfford(cost) {
    for (const k in cost) if ((this.inv[k] || 0) < cost[k]) return false;
    return true;
  },

  pay(cost) {
    for (const k in cost) this.inv[k] -= cost[k];
  },

  // Api unggun hanya bisa dibuat kalau ada api menyala di dekat pemain.
  nearLitFire() {
    return World.litFireNear(Player.x, Player.y, 170);
  },

  canCraft(recipe) {
    if (!this.canAfford(recipe.cost)) return false;
    if (recipe.needsFire && !this.nearLitFire()) return false;
    if (recipe.id === 'spear' && Player.hasSpear) return false;
    if (recipe.id === 'axe' && Player.hasAxe) return false;
    if (recipe.id === 'rod' && Player.hasRod) return false;
    if (recipe.id === 'garden' && Farming.plots.length >= CFG.farmMaxPlots) return false;
    return true;
  },

  craft(recipe) {
    if (!this.canCraft(recipe)) return false;
    this.pay(recipe.cost);
    AudioSys.craft();
    if (recipe.id === 'campfire') {
      World.fires.push({ x: Player.x + 44, y: Player.y + 30, fuel: CFG.fireFuelSec, lit: true });
      AudioSys.ignite();
      Game.log('Api unggun menyala! Serigala takut mendekat.');
      Game.objectiveDone('fire');
    } else if (recipe.id === 'spear') {
      Player.hasSpear = true;
      Game.log('Tombak dibuat! Klik untuk menyerang dari jauh.');
      Game.objectiveDone('spear');
    } else if (recipe.id === 'axe') {
      Player.hasAxe = true;
      Game.log('Kapak dibuat! Mengumpulkan jadi 2x lebih cepat.');
    } else if (recipe.id === 'shelter') {
      World.shelters.push({ x: Player.x + 60, y: Player.y + 44 });
      Game.log('Shelter berdiri! Berdiri di dekatnya memulihkan HP.');
      Game.objectiveDone('shelter');
    } else if (recipe.id === 'bandage') {
      Player.hp = Math.min(CFG.playerMaxHp, Player.hp + CFG.bandageHeal);
      Game.addFloatText(Player.x, Player.y - 40, '+' + CFG.bandageHeal + ' HP', '#7dff8a');
      Game.log('Perban dipakai, HP pulih 30.');
    } else if (recipe.id === 'cooked') {
      this.inv.cooked += 1;
      Game.log('Daging dipanggang. Lebih mengenyangkan!');
    } else if (recipe.id === 'rod') {
      Player.hasRod = true;
      Game.log('Pancingan dibuat! Berdiri di tepi danau lalu tahan E.');
    } else if (recipe.id === 'garden') {
      Farming.plots.push({ x: Player.x + 60, y: Player.y + 44, stage: 0, growAt: 0, progress: 0 });
      Game.log('Bedeng tanam dibuat! Tanam 1 Buah dengan E di dekatnya.');
    }
    Game.spawnParticles(Player.x, Player.y - 20, '#ffd23f', 10);
    return true;
  },

  eat(kind) {
    if (kind === 'berry' && this.inv.berry > 0) {
      this.inv.berry--;
      Player.hunger = Math.min(CFG.playerMaxHunger, Player.hunger + CFG.berryHunger);
      AudioSys.eat();
      Game.addFloatText(Player.x, Player.y - 40, '+Buah', '#7dff8a');
      return true;
    }
    if (kind === 'cooked' && this.inv.cooked > 0) {
      this.inv.cooked--;
      Player.hunger = Math.min(CFG.playerMaxHunger, Player.hunger + CFG.cookedHunger);
      Player.hp = Math.min(CFG.playerMaxHp, Player.hp + CFG.cookedHeal);
      AudioSys.eat();
      Game.addFloatText(Player.x, Player.y - 40, '+48 Lapar, +8 HP', '#7dff8a');
      return true;
    }
    if (kind === 'fish' && this.inv.fish > 0) {
      this.inv.fish--;
      Player.hunger = Math.min(CFG.playerMaxHunger, Player.hunger + CFG.fishHunger);
      AudioSys.eat();
      Game.addFloatText(Player.x, Player.y - 40, '+Ikan', '#7dff8a');
      return true;
    }
    if (kind === 'meat' && this.inv.meat > 0) {
      // Pilihan putus asa: daging mentah mengenyangkan sedikit tapi melukai.
      this.inv.meat--;
      Player.hunger = Math.min(CFG.playerMaxHunger, Player.hunger + CFG.rawHunger);
      Player.hp = Math.max(1, Player.hp - CFG.rawDamage);
      AudioSys.eat();
      Game.addFloatText(Player.x, Player.y - 40, '+10 Lapar, -5 HP', '#ff9a5a');
      Game.log('Daging mentah dimakan mentah-mentah. Lebih baik dimasak di api.');
      return true;
    }
    return false;
  },
};
