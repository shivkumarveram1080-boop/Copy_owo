const db = require('../db');
module.exports = {
  name: 'pet',
  description: 'Manage a pet: pet equip|feed|rename <id> [value]',
  async execute({ message, args }) {
    if (args.length < 2) return message.reply('Usage: pet <equip|feed|rename> <petId> [value]');
    const action = args[0];
    const id = parseInt(args[1], 10);
    if (!id) return message.reply('Invalid pet id');
    const pet = db.getPet(message.author.id, id);
    if (!pet) return message.reply('Pet not found');
    if (action === 'equip') {
      // unequip all then equip
      const pets = db.getPets(message.author.id);
      for (const p of pets) {
        db.updatePet(p.id, p.name, p.level, p.xp, 0);
      }
      db.updatePet(pet.id, pet.name, pet.level, pet.xp, 1);
      return message.reply(`Equipped pet #${pet.id} ${pet.name}`);
    } else if (action === 'rename') {
      const name = args.slice(2).join(' ');
      if (!name) return message.reply('Provide a name');
      db.updatePet(pet.id, name, pet.level, pet.xp, pet.equipped);
      return message.reply(`Renamed pet #${pet.id} to ${name}`);
    } else if (action === 'feed') {
      // feeding increases xp and possibly level
      const feedItem = 'feed';
      try {
        db.removeItem(message.author.id, feedItem, 1);
      } catch (e) {
        return message.reply('You need a Pet Feed item to feed.');
      }
      const newXp = pet.xp + 50;
      let newLevel = pet.level;
      if (newXp >= newLevel * 100) {
        newLevel += 1;
      }
      db.updatePet(pet.id, pet.name, newLevel, newXp, pet.equipped);
      return message.reply(`You fed ${pet.name}. Now L${newLevel} XP:${newXp}`);
    }
    return message.reply('Unknown pet action');
  }
};
