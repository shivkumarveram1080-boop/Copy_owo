const db = require('../db');
module.exports = {
  name: 'inventory',
  description: 'Show your inventory',
  async execute({ message, args }) {
    const uid = (args[0] && /^\d+$/.test(args[0])) ? args[0] : message.author.id;
    const inv = db.getInventory(uid);
    if (!inv || inv.length === 0) return message.reply('Inventory is empty.');
    const lines = inv.map(i => `${i.item_id} x${i.qty}`);
    return message.reply('Inventory:\n' + lines.join('\n'));
  }
};
