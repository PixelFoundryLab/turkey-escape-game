// World: the whole simulation in one place. Holds the turkey, the farmer,
// the hazards, the pickups and the score; step() advances it one fixed
// tick and returns the events that happened (spotted, hit, caught,
// escaped, pickup) for feedback and sound.
import { FIELD, PLAYER, STEP, stageIndexAt } from './config.js';
import { makeTurkey, stepTurkey, startDash } from './turkey.js';
import { makeFarmer, perceiveFarmer, stepFarmer, farmerCaughtTurkey, stunFarmer, FARMER_STATES } from './farmerAI.js';
import { farmerWantsThrow, throwKnife, stepKnives, knifeHitsTurkey } from './knifeThrows.js';
import { stepOven, ovenHeatAt, stepBurn } from './ovenHazards.js';
import { haystackNear, stepHaystacks } from './haystackHide.js';
import { stepPickups } from './cornPickups.js';
import { buildRun, fenceAhead } from './stageProgression.js';
import { addTrauma, hitStop, burstFeathers, burstSparks, popScore, flashBanner, stepFeedback } from './feedback.js';
import { sfxCorn, sfxFeather, sfxHit, sfxSpotted, sfxSizzle, sfxEscape, sfxCaught, sfxWhoosh } from './audioSynth.js';

export const EVENT_OVER = 1;
export const EVENT_ESCAPED = 2;
export const KIND_KNIFE = 'knife';

export function makeWorld(seed) {
  const run = buildRun(seed);
  const turkey = makeTurkey();
  const farmer = makeFarmer(420);
  farmer.y = FIELD.groundY - farmer.height;
  return {
    seed,
    run,
    turkey,
    farmer,
    knives: [],
    time: 0,
    score: 0,
    combo: 0,
    comboUntil: 0,
    lives: PLAYER.maxLives,
    distanceM: 0,
    bestCombo: 0,
    corn: 0,
    feathers: 0,
    over: false,
    escaped: false,
    paused: false,
    stageAnnounced: -1,
    stageBannerUntil: 0,
    camX: 0,
    events: [],
  };
}

export function resetWorld(world, seed) {
  const fresh = makeWorld(seed === undefined ? world.seed : seed);
  Object.assign(world, fresh);
  return world;
}

