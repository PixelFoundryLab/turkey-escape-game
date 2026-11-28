// The carving knife: Farmer Hank throws it when he is chasing and close
// enough. Every throw is telegraphed (wind-up, glint, whoosh) so a fair
// dodge is always possible; the knife arcs, sticks in the ground, and
// stays there as a hazard for a few seconds.
import { KNIFE } from './config.js';

export function makeKnife(x, y, vx, vy) {
  return { x, y, vx, vy, width: KNIFE.width, height: KNIFE.height, stuck: false, stuckUntil: 0, spin: 0 };
}

// Should the farmer start a wind-up now? Only while chasing, cooled down.
export function farmerWantsThrow(farmer, turkey, now) {
  if (farmer.state !== 'chase') return false;
  if (now < farmer.throwCooldownUntil) return false;
  const dist = Math.abs((turkey.x + turkey.width / 2) - (farmer.x + farmer.width / 2));
  return dist > 90 && dist < 460;
}

export function throwKnife(farmer, turkey, now) {
  const fromX = farmer.x + farmer.width / 2 + farmer.facing * 30;
  const fromY = farmer.y + 30;
  const dx = (turkey.x + turkey.width / 2) - fromX;
  const flight = Math.max(0.45, Math.abs(dx) / KNIFE.speed);
  const vx = dx / flight;
  const vy = ((turkey.y + turkey.height / 2) - fromY) / flight - 0.5 * KNIFE.gravity * flight;
  farmer.throwCooldownUntil = now + 2.6;
  farmer.windupUntil = -1;
  return makeKnife(fromX, fromY, vx, vy);
}

export function stepKnives(knives, groundY, now, dt) {
  for (let i = knives.length - 1; i >= 0; i -= 1) {
    const k = knives[i];
    if (k.stuck) {
      if (now >= k.stuckUntil) knives.splice(i, 1);
      continue;
    }
    k.vy += KNIFE.gravity * dt;
    k.x += k.vx * dt;
    k.y += k.vy * dt;
    k.spin += dt * 14;
    if (k.y + k.height >= groundY) {
      k.y = groundY - k.height;
      k.stuck = true;
      k.stuckUntil = now + 4;
      k.vy = 0;
      k.vx = 0;
    }
  }
  return knives;
}

export function knifeHitsTurkey(knife, turkey) {
  return knife.x < turkey.x + turkey.width - 8
    && knife.x + knife.width > turkey.x + 8
    && knife.y < turkey.y + turkey.height - 6
    && knife.y + knife.height > turkey.y + 6;
}
