// Nuomici Fishing — the fish: 24 species in 5 rarity tiers (6 Common /
// 6 Uncommon / 5 Rare / 4 Epic / 3 Legendary), prices, looks and how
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
  { id: 'mochi-minnow', name: 'Mochi Minnow', rarity: 'Common', price: 3, weightMin: 0.1, weightMax: 0.4, size: 0.7, body: '#ffd9e8', belly: '#fff6ec', fin: '#f26d96', shape: 'minnow', struggle: 0.5, mark: 'sparkle', note: 'Tiny, round and sweet.' },
  { id: 'sunny-bluegill', name: 'Sunny Bluegill', rarity: 'Common', price: 4, weightMin: 0.2, weightMax: 0.6, size: 0.8, body: '#ffb347', belly: '#ffe9b0', fin: '#ff8c42', shape: 'bluegill', struggle: 0.6, mark: 'bands', note: 'Glows like the last sun.' },
  { id: 'pink-carp', name: 'Pink Carp', rarity: 'Common', price: 6, weightMin: 0.5, weightMax: 1.4, size: 1.0, body: '#ff9ebb', belly: '#ffd6e3', fin: '#f26d96', shape: 'carp', struggle: 0.7, mark: 'spots', note: 'The lake regular.' },
  { id: 'golden-koi', name: 'Golden Koi', rarity: 'Uncommon', price: 14, weightMin: 0.6, weightMax: 1.8, size: 1.1, body: '#ffd34d', belly: '#fff3c4', fin: '#ff9e2e', shape: 'koi', struggle: 0.9, mark: 'sparkle', note: 'A lucky flash of gold.' },
  { id: 'twilight-perch', name: 'Twilight Perch', rarity: 'Uncommon', price: 12, weightMin: 0.4, weightMax: 1.2, size: 0.95, body: '#8f7bff', belly: '#d9d2ff', fin: '#5a3fd4', shape: 'perch', struggle: 0.9, mark: 'bands', note: 'Only bites at dusk.' },
  { id: 'sakura-trout', name: 'Sakura Trout', rarity: 'Rare', price: 28, weightMin: 0.8, weightMax: 2.4, size: 1.25, body: '#ff8fb0', belly: '#ffe3ec', fin: '#e85d8a', shape: 'trout', struggle: 1.3, mark: 'spots', note: 'Petals on its back.' },
  { id: 'moon-catfish', name: 'Moon Catfish', rarity: 'Rare', price: 34, weightMin: 1.5, weightMax: 4.0, size: 1.5, body: '#7a6a9e', belly: '#cfc4e8', fin: '#4c3a78', shape: 'catfish', struggle: 1.5, mark: 'sparkle', note: 'Whiskers like moonlight.' },
  { id: 'starry-puffer', name: 'Starry Puffer', rarity: 'Epic', price: 60, weightMin: 0.5, weightMax: 1.1, size: 1.0, body: '#ffe066', belly: '#fff9d6', fin: '#f2b705', shape: 'puffer', struggle: 1.7, mark: 'spots', note: 'Puffs up like a star.' },
  { id: 'aurora-eel', name: 'Aurora Eel', rarity: 'Epic', price: 75, weightMin: 1.0, weightMax: 3.0, size: 1.7, body: '#5eead4', belly: '#d1fae5', fin: '#0d9488', shape: 'eel', struggle: 1.9, mark: 'bands', note: 'Swims in ribbons of light.' },
  { id: 'mochi-dragonfish', name: 'Mochi Dragonfish', rarity: 'Legendary', price: 150, weightMin: 2.0, weightMax: 5.0, size: 1.9, body: '#ff6b9d', belly: '#ffd6e3', fin: '#ffd34d', shape: 'dragon', struggle: 2.4, mark: 'sparkle', note: 'The lake keeps one legend.' },
  { id: 'dusk-guppy', name: 'Dusk Guppy', rarity: 'Common', price: 3, weightMin: 0.1, weightMax: 0.3, size: 0.65, body: '#c4b5fd', belly: '#ede9fe', fin: '#7c3aed', shape: 'minnow', struggle: 0.45, mark: 'bands', note: 'Purple tail at sunset.' },
  { id: 'reed-shiner', name: 'Reed Shiner', rarity: 'Common', price: 5, weightMin: 0.2, weightMax: 0.7, size: 0.75, body: '#a7f3d0', belly: '#ecfdf5', fin: '#059669', shape: 'minnow', struggle: 0.55, mark: 'bands', note: 'Hides among the reeds.' },
  { id: 'plum-dace', name: 'Plum Dace', rarity: 'Common', price: 7, weightMin: 0.4, weightMax: 1.0, size: 0.9, body: '#f0abfc', belly: '#fae8ff', fin: '#a21caf', shape: 'carp', struggle: 0.65, mark: 'spots', note: 'Sweet plum scales.' },
  { id: 'honey-loach', name: 'Honey Loach', rarity: 'Uncommon', price: 11, weightMin: 0.3, weightMax: 0.9, size: 1.05, body: '#fbbf24', belly: '#fef3c7', fin: '#b45309', shape: 'eel', struggle: 0.85, mark: 'bands', note: 'Wriggles like warm honey.' },
  { id: 'indigo-tetra', name: 'Indigo Tetra', rarity: 'Uncommon', price: 13, weightMin: 0.2, weightMax: 0.6, size: 0.8, body: '#60a5fa', belly: '#dbeafe', fin: '#1d4ed8', shape: 'bluegill', struggle: 0.9, mark: 'sparkle', note: 'A chip of evening sky.' },
  { id: 'coral-rasbora', name: 'Coral Rasbora', rarity: 'Uncommon', price: 15, weightMin: 0.3, weightMax: 0.8, size: 0.85, body: '#fb7185', belly: '#ffe4e6', fin: '#be123c', shape: 'minnow', struggle: 0.95, mark: 'spots', note: 'Coral bright in the shallows.' },
  { id: 'moss-barb', name: 'Moss Barb', rarity: 'Uncommon', price: 16, weightMin: 0.5, weightMax: 1.3, size: 1.0, body: '#84cc16', belly: '#ecfccb', fin: '#3f6212', shape: 'perch', struggle: 1.0, mark: 'bands', note: 'Beard of green moss.' },
  { id: 'ember-salmon', name: 'Ember Salmon', rarity: 'Rare', price: 30, weightMin: 0.9, weightMax: 2.6, size: 1.3, body: '#f97316', belly: '#ffedd5', fin: '#c2410c', shape: 'trout', struggle: 1.35, mark: 'spots', note: 'Runs toward the last light.' },
  { id: 'pearl-arowana', name: 'Pearl Arowana', rarity: 'Rare', price: 38, weightMin: 1.0, weightMax: 2.8, size: 1.45, body: '#e7e5e4', belly: '#ffffff', fin: '#f59e0b', shape: 'eel', struggle: 1.45, mark: 'sparkle', note: 'Scales like river pearls.' },
  { id: 'sapphire-gourami', name: 'Sapphire Gourami', rarity: 'Rare', price: 42, weightMin: 0.7, weightMax: 1.9, size: 1.2, body: '#38bdf8', belly: '#e0f2fe', fin: '#0369a1', shape: 'bluegill', struggle: 1.5, mark: 'bands', note: 'Deep blue, slow and proud.' },
  { id: 'crystal-pike', name: 'Crystal Pike', rarity: 'Epic', price: 68, weightMin: 1.2, weightMax: 3.4, size: 1.55, body: '#a5f3fc', belly: '#ecfeff', fin: '#0891b2', shape: 'trout', struggle: 1.8, mark: 'sparkle', note: 'Clear as lake ice.' },
  { id: 'phantom-koi', name: 'Phantom Koi', rarity: 'Epic', price: 82, weightMin: 1.1, weightMax: 3.0, size: 1.5, body: '#ddd6fe', belly: '#f5f3ff', fin: '#7c3aed', shape: 'koi', struggle: 1.95, mark: 'spots', note: 'Seen only in lantern light.' },
  { id: 'moonlit-leviathan', name: 'Moonlit Leviathan', rarity: 'Legendary', price: 170, weightMin: 2.5, weightMax: 6.0, size: 1.95, body: '#818cf8', belly: '#e0e7ff', fin: '#4338ca', shape: 'catfish', struggle: 2.5, mark: 'sparkle', note: 'The deep lake breathing.' },
  { id: 'starfall-serpent', name: 'Starfall Serpent', rarity: 'Legendary', price: 190, weightMin: 2.0, weightMax: 5.5, size: 2.0, body: '#f472b6', belly: '#fce7f3', fin: '#facc15', shape: 'dragon', struggle: 2.6, mark: 'sparkle', note: 'Falls once a summer.' },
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

/**
 * What a catch pays: `price` is the species' base price (what the codex
 * card shows, labelled "base"); the log pays by weight, from 85% of base
 * at the lightest to 115% at the heaviest of its kind.
 */
export function catchValue(species, weight) {
  const norm = (weight - species.weightMin) / Math.max(0.01, species.weightMax - species.weightMin);
  return Math.round(species.price * (0.85 + 0.3 * norm));
}

/** Only Rare and above flash a direction arrow while they lunge. */
export function showsDirectionArrow(species) {
  return species.rarity === 'Rare' || species.rarity === 'Epic' || species.rarity === 'Legendary';
}
