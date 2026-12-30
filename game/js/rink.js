// Rink geometry: one top-down sheet, hack on the left, house on the right.
export const VIEW = { w: 1280, h: 720 };
export const SHEET = { x: 70, y: 168, w: 1140, h: 442 };
export const CENTER_Y = SHEET.y + SHEET.h / 2;
export const HACK = { x: 168, y: CENTER_Y };
export const HOUSE = { x: 1022, y: CENTER_Y };
export const RINGS = [124, 84, 44, 15]; // 12ft, 8ft, 4ft, button
export const HOG_LINE_X = 838;
export const BACK_LINE_X = HOUSE.x + RINGS[0] + 26;
export const TEE_LINE_X = HOUSE.x;
export const STONE_R = 17;
export const FRICTION = 62; // px/s^2 of ice drag on a sliding stone
export const STOP_SPEED = 4;

export function distanceToButton(stone) {
  return Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y);
}

export function inHouse(stone) {
  return distanceToButton(stone) <= RINGS[0] + STONE_R;
}

export function outOfPlay(stone) {
  return (
    stone.x > BACK_LINE_X + STONE_R ||
    stone.x < SHEET.x - STONE_R ||
    stone.y < SHEET.y + STONE_R * 0.4 ||
    stone.y > SHEET.y + SHEET.h - STONE_R * 0.4
  );
}

// Speed a stone needs at the hack to come to rest `distance` px away,
// before curl and sweeping bend the plan.
export function drawSpeed(distance) {
  return Math.sqrt(2 * FRICTION * Math.max(distance, 1));
}

// Charge-meter power 0..1 -> release speed: soft guard weight at the
// bottom, a firm take-out at the top. Shared by the throw itself and by
// the aim preview, so the predicted rest spot matches the real stone.
export function powerToSpeed(power) {
  const minSpeed = drawSpeed(430);
  const maxSpeed = drawSpeed(1010) * 1.16;
  return minSpeed + (maxSpeed - minSpeed) * Math.pow(power, 0.92);
}
