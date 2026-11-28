// Haystacks: the turkey's hiding spots. Hold Down inside one and the
// farmer's sight breaks; he walks to the last known spot and searches.
// Hiding is slow (the turkey must stand still) and the farmer searches
// the stack if he saw the turkey dive in.
export function makeHaystack(x, groundY) {
  return { x, y: groundY - 86, width: 120, height: 86, rustle: 0 };
}

export function haystackNear(haystacks, turkey) {
  const cx = turkey.x + turkey.width / 2;
  for (const h of haystacks) {
    if (cx > h.x - 10 && cx < h.x + h.width + 10) return h;
  }
  return null;
}

export function stepHaystacks(haystacks, turkey, dt) {
  for (const h of haystacks) {
    const target = turkey.hidden && turkey.hidingIn === h ? 1 : 0;
    h.rustle += (target - h.rustle) * Math.min(1, dt * 6);
  }
  return haystacks;
}
