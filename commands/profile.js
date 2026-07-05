const db = require('../db');
const C = 'Ⱥ';
module.exports = {
  name: 'profile',
  description: 'Show user profile',
  async execute({ message, args }) {
    const uid = (args[0] && /^\d+$/.test(args[0])) ? args[0] : message.author.id;
    const u = db.getUser(uid);
    if (!u) return message.reply('User not found');
    return message.reply(`<@${uid}> — Balance: ${C}${u.balance} — Level: ${u.level} XP:${u.xp}`);
  }
};
