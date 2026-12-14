// Nuomici Fishing — the game itself: phases, money, bait, rods, and the
// rules that move a cast from the boat to a fish in the basket. One job:
// own the state and run it forward. Rendering lives in render.js.
import {
  BOAT_X, BOAT_Y, ROD_TIP_X, ROD_TIP_Y, CAST_MIN_X, CAST_MAX_X, CAST_MIN_Y,
  CAST_MAX_Y, CAST_TIME, BITE_WINDOW, BITE_WAIT_MIN, BITE_WAIT_MAX,
  CATCH_SHOW_TIME, START_MONEY, GOLDEN_EVERY_CATCHES, GOLDEN_DURATION,
  STREAK_BONUSES,
} from './config.js';
import { rollFish, rollWeight, catchValue, goldenBonus } from './fish.js';
import { createFight, updateFight } from './reel.js';
import { baitById, rodById, shopCatalogue } from './shop.js';
import { createLogbook, recordLogbookCatch, recordLogbookBonus } from './logbook.js';
import { createCodex, unlockCodex } from './codex.js';
import { createSound } from './sound.js';

export const PHASE_TITLE = 'title';
export const PHASE_IDLE = 'idle';
export const PHASE_CASTING = 'casting';
export const PHASE_WAITING = 'waiting';
export const PHASE_BITE = 'bite';
export const PHASE_FIGHT = 'fight';
export const PHASE_CAUGHT = 'caught';
export const PHASE_PAUSED = 'paused';

/** A fresh day on the lake: $20, a bamboo rod, plain bait, 2 sesame, 1 matcha. */
export function createGame(random) {
  const game = {
    random,
    sound: createSound(),
    time: 0,
    phase: PHASE_TITLE,
    pausedFrom: null,
    panelTab: 'log',
    money: START_MONEY,
    baitCounts: { sesame: 2, matcha: 1 },
    selectedBait: 'plain',
    ownedRods: ['bamboo'],
    rodId: 'bamboo',
    codex: createCodex(),
    logbook: createLogbook(),
    bobber: { x: 620, y: 520, tx: 620, ty: 520, castT: 1 },
    castBait: 'plain',
    castFar: 0,
    biteIn: 0,
    biteTimer: 0,
    pendingFish: null,
    fight: null,
    catchInfo: null,
    catchT: 0,
    floaters: [],
    splashes: [],
    toast: null,
    banner: null,
    shotBanner: null,
    reelTickTimer: 0,
    streak: 0,
    bestStreak: 0,
    goldenUntil: 0,
    shadows: [
      { x: 500, y: 560, speed: 14, size: 0.8, dir: 1, speciesId: 'pink-carp' },
      { x: 700, y: 600, speed: 10, size: 1.0, dir: -1, speciesId: 'golden-koi' },
      { x: 450, y: 650, speed: 18, size: 0.6, dir: 1, speciesId: 'mochi-minnow' },
    ],
  };
  return game;
}

/** Start (or restart) a day: everything resets, the lake waits. */
export function startGame(game) {
  game.money = START_MONEY;
  game.baitCounts = { sesame: 2, matcha: 1 };
  game.selectedBait = 'plain';
  game.ownedRods = ['bamboo'];
  game.rodId = 'bamboo';
  game.codex = createCodex();
  game.logbook = createLogbook();
  game.panelTab = 'log';
  game.bobber = { x: 620, y: 520, tx: 620, ty: 520, castT: 1 };
  game.pendingFish = null;
  game.fight = null;
  game.catchInfo = null;
  game.floaters = [];
  game.splashes = [];
  game.toast = null;
  game.banner = null;
  game.shotBanner = null;
  game.streak = 0;
  game.bestStreak = 0;
  game.goldenUntil = 0;
  game.time = 0;
  game.phase = PHASE_IDLE;
}

export function currentRod(game) {
  return rodById(game.rodId);
}

/** Is the Golden Hour window open right now? */
export function isGolden(game) {
  return game.time < game.goldenUntil;
}

/** Seconds left in the Golden Hour window (0 when closed). */
export function goldenLeft(game) {
  return Math.max(0, game.goldenUntil - game.time);
}

/** A snapped line or a slipped hook ends the catch streak. */
export function breakStreak(game) {
  game.streak = 0;
}

export function setBanner(game, title, sub, seconds) {
  game.banner = { title, sub, until: game.time + seconds };
}

export function setToast(game, text, seconds = 2.2) {
  game.toast = { text, until: game.time + seconds };
}

