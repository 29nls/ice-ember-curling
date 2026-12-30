// Ice & Ember Curling — match flow and input.
// You skip Ember (amber) against the Frost AI over 4 ends, 4 stones each.
// Alternate throws; the hammer (last stone) goes to whoever lost the end.
import { HACK, HOUSE, HOG_LINE_X, drawSpeed } from './rink.js';
import { makeStone, throwStone, stepStones, allResting, speedOf } from './physics.js';
import { planAiThrow, scoreEnd, countingTeam } from './skip.js';
import { drawScene, TEAMS } from './render.js';
import { RinkAudio } from './audio.js';

const canvas = document.getElementById('rink');
const ctx = canvas.getContext('2d');
const audio = new RinkAudio();
const params = new URLSearchParams(location.search);
let rngState = Number(params.get('seed') || 20261230);
const rng = () => (rngState = (rngState * 1103515245 + 12345) % 2147483648) / 2147483648;

const state = {
  phase: 'title', // title | aim | charge | slide | aiAim | endScore | matchEnd
  help: false,
  stones: [],
  trail: [],
  end: 1,
  totalEnds: 4,
  stonesPerEnd: 4,
  scores: [0, 0],
  endScores: [],
  hammer: 0,
  turn: 0,
  stonesLeft: [4, 4],
  aimAngle: 0,
  curl: 1,
  power: 0,
  charging: false,
  chargeDir: 1,
  sweep: 0,
  activeStone: null,
  aiPlan: null,
  aiTimer: 0,
  banner: null,
  bannerTimer: 0,
  message: '',
  countingIds: [],
  mouse: { x: HOUSE.x, y: HOUSE.y, lastX: 0, lastY: 0, speed: 0 },
  keys: new Set(),
  frozen: false,
};

function resetMatch() {
  state.scores = [0, 0];
  state.endScores = [];
  state.end = 1;
  state.hammer = rng() < 0.5 ? 0 : 1;
  startEnd();
}

function startEnd() {
  state.stones = [];
  state.trail = [];
  state.stonesLeft = [state.stonesPerEnd, state.stonesPerEnd];
  state.countingIds = [];
  state.banner = null;
  // Non-hammer throws first; hammer keeps the last stone.
  state.turn = 1 - state.hammer;
  beginTurn();
}

function beginTurn() {
  state.activeStone = null;
  state.sweep = 0;
  state.power = 0;
  state.charging = false;
  if (state.stonesLeft[0] === 0 && state.stonesLeft[1] === 0) {
    finishEnd();
    return;
  }
  if (state.stonesLeft[state.turn] === 0) state.turn = 1 - state.turn;
  const stone = makeStone(state.turn, HACK.x + 26, HACK.y);
  state.stones.push(stone);
  state.activeStone = stone;
  if (state.turn === 0) {
    state.phase = 'aim';
    state.message = `Your throw — ${state.stonesLeft[0]} stone${state.stonesLeft[0] > 1 ? 's' : ''} left this end`;
  } else {
    state.phase = 'aiAim';
    state.aiTimer = 1.15;
    state.aiPlan = planAiThrow(state.stones.filter((s) => s !== stone), 1, state.stonesLeft[1], rng);
    state.message = `Frost skip calls: “${state.aiPlan.call}”`;
  }
}

function launch(angle, speed, curl) {
  const stone = state.activeStone;
  throwStone(stone, angle, speed, curl);
  state.stonesLeft[stone.team]--;
  state.phase = 'slide';
  state.charging = false;
  state.message = stone.team === 0 ? 'Away it goes — sweep to carry it!' : 'Frost stone sliding…';
  audio.unlock();
}

function playerThrow() {
  // Power 0..1 maps guard weight to a firm take-out.
  const minSpeed = drawSpeed(430);
  const maxSpeed = drawSpeed(1010) * 1.16;
  const speed = minSpeed + (maxSpeed - minSpeed) * Math.pow(state.power, 0.92);
  launch(state.aimAngle, speed, state.curl);
}

function settleThrow() {
  const stone = state.activeStone;
  // Hog-line rule: a thrown stone that stops short and touches nothing is out.
  if (stone && stone.live && stone.x < HOG_LINE_X && !state.stones.some(
    (s) => s !== stone && s.live && Math.hypot(s.x - stone.x, s.y - stone.y) < 60)) {
    stone.live = false;
    state.message = 'Short of the hog line — stone removed!';
  }
  const shot = countingTeam(state.stones);
  state.countingIds = scoreEnd(state.stones).counting.map((s) => s.id);
  if (state.phase !== 'endScore') {
    state.turn = 1 - state.turn;
    if (shot !== null && state.stonesLeft[0] + state.stonesLeft[1] > 0) {
      state.message = `${TEAMS[shot].name} is counting.`;
    }
    setTimeoutSafe(beginTurn, 650);
  }
}