// One fixed tick. `input` is {axis, jump, hide, dash}. Returns event flags.
export function stepWorld(world, input, dt) {
  const now = world.time + dt;
  world.time = now;
  world.events.length = 0;
  if (world.over || world.paused) return 0;
  const turkey = world.turkey;
  const farmer = world.farmer;

  // Dash on a fresh press.
  if (input.dash) startDash(turkey, now);
  const nearHay = haystackNear(world.run.haystacks, turkey);
  const wantJump = input.jump;
  stepTurkey(turkey, input.axis, now, dt, wantJump, input.hide, nearHay);

  // Fences: a fence blocks the turkey until it jumps over it.
  const fence = fenceAhead(world.run.fences, turkey, 4);
  if (fence && turkey.onGround && turkey.x + turkey.width > fence.x - 2 && turkey.x < fence.x + fence.width) {
    turkey.x = fence.x - turkey.width - 1;
    turkey.vx = 0;
  }

  // Distance + score from running.
  const movedM = Math.max(0, (turkey.x - 120) / FIELD.pxPerM);
  world.distanceM = Math.max(world.distanceM, movedM);
  world.score += dt * 2 * (input.axis !== 0 ? 1 : 0.2);

  // Stage banners.
  const stageIdx = stageIndexAt(world.distanceM);
  if (stageIdx !== world.stageAnnounced) {
    world.stageAnnounced = stageIdx;
    world.stageBannerUntil = now + 2.2;
    world.events.push({ type: 'stage', index: stageIdx });
  }

  // Farmer perception + FSM.
  perceiveFarmer(farmer, turkey, now);
  stepFarmer(farmer, turkey, now, dt, world.events);
  for (const e of world.events) {
    if (e.type === 'spotted') {
      flashBanner('SPOTTED!', '#ff5a3c');
      addTrauma(0.3);
      sfxSpotted();
    }
  }

  // Knife wind-up then throw.
  if (farmerWantsThrow(farmer, turkey, now) && farmer.windupUntil < 0) {
    farmer.windupUntil = now + 0.55;
    sfxWhoosh();
  }
  if (farmer.windupUntil > 0 && now >= farmer.windupUntil) {
    world.knives.push(throwKnife(farmer, turkey, now));
  }
  stepKnives(world.knives, FIELD.groundY, now, dt);

  // Ovens in the kitchen stretch.
  for (const oven of world.run.ovens) {
    stepOven(oven, now, dt);
    const heat = ovenHeatAt(oven, turkey, now);
    if (heat.inside) {
      const burn = stepBurn(turkey, true, dt);
      if (Math.random() < dt * 6) sfxSizzle();
      if (burn >= 1) {
        turkey.burn = 0;
        hurtTurkey(world, turkey.x + turkey.width / 2, turkey.y, 'burn');
      }
    } else {
      stepBurn(turkey, false, dt);
    }
  }

  // Pickups.
  const res = stepPickups(world.run.pickups, turkey, now, dt, { combo: world.combo, comboUntil: world.comboUntil });
  if (res.gained > 0) {
    world.score += res.gained;
    world.combo = res.combo;
    world.comboUntil = res.comboUntil;
    world.bestCombo = Math.max(world.bestCombo, res.combo);
    popScore(turkey.x + turkey.width / 2, turkey.y - 12, `+${res.gained}`, '#fff3c4');
    addTrauma(0.12);
    if (world.combo >= 3) burstSparks(turkey.x + turkey.width / 2, turkey.y, 6, '#ffd54a');
    for (const pk of res.picked) {
      if (pk.kind === 'feather') { world.feathers += 1; sfxFeather(); }
      else { world.corn += 1; sfxCorn(); }
    }
  }
  stepHaystacks(world.run.haystacks, turkey, dt);

  // Knife hits.
  for (let i = world.knives.length - 1; i >= 0; i -= 1) {
    const k = world.knives[i];
    if (!k.stuck && knifeHitsTurkey(k, turkey) && now >= turkey.invulnerableUntil) {
      world.knives.splice(i, 1);
      hurtTurkey(world, k.x, k.y, 'knife');
    }
  }

  // Farmer catches the turkey.
  if (farmerCaughtTurkey(farmer, turkey) && now >= turkey.invulnerableUntil) {
    hurtTurkey(world, turkey.x + turkey.width / 2, turkey.y + 20, 'caught');
    // Shove the turkey away so one catch is not an instant chain.
    turkey.x = Math.max(0, turkey.x - 160);
    turkey.invulnerableUntil = now + 1.6;
    stunFarmer(farmer, now, 0.9);
  }

  // Escape: reach the forest gate at the end of the run.
  if (turkey.x + turkey.width >= world.run.totalPx - 60) {
    world.over = true;
    world.escaped = true;
    world.score += 500;
    flashBanner('ESCAPED!', '#7ed957');
    sfxEscape();
    return EVENT_OVER | EVENT_ESCAPED;
  }

  // Camera follows the turkey, clamped to the run. The turkey sits left of
  // centre so the farmer chasing behind it stays in frame.
  const targetCam = Math.max(0, Math.min(world.run.totalPx - FIELD.width, turkey.x - 560));
  world.camX += (targetCam - world.camX) * Math.min(1, dt * 6);

  stepFeedback(dt);
  return world.over ? EVENT_OVER : 0;
}

function hurtTurkey(world, x, y, cause) {
  const turkey = world.turkey;
  world.lives -= 1;
  turkey.invulnerableUntil = world.time + 1.4;
  burstFeathers(x, y, cause === 'burn' ? 10 : 18, '#8a5a2b');
  addTrauma(cause === 'caught' ? 0.8 : 0.55);
  hitStop(0.09, world.time);
  flashBanner(cause === 'burn' ? 'TOO HOT!' : cause === 'caught' ? 'CAUGHT!' : 'OUCH!', '#ff5a3c');
  sfxHit();
  if (world.lives <= 0) {
    world.over = true;
    world.escaped = false;
    sfxCaught();
  }
}

export function worldSnapshot(world) {
  return {
    score: Math.floor(world.score),
    distanceM: Math.floor(world.distanceM),
    lives: world.lives,
    combo: world.combo,
    corn: world.corn,
    feathers: world.feathers,
    bestCombo: world.bestCombo,
    time: world.time,
    escaped: world.escaped,
    over: world.over,
  };
}
