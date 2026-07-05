const db = require('../db');
const C = 'Ⱥ';
const SHOP = {
  small_crate: { id: 'small_crate', name: 'Small Crate', price: 500, type: 'crate' },
  key: { id: 'key', name: 'Crate Key', price: 100, type: 'item' },
  feed: { id: 'feed', name: 'Pet Feed', price: 50, type: 'item' }
};
module.exports = {
  name: 'buy',
  description: 'Buy from shop',
  async execute({ message, args }) {
    if (!args[0]) return message.reply('Usage: buy <item_id> [qty]');
    const id = args[0];
    const qty = Math.max(1, parseInt(args[1] || '1', 10) || 1);
    const entry = SHOP[id];
    if (!entry) return message.reply('Unknown shop item');
    const cost = entry.price * qty;
    const bal = db.getBalance(message.author.id);
    if (bal < cost) return message.reply('Insufficient funds');
    db.addBalance(message.author.id, -cost);
    if (entry.type === 'crate') {
      for (let i = 0; i < qty; i++) db.addCrate(message.author.id, entry.id);
    } else {
      db.addItem(message.author.id, entry.id, qty);
    }
    return message.reply(`You bought ${qty} x ${entry.name} for ${C}${cost}`);
  }
};
