// Staged screenshot scenes behind ?shot=start|play|kitchen|escape. Each one
// plays the real rules forward from a fresh world for a fixed number of
// steps, steered by a simple autopilot (run right, jump fences and knives,
// hide when the farmer is close and a haystack is near), so the frame is
// what a real game looks like and the same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { resetWorld, stepWorld, EVENT_OVER } from './world.js';
import { fenceAhead } from './stageProgression.js';
import { haystackNear } from './haystackHide.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './hud.js';

const SAMPLE = STEP;

// The autopilot's move for this tick: {axis, jump, hide, dash}.
function autopilot(world) {
  const turkey = world.turkey;
  const farmer = world.farmer;
  const input = { axis: 1, jump: false, hide: false, dash: false };
  const front = turkey.x + turkey.width;
  const fence = fenceAhead(world.run.fences, turkey, 150);
  if (fence && turkey.onGround) input.jump = true;
  // Jump a knife that is flying at the turkey's height.
  for (const k of world.knives) {
    if (!k.stuck && k.vx > 0 && k.x > front - 40 && k.x < front + 170
      && k.y > turkey.y - 20 && k.y < turkey.y + turkey.height) {
      input.jump = true;
    }
  }
  // Hide when the farmer is closing in and a haystack is right here.
  const farmerDist = Math.abs((farmer.x + farmer.width / 2) - (turkey.x + turkey.width / 2));
  const hay = haystackNear(world.run.haystacks, turkey);
  if (farmer.state === 'chase' && farmerDist < 220 && hay && turkey.onGround) {
    input.hide = true;
    input.axis = 0;
  }
  // Dash away when the farmer is on the turkey's tail.
  if (farmer.state === 'chase' && farmerDist < 130) input.dash = true;
  return input;
}

function runFor(world, seconds, pilot) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const input = pilot ? autopilot(world) : { axis: 0, jump: false, hide: false, dash: false };
    if (stepWorld(world, input, STEP) & EVENT_OVER) break;
  }
}

function jumpTo(world, distanceM) {
  const px = distanceM * FIELD.pxPerM;
  world.turkey.x = px;
  world.distanceM = distanceM;
  // The staged clock matches the distance at a plausible running pace,
  // so the end screen's time reads true for the distance covered.
  world.time = distanceM / 30;
  world.camX = Math.max(0, Math.min(world.run.totalPx - FIELD.width, px - 560));
  world.farmer.x = px - 300;
  world.farmer.patrolFrom = px - 520;
  world.farmer.patrolTo = px - 100;
  world.stageAnnounced = -1;
}

// Advance until the turkey is visibly mid-jump over the next fence.
function runToJump(world) {
  for (let i = 0; i < 150; i += 1) {
    const input = autopilot(world);
    const fence = fenceAhead(world.run.fences, world.turkey, 260);
    if (world.turkey.onGround && fence) input.jump = true;
    if (stepWorld(world, input, STEP) & EVENT_OVER) break;
    if (!world.turkey.onGround) {
      for (let j = 0; j < 5; j += 1) stepWorld(world, autopilot(world), STEP);
      break;
    }
  }
}

// Set `world` to the named scene and return the screen to draw over it.
export function stageShot(name, world) {
  resetWorld(world, 1);
  if (name === 'play') {
    runFor(world, 19, true);
    // Finish on a mid-jump frame, and bring the farmer into the frame
    // behind the turkey so the chase reads at a glance.
    runToJump(world);
    world.farmer.x = world.turkey.x - 260;
    world.farmer.state = 'chase';
    world.farmer.facing = 1;
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'kitchen') {
    // Land just before the first oven so the frame holds the turkey, the
    // farmer on its tail and the glowing oven ahead.
    jumpTo(world, 2035);
    runFor(world, 1.2, true);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  if (name === 'escape') {
    jumpTo(world, 2890);
    runFor(world, 8, true);
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  // Default: title over a live farmyard (5 s of the world idling in).
  runFor(world, 5, false);
  return { screen: SCREEN_TITLE };
}

export const SHOT_NAMES = ['start', 'play', 'kitchen', 'escape'];
