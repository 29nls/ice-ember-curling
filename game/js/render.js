// All drawing: a lamplit evening rink, pebbled and scratched ice, painted
// house, granite stones with team handles, brush trails, ice-chip particles,
// an end-by-end scoreboard, and overlays. The HUD hugs the edges so the
// sheet itself stays clear (game-ui-frontend: protect the playfield).
import {
  VIEW, SHEET, CENTER_Y, HACK, HOUSE, RINGS, HOG_LINE_X, BACK_LINE_X,
  TEE_LINE_X, STONE_R, FRICTION, powerToSpeed,
} from './rink.js';
import { DIFFICULTIES } from './skip.js';

export const TEAMS = [
  { name: 'EMBER', label: 'You · Ember', main: '#f59e0b', dark: '#92400e', light: '#fde68a' },
  { name: 'FROST', label: 'Skip · Frost', main: '#38bdf8', dark: '#075985', light: '#bae6fd' },
];

const FONT = 'Trebuchet MS, Segoe UI, sans-serif';

// Deterministic pebble speckle and skate scratches, laid once.
const pebbles = [];
const scratches = [];
{
  let seed = 1234567;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 1100; i++) {
    pebbles.push({ x: SHEET.x + rand() * SHEET.w, y: SHEET.y + rand() * SHEET.h, r: 0.7 + rand() * 1.5, a: 0.05 + rand() * 0.1 });
  }
  for (let i = 0; i < 46; i++) {
    scratches.push({
      x: SHEET.x + 60 + rand() * (SHEET.w - 120),
      y: SHEET.y + 30 + rand() * (SHEET.h - 60),
      r: 40 + rand() * 130,
      a0: rand() * Math.PI * 2,
      sweep: 0.4 + rand() * 0.9,
      alpha: 0.05 + rand() * 0.08,
    });
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, r, stroke) {
  ctx.fillStyle = 'rgba(6,17,32,.9)';
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = stroke || 'rgba(148,184,220,.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawBackdrop(ctx, t, reducedMotion) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#0a1526');
  g.addColorStop(0.55, '#10233d');
  g.addColorStop(1, '#081120');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Pine silhouettes on the far bank.
  ctx.fillStyle = 'rgba(10,32,44,.85)';
  for (let i = 0; i < 26; i++) {
    const x = 8 + i * 50 + (i % 3) * 9;
    const h = 34 + ((i * 37) % 26);
    ctx.beginPath();
    ctx.moveTo(x, 92);
    ctx.lineTo(x + 13, 92 - h);
    ctx.lineTo(x + 26, 92);
    ctx.closePath();
    ctx.fill();
  }
  // String lights over the rink.
  for (let row = 0; row < 2; row++) {
    const yBase = 24 + row * 32;
    ctx.strokeStyle = 'rgba(148,184,220,.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = -20; x <= VIEW.w + 20; x += 20) {
      const y = yBase + Math.sin((x / VIEW.w) * Math.PI * 3 + row) * 9;
      if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 26; i++) {
      const x = 24 + i * 49 + row * 22;
      const y = yBase + Math.sin((x / VIEW.w) * Math.PI * 3 + row) * 9 + 5;
      const glow = reducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(t * 2 + i * 1.7 + row * 3);
      ctx.fillStyle = i % 3 === 0 ? `rgba(245,158,11,${glow})` : `rgba(186,230,253,${glow})`;
      ctx.beginPath();
      ctx.arc(x, y, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i % 3 === 0 ? 'rgba(245,158,11,.14)' : 'rgba(186,230,253,.12)';
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Soft vignette so the sheet pops.
  const v = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, 420, VIEW.w / 2, VIEW.h / 2, 900);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,6,14,.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function drawSheet(ctx) {
  // Wooden boards with grain, then the ice itself.
  ctx.fillStyle = '#5b3a22';
  roundRect(ctx, SHEET.x - 14, SHEET.y - 14, SHEET.w + 28, SHEET.h + 28, 22);
  ctx.fill();
  ctx.fillStyle = '#7c4f2c';
  roundRect(ctx, SHEET.x - 8, SHEET.y - 8, SHEET.w + 16, SHEET.h + 16, 17);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,36,16,.5)';
  ctx.lineWidth = 1.2;
  for (let x = SHEET.x - 4; x < SHEET.x + SHEET.w + 8; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, SHEET.y - 8);
    ctx.lineTo(x, SHEET.y);
    ctx.moveTo(x, SHEET.y + SHEET.h);
    ctx.lineTo(x, SHEET.y + SHEET.h + 8);
    ctx.stroke();
  }
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  ice.addColorStop(0, '#eef6fc');
  ice.addColorStop(0.5, '#d9eaf7');
  ice.addColorStop(1, '#c2dbed');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 12);
  ctx.fill();
  ctx.save();
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 12);
  ctx.clip();
  // Lamp-light pools and a sheen lane down the middle.
  for (const lx of [300, 640, 980]) {
    const pool = ctx.createRadialGradient(lx, CENTER_Y, 30, lx, CENTER_Y, 330);
    pool.addColorStop(0, 'rgba(255,244,214,.20)');
    pool.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = pool;
    ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  }
  const sheen = ctx.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,.20)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // Pebble and skate scratches.
  ctx.fillStyle = '#ffffff';
  for (const p of pebbles) {
    ctx.globalAlpha = p.a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  for (const s of scratches) {
    ctx.globalAlpha = s.alpha;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, s.a0, s.a0 + s.sweep);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Centre line.
  ctx.strokeStyle = 'rgba(37,99,168,.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(SHEET.x + 6, CENTER_Y);
  ctx.lineTo(SHEET.x + SHEET.w - 6, CENTER_Y);
  ctx.stroke();
  ctx.setLineDash([]);
  // House rings with a soft glow and painted shading.
  const glow = ctx.createRadialGradient(HOUSE.x, HOUSE.y, RINGS[0] * 0.4, HOUSE.x, HOUSE.y, RINGS[0] * 1.45);
  glow.addColorStop(0, 'rgba(56,130,246,.20)');
  glow.addColorStop(1, 'rgba(56,130,246,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(HOUSE.x, HOUSE.y, RINGS[0] * 1.45, 0, Math.PI * 2);
  ctx.fill();
  const ringColors = ['#2563a8', '#f4f9fd', '#d64541', '#f4f9fd'];
  for (let i = 0; i < RINGS.length; i++) {
    ctx.fillStyle = ringColors[i];
    ctx.beginPath();
    ctx.arc(HOUSE.x, HOUSE.y, RINGS[i], 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,50,80,.35)';
  ctx.lineWidth = 1.5;
  for (const r of RINGS) {
    ctx.beginPath();
    ctx.arc(HOUSE.x, HOUSE.y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,50,80,.65)';
  ctx.font = `800 11px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('12 FT', HOUSE.x - RINGS[0] + 24, HOUSE.y - RINGS[0] + 16);
  ctx.fillText('THE HOUSE', HOUSE.x, HOUSE.y + RINGS[0] + 24);
  // Lines: hog, tee, back.
  ctx.fillStyle = 'rgba(214,69,65,.85)';
  ctx.fillRect(HOG_LINE_X - 3, SHEET.y, 6, SHEET.h);
  ctx.fillStyle = 'rgba(37,99,168,.55)';
  ctx.fillRect(TEE_LINE_X - 1.5, SHEET.y, 3, SHEET.h);
  ctx.fillStyle = 'rgba(214,69,65,.55)';
  ctx.fillRect(BACK_LINE_X - 2, SHEET.y, 4, SHEET.h);
  ctx.fillStyle = 'rgba(20,50,80,.78)';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText('HOG LINE', HOG_LINE_X, SHEET.y + 20);
  ctx.fillText('BACK LINE', BACK_LINE_X, SHEET.y + SHEET.h - 10);
  // Hack.
  ctx.fillStyle = '#334155';
  roundRect(ctx, HACK.x - 26, HACK.y - 15, 12, 30, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,50,80,.78)';
  ctx.fillText('HACK', HACK.x - 6, HACK.y + 44);
  ctx.restore();
}

function drawBrushTrail(ctx, trail) {
  for (const mark of trail) {
    ctx.save();
    ctx.translate(mark.x, mark.y);
    ctx.rotate(mark.angle);
    // Paired polished streaks, kept translucent so the ice still reads.
    ctx.globalAlpha = mark.alpha * 0.5;
    ctx.fillStyle = '#ffffff';
    for (const side of [-12, 12]) {
      ctx.beginPath();
      ctx.ellipse(0, side, 24, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = mark.alpha * 0.75;
    ctx.strokeStyle = 'rgba(56,130,190,.9)';
    ctx.lineWidth = 1.6;
    for (const side of [-12, 12]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-22, side + i * 3.4);
        ctx.lineTo(22, side + i * 3.4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawBrushes(ctx, stone, sweep, t) {
  if (!stone || sweep <= 0.03) return;
  const speed = Math.hypot(stone.vx, stone.vy) || 1;
  const ux = stone.vx / speed, uy = stone.vy / speed;
  for (const side of [-1, 1]) {
    const wiggle = Math.sin(t * 26 + side * 1.9) * 5 * sweep;
    const bx = stone.x + ux * 42 - uy * (side * 15 + wiggle);
    const by = stone.y + uy * 42 + ux * (side * 15 + wiggle);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.atan2(uy, ux));
    // Handle angling back toward the sweeper, head across the path.
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(-44, side * 30);
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    roundRect(ctx, -6, -16, 12, 32, 4);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    for (let i = -3; i <= 3; i++) ctx.fillRect(5, i * 4.4 - 1.3, 4, 2.6);
    ctx.restore();
  }
}

export function drawStone(ctx, stone, highlighted, t = 0, reducedMotion = false) {
  const team = TEAMS[stone.team];
  // Motion streak for a fast stone.
  const speed = Math.hypot(stone.vx || 0, stone.vy || 0);
  if (speed > 170) {
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = STONE_R * 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stone.x - (stone.vx / speed) * 44, stone.y - (stone.vy / speed) * 44);
    ctx.lineTo(stone.x, stone.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(stone.x, stone.y);
  ctx.fillStyle = 'rgba(15,40,70,.30)';
  ctx.beginPath();
  ctx.ellipse(3, 6, STONE_R + 2, STONE_R * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  const granite = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 2);
  granite.addColorStop(0, '#aebfd1');
  granite.addColorStop(0.55, '#64798d');
  granite.addColorStop(1, '#39495c');
  ctx.fillStyle = granite;
  ctx.beginPath();
  ctx.arc(0, 0, STONE_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,35,55,.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Granite speckle, seeded by stone id so it never shimmers.
  ctx.fillStyle = 'rgba(230,242,252,.5)';
  let seed = (stone.id || 1) * 2654435761 % 2147483648;
  for (let i = 0; i < 14; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const a = (seed / 2147483648) * Math.PI * 2;
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const r = 4 + (seed / 2147483648) * (STONE_R - 7);
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Team rim + specular highlight.
  ctx.strokeStyle = team.main;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, STONE_R - 3.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath();
  ctx.ellipse(-7, -9, 5.5, 3.2, -0.7, 0, Math.PI * 2);
  ctx.fill();
  // Handle, rotated by the stone's spin so curl is visible.
  ctx.rotate(stone.angle);
  ctx.fillStyle = team.main;
  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = team.dark;
  roundRect(ctx, -3.2, -13, 6.4, 26, 3.2);
  ctx.fill();
  ctx.fillStyle = team.light;
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (highlighted) {
    const pulse = reducedMotion ? 0 : Math.sin(t * 4) * 1.6;
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, STONE_R + 7 + pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles || []) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife) * 0.9;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Simulate the throw with the same friction/curl the physics uses (no
// sweeping, no collisions) so the preview dots and ghost rest spot are honest.
function simulateThrow(angle, power, curl) {
  let x = HACK.x + 26, y = HACK.y;
  const speed0 = powerToSpeed(power);
  let vx = Math.cos(angle) * speed0, vy = Math.sin(angle) * speed0;
  const points = [{ x, y }];
  const dt = 1 / 30;
  for (let i = 0; i < 420; i++) {
    const speed = Math.hypot(vx, vy);
    if (speed <= 4) break;
    const ux = vx / speed, uy = vy / speed;
    const curlPull = curl * 26 * Math.pow(1 - Math.min(speed / 420, 1), 1.6);
    vx += (-uy * curlPull - ux * FRICTION) * dt;
    vy += (ux * curlPull - uy * FRICTION) * dt;
    x += vx * dt;
    y += vy * dt;
    if (i % 4 === 0) points.push({ x, y });
    if (x > BACK_LINE_X + 30 || y < SHEET.y || y > SHEET.y + SHEET.h) break;
  }
  points.push({ x, y });
  return points;
}

export function weightWord(power) {
  if (power < 0.34) return 'GUARD';
  if (power < 0.6) return 'DRAW';
  if (power < 0.82) return 'FIRM';
  return 'TAKE-OUT';
}

function drawAim(ctx, state) {
  const { aimAngle, curl, power, charging } = state;
  // While aiming (not yet charging) preview a draw-weight throw.
  const previewPower = charging ? power : 0.48;
  const points = simulateThrow(aimAngle, previewPower, curl);
  points.forEach((p, i) => {
    if (i === 0) return;
    const fade = 1 - i / (points.length + 4);
    ctx.fillStyle = `rgba(217,119,6,${0.25 + fade * 0.65})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.2 + fade * 2.4, 0, Math.PI * 2);
    ctx.fill();
  });
  // Ghost stone where it should come to rest.
  const rest = points[points.length - 1];
  ctx.strokeStyle = 'rgba(217,119,6,.95)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(rest.x, rest.y, STONE_R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  const label = charging ? 'predicted rest' : 'draw-weight preview';
  const labelX = Math.min(Math.max(rest.x, 150), 1150);
  panel(ctx, labelX - 62, rest.y - STONE_R - 30, 124, 21, 10, 'rgba(217,119,6,.7)');
  ctx.fillStyle = '#fde68a';
  ctx.font = `800 12px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, labelX, rest.y - STONE_R - 15);
  // Curl indicator near the hack.
  panel(ctx, HACK.x - 62, HACK.y - 96, 196, 34, 10);
  ctx.fillStyle = '#fde68a';
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(curl < 0 ? 'CURL ↰ in-turn (Q)' : 'CURL ↱ out-turn (E)', HACK.x - 50, HACK.y - 74);
  drawPowerMeter(ctx, state);
}

function meterPanel(ctx, title) {
  const mx = 96, my = 648, mw = 430, mh = 20;
  panel(ctx, mx - 12, my - 32, mw + 24, 74, 12);
  ctx.fillStyle = '#dbeafe';
  ctx.font = `800 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(title, mx, my - 11);
  return { mx, my, mw, mh };
}

