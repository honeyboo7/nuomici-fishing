// Nuomici Fishing — shared constants: view size, layout, palette, timing.
// One job: every number and colour the other modules agree on lives here.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

// Scene layout: the lake fills the left, the side panel the right.
export const PANEL_X = 920;
export const PANEL_WIDTH = 360;
export const WATER_TOP = 400;
export const BOAT_X = 272;
export const BOAT_Y = 452;
export const ROD_TIP_X = 396;
export const ROD_TIP_Y = 338;

// Cast limits: the bobber must land in open water, inside the rod's reach.
export const CAST_MIN_X = 400;
export const CAST_MAX_X = 890;
export const CAST_MIN_Y = 452;
export const CAST_MAX_Y = 620;

// Timing (seconds).
export const CAST_TIME = 0.45;
export const BITE_WINDOW = 1.4;
export const BITE_WAIT_MIN = 1.5;
export const BITE_WAIT_MAX = 4.5;
export const CATCH_SHOW_TIME = 1.9;
export const ESCAPE_LIMIT = 1.2;

export const START_MONEY = 20;

// Golden Hour: every 5th catch of the day opens a 30-second window where
// rare fish rise (Rare+ bite weights double) and catches pay +50% bonus.
// Deterministic on purpose: the same play always opens it at the same catch.
export const GOLDEN_EVERY_CATCHES = 5;
export const GOLDEN_DURATION = 30;
// Catch streak milestones: consecutive catches pay a small trophy bonus.
export const STREAK_BONUSES = { 3: 5, 5: 10, 8: 15, 12: 25 };

export const PALETTE = {
  skyTop: '#2b1a4e',
  skyMid: '#7a3b6e',
  skyLow: '#ff7e5f',
  horizon: '#feb47b',
  sun: '#ffd76a',
  sunGlow: '#ff9e5e',
  waterTop: '#8a5a9e',
  waterDeep: '#33255f',
  waterLine: '#ffb3c8',
  panel: '#241a3d',
  panelEdge: '#4a3572',
  panelInk: '#fff6ec',
  panelMuted: '#c9b8e8',
  pink: '#ff9ebb',
  pinkDeep: '#f26d96',
  mochi: '#ffb3c8',
  cream: '#fff6ec',
  gold: '#ffd34d',
  ink: '#2b2340',
  green: '#7ee081',
  greenDeep: '#2f9e44',
  red: '#ff5a6e',
  redDeep: '#c22539',
  loose: '#9fb7c9',
};
