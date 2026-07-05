const db = require('../db');
const C = 'Ⱥ';
module.exports = {
  name: 'leaderboard',
  description: 'Top balances',
  async execute({ message }) {
    // quick raw query here to show top 10
    const Database = require('better-sqlite3');
    const local = new Database('auris.sqlite', { readonly: true });
    const rows = local.prepare('SELECT id, balance FROM users ORDER BY balance DESC LIMIT 10').all();
    if (!rows || rows.length === 0) return message.reply('No users yet.');
    const lines = rows.map((r, i) => `${i+1}. <@${r.id}> — ${C}${r.balance.toLocaleString()}`);
    return message.reply('Top users:\n' + lines.join('\n'));
  }
};
