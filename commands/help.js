const commands = [
  'ping', 'balance', 'daily', 'work', 'fish', 'hunt', 'shop', 'buy', 'sell',
  'inventory', 'give', 'leaderboard', 'adopt', 'pets', 'pet', 'crate', 'open', 'profile', 'battle', 'quests'
];
module.exports = {
  name: 'help',
  description: 'List commands',
  async execute({ message, prefix }) {
    return message.reply(`Auris commands (use with prefix "Owo"): \n${commands.map(c => `• ${prefix} ${c}`).join('\n')}`);
  }
};
