// Drop tables and random helpers
const { randomInt } = require('crypto');

// Define some item and pet drop tables, rarity weights, and crate pools.
// You can expand this data with more items/pets/rarities.
const ITEMS = {
  common: ['stone', 'stick'],
  uncommon: ['iron', 'berries'],
  rare: ['golden_fish', 'rare_meat'],
  epic: ['epic_scale'],
  legendary: ['auris_gem']
};

const PETS = {
  common: ['bunny', 'kitten'],
  rare: ['wolf'],
  epic: ['griffin'],
  legendary: ['auris_drake']
};

const RARITY_WEIGHTS = [
  ['legendary', 1],
  ['epic', 4],
  ['rare', 15],
  ['uncommon', 30],
  ['common', 50]
];

function weightedChoice(weights) {
  const total = weights.reduce((s, [, w]) => s + w, 0);
  let pick = Math.random() * total;
  for (const [key, w] of weights) {
    if (pick < w) return key;
    pick -= w;
  }
  return weights[weights.length - 1][0];
}

function randomItem() {
  const rarity = weightedChoice(RARITY_WEIGHTS);
  const pool = ITEMS[rarity] || ITEMS.common;
  const idx = Math.floor(Math.random() * pool.length);
  return { item: pool[idx], rarity };
}

function randomPet() {
  const rarity = weightedChoice(RARITY_WEIGHTS);
  const pool = PETS[rarity] || PETS.common;
  const idx = Math.floor(Math.random() * pool.length);
  return { pet: pool[idx], rarity };
}

module.exports = {
  randomItem,
  randomPet
};
