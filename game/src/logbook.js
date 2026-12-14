// Nuomici Fishing — the daily catch log: today's fish, today's money, and
// what to save for next. One job: remember what today brought in.
export function createLogbook() {
  return { entries: [], count: 0, totalValue: 0 };
}

/** Record one real catch: count, money and the log line all move together. */
export function recordLogbookCatch(logbook, species, weight, value, split = {}) {
  logbook.entries.unshift({
    speciesId: species.id,
    name: species.name,
    rarity: species.rarity,
    weight: Number(weight.toFixed(1)),
    value,
    baseValue: split.baseValue ?? value,
    goldenBonus: split.goldenBonus ?? 0,
  });
  if (logbook.entries.length > 9) logbook.entries.length = 9;
  logbook.count += 1;
  logbook.totalValue += value;
}

/** Book a streak trophy bonus as its own log line (not a fish: the fish
 * count does not move, but money and today's value do). */
export function recordLogbookBonus(logbook, label, value) {
  logbook.entries.unshift({
    speciesId: null, name: label, rarity: null, weight: 0, value,
    baseValue: 0, goldenBonus: 0, streakBonus: value,
  });
  if (logbook.entries.length > 9) logbook.entries.length = 9;
  logbook.totalValue += value;
}

/** Best (highest-value) fish catch in today's log, or null. */
export function bestLogbookCatch(logbook) {
  return logbook.entries
    .filter((e) => e.speciesId)
    .reduce((best, e) => (!best || e.value > best.value ? e : best), null);
}