function drawPowerMeter(ctx, state) {
  const { power, charging } = state;
  const shown = charging ? power : 0;
  const { mx, my, mw, mh } = meterPanel(
    ctx,
    charging ? `WEIGHT: ${weightWord(power)} — release to throw!` : 'WEIGHT — hold mouse / Space, release to throw',
  );
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  roundRect(ctx, mx, my, mw, mh, 9);
  ctx.fill();
  const zones = [[0, '#38bdf8'], [0.34, '#34d399'], [0.6, '#facc15'], [0.82, '#f87171']];
  for (let i = 0; i < zones.length; i++) {
    const start = zones[i][0];
    const end = i + 1 < zones.length ? zones[i + 1][0] : 1;
    ctx.fillStyle = zones[i][1];
    ctx.globalAlpha = 0.35;
    ctx.fillRect(mx + start * mw, my, (end - start) * mw, mh);
  }
  ctx.globalAlpha = 1;
  const grad = ctx.createLinearGradient(mx, 0, mx + mw, 0);
  grad.addColorStop(0, '#38bdf8');
  grad.addColorStop(0.55, '#34d399');
  grad.addColorStop(0.8, '#facc15');
  grad.addColorStop(1, '#ef4444');
  ctx.fillStyle = grad;
  if (shown > 0.004) {
    roundRect(ctx, mx, my, mw * shown, mh, 9);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx + mw * shown - 2, my - 3, 4, mh + 6);
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText('guard', mx + 8, my + mh + 16);
  ctx.fillText('draw', mx + mw * 0.42, my + mh + 16);
  ctx.fillText('firm', mx + mw * 0.66, my + mh + 16);
  ctx.fillText('take-out', mx + mw * 0.85, my + mh + 16);
}

