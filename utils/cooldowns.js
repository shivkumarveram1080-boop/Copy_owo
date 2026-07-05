const db = require('../db');

function ms(now) { return Math.floor(now); }

function checkCooldown(userId, command) {
  const exp = db.getCooldown(userId, command);
  const now = Math.floor(Date.now());
  if (!exp) return 0;
  if (exp <= now) {
    db.clearCooldown(userId, command);
    return 0;
  }
  return exp - now;
}

function setCooldown(userId, command, msFromNow) {
  const expiresAt = Math.floor(Date.now() + msFromNow);
  db.setCooldown(userId, command, expiresAt);
}

module.exports = { checkCooldown, setCooldown };
