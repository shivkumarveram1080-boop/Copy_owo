const C = 'Ⱥ';
const db = require('../db');
const drops = require('../utils/drops');
const { checkCooldown, setCooldown } = require('../utils/cooldowns');

module.exports = {
  name: 'hunt',
  description: 'Hunt for meat/items/pets',
  async execute({ message }) {
    const uid = message.author.id;
    const rem = checkCooldown(uid, 'hunt');
    const cd = 3 * 60 * 1000; // 3 min
    if (rem > 0) return message.reply(`Hunt cooldown. Wait ${Math.ceil(rem/1000)}s`);
    const roll = Math.random();
    if (roll < 0.06) {
      const p = drops.randomPet();
      db.adoptPet(uid, p.pet, `${p.pet}`, 0);
      setCooldown(uid, 'hunt', cd);
      return message.reply(`You hunted and found a pet: **${p.pet}** (rarity: ${p.rarity})`);
    } else {
      const it = drops.randomItem();
      db.addItem(uid, it.item, 1);
      setCooldown(uid, 'hunt', cd);
      return message.reply(`You hunted and looted **${it.item}** (rarity: ${it.rarity})`);
    }
  }
};
