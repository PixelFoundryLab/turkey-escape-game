// Scene renderer: draws the world in one pass. Backdrops (sky, kitchen
// wall) are drawn in screen space with parallax factors; the ground, props
// and actors are drawn in world space under the camera. The trauma shake
// is a single visual offset, never applied to the simulation.
import { FIELD, stageAt } from './config.js';
import { drawSky, drawGround, drawFence, drawHaystack, drawCorn, drawFeatherPickup, drawForestGate, drawBarnBackdrop } from './renderFarm.js';
import { drawKitchenBackdrop, drawThanksgivingTable, drawOven, drawKnifeBlock, drawKnife } from './renderKitchen.js';
import { drawTurkey, drawFarmer } from './renderTurkey.js';
import { FEEDBACK, shakeOffset } from './feedback.js';

export function renderWorld(ctx, world, now, realDt) {
  const stage = stageAt(world.distanceM);
  const shake = shakeOffset(now, realDt);
  const camX = world.camX + shake.x;
  const camY = shake.y;

  // Backdrop in screen space (parallax inside each painter).
  if (stage.name === 'KITCHEN') {
    drawKitchenBackdrop(ctx, camX, now);
  } else {
    drawSky(ctx, stage, now, camX);
    if (stage.name === 'BARN') drawBarnBackdrop(ctx, camX);
  }

  ctx.save();
  ctx.translate(-camX, -camY);

  // The kitchen has a checkered floor (drawn by its backdrop); the other
  // stages get the dirt ground with grass tufts.
  if (stage.name !== 'KITCHEN') drawGround(ctx, stage, camX);

  // Kitchen furniture sits behind the actors.
  if (stage.name === 'KITCHEN') {
    drawThanksgivingTable(ctx, 20500, FIELD.groundY);
    drawKnifeBlock(ctx, 27000, FIELD.groundY);
  }

  // Props.
  for (const fence of world.run.fences) {
    if (fence.x > camX - 120 && fence.x < camX + FIELD.width + 120) drawFence(ctx, fence);
  }
  for (const hay of world.run.haystacks) {
    if (hay.x > camX - 160 && hay.x < camX + FIELD.width + 160) drawHaystack(ctx, hay, now);
  }
  for (const oven of world.run.ovens) {
    if (oven.x > camX - 260 && oven.x < camX + FIELD.width + 260) drawOven(ctx, oven, now);
  }
  for (const p of world.run.pickups) {
    if (p.taken) continue;
    if (p.x < camX - 60 || p.x > camX + FIELD.width + 60) continue;
    if (p.kind === 'feather') drawFeatherPickup(ctx, p);
    else drawCorn(ctx, p);
  }
  for (const k of world.knives) drawKnife(ctx, k);

  // Forest gate at the end of the run (kept inside the last camera frame).
  drawForestGate(ctx, world.run.totalPx - 170, FIELD.groundY, now);

  // Actors: farmer behind the turkey when chasing, so the turkey reads first.
  const windup = world.farmer.windupUntil > 0 && now < world.farmer.windupUntil;
  drawFarmer(ctx, world.farmer, now, windup);
  const turkey = world.turkey;
  if (now < turkey.invulnerableUntil && Math.floor(now * 12) % 2 === 0 && !turkey.hidden) {
    // Invulnerability blink: skip the body every other frame.
  } else {
    drawTurkey(ctx, turkey, now);
  }

  // Particles.
  for (const p of FEEDBACK.particles) {
    const alpha = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin * p.age);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
