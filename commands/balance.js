const C = 'Ⱥ';
const db = require('../db');
module.exports = {
  name: 'balance',
  description: 'Show balance',
  async execute({ message, args }) {
    let target = message.author;
    if (args[0]) {
      const m = args[0].match(/^<@!?(\d+)>$/);
      if (m) target = { id: m[1], username: null };
      else if (/^\d+$/.test(args[0])) target = { id: args[0], username: null };
    }
    const bal = db.getBalance(target.id);
    const who = target.username ? target.username : `<@${target.id}>`;
    return message.reply(`${who} has ${C}${bal.toLocaleString()}`);
  }
};
