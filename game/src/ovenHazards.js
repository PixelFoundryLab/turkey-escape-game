// The farmhouse oven: a heat zone in the kitchen stage. Standing in the
// glow builds the turkey's burn meter; at full burn it loses a life and is
// knocked back. The oven door puffs heat on a timer, widening the zone.
import { OVEN } from './config.js';

export function makeOven(x, groundY) {
  return {
    x,
    y: groundY - OVEN.height,
    width: OVEN.width,
    height: OVEN.height,
    puffUntil: 0,
    nextPuffAt: 1.2,
    glow: 0,
  };
}

export function stepOven(oven, now, dt) {
  oven.glow += dt * 2;
  if (now >= oven.nextPuffAt) {
    oven.puffUntil = now + OVEN.puffTime;
    oven.nextPuffAt = now + OVEN.puffPeriod;
  }
  return oven;
}

export function ovenHeatAt(oven, turkey, now) {
  const puffing = now < oven.puffUntil;
  const range = OVEN.heatRange + (puffing ? 46 : 0);
  const cx = turkey.x + turkey.width / 2;
  const ovenCx = oven.x + oven.width / 2;
  const inside = cx > ovenCx - range && cx < ovenCx + range
    && turkey.y + turkey.height > oven.y + 30;
  return { inside, puffing, range };
}

// Returns the new burn value (0..1). Full burn costs a life (handled by world).
export function stepBurn(turkey, inside, dt) {
  if (inside) {
    turkey.burn = Math.min(1, turkey.burn + OVEN.burnPerSecond * dt);
  } else {
    turkey.burn = Math.max(0, turkey.burn - dt * 0.8);
  }
  return turkey.burn;
}
