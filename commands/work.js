const C = 'Ⱥ';
const db = require('../db');
const { checkCooldown, setCooldown } = require('../utils/cooldowns');

module.exports = {
  name: 'work',
  description: 'Do some work for money',
  async execute({ message }) {
    const uid = message.author.id;
    const rem = checkCooldown(uid, 'work');
    const cd = 20 * 60 * 1000; // 20 minutes
    if (rem > 0) return message.reply(`Work is on cooldown. Wait ${Math.ceil(rem/1000)}s`);
    const earned = Math.floor(200 + Math.random() * 800);
    db.addBalance(uid, earned);
    setCooldown(uid, 'work', cd);
    return message.reply(`You worked and earned ${C}${earned}`);
  }
};
