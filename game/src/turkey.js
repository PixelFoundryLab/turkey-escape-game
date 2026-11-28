// Giblet the turkey: run, jump (coyote time + jump buffer), dash, hide.
// Squash & stretch on jump and landing; a squash value the renderer reads.
import { FIELD, PLAYER } from './config.js';

export function makeTurkey() {
  return {
    x: 120,
    y: FIELD.groundY - PLAYER.height,
    vx: 0,
    vy: 0,
    width: PLAYER.width,
    height: PLAYER.height,
    facing: 1,
    onGround: true,
    coyoteUntil: -1,
    dashUntil: -1,
    dashCooldownUntil: -1,
    hidden: false,
    hidingIn: null,
    squash: 0,
    stretch: 0,
    runCycle: 0,
    invulnerableUntil: -1,
    burn: 0,
  };
}

export function stepTurkey(turkey, axis, now, dt, wantJump, wantHide, nearHaystack) {
  // Horizontal run / dash.
  const dashing = now < turkey.dashUntil;
  const speed = dashing ? PLAYER.dashSpeed : PLAYER.runSpeed;
  turkey.vx = axis * speed;
  if (axis !== 0) {
    turkey.facing = axis;
    turkey.runCycle += dt * (dashing ? 22 : 14);
  }
  turkey.x += turkey.vx * dt;
  turkey.x = Math.max(0, Math.min(FIELD.runLengthM * FIELD.pxPerM - turkey.width, turkey.x));

  // Jump: buffered press + coyote time, with a stretch pop.
  if (wantJump && (turkey.onGround || now <= turkey.coyoteUntil)) {
    turkey.vy = -PLAYER.jumpSpeed;
    turkey.onGround = false;
    turkey.coyoteUntil = -1;
    turkey.stretch = 1;
    turkey.hidden = false;
    turkey.hidingIn = null;
  }
  turkey.vy += PLAYER.gravity * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= FIELD.groundY - turkey.height) {
    if (!turkey.onGround && turkey.vy > 300) turkey.squash = 1;
    turkey.y = FIELD.groundY - turkey.height;
    turkey.vy = 0;
    if (!turkey.onGround) turkey.coyoteUntil = now + PLAYER.coyoteTime;
    turkey.onGround = true;
  } else {
    turkey.onGround = false;
  }

  // Hide: hold Down inside a haystack's radius while on the ground.
  if (wantHide && turkey.onGround && nearHaystack) {
    turkey.hidden = true;
    turkey.hidingIn = nearHaystack;
    turkey.vx = 0;
  } else if (!wantHide || !nearHaystack) {
    turkey.hidden = false;
    turkey.hidingIn = null;
  }

  turkey.squash = Math.max(0, turkey.squash - dt * 5);
  turkey.stretch = Math.max(0, turkey.stretch - dt * 5);
  return turkey;
}

export function startDash(turkey, now) {
  if (now < turkey.dashCooldownUntil || now < turkey.dashUntil) return false;
  turkey.dashUntil = now + PLAYER.dashTime;
  turkey.dashCooldownUntil = now + PLAYER.dashCooldown;
  return true;
}

export function turkeyCenter(turkey) {
  return { x: turkey.x + turkey.width / 2, y: turkey.y + turkey.height / 2 };
}

export function turkeyHead(turkey) {
  return { x: turkey.x + turkey.width / 2, y: turkey.y + 10 };
}
