const C = 'Ⱥ';
const db = require('../db');
const drops = require('../utils/drops');
const { checkCooldown, setCooldown } = require('../utils/cooldowns');

module.exports = {
  name: 'fish',
  description: 'Fish for items/pets',
  async execute({ message }) {
    const uid = message.author.id;
    const rem = checkCooldown(uid, 'fish');
    const cd = 2 * 60 * 1000; // 2 min
    if (rem > 0) return message.reply(`Fishing cooldown. Wait ${Math.ceil(rem/1000)}s`);
    // chance to get item or pet
    const roll = Math.random();
    if (roll < 0.08) {
      const p = drops.randomPet();
      db.adoptPet(uid, p.pet, `${p.pet}`, 0);
      setCooldown(uid, 'fish', cd);
      return message.reply(`You found a pet while fishing: **${p.pet}** (rarity: ${p.rarity})`);
    } else {
      const it = drops.randomItem();
      db.addItem(uid, it.item, 1);
      setCooldown(uid, 'fish', cd);
      return message.reply(`You fished up a **${it.item}** (rarity: ${it.rarity})`);
    }
  }
};