function drawSweepMeter(ctx, state, t) {
  const mine = state.activeStone && state.activeStone.team === 0;
  const pct = Math.round(state.sweep * 100);
  const title = mine
    ? (state.sweep > 0.45 ? `🧹 SWEEP! ${pct}% — carry it!` : `SWEEP ${pct}% — wiggle mouse / hold Shift`)
    : `Frost brushes sweeping ${pct}%`;
  const { mx, my, mw, mh } = meterPanel(ctx, title);
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  roundRect(ctx, mx, my, mw, mh, 9);
  ctx.fill();
  if (state.sweep > 0.004) {
    const grad = ctx.createLinearGradient(mx, 0, mx + mw, 0);
    grad.addColorStop(0, '#7dd3fc');
    grad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = grad;
    roundRect(ctx, mx, my, mw * state.sweep, mh, 9);
    ctx.fill();
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText('sweeping carries the stone farther and straightens its curl', mx + 8, my + mh + 16);
  void t;
}

function drawScoreboard(ctx, state, t) {
  const y = 88, h = 66;
  // Centre: end, hammer, and the end-by-end table.
  panel(ctx, 330, y, 620, h, 14);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = `900 21px ${FONT}`;
  ctx.fillText(`END ${Math.min(state.end, state.totalEnds)} / ${state.totalEnds}`, 352, y + 28);
  ctx.font = `800 14.5px ${FONT}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(
    state.hammer === 0 ? '🔨 HAMMER: EMBER (you throw last)' : '🔨 HAMMER: FROST (skip throws last)',
    352, y + 52,
  );
  // End-by-end grid on the right of the centre panel.
  const gx = 742, gw = 46;
  ctx.textAlign = 'center';
  for (let e = 0; e < state.totalEnds; e++) {
    const cx = gx + e * gw + gw / 2;
    const isCurrent = e === state.end - 1 && state.phase !== 'matchEnd';
    if (isCurrent) {
      ctx.fillStyle = 'rgba(251,191,36,.18)';
      roundRect(ctx, gx + e * gw + 3, y + 6, gw - 6, h - 12, 8);
      ctx.fill();
    }
    ctx.font = `800 12px ${FONT}`;
    ctx.fillStyle = isCurrent ? '#fde68a' : '#94a3b8';
    ctx.fillText(`E${e + 1}`, cx, y + 20);
    const row = state.endScores[e];
    ctx.font = `900 16px ${FONT}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(row ? String(row[0]) : '·', cx, y + 40);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(row ? String(row[1]) : '·', cx, y + 59);
  }
  // Team panels with stones remaining and a throwing indicator.
  for (let team = 0; team < 2; team++) {
    const px = team === 0 ? 70 : 978;
    const throwing = state.turn === team && ['aim', 'charge', 'slide', 'aiAim'].includes(state.phase);
    panel(ctx, px, y, 232, h, 14, TEAMS[team].main);
    if (throwing) {
      ctx.strokeStyle = state.reducedMotion ? TEAMS[team].light : `rgba(255,255,255,${0.45 + 0.35 * Math.sin(t * 5)})`;
      ctx.lineWidth = 2;
      roundRect(ctx, px + 4, y + 4, 224, h - 8, 11);
      ctx.stroke();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = TEAMS[team].light;
    ctx.font = `900 20px ${FONT}`;
    ctx.fillText(`${TEAMS[team].name}  ${state.scores[team]}${state.hammer === team ? '  🔨' : ''}`, px + 16, y + 28);
    ctx.font = `700 12.5px ${FONT}`;
    ctx.fillStyle = '#cbd5e1';
    const sub = throwing
      ? (team === 0 ? '▶ You throw' : '▶ Frost throws')
      : team === 1
        ? `${TEAMS[team].label} · ${DIFFICULTIES[state.difficulty].label}`
        : TEAMS[team].label;
    ctx.fillText(sub, px + 16, y + 50);
    const left = state.stonesLeft[team];
    for (let i = 0; i < state.stonesPerEnd; i++) {
      ctx.fillStyle = i < left ? TEAMS[team].main : 'rgba(255,255,255,.14)';
      ctx.beginPath();
      ctx.arc(px + 160 + i * 18, y + 42, 7, 0, Math.PI * 2);
      ctx.fill();
      if (i < left) {
        ctx.fillStyle = 'rgba(255,255,255,.65)';
        ctx.beginPath();
        ctx.arc(px + 158 + i * 18, y + 40, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawMessagePill(ctx, state) {
  if (!state.message) return;
  const x = 562, y = 638, w = 430, h = 44;
  panel(ctx, x, y, w, h, 22, 'rgba(251,191,36,.55)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  const size = state.message.length > 44 ? 15 : 17.5;
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.fillText(state.message, x + w / 2, y + 28);
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  const { title, sub } = state.banner;
  panel(ctx, 320, 296, 640, 132, 20, 'rgba(251,191,36,.85)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7ed';
  ctx.font = `900 44px ${FONT}`;
  ctx.fillText(title, VIEW.w / 2, 358);
  ctx.font = `700 20px ${FONT}`;
  ctx.fillStyle = '#dbeafe';
  ctx.fillText(sub, VIEW.w / 2, 396);
}

// Title-screen click targets, shared with main.js input handling.
export function titleLayout() {
  const w = 780, h = 452;
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  const pills = DIFFICULTIES.map((d, i) => ({
    index: i, x: VIEW.w / 2 - 270 + i * 186, y: y + 252, w: 168, h: 46,
  }));
  return { x, y, w, h, pills, play: { x: VIEW.w / 2 - 160, y: y + 322, w: 320, h: 62 } };
}

function drawOverlay(ctx, state, t) {
  if (state.paused && !state.help) {
    ctx.fillStyle = 'rgba(4,10,20,.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    panel(ctx, VIEW.w / 2 - 210, VIEW.h / 2 - 64, 420, 128, 20, '#f59e0b');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff7ed';
    ctx.font = `900 38px ${FONT}`;
    ctx.fillText('❚❚ PAUSED', VIEW.w / 2, VIEW.h / 2 - 6);
    ctx.font = `700 18px ${FONT}`;
    ctx.fillStyle = '#dbeafe';
    ctx.fillText('Press P or the Pause button to resume', VIEW.w / 2, VIEW.h / 2 + 32);
    return;
  }
  if (state.phase !== 'title' && state.phase !== 'matchEnd' && !state.help) return;
  ctx.fillStyle = 'rgba(4,10,20,.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const layout = titleLayout();
  const w = layout.w;
  const h = state.help ? 500 : state.phase === 'matchEnd' ? 470 : layout.h;
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(13,34,58,.97)');
  grad.addColorStop(1, 'rgba(7,18,34,.97)');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  if (state.help) {
    ctx.fillStyle = '#fff7ed';
    ctx.font = `900 36px ${FONT}`;
    ctx.fillText('HOW TO CURL', VIEW.w / 2, y + 56);
    ctx.font = `600 19px ${FONT}`;
    ctx.fillStyle = '#dbeafe';
    const lines = [
      'Aim with the mouse (or ← →). Q / E choose the curl.',
      'The dotted line previews the throw and its rest spot.',
      'Hold mouse or Space to charge weight, release to throw.',
      'While your stone slides, sweep: wiggle the mouse fast',
      'or hold Shift. Sweeping carries the stone farther and',
      'straightens its curl — the brush trail shows your work.',
      'Closest stone to the button scores; every stone of that',
      'team nearer than the rival’s best adds a point.',
      '4 ends, 4 stones each. The team that loses an end',
      'gets the hammer — the last, best throw — next end.',
      'Pick Rookie, Club or Champion on the title screen (1/2/3).',
      'P pause · M sound · R restart · T title screen.',
      '',
      'Press H or click to return.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, y + 104 + i * 29));
    return;
  }
  // Decorative stones flanking the title.
  const bob = state.reducedMotion ? 0 : Math.sin(t * 1.6) * 4;
  drawStone(ctx, { id: 901, team: 0, x: x + 92, y: y + 84 + bob, angle: 0.5, vx: 0, vy: 0 }, false);
  drawStone(ctx, { id: 902, team: 1, x: x + w - 92, y: y + 84 - bob, angle: 2.4, vx: 0, vy: 0 }, false);
  ctx.fillStyle = '#fbbf24';
  ctx.font = `900 56px ${FONT}`;
  ctx.fillText('ICE & EMBER', VIEW.w / 2, y + 84);
  ctx.fillStyle = '#bae6fd';
  ctx.font = `900 32px ${FONT}`;
  ctx.fillText('C U R L I N G', VIEW.w / 2, y + 128);
  ctx.font = `600 20px ${FONT}`;
  ctx.fillStyle = '#e2e8f0';
  if (state.phase === 'title') {
    ctx.fillText('Out-curl the Frost skip over 4 ends.', VIEW.w / 2, y + 172);
    ctx.fillText('🎯 aim · 🌀 set the handle · ⚖️ judge the weight · 🧹 sweep!', VIEW.w / 2, y + 204);
    ctx.font = `800 15px ${FONT}`;
    ctx.fillStyle = '#9db8d6';
    ctx.fillText('FROST SKIP DIFFICULTY  (keys 1 · 2 · 3)', VIEW.w / 2, y + 240);
    for (const pill of layout.pills) {
      const d = DIFFICULTIES[pill.index];
      const selected = state.difficulty === pill.index;
      ctx.fillStyle = selected ? '#f59e0b' : 'rgba(255,255,255,.08)';
      roundRect(ctx, pill.x, pill.y, pill.w, pill.h, 14);
      ctx.fill();
      ctx.strokeStyle = selected ? '#fde68a' : 'rgba(148,184,220,.5)';
      ctx.lineWidth = selected ? 2.5 : 1.5;
      ctx.stroke();
      ctx.fillStyle = selected ? '#1c1005' : '#dbeafe';
      ctx.font = `900 17px ${FONT}`;
      ctx.fillText(d.label, pill.x + pill.w / 2, pill.y + 21);
      ctx.font = `700 11.5px ${FONT}`;
      ctx.fillText(d.blurb, pill.x + pill.w / 2, pill.y + 38);
    }
    const play = layout.play;
    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, play.x, play.y, play.w, play.h, 16);
    ctx.fill();
    ctx.fillStyle = '#1c1005';
    ctx.font = `900 26px ${FONT}`;
    ctx.fillText('▶  PLAY (Enter)', VIEW.w / 2, play.y + 41);
    ctx.font = `700 15px ${FONT}`;
    ctx.fillStyle = '#9db8d6';
    ctx.fillText('H for help · M for sound · P to pause', VIEW.w / 2, y + h - 22);
  } else {
    const [a, b] = state.scores;
    ctx.font = `900 40px ${FONT}`;
    ctx.fillStyle = a > b ? '#fbbf24' : a < b ? '#7dd3fc' : '#e2e8f0';
    ctx.fillText(a > b ? '🏆 EMBER WINS!' : a < b ? 'FROST TAKES IT' : 'A PERFECT DRAW', VIEW.w / 2, y + 188);
    ctx.font = `800 30px ${FONT}`;
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`Ember ${a} — ${b} Frost`, VIEW.w / 2, y + 232);
    // Match stats: what your stones actually did.
    const s = state.stats;
    const best = s.bestShot === null ? '—' : `${(s.bestShot / 20.7).toFixed(1)} ft`;
    const stats = [
      [`${s.throws}`, 'stones thrown'],
      [`${s.inHouse}`, 'finished in house'],
      [best, 'closest to button'],
      [`${s.takeouts}`, 'take-outs landed'],
    ];
    stats.forEach(([value, label], i) => {
      const cx = VIEW.w / 2 - 264 + i * 176;
      panel(ctx, cx - 80, y + 256, 160, 76, 14);
      ctx.fillStyle = '#fde68a';
      ctx.font = `900 27px ${FONT}`;
      ctx.fillText(value, cx, y + 292);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `700 13px ${FONT}`;
      ctx.fillText(label, cx, y + 316);
    });
    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, VIEW.w / 2 - 170, y + 356, 340, 60, 16);
    ctx.fill();
    ctx.fillStyle = '#1c1005';
    ctx.font = `900 24px ${FONT}`;
    ctx.fillText('↻  REMATCH (R)', VIEW.w / 2, y + 395);
    ctx.font = `700 15px ${FONT}`;
    ctx.fillStyle = '#9db8d6';
    ctx.fillText(`vs Frost ${DIFFICULTIES[state.difficulty].label} · T for title / difficulty`, VIEW.w / 2, y + h - 20);
  }
}

export function drawScene(ctx, state, t) {
  drawBackdrop(ctx, t, state.reducedMotion);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = `900 30px ${FONT}`;
  ctx.fillText('ICE & EMBER CURLING', VIEW.w / 2, 60);
  drawSheet(ctx);
  drawBrushTrail(ctx, state.trail);
  if ((state.phase === 'aim' || state.phase === 'charge') && state.turn === 0) drawAim(ctx, state);
  if (state.phase === 'slide') drawSweepMeter(ctx, state, t);
  if (state.phase === 'aiAim' && state.aiPlan) {
    ctx.strokeStyle = 'rgba(56,189,248,.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(HACK.x + 26, HACK.y);
    ctx.lineTo(state.aiPlan.target.x, state.aiPlan.target.y);
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = state.reducedMotion ? 0 : Math.sin(t * 5) * 3;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(state.aiPlan.target.x, state.aiPlan.target.y, STONE_R + 4 + pulse, 0, Math.PI * 2);
    ctx.stroke();
  }
  const counting = new Set(state.countingIds || []);
  for (const stone of state.stones) {
    if (stone.live) drawStone(ctx, stone, counting.has(stone.id), t, state.reducedMotion);
  }
  // "SHOT" tag on the stone currently counting first.
  const shotStone = state.stones.find((s) => s.live && s.id === (state.countingIds || [])[0]);
  if (shotStone && state.phase !== 'title') {
    panel(ctx, shotStone.x - 27, shotStone.y - STONE_R - 32, 54, 22, 11, 'rgba(250,204,21,.8)');
    ctx.fillStyle = '#fde68a';
    ctx.font = `900 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('SHOT', shotStone.x, shotStone.y - STONE_R - 17);
  }
  if (state.activeStone && state.activeStone.live && state.phase === 'slide') {
    drawBrushes(ctx, state.activeStone, state.sweep, t);
  }
  drawParticles(ctx, state.particles);
  drawScoreboard(ctx, state, t);
  drawMessagePill(ctx, state);
  drawBanner(ctx, state);
  drawOverlay(ctx, state, t);
}
