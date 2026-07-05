const db = require('../db');
module.exports = {
  name: 'pets',
  description: 'List your pets',
  async execute({ message }) {
    const pets = db.getPets(message.author.id);
    if (!pets || pets.length === 0) return message.reply('You have no pets.');
    const lines = pets.map(p => `#${p.id} — ${p.name} (${p.pet_type}) L${p.level} XP:${p.xp} ${p.equipped ? '[Equipped]' : ''}`);
    return message.reply('Your pets:\n' + lines.join('\n'));
  }
};
