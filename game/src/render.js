// Nuomici Fishing — Canvas rendering: the dusk lake, the pink mochi boat,
// the bobber, the tension bar, the side panel (log / codex / shop) and every
// overlay. One job: paint what the state says is there.
import { VIEW_WIDTH, VIEW_HEIGHT, PANEL_X, PANEL_WIDTH, WATER_TOP, BOAT_X, BOAT_Y, ROD_TIP_X, ROD_TIP_Y, PALETTE } from './config.js';
import { PHASE_TITLE, PHASE_IDLE, PHASE_CASTING, PHASE_WAITING, PHASE_BITE, PHASE_FIGHT, PHASE_CAUGHT, PHASE_PAUSED, currentRod } from './state.js';
import { SPECIES, RARITY_COLORS } from './fish.js';
import { tensionZone, tensionZoneLabel } from './tension.js';
import { BAITS, RODS, shopCatalogue, nextGearHint } from './shop.js';
import { codexCount, codexTotal } from './codex.js';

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

  function drawSky(game) {
    const g = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.45, PALETTE.skyMid);
    g.addColorStop(0.8, PALETTE.skyLow);
    g.addColorStop(1, PALETTE.horizon);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, PANEL_X, WATER_TOP);
    // Early stars.
    ctx.fillStyle = 'rgba(255,246,236,0.8)';
    const starSpots = [[80, 60], [220, 40], [420, 80], [560, 36], [760, 70], [860, 44], [330, 120], [700, 110]];
    for (const [sx, sy] of starSpots) {
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // Low sun with glow.
    const glow = ctx.createRadialGradient(640, 232, 10, 640, 232, 150);
    glow.addColorStop(0, 'rgba(255,215,106,0.85)');
    glow.addColorStop(0.4, 'rgba(255,158,94,0.35)');
    glow.addColorStop(1, 'rgba(255,158,94,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(460, 60, 360, 340);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(640, 232, 46, 0, Math.PI * 2);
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
  }

  function drawWater(game) {
    const g = ctx.createLinearGradient(0, WATER_TOP, 0, VIEW_HEIGHT);
    g.addColorStop(0, PALETTE.waterTop);
    g.addColorStop(1, PALETTE.waterDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, WATER_TOP, PANEL_X, VIEW_HEIGHT - WATER_TOP);
    // Sun reflection column.
    ctx.fillStyle = 'rgba(255,215,106,0.35)';
    for (let i = 0; i < 9; i += 1) {
      const ry = WATER_TOP + 14 + i * 34;
      const wob = Math.sin(game.time * 1.4 + i * 1.7) * 10;
      const w = 90 - i * 6;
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
    // Fish shadows drifting below.
    for (const shadow of game.shadows) {
      const species = SPECIES.find((s) => s.id === shadow.speciesId) ?? SPECIES[0];
      drawFish(ctx, species, shadow.x, shadow.y, shadow.size * 0.9, 0, shadow.dir < 0, 0.35);
    }
  }

  function drawBoat(game) {
    // Hull: a pink mochi boat.
    ctx.fillStyle = '#e87a9e';
    ctx.beginPath();
    ctx.moveTo(BOAT_X - 110, BOAT_Y - 18);
    ctx.lineTo(BOAT_X + 110, BOAT_Y - 18);
    ctx.lineTo(BOAT_X + 88, BOAT_Y + 26);
    ctx.quadraticCurveTo(BOAT_X, BOAT_Y + 40, BOAT_X - 88, BOAT_Y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.pink;
    ctx.beginPath();
    ctx.moveTo(BOAT_X - 110, BOAT_Y - 18);
    ctx.lineTo(BOAT_X + 110, BOAT_Y - 18);
    ctx.lineTo(BOAT_X + 104, BOAT_Y - 2);
    ctx.lineTo(BOAT_X - 104, BOAT_Y - 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.arc(BOAT_X + i * 40, BOAT_Y - 10, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fish basket on the boat, with a tail poking out once fish are caught.
    ctx.fillStyle = '#b07a3f';
    ctx.beginPath();
    ctx.moveTo(BOAT_X - 96, BOAT_Y - 20);
    ctx.lineTo(BOAT_X - 62, BOAT_Y - 20);
    ctx.lineTo(BOAT_X - 66, BOAT_Y - 44);
    ctx.lineTo(BOAT_X - 92, BOAT_Y - 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(BOAT_X - 96, BOAT_Y - 24, 34, 5);
    if (game.logbook.count > 0) {
      ctx.fillStyle = '#ff9ebb';
      ctx.beginPath();
      ctx.moveTo(BOAT_X - 79, BOAT_Y - 44);
      ctx.lineTo(BOAT_X - 66, BOAT_Y - 58);
      ctx.lineTo(BOAT_X - 62, BOAT_Y - 44);
      ctx.closePath();
      ctx.fill();
    }
    // Mochi captain: a round pink blob with a face, holding the rod.
    const bob = Math.sin(game.time * 1.6) * 2;
    ctx.fillStyle = PALETTE.mochi;
    ctx.beginPath();
    ctx.arc(BOAT_X + 30, BOAT_Y - 58 + bob, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f26d96';
    ctx.beginPath();
    ctx.arc(BOAT_X + 30, BOAT_Y - 58 + bob, 30, Math.PI * 0.15, Math.PI * 0.85);
    ctx.fill();
    ctx.fillStyle = PALETTE.mochi;
    ctx.beginPath();
    ctx.arc(BOAT_X + 30, BOAT_Y - 56 + bob, 26, 0, Math.PI * 2);
    ctx.fill();
    // Face.
    ctx.fillStyle = '#2b2340';
    ctx.beginPath();
    ctx.arc(BOAT_X + 20, BOAT_Y - 62 + bob, 3, 0, Math.PI * 2);
    ctx.arc(BOAT_X + 40, BOAT_Y - 62 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(242,109,150,0.7)';
    ctx.beginPath();
    ctx.arc(BOAT_X + 13, BOAT_Y - 54 + bob, 4, 0, Math.PI * 2);
    ctx.arc(BOAT_X + 47, BOAT_Y - 54 + bob, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2340';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(BOAT_X + 30, BOAT_Y - 56 + bob, 6, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    // Rod from the captain's hands to the tip.
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(BOAT_X + 52, BOAT_Y - 66 + bob);
    ctx.lineTo(ROD_TIP_X, ROD_TIP_Y);
    ctx.stroke();
  }

  function drawLineAndBobber(game) {
    const b = game.bobber;
    const inWater = game.phase !== PHASE_TITLE && game.phase !== PHASE_IDLE;
    if (!inWater) return;
    // Bobber x sways with a lunging fish.
    let bx = b.x;
    let by = b.y;
    if (game.phase === PHASE_WAITING || game.phase === PHASE_BITE) {
      by = b.y + Math.sin(game.time * 3) * 2;
      if (game.phase === PHASE_BITE) by = b.y + 5 + Math.sin(game.time * 26) * 2;
    }
    if (game.phase === PHASE_FIGHT && game.fight?.lunge.active) {
      bx = b.x + game.fight.lunge.dir * 26;
    }
    // Line.
    ctx.strokeStyle = 'rgba(255,246,236,0.9)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ROD_TIP_X, ROD_TIP_Y);
    if (game.phase === PHASE_CASTING) {
      ctx.lineTo(b.x, b.y);
    } else {
      const sag = game.phase === PHASE_FIGHT ? 4 : 26;
      ctx.quadraticCurveTo((ROD_TIP_X + bx) / 2, Math.min(ROD_TIP_Y, by) + sag, bx, by);
    }
    ctx.stroke();
    // Ripples around the bobber.
    if (game.phase !== PHASE_CASTING) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 2; i += 1) {
        const rp = ((game.time * 0.5 + i * 0.5) % 1);
        ctx.beginPath();
        ctx.ellipse(bx, by + 4, 8 + rp * 30, 3 + rp * 8, 0, 0, Math.PI * 2);
        ctx.globalAlpha = 0.6 * (1 - rp);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    // Bobber: red top, white bottom.
    ctx.fillStyle = '#ff5a6e';
    ctx.beginPath();
    ctx.arc(bx, by - 3, 7, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff6ec';
    ctx.beginPath();
    ctx.arc(bx, by - 3, 7, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#2b2340';
    ctx.fillRect(bx - 1, by - 14, 2, 8);
    // The fish under the bobber while fighting.
    if (game.phase === PHASE_FIGHT && game.fight) {
      const dir = game.fight.lunge.active ? game.fight.lunge.dir : 1;
      drawFish(ctx, game.fight.species, bx + dir * 34, by + 42, 0.85, 0, dir < 0, 0.55);
    }
    // "!" when a fish bites.
    if (game.phase === PHASE_BITE) {
      const pulse = 1 + Math.sin(game.time * 14) * 0.12;
      ctx.save();
      ctx.translate(bx, by - 58);
      ctx.scale(pulse, pulse);
      text(ctx, '!', 0, 0, 64, '#ffd34d', 900, 'center');
      ctx.restore();
      text(ctx, 'SPACE / CLICK — HOOK IT!', bx, by - 96, 17, '#fff6ec', 800, 'center');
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
    drawFish(ctx, game.catchInfo.species, jumpX, jumpY, 1.15, -0.6 + t * 1.1, false, 1);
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
    let line = `${rod.name}  ·  ${bait.name} ${baitCount}  ·  1/2/3 bait`;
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
    text(ctx, 'dusk on the lake', px, 50, 13, PALETTE.panelMuted, 600);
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
    for (const entry of game.logbook.entries) {
      ctx.fillStyle = '#33254f';
      rr(ctx, px, y, PANEL_WIDTH - 36, 34, 8);
      ctx.fill();
      ctx.fillStyle = RARITY_COLORS[entry.rarity] ?? '#9fb7c9';
      ctx.beginPath();
      ctx.arc(px + 14, y + 17, 5, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, entry.name, px + 28, y + 17, 14, PALETTE.panelInk, 700);
      text(ctx, `${entry.weight.toFixed(1)} kg`, px + 190, y + 17, 13, PALETTE.panelMuted, 600);
      text(ctx, `+$${entry.value}`, px + PANEL_WIDTH - 48, y + 17, 14, PALETTE.gold, 800, 'right');
      y += 40;
    }
  }

  function drawCodexTab(game, px) {
    let y = 122;
    text(ctx, `Codex — ${codexCount(game.codex)} / ${codexTotal()} found`, px, y, 15, PALETTE.panelInk, 800);
    y += 30;
    const cardW = (PANEL_WIDTH - 36 - 10) / 2;
    const cardH = 96;
    for (let i = 0; i < SPECIES.length; i += 1) {
      const species = SPECIES[i];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = px + col * (cardW + 10);
      const cy = y + row * (cardH + 10);
      const unlocked = game.codex.caught.has(species.id);
      ctx.fillStyle = '#33254f';
      rr(ctx, cx, cy, cardW, cardH, 10);
      ctx.fill();
      if (unlocked) {
        ctx.fillStyle = RARITY_COLORS[species.rarity];
        rr(ctx, cx, cy, cardW, 5, 3);
        ctx.fill();
        drawFish(ctx, species, cx + cardW / 2, cy + 34, 0.62);
        text(ctx, species.name, cx + cardW / 2, cy + 66, 12, PALETTE.panelInk, 800, 'center');
        text(ctx, `${species.rarity} · $${species.price}`, cx + cardW / 2, cy + 84, 11, PALETTE.panelMuted, 600, 'center');
      } else {
        drawFish(ctx, species, cx + cardW / 2, cy + 34, 0.62, 0, false, 0.18);
        text(ctx, '???', cx + cardW / 2, cy + 66, 14, PALETTE.panelMuted, 800, 'center');
        text(ctx, `${species.rarity} · $???`, cx + cardW / 2, cy + 84, 11, PALETTE.panelMuted, 600, 'center');
      }
    }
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
      text(ctx, row.name, px + 12, y + 18, 14, PALETTE.panelInk, 800);
      text(ctx, row.desc, px + 12, y + 40, 11, PALETTE.panelMuted, 600);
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
    text(ctx, 'a pink mochi dusk on the lake', PANEL_X / 2, 306, 20, PALETTE.gold, 700, 'center');
    const cardW = 560;
    const cardX = (PANEL_X - cardW) / 2;
    ctx.fillStyle = 'rgba(36,26,61,0.85)';
    rr(ctx, cardX, 344, cardW, 196, 16);
    ctx.fill();
    const lines = [
      'CLICK the water or press SPACE to cast.',
      'When the bobber dips and ! pops up — SPACE or CLICK to hook!',
      'HOLD SPACE to reel. Watch the tension bar:',
      'TOO LOOSE slips off · PERFECT reels steady ·',
      'the DANGER edge reels fastest — but the line snaps!',
      'Rare fish lunge ← → : hold A / D to follow them.',
      'Catch 10 species for the codex. Buy bait & rods in SHOP.',
    ];
    lines.forEach((line, i) => {
      text(ctx, line, PANEL_X / 2, 372 + i * 24, 15, PALETTE.cream, 600, 'center');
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
