// Farmer Hank's AI: a small FSM with one perception pass per tick.
// States: PATROL (walk the fence line) -> SUSPICIOUS (heard or glimpsed
// something, walk to the last known spot) -> CHASE (sees the turkey, runs
// at it) -> SEARCH (lost the turkey at the last known spot, look around)
// -> STUNNED (tripped over a hay bale, brief). Hysteresis on enter/exit
// ranges and a minimum time in state stop the flicker (game-ai skill).
// Perception writes to a blackboard; decisions read the blackboard only.
import { FARMER } from './config.js';

export const FARMER_STATES = {
  PATROL: 'patrol',
  SUSPICIOUS: 'suspicious',
  CHASE: 'chase',
  SEARCH: 'search',
  STUNNED: 'stunned',
};

export function makeFarmer(x) {
  return {
    x,
    y: 0, // set by world: groundY - height
    width: FARMER.width,
    height: FARMER.height,
    vx: 0,
    facing: -1,
    state: FARMER_STATES.PATROL,
    stateSince: 0,
    stateTime: 0,
    patrolFrom: x - 220,
    patrolTo: x + 220,
    patrolDir: 1,
    // Blackboard written by perceiveFarmer.
    blackboard: { canSee: false, heardAt: null, lastKnown: null, spotted: false },
    throwCooldownUntil: 0,
    windupUntil: -1,
    searchUntil: 0,
    searchCenter: null,
    stunnedUntil: 0,
    alertness: 0,
  };
}

// Perception: cheap checks first (distance, then sight cone), no raycast
// needed in this flat side view; haystacks break sight when the turkey hides.
export function perceiveFarmer(farmer, turkey, now) {
  const bb = farmer.blackboard;
  const dx = (turkey.x + turkey.width / 2) - (farmer.x + farmer.width / 2);
  const dy = (turkey.y + turkey.height / 2) - (farmer.y + farmer.height / 2);
  const dist = Math.hypot(dx, dy);
  const inRange = dist < FARMER.sightRange;
  const inCone = inRange && (dx * farmer.facing > 0 || dist < 90);
  const heard = !turkey.hidden && turkey.onGround && Math.abs(turkey.vx) > 200 && dist < FARMER.hearRange;
  bb.canSee = inRange && inCone && !turkey.hidden;
  if (bb.canSee) {
    bb.lastKnown = { x: turkey.x, y: turkey.y };
    bb.spotted = true;
  }
  if (heard) bb.heardAt = { x: turkey.x, y: turkey.y, at: now };
  return bb;
}

function changeState(farmer, next, now) {
  farmer.state = next;
  farmer.stateSince = now;
  farmer.stateTime = 0;
}

export function stepFarmer(farmer, turkey, now, dt, events) {
  const bb = farmer.blackboard;
  farmer.stateTime += dt;
  const canChange = farmer.stateTime >= FARMER.minStateTime;
  const centre = { x: farmer.x + farmer.width / 2, y: farmer.y + farmer.height / 2 };
  const tCentre = { x: turkey.x + turkey.width / 2, y: turkey.y + turkey.height / 2 };
  const dist = Math.hypot(tCentre.x - centre.x, tCentre.y - centre.y);

  // Stun wears off on its own.
  if (farmer.state === FARMER_STATES.STUNNED) {
    farmer.vx = 0;
    if (now >= farmer.stunnedUntil && canChange) changeState(farmer, FARMER_STATES.SEARCH, now);
    farmer.x += farmer.vx * dt;
    return farmer;
  }

  // Chase the last known position, never the live position once sight is lost.
  if (bb.canSee && canChange && farmer.state !== FARMER_STATES.CHASE && dist < FARMER.chaseEnterM) {
    changeState(farmer, FARMER_STATES.CHASE, now);
    events.push({ type: 'spotted' });
  } else if (farmer.state === FARMER_STATES.CHASE && (!bb.canSee || dist > FARMER.chaseExitM) && canChange) {
    farmer.searchCenter = bb.lastKnown ? { ...bb.lastKnown } : { x: turkey.x, y: turkey.y };
    farmer.searchUntil = now + FARMER.searchTime;
    changeState(farmer, FARMER_STATES.SEARCH, now);
  } else if (farmer.state === FARMER_STATES.PATROL && bb.heardAt && canChange) {
    changeState(farmer, FARMER_STATES.SUSPICIOUS, now);
  } else if (farmer.state === FARMER_STATES.SUSPICIOUS && bb.canSee && canChange) {
    changeState(farmer, FARMER_STATES.CHASE, now);
    events.push({ type: 'spotted' });
  } else if (farmer.state === FARMER_STATES.SEARCH && now >= farmer.searchUntil && canChange) {
    farmer.searchCenter = null;
    changeState(farmer, FARMER_STATES.PATROL, now);
  }

  // Steering per state.
  let targetX = null;
  let speed = 0;
  if (farmer.state === FARMER_STATES.PATROL) {
    targetX = farmer.patrolDir > 0 ? farmer.patrolTo : farmer.patrolFrom;
    speed = FARMER.patrolSpeed;
    if (Math.abs(farmer.x - targetX) < 12) farmer.patrolDir *= -1;
  } else if (farmer.state === FARMER_STATES.SUSPICIOUS) {
    targetX = bb.heardAt ? bb.heardAt.x : farmer.x;
    speed = FARMER.searchSpeed;
    if (Math.abs(farmer.x - targetX) < 20) {
      farmer.searchCenter = { x: targetX, y: turkey.y };
      farmer.searchUntil = now + FARMER.searchTime;
      changeState(farmer, FARMER_STATES.SEARCH, now);
    }
  } else if (farmer.state === FARMER_STATES.CHASE) {
    targetX = bb.lastKnown ? bb.lastKnown.x : turkey.x;
    speed = FARMER.chaseSpeed;
  } else if (farmer.state === FARMER_STATES.SEARCH) {
    targetX = farmer.searchCenter ? farmer.searchCenter.x : farmer.x;
    speed = FARMER.searchSpeed;
    farmer.facing = Math.sin(now * 1.4) > 0 ? 1 : -1;
  }

  if (targetX !== null) {
    const dir = targetX > farmer.x + farmer.width / 2 ? 1 : -1;
    farmer.facing = dir;
    farmer.vx = dir * speed;
    farmer.x += farmer.vx * dt;
  } else {
    farmer.vx = 0;
  }
  return farmer;
}

export function stunFarmer(farmer, now, seconds) {
  farmer.stunnedUntil = now + seconds;
  changeState(farmer, FARMER_STATES.STUNNED, now);
}

export function farmerCaughtTurkey(farmer, turkey) {
  const dx = Math.abs((turkey.x + turkey.width / 2) - (farmer.x + farmer.width / 2));
  const dy = Math.abs((turkey.y + turkey.height / 2) - (farmer.y + farmer.height / 2));
  return dx < FARMER.catchRange && dy < 70 && !turkey.hidden;
}
