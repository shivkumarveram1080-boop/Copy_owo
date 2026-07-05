const C = 'Ⱥ';
const db = require('../db');
const { checkCooldown, setCooldown } = require('../utils/cooldowns');
module.exports = {
  name: 'daily',
  description: 'Claim daily reward',
  async execute({ message }) {
    const uid = message.author.id;
    const remaining = checkCooldown(uid, 'daily');
    const dayMs = 24 * 60 * 60 * 1000;
    if (remaining > 0) {
      const h = Math.floor(remaining / (3600000));
      const m = Math.floor((remaining % (3600000)) / 60000);
      return message.reply(`You've already claimed daily. Come back in ${h}h ${m}m.`);
    }
    const amount = 1000;
    db.addBalance(uid, amount);
    setCooldown(uid, 'daily', dayMs);
    return message.reply(`You claimed daily ${C}${amount.toLocaleString()}`);
  }
};
