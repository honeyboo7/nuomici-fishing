// Nuomici Fishing — the shop: mochi bait tiers and rod tiers, prices and
// what each one does. One job: the catalogue and the buying rules.
export const BAITS = [
  { id: 'plain', name: 'Plain Mochi Bait', desc: 'Steady and reliable.', price: 0, pack: 0, infinite: true },
  { id: 'sesame', name: 'Black Sesame Bait', desc: '+ rare bites', price: 12, pack: 5, infinite: false },
  { id: 'matcha', name: 'Matcha Bait', desc: '++ rare bites', price: 25, pack: 3, infinite: false },
];

export const RODS = [
  { id: 'bamboo', name: 'Bamboo Rod', desc: 'Your first rod.', price: 0, rise: 0.55, fall: 0.55, reel: 1.0, cast: 0.7 },
  { id: 'cherry', name: 'Cherry Blossom Rod', desc: 'Slower tension rise, longer casts.', price: 60, rise: 0.44, fall: 0.62, reel: 1.12, cast: 0.9 },
  { id: 'mochi-master', name: 'Mochi Master Rod', desc: 'The master rod. Calm line, fast reel.', price: 150, rise: 0.34, fall: 0.7, reel: 1.25, cast: 1.0 },
];

export function baitById(id) {
  return BAITS.find((b) => b.id === id) ?? BAITS[0];
}

export function rodById(id) {
  return RODS.find((r) => r.id === id) ?? RODS[0];
}

/** Shop catalogue rows the panel renders: bait packs and rods. */
export function shopCatalogue() {
  const rows = [];
  for (const bait of BAITS) {
    if (bait.infinite) continue;
    rows.push({ kind: 'bait', id: bait.id, name: `${bait.name} x${bait.pack}`, desc: bait.desc, price: bait.price });
  }
  for (const rod of RODS) {
    if (rod.price === 0) continue;
    rows.push({ kind: 'rod', id: rod.id, name: rod.name, desc: rod.desc, price: rod.price });
  }
  return rows;
}

/** The next thing worth saving for: cheapest rod not yet owned, else bait. */
export function nextGearHint(money, ownedRodIds, baitCounts) {
  const nextRod = RODS.find((r) => r.price > 0 && !ownedRodIds.includes(r.id));
  if (nextRod) {
    return nextRod.price <= money
      ? { text: `You can afford the ${nextRod.name} — buy it in SHOP!`, price: nextRod.price, affordable: true }
      : { text: `Next: ${nextRod.name} — $${nextRod.price} (need $${nextRod.price - money} more)`, price: nextRod.price, affordable: false };
  }
  if ((baitCounts.matcha ?? 0) < 3) {
    return { text: 'All rods owned! Stock up on Matcha Bait for legends.', price: 25, affordable: money >= 25 };
  }
  return { text: 'Fully geared — now catch the Mochi Dragonfish!', price: 0, affordable: true };
}
