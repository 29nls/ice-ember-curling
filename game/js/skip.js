// The opposing skip: reads the house, then calls a draw, a guard or a
// take-out, with human-sized error so a good player can out-play it.
import { HACK, HOUSE, STONE_R, distanceToButton, drawSpeed, inHouse } from './rink.js';

export function countingTeam(stones) {
  const live = stones.filter((s) => s.live && inHouse(s));
  if (!live.length) return null;
  live.sort((a, b) => distanceToButton(a) - distanceToButton(b));
  return live[0].team;
}

export function scoreEnd(stones) {
  const live = stones
    .filter((s) => s.live && inHouse(s))
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  if (!live.length) return { team: null, points: 0, counting: [] };
  const team = live[0].team;
  const counting = [];
  for (const s of live) {
    if (s.team !== team) break;
    counting.push(s);
  }
  return { team, points: counting.length, counting };
}

// Difficulty scales the skip's human-sized error: a rookie wobbles,
// a champion barely does. Club (1) is the original, balanced error.
export const DIFFICULTIES = [
  { id: 'rookie', label: 'ROOKIE', errorScale: 1.9, blurb: 'Frost is learning' },
  { id: 'club', label: 'CLUB', errorScale: 1.0, blurb: 'a fair fight' },
  { id: 'champion', label: 'CHAMPION', errorScale: 0.45, blurb: 'Frost rarely misses' },
];

// Plan one AI throw: returns {angle, speed, curl, call} from the hack.
export function planAiThrow(stones, aiTeam, stonesLeft, rng, errorScale = 1) {
  const live = stones.filter((s) => s.live);
  const mine = live.filter((s) => s.team === aiTeam);
  const theirs = live
    .filter((s) => s.team !== aiTeam)
    .sort((a, b) => distanceToButton(a) - distanceToButton(b));
  const shot = countingTeam(stones);
  const jitter = (amount) => (rng() * 2 - 1) * amount * errorScale;

  let target = { x: HOUSE.x, y: HOUSE.y };
  let weight = 1.0; // 1 = draw weight to the target
  let call = 'Draw to the button';

  if (shot !== null && shot !== aiTeam && theirs.length && inHouse(theirs[0])) {
    // Opponent counts: hit their best stone, nose-on with take-out weight.
    target = { x: theirs[0].x, y: theirs[0].y };
    weight = 1.22;
    call = 'Take-out on the shot stone';
  } else if (shot === aiTeam && stonesLeft > 1 && mine.length) {
    // We count: guard the front of the house.
    target = { x: HOUSE.x - 190, y: HOUSE.y + jitter(46) };
    weight = 0.97;
    call = 'Guard out front';
  } else if (theirs.length && inHouse(theirs[0])) {
    target = { x: HOUSE.x + jitter(30), y: HOUSE.y + jitter(52) };
    call = 'Draw around the guard';
  } else {
    target = { x: HOUSE.x + jitter(26), y: HOUSE.y + jitter(44) };
    call = stonesLeft === 1 ? 'Hammer draw for the point' : 'Draw to the house';
  }

  const curl = rng() < 0.5 ? -1 : 1;
  // Aim off-line so the handle curls the stone back onto the target.
  const aimY = target.y - curl * 34;
  const angle = Math.atan2(aimY - HACK.y, target.x - HACK.x) + jitter(0.0045);
  const distance = Math.hypot(target.x - HACK.x, target.y - HACK.y);
  const speed = drawSpeed(distance + STONE_R) * weight * (1 + jitter(0.018));
  return { angle, speed, curl, call, target };
}
