// Nuomici Fishing — Canvas rendering: the dusk lake, the pink mochi boat,
// the bobber, the tension bar, the side panel (log / codex / shop) and every
// overlay. One job: paint what the state says is there.
import { VIEW_WIDTH, VIEW_HEIGHT, PANEL_X, PANEL_WIDTH, WATER_TOP, BOAT_X, BOAT_Y, ROD_TIP_X, ROD_TIP_Y, PALETTE } from './config.js';
import { PHASE_TITLE, PHASE_IDLE, PHASE_CASTING, PHASE_WAITING, PHASE_BITE, PHASE_FIGHT, PHASE_CAUGHT, PHASE_PAUSED, currentRod, isGolden, goldenLeft } from './state.js';
import { SPECIES, RARITIES, RARITY_COLORS } from './fish.js';
import { tensionZone, tensionZoneLabel } from './tension.js';
import { BAITS, RODS, shopCatalogue, nextGearHint } from './shop.js';
import { codexCount, codexTotal } from './codex.js';
import { bestLogbookCatch } from './logbook.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/**
 * Draw one fish, species-accurate: body colour and belly, fin shape, and
 * the extras that make each kind read at a glance (whiskers, spikes,
 * spots, horns, a long eel body). `flip` mirrors it to face left.
 */
