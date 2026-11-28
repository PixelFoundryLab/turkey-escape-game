// Game feel: trauma-based screen shake, hit-stop, squash & stretch pops,
// feather particles and floating score text. Visual only: shake moves the
// camera, hit-stop scales time, neither moves a body (game-feel skill).
export const FEEDBACK = {
  trauma: 0,
  hitStopUntil: -1,
  hitStopScale: 1,
  shakeT: 0,
  particles: [],
  pops: [],
  flashes: [],
};

export function addTrauma(amount) {
  FEEDBACK.trauma = Math.min(1, FEEDBACK.trauma + amount);
}

export function hitStop(duration, now) {
  FEEDBACK.hitStopUntil = now + duration;
}

export function timeScale(now) {
  return now < FEEDBACK.hitStopUntil ? 0.12 : 1;
}

export function shakeOffset(now, realDt) {
  if (FEEDBACK.trauma <= 0) return { x: 0, y: 0 };
  FEEDBACK.trauma = Math.max(0, FEEDBACK.trauma - 1.3 * realDt);
  const shake = FEEDBACK.trauma * FEEDBACK.trauma;
  FEEDBACK.shakeT += realDt * 30;
  return {
    x: 12 * shake * Math.sin(FEEDBACK.shakeT * 1.7),
    y: 8 * shake * Math.sin(FEEDBACK.shakeT * 2.3),
  };
}

export function burstFeathers(x, y, count, color) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * 180;
    FEEDBACK.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.7 + Math.random() * 0.4,
      age: 0,
      size: 4 + Math.random() * 6,
      color: color || '#8a5a2b',
      spin: (Math.random() - 0.5) * 10,
    });
  }
}

export function burstSparks(x, y, count, color) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 120 + Math.random() * 220;
    FEEDBACK.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.25 + Math.random() * 0.25,
      age: 0,
      size: 2 + Math.random() * 3,
      color: color || '#ffb347',
      spin: 0,
    });
  }
}

export function popScore(x, y, text, color) {
  FEEDBACK.pops.push({ x, y, text, color: color || '#fff3c4', age: 0, life: 0.9 });
}

export function flashBanner(text, color) {
  FEEDBACK.flashes.push({ text, color: color || '#ff5a3c', age: 0, life: 1.1 });
}

export function stepFeedback(dt) {
  for (let i = FEEDBACK.particles.length - 1; i >= 0; i -= 1) {
    const p = FEEDBACK.particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    if (p.age >= p.life) FEEDBACK.particles.splice(i, 1);
  }
  for (let i = FEEDBACK.pops.length - 1; i >= 0; i -= 1) {
    const p = FEEDBACK.pops[i];
    p.age += dt;
    p.y -= 42 * dt;
    if (p.age >= p.life) FEEDBACK.pops.splice(i, 1);
  }
  for (let i = FEEDBACK.flashes.length - 1; i >= 0; i -= 1) {
    const f = FEEDBACK.flashes[i];
    f.age += dt;
    if (f.age >= f.life) FEEDBACK.flashes.splice(i, 1);
  }
}

export function resetFeedback() {
  FEEDBACK.trauma = 0;
  FEEDBACK.hitStopUntil = -1;
  FEEDBACK.particles.length = 0;
  FEEDBACK.pops.length = 0;
  FEEDBACK.flashes.length = 0;
}
