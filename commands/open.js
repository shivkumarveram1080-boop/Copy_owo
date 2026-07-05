const db = require('../db');
const drops = require('../utils/drops');
const C = 'Ⱥ';
module.exports = {
  name: 'open',
  description: 'Open a crate: open small_crate',
  async execute({ message, args }) {
    if (!args[0]) return message.reply('Usage: open <crate_type>');
    const crateType = args[0];
    // naive check: look for a crate
    const crates = db.getCrates(message.author.id);
    const found = crates.find(c => c.crate_type === crateType);
    if (!found) return message.reply('You have no such crate.');
    // remove crate
    try {
      db.openCrate(message.author.id, crateType); // implementation removes one (throws if none)
    } catch (e) {
      return message.reply('No crates of that type.');
    }
    // reward: item or pet
    const roll = Math.random();
    if (roll < 0.07) {
      const p = drops.randomPet();
      db.adoptPet(message.author.id, p.pet, `${p.pet}`, 0);
      return message.reply(`You opened a ${crateType} and found a pet: **${p.pet}** (rarity ${p.rarity})`);
    } else {
      const it = drops.randomItem();
      db.addItem(message.author.id, it.item, 1);
      return message.reply(`You opened a ${crateType} and received **${it.item}** (rarity ${it.rarity})`);
    }
  }
};