/** Throw the line toward (x, y). Consumes one bait if it is not plain. */
export function castLine(game, x, y) {
  if (game.phase !== PHASE_IDLE) return false;
  const rod = currentRod(game);
  const maxX = CAST_MIN_X + (CAST_MAX_X - CAST_MIN_X) * rod.cast;
  const tx = Math.max(CAST_MIN_X, Math.min(maxX, x));
  const ty = Math.max(CAST_MIN_Y, Math.min(CAST_MAX_Y, y));
  let bait = game.selectedBait;
  if (bait !== 'plain') {
    if ((game.baitCounts[bait] ?? 0) > 0) {
      game.baitCounts[bait] -= 1;
    } else {
      bait = 'plain';
      game.selectedBait = 'plain';
    }
  }
  game.castBait = bait;
  game.castFar = (tx - CAST_MIN_X) / (CAST_MAX_X - CAST_MIN_X);
  game.bobber.tx = tx;
  game.bobber.ty = ty;
  game.bobber.castT = 0;
  game.phase = PHASE_CASTING;
  game.sound.cast();
  return true;
}

/** A fish has found the bait: the "!" window opens. Called by the bite
 * timer in live play and directly by the screenshot stager. */
export function triggerBite(game) {
  // Golden state locks at the bite: the window ending mid-fight does not
  // take the bonus (or the rare weights) away from a hooked fish.
  const golden = isGolden(game);
  const species = rollFish(game.random, game.castBait, game.castFar, golden);
  game.pendingFish = { species, weight: rollWeight(game.random, species), golden };
  game.biteTimer = BITE_WINDOW;
  game.phase = PHASE_BITE;
  game.sound.bite();
}

/**
 * Set the hook. `speciesOverride` is only used by the screenshot stager to
 * guarantee a rare fish for the fight frame; live play always passes null
 * and fights whatever bit.
 */
export function hookFish(game, speciesOverride = null) {
  if (game.phase !== PHASE_BITE) return false;
  const species = speciesOverride ?? game.pendingFish.species;
  const weight = speciesOverride
    ? rollWeight(game.random, species)
    : game.pendingFish.weight;
  game.fight = createFight(species, weight, game.random);
  game.fight.golden = game.pendingFish.golden ?? false;
  game.pendingFish = null;
  game.phase = PHASE_FIGHT;
  game.sound.click();
  return true;
}

/** Book one real catch: money, log and codex all move in this one place.
 * The fish pays its weight-settled base value plus, in Golden Hour, a
 * +50% bonus booked as a split line; streak milestones pay their own
 * trophy bonus line; every 5th catch opens the next Golden Hour. */
export function recordCatch(game, fight) {
  const baseValue = catchValue(fight.species, fight.weight);
  const bonus = fight.golden ? goldenBonus(baseValue) : 0;
  const value = baseValue + bonus;
  game.money += value;
  recordLogbookCatch(game.logbook, fight.species, fight.weight, value, { baseValue, goldenBonus: bonus });
  unlockCodex(game.codex, fight.species.id);
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const streakBonus = STREAK_BONUSES[game.streak] ?? 0;
  if (streakBonus > 0) {
    game.money += streakBonus;
    recordLogbookBonus(game.logbook, `Streak x${game.streak} bonus`, streakBonus);
  }
  game.catchInfo = {
    species: fight.species, weight: fight.weight, value,
    baseValue, goldenBonus: bonus, streak: game.streak, streakBonus,
  };
  game.catchT = 0;
  game.floaters.push({
    x: game.bobber.x, y: game.bobber.y - 30,
    text: `+$${value}`, color: '#ffd34d', t: 0, life: 1.6,
  });
  if (bonus > 0) {
    game.floaters.push({
      x: game.bobber.x, y: game.bobber.y - 66,
      text: `+$${bonus} Golden`, color: '#ffe9a8', t: 0, life: 1.6,
    });
  }
  spawnSplash(game, game.bobber.x, game.bobber.y, 26);
  const split = bonus > 0 ? `  ($${baseValue} + $${bonus} Golden)` : '';
  setBanner(game, `CAUGHT! ${fight.species.name.toUpperCase()}`,
    `${fight.weight.toFixed(1)} kg  ·  +$${value}${split}`, 1.9);
  game.phase = PHASE_CAUGHT;
  game.sound.catchFish();
  game.sound.coin();
  // Every 5th catch opens Golden Hour for the next 30 seconds.
  if (game.logbook.count % GOLDEN_EVERY_CATCHES === 0) {
    game.goldenUntil = game.time + GOLDEN_DURATION;
    // No toast: the golden banner pill with its countdown is the signal.
  }
}

function spawnSplash(game, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = -Math.PI / 2 + (game.random.next() - 0.5) * 2.2;
    const speed = 60 + game.random.next() * 160;
    game.splashes.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 0.5 + game.random.next() * 0.4, t: 0,
    });
  }
}

/** Buy a shop row by id (bait pack or rod). Returns { ok, reason }. */
export function buyItem(game, id) {
  const row = shopCatalogue().find((r) => r.id === id);
  if (!row) return { ok: false, reason: 'no such item' };
  if (game.money < row.price) return { ok: false, reason: 'not enough money' };
  game.money -= row.price;
  if (row.kind === 'bait') {
    const bait = baitById(id);
    game.baitCounts[id] = (game.baitCounts[id] ?? 0) + bait.pack;
  } else {
    if (!game.ownedRods.includes(id)) game.ownedRods.push(id);
    game.rodId = id;
  }
  game.sound.buy();
  return { ok: true };
}

