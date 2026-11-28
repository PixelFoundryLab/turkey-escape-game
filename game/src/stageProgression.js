// Stage progression: the 3000 m run is laid out from a seed. Farmyard has
// fences to jump and corn lines; the barn adds haystacks to hide in; the
// kitchen adds ovens and throws knives faster. Difficulty ramps with
// distance: more fences, tighter corn lines, a quicker farmer.
import { FIELD, STAGES } from './config.js';
import { mulberry32, range } from './random.js';
import { makeHaystack } from './haystackHide.js';
import { makeOven } from './ovenHazards.js';
import { makePickup } from './cornPickups.js';

export function buildRun(seed) {
  const rand = mulberry32(seed);
  const groundY = FIELD.groundY;
  const fences = [];
  const haystacks = [];
  const ovens = [];
  const pickups = [];
  const totalPx = FIELD.runLengthM * FIELD.pxPerM;

  // Fences: jumpable rails, denser as the run goes on.
  let x = 520;
  while (x < totalPx - 300) {
    const m = x / FIELD.pxPerM;
    const gap = range(rand, 380, 700) - Math.min(140, m * 0.05);
    fences.push({ x, y: groundY - 54, width: 26, height: 54 });
    x += gap;
  }
  // Haystacks live in the barn stretch, a few in the farmyard to learn hiding.
  const stackXs = [7000, 11500, 13500, 16800, 19500, 23000, 26500];
  for (const sx of stackXs) haystacks.push(makeHaystack(sx, groundY));
  // Ovens guard the kitchen stretch.
  for (const ox of [22500, 25500, 28800]) ovens.push(makeOven(ox, groundY));
  // Corn lines along the whole run; a feather at the end of each stage.
  x = 380;
  while (x < totalPx - 200) {
    const line = 3 + Math.floor(rand() * 3);
    for (let i = 0; i < line; i += 1) {
      pickups.push(makePickup('corn', x + i * 46, groundY - 34 - Math.floor(rand() * 30)));
    }
    x += range(rand, 700, 1300);
  }
  for (const fx of [10500, 21500, 30500]) pickups.push(makePickup('feather', fx, groundY - 120));

  return { fences, haystacks, ovens, pickups, totalPx, seed };
}

export function fenceAhead(fences, turkey, lookAhead) {
  const front = turkey.x + turkey.width;
  for (const f of fences) {
    if (f.x > front && f.x < front + lookAhead) return f;
  }
  return null;
}

export function stageLabelAt(distanceM) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distanceM >= STAGES[i].fromM) return STAGES[i].label;
  }
  return STAGES[0].label;
}
