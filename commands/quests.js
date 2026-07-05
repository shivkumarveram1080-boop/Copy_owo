const db = require('../db');
module.exports = {
  name: 'quests',
  description: 'Show active quests',
  async execute({ message }) {
    const quests = db.getQuests(message.author.id);
    if (!quests || quests.length === 0) return message.reply('No active quests.');
    const lines = quests.map(q => `#${q.id} — ${q.quest_key} — ${q.progress} — ${q.completed ? 'Done' : 'In progress'}`);
    return message.reply('Quests:\n' + lines.join('\n'));
  }
};