/** Pick a bait (1/2/3 keys or a panel click). Plain is always available. */
export function selectBait(game, id) {
  const bait = baitById(id);
  if (!bait) return false;
  if (!bait.infinite && (game.baitCounts[id] ?? 0) <= 0) {
    setToast(game, `Out of ${bait.name} — buy more in SHOP.`);
    game.sound.denied();
    return false;
  }
  game.selectedBait = id;
  game.sound.click();
  return true;
}

export function equipRod(game, id) {
  if (!game.ownedRods.includes(id)) return false;
  game.rodId = id;
  game.sound.click();
  return true;
}

export function togglePause(game) {
  if (game.phase === PHASE_PAUSED) {
    game.phase = game.pausedFrom ?? PHASE_IDLE;
    game.pausedFrom = null;
  } else if (game.phase !== PHASE_TITLE) {
    game.pausedFrom = game.phase;
    game.phase = PHASE_PAUSED;
  }
}

/**
 * The one button / one key that does the context action: start on the title,
 * cast on idle, hook on a bite, skip the catch card.
 */
export function pressCastHook(game, x = 620, y = 520) {
  if (game.phase === PHASE_TITLE) {
    startGame(game);
    return;
  }
  if (game.phase === PHASE_IDLE) {
    castLine(game, x, y);
    return;
  }
  if (game.phase === PHASE_BITE) {
    hookFish(game);
    return;
  }
  if (game.phase === PHASE_CAUGHT) {
    game.phase = PHASE_IDLE;
  }
}

/** Advance the world one frame. `input` is { reelHeld, followDir }. */
export function updateGame(game, dt, input) {
  game.time += dt;

  // Ambient fish shadows drifting under the water.
  for (const shadow of game.shadows) {
    shadow.x += shadow.speed * shadow.dir * dt;
    if (shadow.x > 900) { shadow.x = 380; shadow.dir = 1; }
    if (shadow.x < 380) { shadow.x = 900; shadow.dir = -1; }
  }

  for (const floater of game.floaters) floater.t += dt;
  game.floaters = game.floaters.filter((f) => f.t < f.life);
  for (const drop of game.splashes) {
    drop.t += dt;
    drop.x += drop.vx * dt;
    drop.y += drop.vy * dt;
    drop.vy += 420 * dt;
  }
  game.splashes = game.splashes.filter((d) => d.t < d.life);

  if (game.phase === PHASE_CASTING) {
    game.bobber.castT += dt / CAST_TIME;
    const t = Math.min(1, game.bobber.castT);
    const ease = 1 - (1 - t) * (1 - t);
    game.bobber.x = ROD_TIP_X + (game.bobber.tx - ROD_TIP_X) * ease;
    game.bobber.y = ROD_TIP_Y + (game.bobber.ty - ROD_TIP_Y) * ease - Math.sin(t * Math.PI) * 40;
    if (t >= 1) {
      game.bobber.y = game.bobber.ty;
      game.phase = PHASE_WAITING;
      game.biteIn = BITE_WAIT_MIN + game.random.next() * (BITE_WAIT_MAX - BITE_WAIT_MIN);
      game.sound.plop();
      spawnSplash(game, game.bobber.x, game.bobber.y, 8);
    }
    return;
  }

  if (game.phase === PHASE_WAITING) {
    game.biteIn -= dt;
    if (game.biteIn <= 0) triggerBite(game);
    return;
  }

  if (game.phase === PHASE_BITE) {
    game.biteTimer -= dt;
    if (game.biteTimer <= 0) {
      setToast(game, 'Too slow — it nibbled and left.');
      game.phase = PHASE_IDLE;
    }
    return;
  }

  if (game.phase === PHASE_FIGHT) {
    if (input.reelHeld) {
      game.reelTickTimer -= dt;
      if (game.reelTickTimer <= 0) {
        game.sound.reelTick();
        game.reelTickTimer = 0.12;
      }
    }
    const result = updateFight(game.fight, dt, input, currentRod(game), game.random);
    if (result === 'caught') {
      const fight = game.fight;
      game.fight = null;
      recordCatch(game, fight);
    } else if (result === 'snapped') {
      breakStreak(game);
      setToast(game, 'The line snapped! Streak lost.');
      game.sound.snap();
      game.fight = null;
      game.phase = PHASE_IDLE;
    } else if (result === 'escaped') {
      breakStreak(game);
      setToast(game, 'It slipped off the hook… Streak lost.');
      game.sound.escape();
      game.fight = null;
      game.phase = PHASE_IDLE;
    }
    return;
  }

  if (game.phase === PHASE_CAUGHT) {
    game.catchT += dt;
    if (game.catchT >= CATCH_SHOW_TIME) game.phase = PHASE_IDLE;
  }
}
