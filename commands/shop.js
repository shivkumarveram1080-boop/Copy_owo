const db = require('../db');
const C = 'Ⱥ';
const SHOP = [
  { id: 'small_crate', name: 'Small Crate', price: 500, type: 'crate' },
  { id: 'key', name: 'Crate Key', price: 100, type: 'item' },
  { id: 'feed', name: 'Pet Feed', price: 50, type: 'item' }
];
module.exports = {
  name: 'shop',
  description: 'Show shop items',
  async execute({ message }) {
    const lines = SHOP.map(s => `${s.id} — ${s.name} — ${C}${s.price}`);
    return message.reply('Shop:\n' + lines.join('\n') + '\nBuy with `Owo buy <item_id> [qty]`');
  }
};
