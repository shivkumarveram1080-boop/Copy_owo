module.exports = {
  name: 'ping',
  description: 'Ping',
  async execute({ message }) {
    const sent = await message.reply('Pong!');
    sent.edit(`Pong! Latency: ${sent.createdTimestamp - message.createdTimestamp}ms`);
  }
};