let pendingTimer = null;
function setTimeoutSafe(fn, ms) {
  if (state.frozen) return;
  clearTimeout(pendingTimer);
  pendingTimer = setTimeout(fn, ms);
}

function finishEnd() {
  const result = scoreEnd(state.stones);
  const gained = [0, 0];
  if (result.team !== null) {
    gained[result.team] = result.points;
    state.scores[result.team] += result.points;
    state.hammer = 1 - result.team; // loser of the end takes the hammer
  }
  state.endScores.push(gained);
  state.countingIds = result.counting.map((s) => s.id);
  state.phase = 'endScore';
  const title = result.team === null
    ? 'BLANK END'
    : `${TEAMS[result.team].name} SCORES ${result.points}`;
  state.banner = {
    title,
    sub: `End ${state.end} done · Ember ${state.scores[0]} — ${state.scores[1]} Frost · 🔨 hammer to ${TEAMS[state.hammer].name}`,
  };
  state.message = '';
  audio.chime(result.team === 0 ? [523, 659, 784] : result.team === 1 ? [392, 330, 262] : [440, 440]);
  state.bannerTimer = 3.4;
}

function nextEndOrMatch() {
  state.banner = null;
  if (state.end >= state.totalEnds) {
    state.phase = 'matchEnd';
    const [a, b] = state.scores;
    audio.chime(a >= b ? [523, 659, 784, 1047] : [392, 330, 262, 196]);
  } else {
    state.end++;
    startEnd();
  }
}

function update(dt) {
  state.mouse.speed *= Math.pow(0.02, dt); // fast decay; fresh moves refill it
  if (state.phase === 'charge') {
    state.power += state.chargeDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.chargeDir = -1; }
    if (state.power <= 0) { state.power = 0; state.chargeDir = 1; }
  }
  if (state.phase === 'aiAim') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0 && state.aiPlan) {
      launch(state.aiPlan.angle, state.aiPlan.speed, state.aiPlan.curl);
    }
  }
  if (state.phase === 'slide') {
    const stone = state.activeStone;
    const mine = stone && stone.team === 0;
    let sweep = 0;
    if (mine && stone.live && !stone.resting) {
      const wiggle = Math.min(1, state.mouse.speed / 2600);
      sweep = Math.max(wiggle, state.keys.has('shift') ? 0.85 : 0);
    } else if (stone && stone.team === 1 && stone.live && !stone.resting) {
      sweep = speedOf(stone) < 150 ? 0.45 : 0.12; // Frost brushes its own
    }
    state.sweep += (sweep - state.sweep) * Math.min(1, dt * 9);
    if (stone && stone.live && state.sweep > 0.08 && speedOf(stone) > 30) {
      const a = Math.atan2(stone.vy, stone.vx);
      state.trail.push({
        x: stone.x + Math.cos(a) * 46,
        y: stone.y + Math.sin(a) * 46,
        angle: a,
        alpha: 0.16 + state.sweep * 0.4,
      });
      if (state.trail.length > 260) state.trail.shift();
    }
    const sub = 4;
    for (let i = 0; i < sub; i++) {
      stepStones(state.stones, dt / sub, state.sweep, (s) => audio.clack(s));
    }
    audio.setSlide(stone && stone.live ? Math.min(1, speedOf(stone) / 380) : 0);
    audio.setBrush(state.sweep);
    if (allResting(state.stones)) {
      audio.setSlide(0);
      audio.setBrush(0);
      state.sweep = 0;
      state.phase = 'settle';
      settleThrow();
    }
  } else {
    audio.setSlide(0);
    audio.setBrush(0);
  }
  for (const mark of state.trail) mark.alpha *= Math.pow(0.55, dt);
  state.trail = state.trail.filter((m) => m.alpha > 0.02);
  if (state.phase === 'endScore') {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) nextEndOrMatch();
  }
}

// ---- input ---------------------------------------------------------------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPos(event);
  const dx = p.x - state.mouse.lastX;
  const dy = p.y - state.mouse.lastY;
  state.mouse.speed = Math.min(4200, state.mouse.speed + Math.hypot(dx, dy) * 26);
  state.mouse = { ...state.mouse, x: p.x, y: p.y, lastX: p.x, lastY: p.y };
  if (state.phase === 'aim' || state.phase === 'charge') {
    state.aimAngle = Math.atan2(p.y - HACK.y, Math.max(p.x, HACK.x + 60) - HACK.x);
    state.aimAngle = Math.max(-0.34, Math.min(0.34, state.aimAngle));
  }
});

function pressAction() {
  audio.unlock();
  if (state.help) { state.help = false; return; }
  if (state.phase === 'title') { resetMatch(); audio.click(); return; }
  if (state.phase === 'matchEnd') { resetMatch(); return; }
  if (state.phase === 'aim') {
    state.phase = 'charge';
    state.charging = true;
    state.power = 0;
    state.chargeDir = 1;
  }
}

