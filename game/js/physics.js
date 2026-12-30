// Stone physics: ice friction, handle curl that bites harder as the stone
// slows, sweeping that eases friction and straightens the line, and elastic
// stone-on-stone collisions with a little spin passed along.
import { FRICTION, STONE_R, STOP_SPEED, outOfPlay } from './rink.js';

let nextId = 1;

export function makeStone(team, x, y) {
  return {
    id: nextId++, team, x, y, vx: 0, vy: 0,
    spin: 0, angle: 0, live: true, thrown: false, resting: true,
  };
}

export function speedOf(stone) {
  return Math.hypot(stone.vx, stone.vy);
}

export function throwStone(stone, angle, speed, curl) {
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.spin = curl; // -1 curls up-sheet, +1 curls down-sheet
  stone.thrown = true;
  stone.resting = false;
}

// sweep is 0..1: how hard the brushes are working in front of this stone.
export function stepStones(stones, dt, sweep, onClack) {
  for (const s of stones) {
    if (!s.live || s.resting) continue;
    const speed = speedOf(s);
    if (speed <= STOP_SPEED) {
      s.vx = 0; s.vy = 0; s.resting = true;
      continue;
    }
    const ux = s.vx / speed, uy = s.vy / speed;
    const drag = FRICTION * (1 - 0.26 * sweep);
    // Curl: lateral pull grows as the stone slows, like a real handle.
    const curlPull = s.spin * 26 * Math.pow(1 - Math.min(speed / 420, 1), 1.6) * (1 - 0.65 * sweep);
    s.vx += (-uy * curlPull - ux * drag) * dt;
    s.vy += (ux * curlPull - uy * drag) * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.spin * dt * (0.6 + speed / 160);
    if (outOfPlay(s)) {
      s.live = false;
      s.resting = true;
      s.vx = 0; s.vy = 0;
    }
  }
  collide(stones, onClack);
}

function collide(stones, onClack) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (!a.live || !b.live) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const min = STONE_R * 2;
      if (dist === 0 || dist >= min) continue;
      const nx = dx / dist, ny = dy / dist;
      const overlap = (min - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel >= 0) continue;
      const restitution = 0.9;
      const impulse = (-(1 + restitution) * rel) / 2;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      // A struck stone picks up a whisper of the striker's handle.
      b.spin += a.spin * 0.25;
      a.spin *= 0.6;
      a.resting = speedOf(a) <= STOP_SPEED;
      b.resting = speedOf(b) <= STOP_SPEED;
      // Report impact strength and spot so the renderer can burst ice chips.
      if (onClack) onClack(Math.min(1, Math.abs(rel) / 260), (a.x + b.x) / 2, (a.y + b.y) / 2);
    }
  }
}

export function allResting(stones) {
  return stones.every((s) => !s.live || s.resting);
}
