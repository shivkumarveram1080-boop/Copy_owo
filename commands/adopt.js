const db = require('../db');
module.exports = {
  name: 'adopt',
  description: 'Adopt a pet (from shop or special events)',
  async execute({ message, args }) {
    // simple: adopt by pet_type and name
    if (!args[0]) return message.reply('Usage: adopt <pet_type> [name]');
    const petType = args[0];
    const name = args.slice(1).join(' ') || petType;
    db.adoptPet(message.author.id, petType, name, 0);
    return message.reply(`You adopted **${name}** the ${petType}!`);
  }
};
