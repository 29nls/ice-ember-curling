// All drawing: a lamplit evening rink, pebbled ice, painted house, granite
// stones with team handles, brush trails, and the scoreboard.
import { VIEW, SHEET, CENTER_Y, HACK, HOUSE, RINGS, HOG_LINE_X, BACK_LINE_X, TEE_LINE_X, STONE_R } from './rink.js';

export const TEAMS = [
  { name: 'EMBER', label: 'You · Ember', main: '#f59e0b', dark: '#92400e', light: '#fde68a' },
  { name: 'FROST', label: 'Skip · Frost', main: '#38bdf8', dark: '#075985', light: '#bae6fd' },
];

const pebbles = [];
{
  let seed = 1234567;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 900; i++) {
    pebbles.push({ x: SHEET.x + rand() * SHEET.w, y: SHEET.y + rand() * SHEET.h, r: 0.7 + rand() * 1.5, a: 0.05 + rand() * 0.1 });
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

function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#0a1526');
  g.addColorStop(0.55, '#10233d');
  g.addColorStop(1, '#081120');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // String lights over the rink.
  for (let row = 0; row < 2; row++) {
    const yBase = 26 + row * 34;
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
      const glow = 0.65 + 0.35 * Math.sin(t * 2 + i * 1.7 + row * 3);
      ctx.fillStyle = i % 3 === 0 ? `rgba(245,158,11,${glow})` : `rgba(186,230,253,${glow})`;
      ctx.beginPath();
      ctx.arc(x, y, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSheet(ctx) {
  // Wooden boards and the ice itself.
  ctx.fillStyle = '#5b3a22';
  roundRect(ctx, SHEET.x - 14, SHEET.y - 14, SHEET.w + 28, SHEET.h + 28, 22);
  ctx.fill();
  ctx.fillStyle = '#7c4f2c';
  roundRect(ctx, SHEET.x - 8, SHEET.y - 8, SHEET.w + 16, SHEET.h + 16, 17);
  ctx.fill();
  const ice = ctx.createLinearGradient(SHEET.x, SHEET.y, SHEET.x + SHEET.w, SHEET.y + SHEET.h);
  ice.addColorStop(0, '#e8f3fb');
  ice.addColorStop(0.5, '#d7e9f6');
  ice.addColorStop(1, '#c3dcee');
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 12);
  ctx.fill();
  ctx.save();
  roundRect(ctx, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 12);
  ctx.clip();
  ctx.fillStyle = '#ffffff';
  for (const p of pebbles) {
    ctx.globalAlpha = p.a;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Centre line and sidelines.
  ctx.strokeStyle = 'rgba(37,99,168,.5)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(SHEET.x + 6, CENTER_Y);
  ctx.lineTo(SHEET.x + SHEET.w - 6, CENTER_Y);
  ctx.stroke();
  ctx.setLineDash([]);
  // House rings.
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
  // Lines: hog, tee, back.
  ctx.fillStyle = 'rgba(214,69,65,.85)';
  ctx.fillRect(HOG_LINE_X - 3, SHEET.y, 6, SHEET.h);
  ctx.fillStyle = 'rgba(37,99,168,.55)';
  ctx.fillRect(TEE_LINE_X - 1.5, SHEET.y, 3, SHEET.h);
  ctx.fillStyle = 'rgba(214,69,65,.55)';
  ctx.fillRect(BACK_LINE_X - 2, SHEET.y, 4, SHEET.h);
  ctx.fillStyle = 'rgba(20,50,80,.75)';
  ctx.font = '700 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOG LINE', HOG_LINE_X, SHEET.y + 20);
  ctx.fillText('BACK LINE', BACK_LINE_X, SHEET.y + SHEET.h - 10);
  // Hack.
  ctx.fillStyle = '#334155';
  roundRect(ctx, HACK.x - 26, HACK.y - 15, 12, 30, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,50,80,.75)';
  ctx.fillText('HACK', HACK.x - 6, HACK.y + 44);
  ctx.restore();
}

function drawBrushTrail(ctx, trail) {
  for (const mark of trail) {
    ctx.save();
    ctx.translate(mark.x, mark.y);
    ctx.rotate(mark.angle);
    ctx.globalAlpha = mark.alpha;
    ctx.fillStyle = '#ffffff';
    // Two brush heads sweeping side by side leave paired streaks.
    for (const side of [-13, 13]) {
      ctx.beginPath();
      ctx.ellipse(0, side, 26, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(56,130,190,.95)';
    ctx.lineWidth = 2;
    for (const side of [-13, 13]) {
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-24, side + i * 3);
        ctx.lineTo(24, side + i * 3);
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
  const wiggle = Math.sin(t * 26) * 9 * sweep;
  for (const side of [-1, 1]) {
    const bx = stone.x + ux * 44 - uy * (side * 15 + wiggle);
    const by = stone.y + uy * 44 + ux * (side * 15 + wiggle);
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.atan2(uy, ux));
    ctx.fillStyle = '#b45309';
    roundRect(ctx, -6, -17, 12, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    for (let i = -3; i <= 3; i++) ctx.fillRect(-9, i * 4.6 - 1.4, 4, 2.8);
    ctx.strokeStyle = '#7c4f2c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(52, side * 26);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawStone(ctx, stone, highlighted) {
  const team = TEAMS[stone.team];
  ctx.save();
  ctx.translate(stone.x, stone.y);
  ctx.fillStyle = 'rgba(15,40,70,.28)';
  ctx.beginPath();
  ctx.ellipse(3, 6, STONE_R + 2, STONE_R * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  const granite = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_R + 2);
  granite.addColorStop(0, '#9fb2c4');
  granite.addColorStop(0.55, '#64798d');
  granite.addColorStop(1, '#3c4c5e');
  ctx.fillStyle = granite;
  ctx.beginPath();
  ctx.arc(0, 0, STONE_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,35,55,.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230,242,252,.5)';
  ctx.beginPath();
  ctx.arc(0, 0, STONE_R - 4.5, 0, Math.PI * 2);
  ctx.stroke();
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
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, STONE_R + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawAim(ctx, state) {
  const { aimAngle, curl, power, charging } = state;
  const from = { x: HACK.x + 26, y: HACK.y };
  // Curved preview: integrate the same curl the stone will feel.
  ctx.strokeStyle = 'rgba(217,119,6,.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  let x = from.x, y = from.y;
  let vx = Math.cos(aimAngle), vy = Math.sin(aimAngle);
  ctx.moveTo(x, y);
  for (let i = 0; i < 64; i++) {
    const bend = curl * 0.0038 * (i / 64);
    const px = -vy, py = vx;
    vx += px * bend; vy += py * bend;
    const n = Math.hypot(vx, vy); vx /= n; vy /= n;
    x += vx * 13; y += vy * 13;
    ctx.lineTo(x, y);
    if (x > HOUSE.x + 150) break;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff7ed';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Curl indicator.
  ctx.fillStyle = '#12314f';
  ctx.font = '800 17px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  const curlText = curl < 0 ? 'CURL ↰ in-turn (Q)' : 'CURL ↱ out-turn (E)';
  ctx.fillText(curlText, HACK.x - 46, HACK.y - 66);
  // Power meter.
  const mx = 96, my = 648, mw = 430, mh = 20;
  ctx.fillStyle = 'rgba(8,20,38,.82)';
  roundRect(ctx, mx - 12, my - 30, mw + 24, 62, 12);
  ctx.fill();
  ctx.fillStyle = '#dbeafe';
  ctx.font = '800 14px Trebuchet MS, sans-serif';
  ctx.fillText(charging ? 'WEIGHT — release to throw!' : 'WEIGHT — hold mouse / Space, release to throw', mx, my - 10);
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  roundRect(ctx, mx, my, mw, mh, 9);
  ctx.fill();
  const zones = [[0, '#38bdf8'], [0.42, '#34d399'], [0.68, '#facc15'], [0.88, '#f87171']];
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
  if (power > 0.004) {
    roundRect(ctx, mx, my, mw * power, mh, 9);
    ctx.fill();
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 12px Trebuchet MS, sans-serif';
  ctx.fillText('guard', mx + 8, my + mh + 16);
  ctx.fillText('draw', mx + mw * 0.52, my + mh + 16);
  ctx.fillText('take-out', mx + mw * 0.86, my + mh + 16);
}

function drawScoreboard(ctx, state) {
  const x = 330, y = 92, w = 620, h = 62;
  ctx.fillStyle = 'rgba(6,17,32,.88)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,184,220,.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 21px Trebuchet MS, sans-serif';
  ctx.fillText(`END ${Math.min(state.end, state.totalEnds)} / ${state.totalEnds}`, x + w / 2, y + 27);
  ctx.font = '800 15px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(state.hammer === 0 ? '🔨 HAMMER: EMBER (you throw last)' : '🔨 HAMMER: FROST (skip throws last)', x + w / 2, y + 50);
  // Team panels with stones remaining.
  for (let team = 0; team < 2; team++) {
    const px = team === 0 ? 70 : 978;
    ctx.fillStyle = 'rgba(6,17,32,.88)';
    roundRect(ctx, px, y, 232, h, 14);
    ctx.fill();
    ctx.strokeStyle = TEAMS[team].main;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = TEAMS[team].light;
    ctx.font = '900 19px Trebuchet MS, sans-serif';
    ctx.fillText(`${TEAMS[team].name}  ${state.scores[team]}`, px + 16, y + 27);
    ctx.font = '700 12.5px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(TEAMS[team].label, px + 16, y + 47);
    const left = state.stonesLeft[team];
    for (let i = 0; i < state.stonesPerEnd; i++) {
      ctx.fillStyle = i < left ? TEAMS[team].main : 'rgba(255,255,255,.14)';
      ctx.beginPath();
      ctx.arc(px + 158 + i * 18, y + 40, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Per-end strip.
  ctx.textAlign = 'center';
  ctx.font = '700 13px Trebuchet MS, sans-serif';
  const strip = state.endScores.map((e, i) => `E${i + 1}: ${e[0]}–${e[1]}`).join('   ');
  if (strip) {
    ctx.fillStyle = 'rgba(219,234,254,.92)';
    ctx.fillText(strip, 845, SHEET.y + SHEET.h + 30);
  }
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  const { title, sub } = state.banner;
  ctx.fillStyle = 'rgba(5,13,26,.72)';
  roundRect(ctx, 290, 300, 700, 128, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(251,191,36,.8)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff7ed';
  ctx.font = '900 44px Trebuchet MS, sans-serif';
  ctx.fillText(title, VIEW.w / 2, 362);
  ctx.font = '700 20px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#dbeafe';
  ctx.fillText(sub, VIEW.w / 2, 398);
}

function drawOverlay(ctx, state) {
  if (state.phase !== 'title' && state.phase !== 'matchEnd' && !state.help) return;
  ctx.fillStyle = 'rgba(4,10,20,.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 760, h = state.help ? 470 : 420;
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  ctx.fillStyle = 'rgba(8,22,40,.96)';
  roundRect(ctx, x, y, w, h, 24);
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  if (state.help) {
    ctx.fillStyle = '#fff7ed';
    ctx.font = '900 36px Trebuchet MS, sans-serif';
    ctx.fillText('HOW TO CURL', VIEW.w / 2, y + 58);
    ctx.font = '600 19px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#dbeafe';
    const lines = [
      'Aim with the mouse (or ← →). Q / E choose the curl.',
      'Hold mouse or Space to charge weight, release to throw.',
      'While your stone slides, sweep: wiggle the mouse fast',
      'or hold Shift. Sweeping carries the stone farther and',
      'straightens its curl — the brush trail shows your work.',
      'Closest stone to the button scores; every stone of that',
      'team nearer than the rival’s best adds a point.',
      '4 ends, 4 stones each. The team that loses an end',
      'gets the hammer — the last, best throw — next end.',
      'Draw soft, guard the front, or smash a take-out!',
      '',
      'Press H or click to return.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, y + 108 + i * 30));
    return;
  }
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 58px Trebuchet MS, sans-serif';
  ctx.fillText('ICE & EMBER', VIEW.w / 2, y + 92);
  ctx.fillStyle = '#bae6fd';
  ctx.font = '900 34px Trebuchet MS, sans-serif';
  ctx.fillText('C U R L I N G', VIEW.w / 2, y + 140);
  ctx.font = '600 20px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#e2e8f0';
  if (state.phase === 'title') {
    ctx.fillText('Out-curl the Frost skip over 4 ends.', VIEW.w / 2, y + 196);
    ctx.fillText('Aim, set the handle, judge the weight — then sweep!', VIEW.w / 2, y + 228);
    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, VIEW.w / 2 - 150, y + 262, 300, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#1c1005';
    ctx.font = '900 26px Trebuchet MS, sans-serif';
    ctx.fillText('▶  PLAY (Enter)', VIEW.w / 2, y + 302);
    ctx.font = '700 16px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#9db8d6';
    ctx.fillText('H for help · M for sound', VIEW.w / 2, y + 362);
  } else {
    const [a, b] = state.scores;
    ctx.font = '900 40px Trebuchet MS, sans-serif';
    ctx.fillStyle = a > b ? '#fbbf24' : a < b ? '#7dd3fc' : '#e2e8f0';
    ctx.fillText(a > b ? '🏆 EMBER WINS!' : a < b ? 'FROST TAKES IT' : 'A PERFECT DRAW', VIEW.w / 2, y + 200);
    ctx.font = '800 30px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`Ember ${a} — ${b} Frost`, VIEW.w / 2, y + 252);
    ctx.fillStyle = '#f59e0b';
    roundRect(ctx, VIEW.w / 2 - 170, y + 286, 340, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#1c1005';
    ctx.font = '900 25px Trebuchet MS, sans-serif';
    ctx.fillText('↻  REMATCH (R)', VIEW.w / 2, y + 326);
  }
}

export function drawScene(ctx, state, t) {
  drawBackdrop(ctx, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 30px Trebuchet MS, sans-serif';
  ctx.fillText('ICE & EMBER CURLING', VIEW.w / 2, 62);
  drawSheet(ctx);
  drawBrushTrail(ctx, state.trail);
  if (state.phase === 'aim' && state.turn === 0) drawAim(ctx, state);
  if (state.phase === 'aiAim' && state.aiPlan) {
    ctx.strokeStyle = 'rgba(56,189,248,.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(HACK.x + 26, HACK.y);
    ctx.lineTo(state.aiPlan.target.x, state.aiPlan.target.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  const counting = new Set(state.countingIds || []);
  for (const stone of state.stones) {
    if (stone.live) drawStone(ctx, stone, counting.has(stone.id));
  }
  if (state.activeStone && state.activeStone.live) {
    drawBrushes(ctx, state.activeStone, state.sweep, t);
  }
  drawScoreboard(ctx, state);
  // Turn / call line.
  ctx.textAlign = 'center';
  ctx.font = '800 19px Trebuchet MS, sans-serif';
  ctx.fillStyle = '#fde68a';
  if (state.message) ctx.fillText(state.message, 845, 676);
  if (state.sweep > 0.05 && state.phase === 'slide') {
    ctx.fillStyle = '#fff7ed';
    ctx.font = '900 24px Trebuchet MS, sans-serif';
    ctx.fillText(`🧹 SWEEP! ${Math.round(state.sweep * 100)}%`, 1095, 640);
  }
  drawBanner(ctx, state);
  drawOverlay(ctx, state);
}
