const db = require('../db');
const C = 'Ⱥ';
module.exports = {
  name: 'give',
  description: 'Give someone money',
  async execute({ message, args }) {
    if (args.length < 2) return message.reply('Usage: give <@user> <amount>');
    const mention = args[0].match(/^<@!?(\d+)>$/);
    if (!mention) return message.reply('You must mention a user.');
    const to = mention[1];
    const amount = parseInt(args[1].replace(/,/g, ''), 10);
    if (!amount || amount <= 0) return message.reply('Amount must be positive.');
    try {
      db.giveBalance(message.author.id, to, amount);
      return message.reply(`Gave <@${to}> ${C}${amount.toLocaleString()}`);
    } catch (e) {
      return message.reply('Transfer failed: ' + e.message);
    }
  }
};
