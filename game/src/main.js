// Nuomici Fishing — boot and the one loop: input is read every frame, the
// game advances in real time, and the renderer paints what is there. The
// game moves between title, idle, casting, waiting, bite, fight, caught and
// paused.
//
// ?seed=N fixes the fish rolls. ?shot=fight|bite|catch|codex (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { createRandom } from './random.js';
import {
  createGame, startGame, updateGame, pressCastHook, togglePause,
  selectBait, equipRod, buyItem, setToast,
  PHASE_TITLE, PHASE_IDLE, PHASE_CASTING, PHASE_WAITING, PHASE_BITE,
  PHASE_FIGHT, PHASE_CAUGHT, PHASE_PAUSED,
} from './state.js';
import {
  ACTION_CAST_HOOK, ACTION_PAUSE, ACTION_RESTART, ACTION_MUTE,
  ACTION_TAB_LOG, ACTION_TAB_CODEX, ACTION_TAB_SHOP,
  ACTION_BAIT_1, ACTION_BAIT_2, ACTION_BAIT_3, createInput,
} from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { SPECIES, RARITIES } from './fish.js';
import { PANEL_X } from './config.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);

window.__game = { game, seed, speciesCount: SPECIES.length, rarityCount: RARITIES.length };

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(game, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let last = performance.now();

  function handleClick(px, py) {
    game.sound.unlock();
    if (game.phase === PHASE_TITLE) {
      pressCastHook(game);
      return;
    }
    if (game.phase === PHASE_PAUSED) return;
    const hit = renderer.hitAt(px, py);
    if (hit) {
      if (hit.type === 'tab') {
        game.panelTab = hit.tab;
        game.sound.click();
      } else if (hit.type === 'buy') {
        const result = buyItem(game, hit.id);
        if (!result.ok) {
          setToast(game, result.reason === 'not enough money' ? 'Not enough money yet — keep fishing!' : 'Cannot buy that.');
          game.sound.denied();
        }
      } else if (hit.type === 'rod') {
        equipRod(game, hit.id);
      } else if (hit.type === 'bait') {
        selectBait(game, hit.id);
      }
      return;
    }
    if (px < PANEL_X) pressCastHook(game, px, py);
  }

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    let action;
    while ((action = input.consumeAction()) !== null) {
      if (action === ACTION_CAST_HOOK) {
        game.sound.unlock();
        pressCastHook(game);
      } else if (action === ACTION_PAUSE) {
        togglePause(game);
      } else if (action === ACTION_RESTART) {
        startGame(game);
      } else if (action === ACTION_MUTE) {
        game.sound.setMuted(!game.sound.isMuted());
      } else if (action === ACTION_TAB_LOG) {
        game.panelTab = 'log';
      } else if (action === ACTION_TAB_CODEX) {
        game.panelTab = 'codex';
      } else if (action === ACTION_TAB_SHOP) {
        game.panelTab = 'shop';
      } else if (action === ACTION_BAIT_1) {
        selectBait(game, 'plain');
      } else if (action === ACTION_BAIT_2) {
        selectBait(game, 'sesame');
      } else if (action === ACTION_BAIT_3) {
        selectBait(game, 'matcha');
      }
    }
    let click;
    while ((click = input.consumeClick()) !== null) {
      handleClick(click.x, click.y);
    }
    if (game.phase !== PHASE_PAUSED && game.phase !== PHASE_TITLE) {
      updateGame(game, dt, { reelHeld: input.reelHeld, followDir: input.followDir });
    } else if (game.phase === PHASE_TITLE) {
      // Keep the lake alive behind the title: bobbing, shadows, shimmer.
      game.time += dt;
      for (const shadow of game.shadows) {
        shadow.x += shadow.speed * shadow.dir * dt;
        if (shadow.x > 900) { shadow.x = 380; shadow.dir = 1; }
        if (shadow.x < 380) { shadow.x = 900; shadow.dir = -1; }
      }
    }
    renderer.draw(game, game.phase);
    const label =
      game.phase === PHASE_TITLE
        ? 'Nuomici Fishing: press Space to start'
        : game.phase === PHASE_IDLE
          ? `Ready to cast. $${game.money}, ${game.logbook.count} fish today`
          : game.phase === PHASE_WAITING
            ? 'Waiting for a bite'
            : game.phase === PHASE_BITE
              ? 'A fish bit! Press Space to hook it'
              : game.phase === PHASE_FIGHT
                ? `Fighting a ${game.fight?.species.name ?? 'fish'} — hold Space to reel`
                : game.phase === PHASE_CAUGHT
                  ? `Caught a ${game.catchInfo?.species.name ?? 'fish'}`
                  : game.phase;
    if (status.textContent !== label) status.textContent = label;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