function releaseAction() {
  if (state.phase === 'charge') playerThrow();
}

canvas.addEventListener('mousedown', pressAction);
window.addEventListener('mouseup', releaseAction);

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'shift') state.keys.add('shift');
  if (event.repeat) return;
  if (key === 'h') state.help = !state.help;
  if (key === 'm') { audio.muted = !audio.muted; state.message = audio.muted ? 'Sound off' : 'Sound on'; }
  if (key === 'r' && state.phase !== 'title') resetMatch();
  if (key === 'q') state.curl = -1;
  if (key === 'e') state.curl = 1;
  if (key === 'arrowleft' || key === 'a') state.aimAngle = Math.max(-0.34, state.aimAngle - 0.012);
  if (key === 'arrowright' || key === 'd') state.aimAngle = Math.min(0.34, state.aimAngle + 0.012);
  if (key === 'arrowup' || key === 'w') state.aimAngle = Math.max(-0.34, state.aimAngle - 0.012);
  if (key === 'arrowdown' || key === 's') state.aimAngle = Math.min(0.34, state.aimAngle + 0.012);
  if (key === 'enter' && (state.phase === 'title' || state.phase === 'matchEnd')) pressAction();
  if (key === ' ') {
    event.preventDefault();
    pressAction();
  }
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'shift') state.keys.delete('shift');
  if (key === ' ') releaseAction();
});

// ---- staged scenes for screenshots (?shot=aim|play|score|title) ----------
function stageStone(team, x, y, angle = 0.6) {
  const s = makeStone(team, x, y);
  s.thrown = true;
  s.angle = angle;
  state.stones.push(s);
  return s;
}

function stageScene(kind) {
  state.frozen = true;
  state.scores = [3, 2];
  state.endScores = [[2, 0], [0, 2], [1, 0]];
  state.end = 4;
  state.hammer = 0;
  if (kind === 'title') {
    state.phase = 'title';
    stageStone(0, HOUSE.x - 18, HOUSE.y - 30, 0.4);
    stageStone(1, HOUSE.x + 52, HOUSE.y + 44, 2.2);
    stageStone(0, HOUSE.x - 150, HOUSE.y + 58, 1.1);
    state.stonesLeft = [4, 4];
    return;
  }
  // A busy house both teams are fighting over.
  stageStone(1, HOUSE.x + 8, HOUSE.y - 6, 2.4); // Frost on the button
  stageStone(0, HOUSE.x - 34, HOUSE.y + 30, 0.7); // Ember counting second
  stageStone(1, HOUSE.x + 74, HOUSE.y - 52, 1.9);
  stageStone(0, HOUSE.x - 96, HOUSE.y - 64, 0.2);
  stageStone(1, HOUSE.x - 205, HOUSE.y + 26, 2.9); // guard
  stageStone(0, HOUSE.x - 262, HOUSE.y - 92, 1.4);
  state.countingIds = scoreEnd(state.stones).counting.map((s) => s.id);
  if (kind === 'aim') {
    state.phase = 'aim';
    state.turn = 0;
    state.stonesLeft = [2, 1];
    state.aimAngle = -0.045;
    state.curl = 1;
    state.power = 0.62;
    state.charging = true;
    const mine = stageStone(0, HACK.x + 26, HACK.y, 0);
    mine.thrown = false;
    state.activeStone = mine;
    state.message = 'Your throw — hammer stone, draw for two!';
  } else if (kind === 'play') {
    state.phase = 'slide';
    state.turn = 0;
    state.stonesLeft = [1, 1];
    const mine = stageStone(0, 648, HOUSE.y - 88, 0.9);
    mine.vx = 235; mine.vy = 26; mine.spin = 1; mine.resting = false;
    state.activeStone = mine;
    state.sweep = 0.92;
    for (let i = 0; i < 46; i++) {
      const px = 648 - i * 11;
      state.trail.push({
        x: px + 46,
        y: HOUSE.y - 88 - i * 1.15 + Math.sin(i * 0.8) * 7,
        angle: 0.1,
        alpha: 0.55 * (1 - i / 52),
      });
    }
    state.message = 'Sweeping the draw around the guard…';
  } else if (kind === 'score') {
    stageStone(0, HOUSE.x - 4, HOUSE.y + 16, 1.2);
    state.stonesLeft = [0, 0];
    state.phase = 'endScore';
    state.countingIds = scoreEnd(state.stones).counting.map((s) => s.id);
    state.banner = {
      title: 'EMBER SCORES 2',
      sub: 'End 4 done · Ember 5 — 2 Frost · 🏆 match to Ember',
    };
    state.scores = [5, 2];
    state.endScores = [[2, 0], [0, 2], [1, 0], [2, 0]];
    state.message = '';
  }
}

const shot = params.get('shot');
if (shot) stageScene(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (!state.frozen && !state.help) update(dt);
  drawScene(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
