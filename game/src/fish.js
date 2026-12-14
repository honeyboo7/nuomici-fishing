// Nuomici Fishing — the fish: 36 species in 5 rarity tiers (8 Common /
// 8 Uncommon / 8 Rare / 7 Epic / 5 Legendary), prices, looks and how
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
  { id: 'pebble-goby', name: 'Pebble Goby', rarity: 'Common', price: 4, weightMin: 0.1, weightMax: 0.5, size: 0.7, body: '#d6c7b2', belly: '#f5efe4', fin: '#8a6d4b', shape: 'minnow', struggle: 0.5, mark: 'spots', note: 'Camouflaged on the stones.' },
  { id: 'mint-sardine', name: 'Mint Sardine', rarity: 'Common', price: 6, weightMin: 0.2, weightMax: 0.8, size: 0.85, body: '#6ee7b7', belly: '#ecfdf5', fin: '#047857', shape: 'minnow', struggle: 0.6, mark: 'bands', note: 'Fresh as crushed mint.' },
  { id: 'velvet-betta', name: 'Velvet Betta', rarity: 'Uncommon', price: 14, weightMin: 0.2, weightMax: 0.7, size: 0.9, body: '#e11d78', belly: '#fce7f3', fin: '#7e22ce', shape: 'bluegill', struggle: 0.95, mark: 'sparkle', note: 'Fins like evening velvet.' },
  { id: 'copper-minnow', name: 'Copper Minnow', rarity: 'Uncommon', price: 17, weightMin: 0.4, weightMax: 1.1, size: 0.95, body: '#d97742', belly: '#ffedd5', fin: '#7c2d12', shape: 'carp', struggle: 1.0, mark: 'spots', note: 'Polished by the current.' },
  { id: 'opal-herring', name: 'Opal Herring', rarity: 'Rare', price: 33, weightMin: 0.6, weightMax: 1.8, size: 1.15, body: '#fbcfe8', belly: '#ffffff', fin: '#38bdf8', shape: 'minnow', struggle: 1.35, mark: 'sparkle', note: 'Shifts colour as it turns.' },
  { id: 'jade-sturgeon', name: 'Jade Sturgeon', rarity: 'Rare', price: 40, weightMin: 1.4, weightMax: 3.6, size: 1.55, body: '#10b981', belly: '#d1fae5', fin: '#065f46', shape: 'catfish', struggle: 1.55, mark: 'bands', note: 'Old jade from the deep bed.' },
  { id: 'ruby-snapper', name: 'Ruby Snapper', rarity: 'Rare', price: 44, weightMin: 0.9, weightMax: 2.6, size: 1.3, body: '#ef4444', belly: '#fee2e2', fin: '#991b1b', shape: 'perch', struggle: 1.55, mark: 'spots', note: 'A red jewel with teeth.' },
  { id: 'comet-gar', name: 'Comet Gar', rarity: 'Epic', price: 72, weightMin: 1.0, weightMax: 3.0, size: 1.6, body: '#facc15', belly: '#fef9c3', fin: '#ea580c', shape: 'trout', struggle: 1.85, mark: 'sparkle', note: 'Streaks like a falling star.' },
  { id: 'velvet-moray', name: 'Velvet Moray', rarity: 'Epic', price: 88, weightMin: 1.2, weightMax: 3.4, size: 1.75, body: '#6d28d9', belly: '#ede9fe', fin: '#db2777', shape: 'eel', struggle: 2.0, mark: 'spots', note: 'Purple ribbon, sharp grin.' },
  { id: 'prism-angler', name: 'Prism Angler', rarity: 'Epic', price: 96, weightMin: 0.8, weightMax: 2.2, size: 1.25, body: '#22d3ee', belly: '#ecfeff', fin: '#e879f9', shape: 'puffer', struggle: 2.05, mark: 'sparkle', note: 'Its lure splits the light.' },
  { id: 'sunrise-serpent', name: 'Sunrise Serpent', rarity: 'Legendary', price: 205, weightMin: 2.2, weightMax: 5.8, size: 2.0, body: '#fb923c', belly: '#ffedd5', fin: '#dc2626', shape: 'dragon', struggle: 2.65, mark: 'bands', note: 'Dawn, coiled and swimming.' },
  { id: 'gilded-dragon', name: 'Gilded Dragon', rarity: 'Legendary', price: 225, weightMin: 2.4, weightMax: 6.2, size: 2.05, body: '#eab308', belly: '#fef9c3', fin: '#b45309', shape: 'dragon', struggle: 2.75, mark: 'sparkle', note: 'Solid gold, or so they say.' },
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
export function rollFish(random, baitId, castFar, golden = false) {
  const mult = BAIT_RARITY_MULT[baitId] ?? BAIT_RARITY_MULT.plain;
  const weights = RARITIES.map((rarity) => {
    let w = BASE_RARITY_WEIGHTS[rarity] * mult[rarity];
    if (rarity !== 'Common' && rarity !== 'Uncommon') w *= 1 + 0.25 * castFar;
    // Golden Hour: rare fish rise — Rare+ weights double, Common halves.
    if (golden) w *= rarity === 'Common' ? 0.5 : rarity === 'Uncommon' ? 1 : 2;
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
 * Golden Hour bonus: +50% of the weight-settled base value, booked as its
 * own line in the split so the codex base price never disagrees with the log.
 */
export function goldenBonus(baseValue) {
  return Math.round(baseValue * 0.5);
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
