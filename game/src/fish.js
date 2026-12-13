// Nuomici Fishing — the fish: species, rarity tiers, prices, looks and how
// hard each one fights. One job: everything a fish is, and which fish bites.
export const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

export const RARITY_COLORS = {
  Common: '#9fb7c9',
  Uncommon: '#7ec850',
  Rare: '#5aa9ff',
  Epic: '#b678ff',
  Legendary: '#ffb02e',
};

// shape drives the Canvas drawing: minnow (small round), bluegill (deep
// body), carp/koi (barbels + flowing tail), perch (spiky dorsal), trout
// (streamlined + spots), catfish (whiskers), puffer (round + spikes), eel
// (long and wavy), dragon (horns + long fins).
export const SPECIES = [
  { id: 'mochi-minnow', name: 'Mochi Minnow', rarity: 'Common', price: 3, weightMin: 0.1, weightMax: 0.4, size: 0.7, body: '#ffd9e8', belly: '#fff6ec', fin: '#f26d96', shape: 'minnow', struggle: 0.5, note: 'Tiny, round and sweet.' },
  { id: 'sunny-bluegill', name: 'Sunny Bluegill', rarity: 'Common', price: 4, weightMin: 0.2, weightMax: 0.6, size: 0.8, body: '#ffb347', belly: '#ffe9b0', fin: '#ff8c42', shape: 'bluegill', struggle: 0.6, note: 'Glows like the last sun.' },
  { id: 'pink-carp', name: 'Pink Carp', rarity: 'Common', price: 6, weightMin: 0.5, weightMax: 1.4, size: 1.0, body: '#ff9ebb', belly: '#ffd6e3', fin: '#f26d96', shape: 'carp', struggle: 0.7, note: 'The lake regular.' },
  { id: 'golden-koi', name: 'Golden Koi', rarity: 'Uncommon', price: 14, weightMin: 0.6, weightMax: 1.8, size: 1.1, body: '#ffd34d', belly: '#fff3c4', fin: '#ff9e2e', shape: 'koi', struggle: 0.9, note: 'A lucky flash of gold.' },
  { id: 'twilight-perch', name: 'Twilight Perch', rarity: 'Uncommon', price: 12, weightMin: 0.4, weightMax: 1.2, size: 0.95, body: '#8f7bff', belly: '#d9d2ff', fin: '#5a3fd4', shape: 'perch', struggle: 0.9, note: 'Only bites at dusk.' },
  { id: 'sakura-trout', name: 'Sakura Trout', rarity: 'Rare', price: 28, weightMin: 0.8, weightMax: 2.4, size: 1.25, body: '#ff8fb0', belly: '#ffe3ec', fin: '#e85d8a', shape: 'trout', struggle: 1.3, note: 'Petals on its back.' },
  { id: 'moon-catfish', name: 'Moon Catfish', rarity: 'Rare', price: 34, weightMin: 1.5, weightMax: 4.0, size: 1.5, body: '#7a6a9e', belly: '#cfc4e8', fin: '#4c3a78', shape: 'catfish', struggle: 1.5, note: 'Whiskers like moonlight.' },
  { id: 'starry-puffer', name: 'Starry Puffer', rarity: 'Epic', price: 60, weightMin: 0.5, weightMax: 1.1, size: 1.0, body: '#ffe066', belly: '#fff9d6', fin: '#f2b705', shape: 'puffer', struggle: 1.7, note: 'Puffs up like a star.' },
  { id: 'aurora-eel', name: 'Aurora Eel', rarity: 'Epic', price: 75, weightMin: 1.0, weightMax: 3.0, size: 1.7, body: '#5eead4', belly: '#d1fae5', fin: '#0d9488', shape: 'eel', struggle: 1.9, note: 'Swims in ribbons of light.' },
  { id: 'mochi-dragonfish', name: 'Mochi Dragonfish', rarity: 'Legendary', price: 150, weightMin: 2.0, weightMax: 5.0, size: 1.9, body: '#ff6b9d', belly: '#ffd6e3', fin: '#ffd34d', shape: 'dragon', struggle: 2.4, note: 'The lake keeps one legend.' },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) ?? null;
}

// Base rarity weights for a plain cast. Bait multiplies each rarity's
// weight; a far cast (deep water) lifts Rare+ a little more.
const BASE_RARITY_WEIGHTS = { Common: 55, Uncommon: 25, Rare: 13, Epic: 5, Legendary: 2 };

export const BAIT_RARITY_MULT = {
  plain: { Common: 1, Uncommon: 1, Rare: 1, Epic: 1, Legendary: 1 },
  sesame: { Common: 0.7, Uncommon: 1.0, Rare: 1.8, Epic: 1.6, Legendary: 1.4 },
  matcha: { Common: 0.45, Uncommon: 0.9, Rare: 2.2, Epic: 2.4, Legendary: 2.2 },
};

/**
 * Roll which species bites. `baitId` is plain/sesame/matcha, `castFar` is
 * 0 (close) to 1 (far edge of the rod's reach). Returns a species object.
 */
export function rollFish(random, baitId, castFar) {
  const mult = BAIT_RARITY_MULT[baitId] ?? BAIT_RARITY_MULT.plain;
  const weights = RARITIES.map((rarity) => {
    let w = BASE_RARITY_WEIGHTS[rarity] * mult[rarity];
    if (rarity !== 'Common' && rarity !== 'Uncommon') w *= 1 + 0.25 * castFar;
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = random.next() * total;
  let rarity = RARITIES[0];
  for (let i = 0; i < RARITIES.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) {
      rarity = RARITIES[i];
      break;
    }
  }
  const pool = SPECIES.filter((s) => s.rarity === rarity);
  return random.pick(pool);
}

/** Roll a catch weight (kg) inside the species' range. */
export function rollWeight(random, species) {
  return random.range(species.weightMin, species.weightMax);
}

/** A heavier fish of its kind is worth a little more. */
export function catchValue(species, weight) {
  const norm = (weight - species.weightMin) / Math.max(0.01, species.weightMax - species.weightMin);
  return Math.round(species.price * (0.85 + 0.3 * norm));
}

/** Only Rare and above flash a direction arrow while they lunge. */
export function showsDirectionArrow(species) {
  return species.rarity === 'Rare' || species.rarity === 'Epic' || species.rarity === 'Legendary';
}
