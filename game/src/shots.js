// Nuomici Fishing — the screenshot scenes behind ?shot=fight|bite|catch|codex.
// Each one plays the real rules forward from a fresh day, steered by an
// autopilot (cast, hook, reel with the same hold/release inputs a player
// uses), so every frame is what a real game looks like and the same seed
// always gives the same frame. One job: stage the four screenshots.
import { speciesById, SPECIES } from './fish.js';
import {
  PHASE_WAITING, PHASE_BITE, PHASE_FIGHT, PHASE_CAUGHT, PHASE_IDLE,
  startGame, castLine, triggerBite, hookFish, updateGame, goldenLeft,
} from './state.js';

const DT = 1 / 60;

/** Autopilot input: reel while tension is under `holdBelow`, follow a rare
 * fish's lunge arrow when it flashes. */
function autopilotInput(game, holdBelow) {
  const fight = game.fight;
  return {
    reelHeld: fight ? fight.tension < holdBelow : false,
    followDir: fight?.lunge.active && fight.arrow ? fight.lunge.dir : 0,
  };
}

/** Step the real update until `done(game)` is true, or the guard runs out. */
function stepUntil(game, done, maxSteps = 3600, holdBelow = 0.72) {
  let steps = 0;
  while (steps < maxSteps && !done(game)) {
    updateGame(game, DT, autopilotInput(game, holdBelow));
    steps += 1;
  }
  return done(game);
}

/** Cast, wait for the bobber to settle, and return true once waiting. */
function castAndSettle(game, x = 620, y = 520) {
  castLine(game, x, y);
  return stepUntil(game, (g) => g.phase === PHASE_WAITING);
}

/**
 * Play one whole real catch: cast, bite, hook, reel until the fish is in
 * the basket, and let the catch card finish. Money, log and codex move
 * through the same functions live play uses. `speciesOverride` only
 * guarantees which species bites for the catch frame (live play is always
 * random); `stopAtCaught` freezes the catch card mid-celebration.
 */
function autoCatch(game, speciesOverride = null, stopAtCaught = false) {
  if (!castAndSettle(game)) return false;
  triggerBite(game);
  if (!hookFish(game, speciesOverride)) return false;
  // Reel on the danger edge (the fastest real input) so a Golden Hour
  // catch lands inside its 30-second window.
  if (!stepUntil(game, (g) => g.phase === PHASE_CAUGHT, 3600, 0.845)) return false;
  if (stopAtCaught) {
    stepUntil(game, (g) => g.catchT >= 0.5, 120);
  } else {
    stepUntil(game, (g) => g.phase === PHASE_IDLE, 600);
  }
  return true;
}

/**
 * The shared opening of the screenshot timeline: five real catches
 * banked (Sapphire Gourami, Mochi Minnow, Dusk Guppy at seed 11), so
 * fight, bite, catch and codex all continue from the same day and the
 * codex count only ever rises across the four frames. The fifth banked
 * catch opens Golden Hour (every 5th catch), so fight, bite and catch all
 * play inside the golden window and the catch banks its +50% bonus.
 */
function bankTimelinePrefix(game) {
  for (let i = 0; i < 5; i += 1) {
    if (!autoCatch(game)) break;
  }
}

/**
 * Set `game` to the named scene and return the screen to draw over it.
 * fight: the shared five-catch prefix banked (log + money show it), now a
 *   rare Sakura Trout mid-fight with tension parked on the danger edge.
 * bite: the same prefix, then a fish just bit — "!" window open.
 * catch: the same prefix, then an Ember Salmon lands as the sixth catch — fish mid-jump, +$ floater, log updated.
 * codex: the same prefix and Ember Salmon, then real catches played until
 *   at least 14 of 36 species are unlocked, then the codex card wall
 *   (money = $20 + today's real total value).
 */
export function stageShot(name, game) {
  startGame(game);
  if (name === 'bite') {
    bankTimelinePrefix(game);
    // Let part of the Golden Hour window really elapse before casting, so
    // the four frames read as one timeline: the fight frame (shown first)
    // sits at ~23s left, this bite lands later in the same window at ~20s,
    // and the catch frame later still. The timer runs on game time in
    // every phase, so waiting is a real state, not a display tweak.
    stepUntil(game, (g) => goldenLeft(g) <= 20.4, 3600);
    castAndSettle(game);
    triggerBite(game);
    return { screen: PHASE_BITE };
  }
  if (name === 'codex') {
    bankTimelinePrefix(game);
    autoCatch(game, speciesById('ember-salmon'));
    let guard = 0;
    while (game.codex.caught.size < 14 && guard < 72) {
      guard += 1;
      if (!autoCatch(game)) break;
    }
    castAndSettle(game);
    game.panelTab = 'codex';
    game.shotBanner = {
      title: `${SPECIES.length} SPECIES TO FIND.`,
      sub: `5 RARITIES · CODEX ${game.codex.caught.size}/${SPECIES.length} · $${game.logbook.totalValue} EARNED TODAY`,
    };
    return { screen: PHASE_WAITING };
  }
  if (name === 'fight') {
    // Bank the shared five-catch prefix first, so the log count and
    // today's value in the frame come from real accounting.
    bankTimelinePrefix(game);
    // Now a rare fish, fought for real until the tension sits on the
    // danger edge (82-88%) with the reel part-way in.
    castAndSettle(game);
    triggerBite(game);
    hookFish(game, speciesById('sakura-trout'));
    let steps = 0;
    while (steps < 3600) {
      const fight = game.fight;
      if (!fight || game.phase !== PHASE_FIGHT) break;
      if (fight.tension >= 0.82 && fight.tension <= 0.88 && fight.progress >= 0.35) break;
      updateGame(game, DT, autopilotInput(game, 0.845));
      steps += 1;
    }
    game.shotBanner = {
      title: 'EVERY FISH FIGHTS BACK.',
      sub: `★ GOLDEN HOUR · ${SPECIES.length} SPECIES · 5 RARITIES · STREAK x${game.streak}`,
    };
    return { screen: PHASE_FIGHT };
  }
  if (name === 'catch') {
    // Same day as fight/bite: the five banked catches opened Golden
    // Hour, then the Ember Salmon lands inside it with its +50% bonus.
    bankTimelinePrefix(game);
    autoCatch(game, speciesById('ember-salmon'), true);
    return { screen: PHASE_CAUGHT };
  }
  // Default: line out, bobber settled, waiting for a bite.
  castAndSettle(game);
  return { screen: PHASE_WAITING };
}
