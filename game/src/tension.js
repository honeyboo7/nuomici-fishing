// Nuomici Fishing — the tension gauge: three zones and what each one does
// to the reel. One job: read a tension number and say what it means.
export const ZONE_LOOSE_MAX = 0.45;
export const ZONE_PERFECT_MAX = 0.8;
export const ZONE_EDGE_MAX = 0.92;

/**
 * Tension zones, low to high:
 * loose (0-45%) — the line is slack, the fish can slip off.
 * perfect (45-80%) — steady reeling, full progress.
 * danger-edge (80-92%) — risky but the reel spins fastest here: the
 *   sweet spot for a quick catch, right before the line snaps.
 * danger (92-100%) — about to snap.
 */
export function tensionZone(tension) {
  if (tension < ZONE_LOOSE_MAX) return 'loose';
  if (tension < ZONE_PERFECT_MAX) return 'perfect';
  if (tension < ZONE_EDGE_MAX) return 'danger-edge';
  return 'danger';
}

export function tensionZoneLabel(zone) {
  if (zone === 'loose') return 'TOO LOOSE';
  if (zone === 'perfect') return 'PERFECT';
  if (zone === 'danger-edge') return 'DANGER — HOT!';
  return 'DANGER';
}

/** How fast reel progress grows while reeling, by zone. */
export function reelRateMultiplier(zone) {
  if (zone === 'loose') return 0.35;
  if (zone === 'perfect') return 1.0;
  if (zone === 'danger-edge') return 1.6;
  return 0.6;
}

/** How fast the line goes slack when the player lets go. */
export const TENSION_FLOOR = 0;
export const TENSION_SNAP = 1;
/** Below this the fish starts slipping off the hook. */
export const TENSION_SLIP = 0.08;
