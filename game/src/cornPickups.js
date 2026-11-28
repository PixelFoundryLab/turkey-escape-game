// Corn and feathers: pickups that score. Corn comes in lines along the
// run; feathers are rarer and worth more. Pickups chained inside the combo
// window multiply the score, which is why the run rewards greedy lines.
import { PICKUP } from './config.js';

export function makePickup(kind, x, y) {
  return { kind, x, y, width: kind === 'feather' ? 34 : 30, height: kind === 'feather' ? 30 : 26, taken: false, bob: Math.random() * 6.28 };
}

export function stepPickups(pickups, turkey, now, dt, score) {
  let gained = 0;
  let combo = score.combo;
  let comboUntil = score.comboUntil;
  const picked = [];
  for (const p of pickups) {
    if (p.taken) continue;
    p.bob += dt * 3;
    const overlap = p.x < turkey.x + turkey.width - 6
      && p.x + p.width > turkey.x + 6
      && p.y < turkey.y + turkey.height - 4
      && p.y + p.height > turkey.y + 4;
    if (overlap) {
      p.taken = true;
      if (now <= comboUntil) combo = Math.min(8, combo + 1);
      else combo = 1;
      comboUntil = now + PICKUP.comboWindow;
      const base = p.kind === 'feather' ? PICKUP.featherScore : PICKUP.cornScore;
      const value = base * combo;
      gained += value;
      picked.push({ kind: p.kind, x: p.x, y: p.y, value });
    }
  }
  return { gained, combo, comboUntil, picked };
}

export function pickupValue(kind) {
  return kind === 'feather' ? PICKUP.featherScore : PICKUP.cornScore;
}
