// Nuomici Fishing — the daily catch log: today's fish, today's money, and
// what to save for next. One job: remember what today brought in.
export function createLogbook() {
  return { entries: [], count: 0, totalValue: 0 };
}

/** Record one real catch: count, money and the log line all move together. */
export function recordLogbookCatch(logbook, species, weight, value) {
  logbook.entries.unshift({
    speciesId: species.id,
    name: species.name,
    rarity: species.rarity,
    weight: Number(weight.toFixed(1)),
    value,
  });
  if (logbook.entries.length > 9) logbook.entries.length = 9;
  logbook.count += 1;
  logbook.totalValue += value;
}

/** Best (highest-value) catch in today's log, or null. */
export function bestLogbookCatch(logbook) {
  return logbook.entries.reduce((best, e) => (!best || e.value > best.value ? e : best), null);
}
