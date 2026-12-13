// Nuomici Fishing — keyboard and mouse input. Space / C casts and hooks,
// holding Space or the mouse reels in, A/D or arrows follow a lunging fish,
// 1/2/3 pick bait, L/X/B switch the side panel, P pauses, R restarts, M
// mutes. One job: turn keys and clicks into intents.
export const ACTION_CAST_HOOK = 'cast-hook';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';
export const ACTION_MUTE = 'mute';
export const ACTION_TAB_LOG = 'tab-log';
export const ACTION_TAB_CODEX = 'tab-codex';
export const ACTION_TAB_SHOP = 'tab-shop';
export const ACTION_BAIT_1 = 'bait-1';
export const ACTION_BAIT_2 = 'bait-2';
export const ACTION_BAIT_3 = 'bait-3';

export function createInput(canvas) {
  const actionQueue = [];
  const clickQueue = [];
  const held = new Set();
  let mouseHeld = false;

  window.addEventListener('keydown', (event) => {
    held.add(event.code);
    if (event.code === 'Space' || event.code === 'KeyC') {
      event.preventDefault();
      if (!event.repeat) actionQueue.push(ACTION_CAST_HOOK);
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) actionQueue.push(ACTION_PAUSE);
    } else if (event.code === 'KeyR') {
      if (!event.repeat) actionQueue.push(ACTION_RESTART);
    } else if (event.code === 'KeyM') {
      if (!event.repeat) actionQueue.push(ACTION_MUTE);
    } else if (event.code === 'KeyL') {
      if (!event.repeat) actionQueue.push(ACTION_TAB_LOG);
    } else if (event.code === 'KeyX') {
      if (!event.repeat) actionQueue.push(ACTION_TAB_CODEX);
    } else if (event.code === 'KeyB') {
      if (!event.repeat) actionQueue.push(ACTION_TAB_SHOP);
    } else if (event.code === 'Digit1') {
      if (!event.repeat) actionQueue.push(ACTION_BAIT_1);
    } else if (event.code === 'Digit2') {
      if (!event.repeat) actionQueue.push(ACTION_BAIT_2);
    } else if (event.code === 'Digit3') {
      if (!event.repeat) actionQueue.push(ACTION_BAIT_3);
    }
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    held.clear();
    mouseHeld = false;
  });

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }
  canvas.addEventListener('mousedown', (event) => {
    mouseHeld = true;
    clickQueue.push(canvasPoint(event));
  });
  window.addEventListener('mouseup', () => {
    mouseHeld = false;
  });

  return {
    /** Next queued one-shot action, or null. */
    consumeAction() {
      return actionQueue.length > 0 ? actionQueue.shift() : null;
    },
    /** Next queued click point in canvas pixels, or null. */
    consumeClick() {
      return clickQueue.length > 0 ? clickQueue.shift() : null;
    },
    /** Is the reel held down right now (Space or mouse button)? */
    get reelHeld() {
      return held.has('Space') || mouseHeld;
    },
    /** Follow direction: -1 left, 0 none, 1 right. */
    get followDir() {
      const left = held.has('KeyA') || held.has('ArrowLeft');
      const right = held.has('KeyD') || held.has('ArrowRight');
      if (left && !right) return -1;
      if (right && !left) return 1;
      return 0;
    },
  };
}
