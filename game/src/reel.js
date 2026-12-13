// Nuomici Fishing — the reeling fight: hold to reel (tension climbs),
// let go to slacken (tension falls), follow a lunging fish's direction to
// bleed tension off. One job: one hooked fish, from bite to catch or loss.
import { reelRateMultiplier, tensionZone, TENSION_SLIP, TENSION_SNAP } from './tension.js';
import { showsDirectionArrow } from './fish.js';

const REEL_BASE_RATE = 0.09; // progress per second in the perfect zone
const PROGRESS_DECAY = 0.015; // progress lost per second while not reeling
const LUNGE_EXTRA_TENSION = 0.35; // tension per second added by a lunge
const LUNGE_FOLLOW_RELIEF = 0.65; // how much following the arrow cuts the lunge
const FOLLOW_PROGRESS_BONUS = 1.25;

/** Start a fight with a hooked fish. */
export function createFight(species, weight, random) {
  return {
    species,
    weight,
    progress: 0,
    tension: 0.35,
    escapeTimer: 0,
    lunge: { active: false, dir: 0, timer: 0 },
    nextLungeIn: random.range(0.8, 2.2),
    arrow: showsDirectionArrow(species),
  };
}

/**
 * Advance one fight step. `input` is { reelHeld, followDir } where
 * followDir is -1 (left), 0 (none) or 1 (right). `rod` is the equipped rod
 * stats. Returns 'caught', 'snapped', 'escaped', or null (still fighting).
 */
export function updateFight(fight, dt, input, rod, random) {
  const fish = fight.species;

  // Schedule lunges: the fish darts left or right, yanking the line.
  if (!fight.lunge.active) {
    fight.nextLungeIn -= dt;
    if (fight.nextLungeIn <= 0) {
      fight.lunge.active = true;
      fight.lunge.dir = random.next() < 0.5 ? -1 : 1;
      fight.lunge.timer = random.range(0.45, 0.8) / Math.max(0.6, fish.struggle);
      fight.nextLungeIn = random.range(0.8, 2.2) / Math.max(0.6, fish.struggle);
    }
  } else {
    fight.lunge.timer -= dt;
    if (fight.lunge.timer <= 0) fight.lunge.active = false;
  }

  const following = fight.lunge.active && fight.arrow && input.followDir === fight.lunge.dir;
  const lungePush = fight.lunge.active
    ? LUNGE_EXTRA_TENSION * fish.struggle * (following ? 1 - LUNGE_FOLLOW_RELIEF : 1)
    : 0;

  // Tension: reeling pulls it up, letting go lets it fall, a lunging fish
  // yanks it up either way (less when the player follows the arrow).
  if (input.reelHeld) {
    fight.tension += rod.rise * (1 + 0.25 * (fish.struggle - 1)) * dt + lungePush * dt;
  } else {
    fight.tension += lungePush * 0.5 * dt - rod.fall * dt;
  }
  if (fight.tension < 0) fight.tension = 0;

  // Reel progress: only while holding, fastest on the danger edge, and a
  // little faster while following a lunge correctly.
  const zone = tensionZone(fight.tension);
  if (input.reelHeld) {
    let rate = REEL_BASE_RATE * reelRateMultiplier(zone) * rod.reel;
    if (following) rate *= FOLLOW_PROGRESS_BONUS;
    fight.progress += rate * dt;
  } else {
    fight.progress = Math.max(0, fight.progress - PROGRESS_DECAY * dt);
  }

  // Too slack for too long: the fish slips off.
  if (fight.tension < TENSION_SLIP) {
    fight.escapeTimer += dt;
    if (fight.escapeTimer >= 1.2) return 'escaped';
  } else if (fight.tension >= 0.15) {
    fight.escapeTimer = 0;
  }

  if (fight.tension >= TENSION_SNAP) return 'snapped';
  if (fight.progress >= 1) return 'caught';
  return null;
}
