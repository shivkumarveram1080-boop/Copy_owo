// Database layer (better-sqlite3)
const Database = require('better-sqlite3');
const db = new Database('auris.sqlite');
db.pragma('journal_mode = WAL');

// Schemas
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  balance INTEGER DEFAULT 0,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  last_daily INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS cooldowns (
  id TEXT PRIMARY KEY, -- user_command
  user_id TEXT,
  command TEXT,
  expires_at INTEGER
);

CREATE TABLE IF NOT EXISTS inventory (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  item_id TEXT,
  qty INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS pets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  pet_type TEXT,
  name TEXT,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  equipped INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS crates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  crate_type TEXT,
  user_id TEXT,
  created_at INTEGER DEFAULT (strftime('%s','now'))
);

CREATE TABLE IF NOT EXISTS quests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  quest_key TEXT,
  progress INTEGER DEFAULT 0,
  completed INTEGER DEFAULT 0
);
`);

// User helpers
const ensureUserStmt = db.prepare('INSERT OR IGNORE INTO users (id, balance, xp, level, last_daily) VALUES (?, 0, 0, 1, 0)');
const getUserStmt = db.prepare('SELECT * FROM users WHERE id = ?');
const addBalanceStmt = db.prepare('UPDATE users SET balance = balance + ? WHERE id = ?');
const setBalanceStmt = db.prepare('UPDATE users SET balance = ? WHERE id = ?');
const addXpStmt = db.prepare('UPDATE users SET xp = xp + ?, level = level + ? WHERE id = ?');
const setLastDailyStmt = db.prepare('UPDATE users SET last_daily = ? WHERE id = ?');
const setXpStmt = db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?');

function ensureUser(userId) {
  ensureUserStmt.run(userId);
}

function getUser(userId) {
  ensureUser(userId);
  return getUserStmt.get(userId);
}

function getBalance(userId) {
  const u = getUser(userId);
  return u ? u.balance : 0;
}

function addBalance(userId, amount) {
  ensureUser(userId);
  addBalanceStmt.run(amount, userId);
  return getBalance(userId);
}

function setBalance(userId, amount) {
  ensureUser(userId);
  setBalanceStmt.run(amount, userId);
}

function giveBalance(fromId, toId, amount) {
  const tx = db.transaction((fromId, toId, amount) => {
    ensureUser(fromId);
    ensureUser(toId);
    const from = getUser(fromId);
    if (!from || from.balance < amount) throw new Error('Insufficient funds');
    addBalance(fromId, -amount);
    addBalance(toId, amount);
  });
  tx(fromId, toId, amount);
}

// Cooldowns
const setCooldownStmt = db.prepare('INSERT OR REPLACE INTO cooldowns (id, user_id, command, expires_at) VALUES (?, ?, ?, ?)');
const getCooldownStmt = db.prepare('SELECT * FROM cooldowns WHERE id = ?');
const delCooldownStmt = db.prepare('DELETE FROM cooldowns WHERE id = ?');

function getCooldown(userId, command) {
  const id = `${userId}_${command}`;
  const row = getCooldownStmt.get(id);
  if (!row) return null;
  return row.expires_at;
}
function setCooldown(userId, command, expiresAt) {
  const id = `${userId}_${command}`;
  setCooldownStmt.run(id, userId, command, expiresAt);
}
function clearCooldown(userId, command) {
  const id = `${userId}_${command}`;
  delCooldownStmt.run(id);
}

// Inventory
const addItemStmt = db.prepare('INSERT INTO inventory (user_id, item_id, qty) VALUES (?, ?, ?) ON CONFLICT(user_id, item_id) DO UPDATE SET qty = qty + excluded.qty');
const getInvStmt = db.prepare('SELECT item_id, qty FROM inventory WHERE user_id = ?');
const getItemStmt = db.prepare('SELECT id, item_id, qty FROM inventory WHERE user_id = ? AND item_id = ?');
const removeItemStmt = db.prepare('UPDATE inventory SET qty = qty - ? WHERE user_id = ? AND item_id = ?');
const deleteZeroStmt = db.prepare('DELETE FROM inventory WHERE user_id = ? AND item_id = ? AND qty <= 0');

function addItem(userId, itemId, qty = 1) {
  addItemStmt.run(userId, itemId, qty);
}
function getInventory(userId) {
  return getInvStmt.all(userId);
}
function removeItem(userId, itemId, qty = 1) {
  const row = getItemStmt.get(userId, itemId);
  if (!row || row.qty < qty) throw new Error('Not enough items');
  removeItemStmt.run(qty, userId, itemId);
  deleteZeroStmt.run(userId, itemId);
}

// Pets
const addPetStmt = db.prepare('INSERT INTO pets (user_id, pet_type, name, level, xp, equipped) VALUES (?, ?, ?, 1, 0, ?)');
const getPetsStmt = db.prepare('SELECT * FROM pets WHERE user_id = ?');
const getPetByIdStmt = db.prepare('SELECT * FROM pets WHERE id = ? AND user_id = ?');
const updatePetStmt = db.prepare('UPDATE pets SET name = ?, level = ?, xp = ?, equipped = ? WHERE id = ?');

function adoptPet(userId, petType, name, equipped = 0) {
  addPetStmt.run(userId, petType, name, equipped);
}
function getPets(userId) {
  return getPetsStmt.all(userId);
}
function getPet(userId, petId) {
  return getPetByIdStmt.get(petId, userId);
}
function updatePet(petId, name, level, xp, equipped) {
  updatePetStmt.run(name, level, xp, equipped, petId);
}

// Crates
const addCrateStmt = db.prepare('INSERT INTO crates (crate_type, user_id) VALUES (?, ?)');
const getCratesStmt = db.prepare('SELECT crate_type, count(*) as qty FROM crates WHERE user_id = ? GROUP BY crate_type');
const takeCrateStmt = db.prepare('DELETE FROM crates WHERE id = (SELECT id FROM crates WHERE user_id = ? AND crate_type = ? LIMIT 1)');

function addCrate(userId, crateType) {
  addCrateStmt.run(crateType, userId);
}
function getCrates(userId) {
  return getCratesStmt.all(userId);
}
function openCrate(userId, crateType) {
  const info = getCratesStmt.get(userId, crateType);
  // remove one crate of that type
  const res = db.transaction(() => {
    takeCrateStmt.run(userId, crateType);
  });
  try { res(); } catch (e) { throw new Error('No crate'); }
}

// Quests
const addQuestStmt = db.prepare('INSERT INTO quests (user_id, quest_key, progress, completed) VALUES (?, ?, 0, 0)');
const getQuestsStmt = db.prepare('SELECT * FROM quests WHERE user_id = ?');
const updateQuestStmt = db.prepare('UPDATE quests SET progress = ?, completed = ? WHERE id = ?');

function getQuests(userId) {
  return getQuestsStmt.all(userId);
}
function addQuest(userId, key) {
  addQuestStmt.run(userId, key);
}
function updateQuest(id, progress, completed) {
  updateQuestStmt.run(progress, completed, id);
}

module.exports = {
  ensureUser,
  getUser,
  getBalance,
  addBalance,
  setBalance,
  giveBalance,
  getCooldown,
  setCooldown,
  clearCooldown,
  addItem,
  getInventory,
  removeItem,
  adoptPet,
  getPets,
  getPet,
  updatePet,
  addCrate,
  getCrates,
  addQuest,
  getQuests,
  updateQuest,
  setLastDaily: (uid, ts) => setLastDailyStmt.run(ts, uid),
  getLastDaily: (uid) => { const u = getUser(uid); return u.last_daily || 0; },
  addXp: (uid, xpDelta, levelDelta = 0) => addXpStmt.run(xpDelta, levelDelta, uid),
  setXp: (uid, xp, level) => setXpStmt.run(xp, level, uid)
};