export function drawFish(ctx, species, x, y, scale, angle = 0, flip = false, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.globalAlpha = alpha;
  const L = 46 * species.size; // body length
  const H = 20 * species.size; // body height

  // Tail.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  if (species.shape === 'koi' || species.shape === 'carp' || species.shape === 'dragon') {
    // Long flowing tail.
    ctx.moveTo(-L * 0.42, 0);
    ctx.quadraticCurveTo(-L * 0.75, -H * 0.9, -L * 0.95, -H * 0.5);
    ctx.quadraticCurveTo(-L * 0.8, 0, -L * 0.95, H * 0.5);
    ctx.quadraticCurveTo(-L * 0.75, H * 0.9, -L * 0.42, 0);
  } else if (species.shape === 'eel') {
    ctx.moveTo(-L * 0.42, 0);
    ctx.quadraticCurveTo(-L * 0.6, -H * 0.5, -L * 0.7, 0);
    ctx.quadraticCurveTo(-L * 0.6, H * 0.5, -L * 0.42, 0);
  } else {
    ctx.moveTo(-L * 0.42, -H * 0.35);
    ctx.lineTo(-L * 0.78, -H * 0.85);
    ctx.lineTo(-L * 0.72, 0);
    ctx.lineTo(-L * 0.78, H * 0.85);
    ctx.lineTo(-L * 0.42, H * 0.35);
  }
  ctx.closePath();
  ctx.fill();

  // Body.
  ctx.fillStyle = species.body;
  ctx.beginPath();
  if (species.shape === 'puffer') {
    ctx.arc(0, 0, H * 0.95, 0, Math.PI * 2);
  } else if (species.shape === 'eel') {
    ctx.moveTo(L * 0.5, -H * 0.32);
    ctx.quadraticCurveTo(0, -H * 0.55, -L * 0.45, -H * 0.3);
    ctx.quadraticCurveTo(-L * 0.52, 0, -L * 0.45, H * 0.3);
    ctx.quadraticCurveTo(0, H * 0.55, L * 0.5, H * 0.32);
    ctx.quadraticCurveTo(L * 0.62, 0, L * 0.5, -H * 0.32);
  } else if (species.shape === 'bluegill') {
    ctx.ellipse(0, 0, L * 0.5, H * 0.78, 0, 0, Math.PI * 2);
  } else {
    ctx.ellipse(0, 0, L * 0.5, H * 0.5, 0, 0, Math.PI * 2);
  }
  ctx.fill();

  // Belly.
  ctx.fillStyle = species.belly;
  ctx.beginPath();
  ctx.ellipse(L * 0.05, H * 0.22, L * 0.32, H * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dorsal fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  if (species.shape === 'perch') {
    // Spiky dorsal.
    ctx.moveTo(-L * 0.18, -H * 0.42);
    for (let i = 0; i < 4; i += 1) {
      const fx = -L * 0.18 + (i * L * 0.14);
      ctx.lineTo(fx + L * 0.05, -H * 0.95);
      ctx.lineTo(fx + L * 0.1, -H * 0.42);
    }
    ctx.lineTo(L * 0.22, -H * 0.42);
  } else if (species.shape === 'dragon') {
    ctx.moveTo(-L * 0.25, -H * 0.4);
    ctx.quadraticCurveTo(0, -H * 1.3, L * 0.25, -H * 0.4);
  } else {
    ctx.moveTo(-L * 0.2, -H * 0.42);
    ctx.quadraticCurveTo(0, -H * 1.05, L * 0.22, -H * 0.42);
  }
  ctx.closePath();
  ctx.fill();

  // Species extras.
  if (species.shape === 'catfish' || species.shape === 'carp' || species.shape === 'koi') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(L * 0.42, -H * 0.08);
    ctx.quadraticCurveTo(L * 0.62, -H * 0.3, L * 0.7, -H * 0.55);
    ctx.moveTo(L * 0.42, H * 0.1);
    ctx.quadraticCurveTo(L * 0.62, H * 0.32, L * 0.68, H * 0.58);
    ctx.stroke();
  }
  if (species.shape === 'puffer') {
    ctx.fillStyle = species.fin;
    for (const [sx, sy] of [[-0.15, -0.7], [0.2, -0.75], [-0.35, -0.3], [0.3, -0.35], [0, 0.75], [-0.3, 0.55]]) {
      ctx.beginPath();
      ctx.moveTo(sx * L, sy * H - 4);
      ctx.lineTo(sx * L + 4, sy * H + 4);
      ctx.lineTo(sx * L - 4, sy * H + 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  if (species.shape === 'trout') {
    ctx.fillStyle = species.fin;
    for (const [sx, sy] of [[-0.1, -0.15], [0.1, 0.1], [-0.25, 0.15], [0.22, -0.2]]) {
      ctx.beginPath();
      ctx.arc(sx * L, sy * H, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (species.shape === 'dragon') {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(L * 0.28, -H * 0.35);
    ctx.quadraticCurveTo(L * 0.34, -H * 0.95, L * 0.48, -H * 1.0);
    ctx.moveTo(L * 0.12, -H * 0.42);
    ctx.quadraticCurveTo(L * 0.14, -H * 0.95, L * 0.26, -H * 1.05);
    ctx.stroke();
  }
  if (species.shape === 'koi' || species.shape === 'bluegill') {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(L * 0.05, -H * 0.18, 3, 0, Math.PI * 2);
    ctx.arc(-L * 0.18, H * 0.05, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pattern marks: every one of the 36 species carries one.
  if (species.mark === 'bands') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = alpha * 0.55;
    for (const bx of [-0.22, -0.02, 0.18]) ctx.fillRect(bx * L, -H * 0.42, L * 0.07, H * 0.84);
    ctx.globalAlpha = alpha;
  } else if (species.mark === 'spots') {
    ctx.fillStyle = species.fin;
    ctx.globalAlpha = alpha * 0.7;
    for (const [sx, sy] of [[-0.28, -0.1], [-0.05, 0.18], [0.14, -0.22], [0.28, 0.08]]) {
      ctx.beginPath(); ctx.arc(sx * L, sy * H, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = alpha;
  } else if (species.mark === 'sparkle') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const [sx, sy] of [[-0.2, -0.2], [0.02, 0.05], [0.2, -0.28]]) {
      ctx.beginPath(); ctx.arc(sx * L, sy * H, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Eye.
  ctx.fillStyle = '#2b2340';
  ctx.beginPath();
  ctx.arc(L * 0.3, -H * 0.12, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(L * 0.3 + 1, -H * 0.12 - 1, 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function createRenderer(canvas) {
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const ctx = canvas.getContext('2d');
  const regions = { tabs: [], buys: [], baits: [], rods: [] };

  // Rod tip bends down/right under fight tension; line starts here too.
  function rodTip(game) {
    if (game.phase === PHASE_FIGHT && game.fight) {
      const t = game.fight.tension;
      return { x: ROD_TIP_X + 34 * t, y: ROD_TIP_Y + 46 * t };
    }
    return { x: ROD_TIP_X, y: ROD_TIP_Y };
  }

  // Numbers up front: real counts read from the game data, not typed claims.
  function drawStatsStrip(game) {
    if (game.phase === PHASE_TITLE) return;
    const chips = [
      `${SPECIES.length} SPECIES`, '5 RARITIES', `${BAITS.length} BAITS`,
      `${RODS.length} RODS`, `CODEX ${codexCount(game.codex)}/${codexTotal()}`,
      `★ STREAK x${game.streak}`,
    ];
    let x = 16;
    ctx.font = '800 13px system-ui, Arial, sans-serif';
    for (const chip of chips) {
      const w = ctx.measureText(chip).width + 22;
      ctx.fillStyle = 'rgba(36,26,61,0.82)';
      rr(ctx, x, 14, w, 32, 16); ctx.fill();
      ctx.strokeStyle = 'rgba(255,179,200,0.65)'; ctx.lineWidth = 1.5;
      rr(ctx, x, 14, w, 32, 16); ctx.stroke();
      text(ctx, chip, x + w / 2, 31, 13, '#ffd34d', 800, 'center');
      x += w + 8;
    }
  }

  function drawLantern(ctx2, x, y, scale, glow) {
    if (glow) {
      const g = ctx2.createRadialGradient(x, y, 2, x, y, 44 * scale);
      g.addColorStop(0, 'rgba(255,190,90,0.55)');
      g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx2.fillStyle = g;
      ctx2.beginPath(); ctx2.arc(x, y, 44 * scale, 0, Math.PI * 2); ctx2.fill();
    }
    ctx2.fillStyle = '#ffb347';
    ctx2.beginPath(); ctx2.ellipse(x, y, 11 * scale, 14 * scale, 0, 0, Math.PI * 2); ctx2.fill();
    ctx2.fillStyle = '#ff8c42';
    ctx2.fillRect(x - 7 * scale, y - 16 * scale, 14 * scale, 4 * scale);
    ctx2.fillRect(x - 7 * scale, y + 12 * scale, 14 * scale, 4 * scale);
    ctx2.strokeStyle = 'rgba(194,65,12,0.6)'; ctx2.lineWidth = 1;
    for (const off of [-6, 0, 6]) {
      ctx2.beginPath(); ctx2.moveTo(x + off * scale, y - 13 * scale);
      ctx2.quadraticCurveTo(x + off * 1.5 * scale, y, x + off * scale, y + 13 * scale); ctx2.stroke();
    }
  }

  function drawReeds(baseY, flip) {
    ctx.strokeStyle = '#1f3d2b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    const xs = flip ? [880, 900, 862, 912] : [18, 42, 66, 92];
    xs.forEach((x, i) => {
      const h = 92 + (i % 3) * 34;
      const sway = Math.sin(i * 1.7) * 10 + (flip ? -12 : 12);
      ctx.beginPath(); ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.6, x + sway, baseY - h); ctx.stroke();
      ctx.fillStyle = '#5b3a1e';
      ctx.beginPath(); ctx.ellipse(x + sway, baseY - h - 8, 5, 13, sway * 0.01, 0, Math.PI * 2); ctx.fill();
    });
    ctx.lineCap = 'butt';
  }

  function drawSky(game) {
    const golden = isGolden(game);
    const g = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
    if (golden) {
      // Golden Hour: brighter and warmer than dusk, not a yellow filter —
      // the whole sky lifts toward amber and the horizon goes near-white.
      g.addColorStop(0, '#6e2a72');
      g.addColorStop(0.4, '#c94f6d');
      g.addColorStop(0.75, '#ff9a3d');
      g.addColorStop(1, '#ffe9a8');
    } else {
      g.addColorStop(0, PALETTE.skyTop);
      g.addColorStop(0.45, PALETTE.skyMid);
      g.addColorStop(0.8, PALETTE.skyLow);
      g.addColorStop(1, PALETTE.horizon);
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PANEL_X, WATER_TOP);
    // Early stars (washed out while Golden Hour burns).
    ctx.fillStyle = golden ? 'rgba(255,246,236,0.25)' : 'rgba(255,246,236,0.8)';
    const starSpots = [[80, 60], [220, 40], [420, 80], [560, 36], [760, 70], [860, 44], [330, 120], [700, 110]];
    for (const [sx, sy] of starSpots) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Low sun with glow.
    const glowR = golden ? 230 : 150;
    const glow = ctx.createRadialGradient(640, 232, 10, 640, 232, glowR);
    glow.addColorStop(0, golden ? 'rgba(255,233,168,0.98)' : 'rgba(255,215,106,0.85)');
    glow.addColorStop(0.4, golden ? 'rgba(255,180,60,0.55)' : 'rgba(255,158,94,0.35)');
    glow.addColorStop(1, 'rgba(255,158,94,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(640 - glowR, 232 - glowR, glowR * 2, glowR * 2);
    ctx.fillStyle = golden ? '#fff3c4' : PALETTE.sun;
    ctx.beginPath();
    ctx.arc(640, 232, golden ? 56 : 46, 0, Math.PI * 2);
    ctx.fill();
    // Distant hills.
    ctx.fillStyle = '#3a2350';
    ctx.beginPath();
    ctx.moveTo(0, WATER_TOP);
    ctx.quadraticCurveTo(180, 330, 380, WATER_TOP);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(560, WATER_TOP);
    ctx.quadraticCurveTo(740, 344, 920, WATER_TOP);
    ctx.closePath();
    ctx.fill();
    // Moon, clouds, far pier with lanterns: scene layers, not empty sky.
    ctx.fillStyle = '#fff6ec';
    ctx.beginPath(); ctx.arc(118, 92, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,236,0.35)';
    ctx.beginPath(); ctx.arc(110, 86, 5, 0, Math.PI * 2); ctx.arc(128, 100, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,179,200,0.16)';
    for (const [cx, cy, cw] of [[250, 118, 150], [520, 92, 190], [790, 132, 160]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw / 2, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy - 10, cw / 3, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Pier silhouette on the right with two lit lanterns.
    ctx.fillStyle = '#241636';
    ctx.fillRect(742, 386, 178, 10);
    for (const px2 of [762, 822, 882]) ctx.fillRect(px2, 386, 9, 34);
    ctx.fillRect(764, 330, 6, 58); ctx.fillRect(876, 330, 6, 58);
    ctx.strokeStyle = 'rgba(36,22,54,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(767, 332); ctx.quadraticCurveTo(823, 352, 879, 332); ctx.stroke();
    drawLantern(ctx, 767, 348, 0.85, true);
    drawLantern(ctx, 823, 356, 0.75, true);
    drawLantern(ctx, 879, 348, 0.85, true);
  }

  function drawWater(game) {
    const golden = isGolden(game);
    const g = ctx.createLinearGradient(0, WATER_TOP, 0, VIEW_HEIGHT);
    g.addColorStop(0, golden ? '#e08a52' : PALETTE.waterTop);
    g.addColorStop(1, golden ? '#5e2f63' : PALETTE.waterDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, WATER_TOP, PANEL_X, VIEW_HEIGHT - WATER_TOP);
    // Sun reflection column (wider and brighter in Golden Hour).
    ctx.fillStyle = golden ? 'rgba(255,233,168,0.65)' : 'rgba(255,215,106,0.35)';
    for (let i = 0; i < 9; i += 1) {
      const ry = WATER_TOP + 14 + i * 34;
      const wob = Math.sin(game.time * 1.4 + i * 1.7) * 10;
      const w = (golden ? 150 : 90) - i * (golden ? 10 : 6);
      ctx.fillRect(640 - w / 2 + wob, ry, w, 5);
    }
    // Shimmer strokes.
    ctx.strokeStyle = 'rgba(255,179,200,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const sy = WATER_TOP + 60 + i * 48;
      const off = Math.sin(game.time * 0.9 + i * 2.1) * 18;
      ctx.beginPath();
      ctx.moveTo(60 + off, sy);
      ctx.lineTo(300 + off, sy);
      ctx.moveTo(560 + off, sy + 20);
      ctx.lineTo(880 + off, sy + 20);
      ctx.stroke();
    }
    if (golden) {
      // Gold sparkles dancing on the whole surface.
      ctx.fillStyle = 'rgba(255,233,168,0.9)';
      for (let i = 0; i < 42; i += 1) {
        const sx = 30 + ((i * 197 + Math.floor(game.time * 3) * 61) % 860);
        const sy = WATER_TOP + 16 + ((i * 89) % 290);
        const tw = 1.4 + ((i * 7) % 3);
        ctx.beginPath(); ctx.arc(sx, sy, tw, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Lantern reflections + lily pads.
    ctx.fillStyle = 'rgba(255,179,71,0.4)';
    for (const lx of [767, 823, 879]) {
      for (let i = 0; i < 5; i += 1) {
        const w = 34 - i * 4;
        ctx.fillRect(lx - w / 2 + Math.sin(game.time * 2 + i + lx) * 5, WATER_TOP + 18 + i * 26, w, 4);
      }
    }
    for (const [lx, ly, lr] of [[150, 560, 30], [205, 590, 22], [800, 650, 34], [120, 650, 26]]) {
      ctx.fillStyle = '#2f7d4f';
      ctx.beginPath(); ctx.ellipse(lx, ly, lr, lr * 0.36, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(lx, ly); ctx.fill();
      ctx.fillStyle = '#ff9ebb';
      ctx.beginPath(); ctx.arc(lx + 8, ly - 5, 5, 0, Math.PI * 2); ctx.fill();
    }
    // Fish shadows drifting below.
    for (const shadow of game.shadows) {
      const species = SPECIES.find((s) => s.id === shadow.speciesId) ?? SPECIES[0];
      drawFish(ctx, species, shadow.x, shadow.y, shadow.size * 1.3, 0, shadow.dir < 0, 0.4);
    }
  }

  function drawBoat(game) {
    const bob = Math.sin(game.time * 1.6) * 2.5;
    const by = BOAT_Y + bob * 0.4;
    // Wake / reflection under the bigger hull.
    ctx.fillStyle = 'rgba(255,158,187,0.25)';
    ctx.beginPath(); ctx.ellipse(BOAT_X, by + 52, 168, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,246,236,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(BOAT_X, by + 46, 150, 12, 0, 0, Math.PI); ctx.stroke();
    // Hull: a big pink mochi boat (v2: ~1.5x v1 so the subject reads first).
    ctx.fillStyle = '#e87a9e';
    ctx.beginPath();
    ctx.moveTo(BOAT_X - 164, by - 26);
    ctx.lineTo(BOAT_X + 164, by - 26);
    ctx.lineTo(BOAT_X + 132, by + 40);
    ctx.quadraticCurveTo(BOAT_X, by + 60, BOAT_X - 132, by + 40);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.pink;
    ctx.beginPath();
    ctx.moveTo(BOAT_X - 164, by - 26);
    ctx.lineTo(BOAT_X + 164, by - 26);
    ctx.lineTo(BOAT_X + 154, by - 2);
    ctx.lineTo(BOAT_X - 154, by - 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    for (let i = -3; i <= 3; i += 1) {
      ctx.beginPath(); ctx.arc(BOAT_X + i * 42, by - 14, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    // Lantern mast at the stern.
    ctx.strokeStyle = '#5b3a1e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(BOAT_X - 138, by - 22); ctx.lineTo(BOAT_X - 138, by - 118); ctx.stroke();
    drawLantern(ctx, BOAT_X - 138, by - 96, 1.05, true);
    // Fish basket, with tails poking out once fish are caught.
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath();
    ctx.moveTo(BOAT_X - 118, by - 28); ctx.lineTo(BOAT_X - 66, by - 28);
    ctx.lineTo(BOAT_X - 72, by - 66); ctx.lineTo(BOAT_X - 112, by - 66);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(BOAT_X - 118, by - 34, 52, 7);
    if (game.logbook.count > 0) {
      ctx.fillStyle = '#ff9ebb';
      ctx.beginPath();
      ctx.moveTo(BOAT_X - 98, by - 66); ctx.lineTo(BOAT_X - 80, by - 88); ctx.lineTo(BOAT_X - 74, by - 66);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath();
      ctx.moveTo(BOAT_X - 84, by - 66); ctx.lineTo(BOAT_X - 68, by - 84); ctx.lineTo(BOAT_X - 62, by - 66);
      ctx.closePath(); ctx.fill();
    }
    // Mochi captain: big round pink blob, expression follows the phase.
    const cx = BOAT_X + 42;
    const cy = by - 84 + bob;
    ctx.fillStyle = PALETTE.mochi;
    ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(242,109,150,0.55)';
    ctx.beginPath(); ctx.arc(cx - 26, cy + 12, 7, 0, Math.PI * 2); ctx.arc(cx + 26, cy + 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2340'; ctx.strokeStyle = '#2b2340'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (game.phase === PHASE_FIGHT) {
      // Straining: squeezed-shut eyes, gritted mouth.
      for (const ex of [cx - 15, cx + 15]) {
        ctx.beginPath(); ctx.moveTo(ex - 6, cy - 8); ctx.lineTo(ex + 6, cy - 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex - 6, cy - 2); ctx.lineTo(ex + 6, cy - 8); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy + 20, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    } else if (game.phase === PHASE_BITE) {
      ctx.beginPath(); ctx.arc(cx - 15, cy - 8, 4.5, 0, Math.PI * 2); ctx.arc(cx + 15, cy - 8, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy + 14, 6, 0, Math.PI * 2); ctx.fill();
    } else if (game.phase === PHASE_CAUGHT) {
      for (const ex of [cx - 15, cx + 15]) {
        ctx.beginPath(); ctx.arc(ex, cy - 4, 7, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy + 8, 10, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx - 15, cy - 8, 4, 0, Math.PI * 2); ctx.arc(cx + 15, cy - 8, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy + 4, 9, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    // Bent rod: curve deepens with fight tension, tip matches the line start.
    const tip = rodTip(game);
    const bend = game.phase === PHASE_FIGHT && game.fight ? game.fight.tension : 0.12;
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 40, cy + 30);
    ctx.quadraticCurveTo(cx + 86, cy - 34 - bend * 10, tip.x, tip.y);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = PALETTE.mochi;
    ctx.beginPath(); ctx.arc(cx + 40, cy + 30, 9, 0, Math.PI * 2); ctx.fill();
  }

  function drawLineAndBobber(game) {
    const b = game.bobber;
    const inWater = game.phase !== PHASE_TITLE && game.phase !== PHASE_IDLE;
    if (!inWater) return;
    const tip = rodTip(game);
    let bx = b.x;
    let by = b.y;
    if (game.phase === PHASE_WAITING || game.phase === PHASE_BITE) {
      by = b.y + Math.sin(game.time * 3) * 2;
      if (game.phase === PHASE_BITE) by = b.y + 5 + Math.sin(game.time * 26) * 2;
    }
    if (game.phase === PHASE_FIGHT && game.fight?.lunge.active) {
      bx = b.x + game.fight.lunge.dir * 30;
    }

    if (game.phase === PHASE_FIGHT && game.fight) {
      // The hooked fish, big at the surface, thrashing; the taut line runs
      // in one straight segment from the bent rod tip to its mouth.
      const species = game.fight.species;
      const dir = game.fight.lunge.active ? game.fight.lunge.dir : 1;
      const scale = 1.65;
      const fx = bx + dir * 38;
      const fy = by + 27 + Math.sin(game.time * 9) * 5;
      const thrash = Math.sin(game.time * 11) * 0.22 * dir;
      // Splash rings + spray around the fish.
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 3; i += 1) {
        const rp = ((game.time * 0.9 + i / 3) % 1);
        ctx.globalAlpha = 0.75 * (1 - rp);
        ctx.beginPath(); ctx.ellipse(fx, fy + 18, 34 + rp * 62, 8 + rp * 15, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,246,236,0.9)';
      for (let i = 0; i < 14; i += 1) {
        const a = (i / 14) * Math.PI - Math.PI;
        const r = 46 + ((game.time * 90 + i * 23) % 34);
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * r, fy + Math.sin(a) * r * 0.55, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      drawFish(ctx, species, fx, fy, scale, thrash, dir < 0, 1);
      const mouthX = fx + dir * (46 * species.size * scale * 0.52);
      const mouthY = fy - 4 + Math.sin(game.time * 11) * 4;
      ctx.strokeStyle = 'rgba(255,255,255,0.98)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(mouthX, mouthY); ctx.stroke();
      ctx.fillStyle = '#ffd34d';
      ctx.beginPath(); ctx.arc(mouthX, mouthY, 4.5, 0, Math.PI * 2); ctx.fill();
      return;
    }

    // Ordinary line with a little sag (casting is straight).
    ctx.strokeStyle = 'rgba(255,246,236,0.92)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    if (game.phase === PHASE_CASTING) ctx.lineTo(b.x, b.y);
    else ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) + 26, bx, by);
    ctx.stroke();
    if (game.phase !== PHASE_CASTING) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 2; i += 1) {
        const rp = ((game.time * 0.5 + i * 0.5) % 1);
        ctx.beginPath();
        ctx.ellipse(bx, by + 5, 10 + rp * 38, 4 + rp * 10, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.65 * (1 - rp); ctx.stroke(); ctx.globalAlpha = 1;
      }
    }
    // A fish shape closing in under the bobber on the bite.
    if (game.phase === PHASE_BITE && game.pendingFish) {
      drawFish(ctx, game.pendingFish.species, bx + 44, by + 40, 1.15, -0.25, false, 0.75);
    }
    // Bobber: red top, white bottom, bigger than v1.
    ctx.fillStyle = '#ff5a6e';
    ctx.beginPath(); ctx.arc(bx, by - 4, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff6ec';
    ctx.beginPath(); ctx.arc(bx, by - 4, 9, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#2b2340'; ctx.fillRect(bx - 1.5, by - 19, 3, 11);
    if (game.phase === PHASE_BITE) {
      const pulse = 1 + Math.sin(game.time * 14) * 0.12;
      ctx.save(); ctx.translate(bx, by - 66); ctx.scale(pulse, pulse);
      text(ctx, '!', 0, 0, 72, '#ffd34d', 900, 'center');
      ctx.restore();
      text(ctx, 'SPACE / CLICK — HOOK IT!', bx, by - 108, 18, '#fff6ec', 800, 'center');
    }
  }

  function drawSplashes(game) {
    for (const drop of game.splashes) {
      const a = 1 - drop.t / drop.life;
      ctx.fillStyle = `rgba(255,246,236,${a.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCatchJump(game) {
    if (game.phase !== PHASE_CAUGHT || !game.catchInfo) return;
    const t = Math.min(1, game.catchT / 1.4);
    const jumpY = game.bobber.y - Math.sin(t * Math.PI) * 150;
    const jumpX = game.bobber.x + t * 40;
    drawFish(ctx, game.catchInfo.species, jumpX, jumpY, 1.75, -0.6 + t * 1.1, false, 1);
  }

  function drawFightHud(game) {
    if (game.phase !== PHASE_FIGHT || !game.fight) return;
    const fight = game.fight;
    const zone = tensionZone(fight.tension);
    const barX = 180;
    const barW = 560;
    const barY = 652;
    const barH = 26;
    // Reel progress.
    text(ctx, `${fight.species.name.toUpperCase()}  ·  ${fight.weight.toFixed(1)} kg`, barX, 596, 16, PALETTE.cream, 800);
    text(ctx, `${Math.floor(fight.progress * 100)}%`, barX + barW, 596, 16, PALETTE.gold, 800, 'right');
    ctx.fillStyle = 'rgba(36,26,61,0.85)';
    rr(ctx, barX, 608, barW, 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, barX, 608, barW * Math.min(1, fight.progress), 14, 7);
    ctx.fill();
    // Tension bar with three zones.
    ctx.fillStyle = 'rgba(36,26,61,0.85)';
    rr(ctx, barX - 4, barY - 4, barW + 8, barH + 8, 10);
    ctx.fill();
    const seg = (from, to, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(barX + barW * from, barY, barW * (to - from), barH);
    };
    seg(0, 0.45, '#9fb7c9');
    seg(0.45, 0.8, '#7ee081');
    seg(0.8, 0.92, '#ffb02e');
    seg(0.92, 1, '#ff5a6e');
    // Danger pulse.
    if (zone === 'danger' || zone === 'danger-edge') {
      ctx.strokeStyle = `rgba(255,90,110,${0.5 + 0.5 * Math.sin(game.time * 10)})`;
      ctx.lineWidth = 3;
      rr(ctx, barX - 4, barY - 4, barW + 8, barH + 8, 10);
      ctx.stroke();
    }
    // Zone ticks + fish marker on the bar.
    ctx.fillStyle = 'rgba(36,26,61,0.85)';
    for (const tx2 of [0.45, 0.8, 0.92]) ctx.fillRect(barX + barW * tx2 - 1.5, barY, 3, barH);
    // Needle.
    const nx = barX + barW * Math.min(1, fight.tension);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(nx, barY - 8);
    ctx.lineTo(nx - 7, barY - 18);
    ctx.lineTo(nx + 7, barY - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(nx - 2, barY, 4, barH);
    const zoneColor = zone === 'loose' ? '#cfe3ef' : zone === 'perfect' ? '#7ee081' : zone === 'danger-edge' ? '#ffb02e' : '#ff5a6e';
    // Above the tension bar: the old spot (below the bar) collided with the
    // hint bar at the bottom edge of the canvas.
    text(ctx, `TENSION — ${tensionZoneLabel(zone)}`, barX + barW / 2, barY - 12, 16, zoneColor, 800, 'center');
    if (fight.tension < 0.08) {
      text(ctx, 'TOO SLACK! HOLD SPACE TO REEL!', barX + barW / 2, 592, 18, '#ff8fa0', 800, 'center');
    }
    // Direction arrow for rare+ lunges.
    if (fight.lunge.active && fight.arrow) {
      const arrow = fight.lunge.dir < 0 ? '←' : '→';
      const pulse = 1 + Math.sin(game.time * 12) * 0.1;
      ctx.save();
      ctx.translate(460, 520);
      ctx.scale(pulse, pulse);
      text(ctx, arrow, 0, 0, 84, '#ffd34d', 900, 'center');
      ctx.restore();
      text(ctx, fight.lunge.dir < 0 ? 'HOLD A / ← !' : 'HOLD D / → !', 460, 580, 18, '#ffd34d', 800, 'center');
    }
  }

  function drawHintBar(game) {
    if (game.phase === PHASE_TITLE) return;
    const rod = currentRod(game);
    const bait = BAITS.find((b) => b.id === game.selectedBait);
    const baitCount = bait.infinite ? '∞' : `x${game.baitCounts[game.selectedBait] ?? 0}`;
    let line = `${rod.name}  ·  ${bait.name} ${baitCount}  ·  1/2/3 to switch bait`;
    if (game.phase === PHASE_IDLE) line += '  ·  CLICK WATER or SPACE to cast';
    if (game.phase === PHASE_WAITING) line += '  ·  waiting for a bite…';
    if (game.phase === PHASE_FIGHT) line += '  ·  HOLD SPACE to reel, let go to slacken';
    text(ctx, line, 16, 700, 15, 'rgba(255,246,236,0.85)', 600);
  }

  function drawFloaters(game) {
    for (const f of game.floaters) {
      const a = 1 - f.t / f.life;
      ctx.globalAlpha = a;
      text(ctx, f.text, f.x, f.y - f.t * 46, 30, f.color, 900, 'center');
      ctx.globalAlpha = 1;
    }
  }

  // Golden Hour banner: real countdown from the game clock, always on
  // screen while the window is open so the state is screenshot-visible.
  function drawGoldenBanner(game) {
    if (!isGolden(game) || game.phase === PHASE_TITLE) return;
    const left = Math.ceil(goldenLeft(game));
    const label = `★ GOLDEN HOUR — RARE BITES UP · +50% BONUS · ${left}s`;
    ctx.font = '900 17px system-ui, Arial, sans-serif';
    const w = ctx.measureText(label).width + 44;
    const x = (PANEL_X - w) / 2;
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#b45309'); grad.addColorStop(0.5, '#f59e0b'); grad.addColorStop(1, '#b45309');
    ctx.fillStyle = grad;
    rr(ctx, x, 54, w, 36, 18); ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2;
    rr(ctx, x, 54, w, 36, 18); ctx.stroke();
    text(ctx, label, PANEL_X / 2, 73, 17, '#fff6ec', 900, 'center');
    // Countdown bar under the pill.
    ctx.fillStyle = 'rgba(36,26,61,0.7)';
    rr(ctx, x + 14, 94, w - 28, 6, 3); ctx.fill();
    ctx.fillStyle = '#ffd34d';
    rr(ctx, x + 14, 94, (w - 28) * Math.min(1, goldenLeft(game) / 30), 6, 3); ctx.fill();
  }

  function drawToast(game) {
    if (!game.toast || game.time > game.toast.until) return;
    ctx.font = '700 18px system-ui, Arial, sans-serif';
    const tw = ctx.measureText(game.toast.text).width + 36;
    ctx.fillStyle = 'rgba(36,26,61,0.9)';
    rr(ctx, (PANEL_X - tw) / 2, 96, tw, 40, 20);
    ctx.fill();
    text(ctx, game.toast.text, PANEL_X / 2, 117, 18, PALETTE.cream, 700, 'center');
  }

  function drawBanner(game) {
    const banner = game.shotBanner ?? (game.banner && game.time < game.banner.until ? game.banner : null);
    if (!banner) return;
    const big = game.shotBanner != null;
    const y = big ? 150 : 210;
    ctx.fillStyle = 'rgba(36,26,61,0.55)';
    ctx.fillRect(0, y - 58, PANEL_X, big ? 132 : 108);
    text(ctx, banner.title, PANEL_X / 2, y, big ? 44 : 38, '#ffd34d', 900, 'center');
    text(ctx, banner.sub, PANEL_X / 2, y + (big ? 48 : 42), big ? 19 : 17, PALETTE.cream, 700, 'center');
  }

  function drawPanel(game) {
    regions.tabs = [];
    regions.buys = [];
    regions.baits = [];
    regions.rods = [];
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(PANEL_X, 0, PANEL_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(PANEL_X, 0, 3, VIEW_HEIGHT);
    const px = PANEL_X + 18;
    text(ctx, 'NUOMICI FISHING', px, 26, 20, PALETTE.panelInk, 900);
    text(ctx, `${SPECIES.length} SPECIES`, px + PANEL_WIDTH - 36, 26, 15, PALETTE.gold, 900, 'right');
    text(ctx, 'dusk on the lake', px, 50, 13, PALETTE.panelMuted, 600);
    text(ctx, '5 rarities · 3 baits · 3 rods', px + PANEL_WIDTH - 36, 50, 12, PALETTE.panelMuted, 700, 'right');
    // Tabs.
    const tabs = [['log', "TODAY'S CATCH"], ['codex', 'CODEX'], ['shop', 'SHOP']];
    let tx = px;
    for (const [id, label] of tabs) {
      ctx.font = '800 13px system-ui, Arial, sans-serif';
      const w = ctx.measureText(label).width + 20;
      const active = game.panelTab === id;
      ctx.fillStyle = active ? PALETTE.pinkDeep : '#3a2a5e';
      rr(ctx, tx, 66, w, 30, 8);
      ctx.fill();
      text(ctx, label, tx + w / 2, 82, 13, active ? '#ffffff' : PALETTE.panelMuted, 800, 'center');
      regions.tabs.push({ x: tx, y: 66, w, h: 30, tab: id });
      tx += w + 8;
    }
    if (game.panelTab === 'log') drawLogTab(game, px);
    else if (game.panelTab === 'codex') drawCodexTab(game, px);
    else drawShopTab(game, px);
  }

  function drawLogTab(game, px) {
    let y = 128;
    text(ctx, `$${game.money}`, px, y + 8, 34, PALETTE.gold, 900);
    text(ctx, 'in your pocket', px + 130, y + 12, 13, PALETTE.panelMuted, 600);
    y += 52;
    text(ctx, `Fish caught today: ${game.logbook.count}`, px, y, 16, PALETTE.panelInk, 700);
    y += 26;
    text(ctx, `Today's value: $${game.logbook.totalValue}`, px, y, 16, PALETTE.panelInk, 700);
    y += 34;
    const hint = nextGearHint(game.money, game.ownedRods, game.baitCounts);
    ctx.fillStyle = '#3a2a5e';
    rr(ctx, px, y, PANEL_WIDTH - 36, 52, 10);
    ctx.fill();
    ctx.fillStyle = hint.affordable ? PALETTE.gold : PALETTE.panelMuted;
    ctx.font = '700 13px system-ui, Arial, sans-serif';
    wrapText(hint.text, px + 12, y + 26, PANEL_WIDTH - 60, 17);
    y += 70;
    text(ctx, 'CATCH LOG', px, y, 13, PALETTE.panelMuted, 800);
    y += 22;
    if (game.logbook.entries.length === 0) {
      text(ctx, 'No fish yet — cast a line!', px, y + 12, 14, PALETTE.panelMuted, 600);
    }
    for (const entry of game.logbook.entries.slice(0, 5)) {
      ctx.fillStyle = '#33254f';
      rr(ctx, px, y, PANEL_WIDTH - 36, 34, 8);
      ctx.fill();
      ctx.fillStyle = RARITY_COLORS[entry.rarity] ?? '#ffd34d';
      ctx.beginPath();
      ctx.arc(px + 14, y + 17, 5, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, entry.name, px + 28, y + 17, 14, entry.speciesId ? PALETTE.panelInk : PALETTE.gold, 700);
      if (!entry.speciesId) {
        text(ctx, '★ trophy', px + 190, y + 17, 13, PALETTE.gold, 700);
      } else if (entry.goldenBonus > 0) {
        text(ctx, `${entry.weight.toFixed(1)} kg ★+$${entry.goldenBonus}`, px + 176, y + 17, 12, '#ffe9a8', 700);
      } else {
        text(ctx, `${entry.weight.toFixed(1)} kg`, px + 190, y + 17, 13, PALETTE.panelMuted, 600);
      }
      text(ctx, `+$${entry.value}`, px + PANEL_WIDTH - 48, y + 17, 14, PALETTE.gold, 800, 'right');
      y += 40;
    }

    // Fill the lower panel with real progress: codex, best catch, next target.
    const sy = 548;
    ctx.fillStyle = '#33254f';
    rr(ctx, px, sy, PANEL_WIDTH - 36, 146, 12); ctx.fill();
    text(ctx, `CODEX  ${codexCount(game.codex)} / ${codexTotal()} SPECIES`, px + 14, sy + 20, 14, PALETTE.panelInk, 900);
    ctx.fillStyle = '#241a3d';
    rr(ctx, px + 14, sy + 34, PANEL_WIDTH - 64, 12, 6); ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    rr(ctx, px + 14, sy + 34, (PANEL_WIDTH - 64) * (codexCount(game.codex) / codexTotal()), 12, 6); ctx.fill();
    const best = bestLogbookCatch(game.logbook);
    text(ctx, best ? `BEST TODAY  ${best.name}  +$${best.value}` : 'BEST TODAY  — cast a line!', px + 14, sy + 66, 13, PALETTE.panelMuted, 700);
    const order = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };
    const nextTarget = [...SPECIES].sort((a, b) => order[a.rarity] - order[b.rarity] || a.price - b.price)
      .find((sp) => !game.codex.caught.has(sp.id));
    text(ctx, nextTarget ? `NEXT TARGET  ${nextTarget.name} (${nextTarget.rarity} · base $${nextTarget.price})` : 'NEXT TARGET  Codex complete!', px + 14, sy + 90, 12, PALETTE.gold, 700);
    text(ctx, `${SPECIES.length} species · 5 rarities · 3 baits · 3 rods`, px + 14, sy + 116, 12, PALETTE.panelMuted, 700);
    text(ctx, `★ Streak x${game.streak} (best x${game.bestStreak}) · ${isGolden(game) ? `GOLDEN ${Math.ceil(goldenLeft(game))}s left` : 'Golden every 5th catch'}`, px + 14, sy + 134, 11, isGolden(game) ? PALETTE.gold : PALETTE.panelMuted, 700);
  }

  function drawCodexTab(game, px) {
    text(ctx, `Codex — ${codexCount(game.codex)} / ${codexTotal()} found`, px, 118, 15, PALETTE.panelInk, 800);
    text(ctx, `$${game.money}`, px + PANEL_WIDTH - 36, 118, 15, PALETTE.gold, 900, 'right');
    // Rarity composition, counted from the data: 8/8/8/7/5 = 36.
    const composition = RARITIES
      .map((r) => `${SPECIES.filter((sp) => sp.rarity === r).length} ${r}`)
      .join(' · ');
    text(ctx, composition, px, 136, 11, PALETTE.panelMuted, 700);
    const order = { Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4 };
    const sorted = [...SPECIES].sort((a, b) => order[a.rarity] - order[b.rarity] || a.price - b.price);
    const cols = 4;
    const cardW = (PANEL_WIDTH - 36 - (cols - 1) * 6) / cols;
    const cardH = 52;
    const startY = 146;
    sorted.forEach((species, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = px + col * (cardW + 6);
      const cy = startY + row * (cardH + 5);
      const unlocked = game.codex.caught.has(species.id);
      ctx.fillStyle = unlocked ? '#3a2a5e' : '#2a1f45';
      rr(ctx, cx, cy, cardW, cardH, 8); ctx.fill();
      ctx.fillStyle = RARITY_COLORS[species.rarity];
      rr(ctx, cx, cy, cardW, 4, 2); ctx.fill();
      drawFish(ctx, species, cx + cardW / 2, cy + 17, 0.38, 0, false, unlocked ? 1 : 0.16);
      if (unlocked) {
        const nameSize = species.name.length > 14 ? 7.5 : 8.5;
        text(ctx, species.name, cx + cardW / 2, cy + 34, nameSize, PALETTE.panelInk, 800, 'center');
        text(ctx, `${species.rarity} · $${species.price} base`, cx + cardW / 2, cy + 45, 8, RARITY_COLORS[species.rarity], 700, 'center');
      } else {
        text(ctx, '???', cx + cardW / 2, cy + 34, 10, PALETTE.panelMuted, 800, 'center');
        text(ctx, `${species.rarity} · $???`, cx + cardW / 2, cy + 45, 8, PALETTE.panelMuted, 600, 'center');
      }
    });
    text(ctx, 'base prices shown · catch pays by weight', px, 676, 11, PALETTE.panelMuted, 700);
    text(ctx, '★ Golden Hour: +50% bonus, rare bites up', px, 694, 11, PALETTE.gold, 700);
  }

  function drawShopTab(game, px) {
    let y = 122;
    text(ctx, `$${game.money} to spend`, px, y, 16, PALETTE.gold, 800);
    y += 30;
    text(ctx, 'MOCHI BAIT  (keys 1 / 2 / 3)', px, y, 13, PALETTE.panelMuted, 800);
    y += 24;
    const baitW = (PANEL_WIDTH - 36 - 16) / 3;
    BAITS.forEach((bait, i) => {
      const bx = px + i * (baitW + 8);
      const selected = game.selectedBait === bait.id;
      const count = bait.infinite ? '∞' : `x${game.baitCounts[bait.id] ?? 0}`;
      ctx.fillStyle = selected ? PALETTE.pinkDeep : '#33254f';
      rr(ctx, bx, y, baitW, 64, 10);
      ctx.fill();
      text(ctx, bait.name.replace(' Bait', ''), bx + baitW / 2, y + 16, 12, '#ffffff', 800, 'center');
      text(ctx, bait.desc, bx + baitW / 2, y + 34, 10, selected ? '#ffe3ec' : PALETTE.panelMuted, 600, 'center');
      text(ctx, count, bx + baitW / 2, y + 50, 12, PALETTE.gold, 800, 'center');
      regions.baits.push({ x: bx, y, w: baitW, h: 64, id: bait.id });
    });
    y += 84;
    text(ctx, 'SHOP — bait packs & rods', px, y, 13, PALETTE.panelMuted, 800);
    y += 22;
    for (const row of shopCatalogue()) {
      const owned = row.kind === 'rod' && game.ownedRods.includes(row.id);
      const equipped = row.kind === 'rod' && game.rodId === row.id;
      const afford = game.money >= row.price;
      ctx.fillStyle = '#33254f';
      rr(ctx, px, y, PANEL_WIDTH - 36, 62, 10);
      ctx.fill();
      ctx.strokeStyle = owned ? '#7ee081' : afford ? 'rgba(255,211,77,0.7)' : 'rgba(201,184,232,0.25)';
      ctx.lineWidth = 1.5; rr(ctx, px, y, PANEL_WIDTH - 36, 62, 10); ctx.stroke();
      ctx.fillStyle = row.kind === 'rod' ? '#8a5a2b' : row.id === 'matcha' ? '#7ec850' : '#4a3572';
      ctx.beginPath(); ctx.arc(px + 22, y + 31, 15, 0, Math.PI * 2); ctx.fill();
      text(ctx, row.kind === 'rod' ? '↗' : '●', px + 22, y + 32, row.kind === 'rod' ? 13 : 16, '#fff6ec', 800, 'center');
      text(ctx, row.name, px + 46, y + 18, 13, PALETTE.panelInk, 800);
      text(ctx, row.desc, px + 46, y + 40, 10, PALETTE.panelMuted, 600);
      const btnW = 74;
      const btnX = px + PANEL_WIDTH - 36 - btnW - 10;
      const label = owned ? (equipped ? 'EQUIPPED' : 'EQUIP') : `$${row.price}`;
      const btnColor = owned ? (equipped ? '#2f9e44' : '#3a2a5e') : afford ? PALETTE.pinkDeep : '#4a3a5e';
      ctx.fillStyle = btnColor;
      rr(ctx, btnX, y + 14, btnW, 34, 8);
      ctx.fill();
      text(ctx, label, btnX + btnW / 2, y + 32, 12, '#ffffff', 800, 'center');
      if (owned) regions.rods.push({ x: btnX, y: y + 14, w: btnW, h: 34, id: row.id });
      else regions.buys.push({ x: btnX, y: y + 14, w: btnW, h: 34, id: row.id });
      y += 72;
    }
    text(ctx, 'Rods change tension rise,', px, y + 8, 12, PALETTE.panelMuted, 600);
    text(ctx, 'reel speed and cast distance.', px, y + 26, 12, PALETTE.panelMuted, 600);
  }

  function wrapText(str, x, y, maxWidth, lineHeight) {
    const words = str.split(' ');
    let line = '';
    let ly = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, ly);
        line = word;
        ly += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, ly);
  }

  function drawTitle(game) {
    ctx.fillStyle = 'rgba(26,16,48,0.72)';
    ctx.fillRect(0, 0, PANEL_X, VIEW_HEIGHT);
    text(ctx, 'NUOMICI', PANEL_X / 2, 168, 76, PALETTE.pink, 900, 'center');
    text(ctx, 'FISHING', PANEL_X / 2, 248, 76, '#fff6ec', 900, 'center');
    text(ctx, `${SPECIES.length} species · 5 rarities · Golden Hour · streaks`, PANEL_X / 2, 306, 20, PALETTE.gold, 800, 'center');
    const cardW = 560;
    const cardX = (PANEL_X - cardW) / 2;
    ctx.fillStyle = 'rgba(36,26,61,0.85)';
    rr(ctx, cardX, 336, cardW, 212, 16);
    ctx.fill();
    const lines = [
      'CLICK the water or press SPACE to cast.',
      'When the bobber dips and ! pops up — SPACE or CLICK to hook!',
      'HOLD SPACE to reel. Watch the tension bar:',
      'TOO LOOSE slips off · PERFECT reels steady ·',
      'the DANGER edge reels fastest — but the line snaps!',
      'Rare fish lunge ← → : hold A / D to follow them.',
      'Every 5th catch opens GOLDEN HOUR: rare bites up, +50% bonus!',
      'Catch streaks pay trophies. Fill the 36-species codex!',
    ];
    lines.forEach((line, i) => {
      text(ctx, line, PANEL_X / 2, 362 + i * 24, 15, PALETTE.cream, 600, 'center');
    });
    const pulse = 0.65 + 0.35 * Math.sin(game.time * 3);
    ctx.globalAlpha = pulse;
    text(ctx, 'PRESS SPACE OR CLICK TO START', PANEL_X / 2, 584, 20, PALETTE.gold, 900, 'center');
    ctx.globalAlpha = 1;
    text(ctx, 'P pause · R new day · M mute · L / X / B panel tabs', PANEL_X / 2, 622, 13, PALETTE.panelMuted, 600, 'center');
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(26,16,48,0.6)';
    ctx.fillRect(0, 0, PANEL_X, VIEW_HEIGHT);
    text(ctx, 'PAUSED', PANEL_X / 2, 330, 54, '#fff6ec', 900, 'center');
    text(ctx, 'press P to keep fishing', PANEL_X / 2, 384, 17, PALETTE.panelMuted, 600, 'center');
  }

  return {
    draw(game, screen) {
      ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      drawSky(game);
      drawWater(game);
      drawBoat(game);
      drawLineAndBobber(game);
      drawReeds(VIEW_HEIGHT, false);
      drawReeds(VIEW_HEIGHT, true);
      drawStatsStrip(game);
      drawGoldenBanner(game);
      drawSplashes(game);
      drawCatchJump(game);
      drawFightHud(game);
      drawHintBar(game);
      drawFloaters(game);
      drawPanel(game);
      drawToast(game);
      drawBanner(game);
      if (screen === PHASE_TITLE) drawTitle(game);
      if (screen === PHASE_PAUSED) drawPaused();
    },
    /** What did a click at canvas (x, y) hit? Panel controls or null. */
    hitAt(x, y) {
      for (const tab of regions.tabs) {
        if (x >= tab.x && x <= tab.x + tab.w && y >= tab.y && y <= tab.y + tab.h) {
          return { type: 'tab', tab: tab.tab };
        }
      }
      for (const buy of regions.buys) {
        if (x >= buy.x && x <= buy.x + buy.w && y >= buy.y && y <= buy.y + buy.h) {
          return { type: 'buy', id: buy.id };
        }
      }
      for (const rod of regions.rods) {
        if (x >= rod.x && x <= rod.x + rod.w && y >= rod.y && y <= rod.y + rod.h) {
          return { type: 'rod', id: rod.id };
        }
      }
      for (const bait of regions.baits) {
        if (x >= bait.x && x <= bait.x + bait.w && y >= bait.y && y <= bait.y + bait.h) {
          return { type: 'bait', id: bait.id };
        }
      }
      return null;
    },
  };
}
