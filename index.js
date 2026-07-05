// Auris - main
require('dotenv').config();
const { Client, GatewayIntentBits, Partials, ActivityType } = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel]
});

// Prefix handling: matches leading word "Owo" case-insensitive
const PREFIX_REGEX = /^Owo\b/i;

client.commands = new Map();
const commandsPath = path.join(__dirname, 'commands');
if (!fs.existsSync(commandsPath)) fs.mkdirSync(commandsPath, { recursive: true });
for (const file of fs.readdirSync(commandsPath)) {
  if (!file.endsWith('.js')) continue;
  const cmd = require(path.join(commandsPath, file));
  if (cmd && cmd.name) client.commands.set(cmd.name.toLowerCase(), cmd);
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
  client.user.setPresence({ activities: [{ name: 'Auris | Owo', type: ActivityType.Playing }], status: 'online' });
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  const content = message.content.trim();
  const match = content.match(PREFIX_REGEX);
  if (!match) return;

  const prefixUsed = match[0];
  const after = content.slice(prefixUsed.length).trim();
  if (!after) return;

  const [cmdName, ...args] = after.split(/\s+/);
  const cmd = client.commands.get(cmdName.toLowerCase());
  if (!cmd) {
    return message.reply(`Unknown command. Try \`${prefixUsed} help\`.`);
  }

  try {
    await cmd.execute({ client, message, args, prefix: prefixUsed });
  } catch (err) {
    console.error('Command error', err);
    message.reply('There was an error running that command.');
  }
});

if (!process.env.BOT_TOKEN) {
  console.error('BOT_TOKEN not set in environment (see .env.example).');
  process.exit(1);
}

client.login(process.env.BOT_TOKEN);
