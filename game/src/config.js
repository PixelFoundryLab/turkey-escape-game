// Tuning and world constants for Giblet's Great Escape.
// One farm, one morning: Maple Hollow Farm, Thanksgiving Day. The turkey Giblet
// runs the farmyard, the barn and the kitchen to reach the forest gate.
export const FIELD = {
  width: 1280,
  height: 720,
  groundY: 608,
  // The run is 3000 m long: farmyard 0-1000, barn 1000-2000, kitchen 2000-3000.
  runLengthM: 3000,
  pxPerM: 11,
};

export const STAGES = [
  { name: 'FARMYARD', label: 'Farmyard', fromM: 0, toM: 1000, sky: ['#f7c873', '#e88f4d'], ground: '#8a5a2b' },
  { name: 'BARN', label: 'Old Barn', fromM: 1000, toM: 2000, sky: ['#d98a4a', '#a35a30'], ground: '#6e4520' },
  { name: 'KITCHEN', label: 'Farmhouse Kitchen', fromM: 2000, toM: 3000, sky: ['#c96f3f', '#7e3b22'], ground: '#5d3a1e' },
];

export const PLAYER = {
  width: 56,
  height: 64,
  runSpeed: 330,
  dashSpeed: 520,
  dashTime: 0.22,
  dashCooldown: 0.9,
  jumpSpeed: 620,
  gravity: 1700,
  coyoteTime: 0.12,
  jumpBuffer: 0.14,
  maxLives: 3,
};

export const FARMER = {
  width: 64,
  height: 96,
  patrolSpeed: 120,
  chaseSpeed: 300,
  searchSpeed: 170,
  sightRange: 420,
  sightHalfAngle: 0.62,
  hearRange: 150,
  catchRange: 46,
  // Hysteresis: start chasing closer than this, give up farther than that.
  chaseEnterM: 380,
  chaseExitM: 520,
  minStateTime: 0.4,
  searchTime: 3.0,
  throwCooldown: 2.6,
  throwWindup: 0.55,
};

export const KNIFE = {
  width: 34,
  height: 10,
  speed: 560,
  gravity: 500,
  damage: 1,
};

export const OVEN = {
  width: 150,
  height: 170,
  heatRange: 130,
  burnPerSecond: 0.55,
  puffPeriod: 3.2,
  puffTime: 0.9,
};

export const PICKUP = {
  cornScore: 10,
  featherScore: 25,
  comboWindow: 4.0,
};

export const STEP = 1 / 60;

export function stageAt(distanceM) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distanceM >= STAGES[i].fromM) return STAGES[i];
  }
  return STAGES[0];
}

export function stageIndexAt(distanceM) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distanceM >= STAGES[i].fromM) return i;
  }
  return 0;
}
