const db = require('../db');
const drops = require('../utils/drops');
const { checkCooldown, setCooldown } = require('../utils/cooldowns');
module.exports = {
  name: 'battle',
  description: 'Simple PvE battle',
  async execute({ message }) {
    const uid = message.author.id;
    const rem = checkCooldown(uid, 'battle');
    const cd = 2 * 60 * 1000;
    if (rem > 0) return message.reply('Battle is on cooldown.');
    // simple fight: compare random user power vs monster power
    const userPower = 50 + Math.floor(Math.random() * 100);
    const monster = 40 + Math.floor(Math.random() * 120);
    if (userPower >= monster) {
      const reward = 200 + Math.floor(Math.random() * 400);
      db.addBalance(uid, reward);
      // small xp
      db.addXp(uid, 20, 0);
      setCooldown(uid, 'battle', cd);
      return message.reply(`You defeated the monster! Power ${userPower} vs ${monster}. Reward: Ⱥ${reward} and 20 XP.`);
    } else {
      setCooldown(uid, 'battle', cd);
      return message.reply(`You lost the battle. Power ${userPower} vs ${monster}. Try again later.`);
    }
  }
};
