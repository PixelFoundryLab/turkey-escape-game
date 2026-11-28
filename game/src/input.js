// Keyboard + mouse input with jump buffering and coyote time support.
// Keys: Left/Right or A/D to run, Space/W/Up to jump, Down/S to hide in a
// haystack, Shift to dash, Enter to start, R to restart, P to pause, M to mute.
export const INPUT = {
  left: false,
  right: false,
  down: false,
  dash: false,
  jumpPressed: false,
  jumpBufferUntil: -1,
  anyPressed: false,
};

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'down',
  KeyS: 'down',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
};

export function attachInput(windowObj, onAction) {
  const down = (event) => {
    if (event.repeat) return;
    INPUT.anyPressed = true;
    const mapped = KEYMAP[event.code];
    if (mapped) {
      INPUT[mapped] = true;
      event.preventDefault();
    }
    if (event.code === 'Space' || event.code === 'KeyW' || event.code === 'ArrowUp') {
      INPUT.jumpPressed = true;
      event.preventDefault();
    }
    if (onAction) onAction(event.code);
  };
  const up = (event) => {
    const mapped = KEYMAP[event.code];
    if (mapped) INPUT[mapped] = false;
  };
  windowObj.addEventListener('keydown', down);
  windowObj.addEventListener('keyup', up);
  windowObj.addEventListener('blur', () => {
    INPUT.left = false;
    INPUT.right = false;
    INPUT.down = false;
    INPUT.dash = false;
  });
  return () => {
    windowObj.removeEventListener('keydown', down);
    windowObj.removeEventListener('keyup', up);
  };
}

// Returns -1, 0 or 1 from the current held keys.
export function moveAxis() {
  return (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
}

export function consumeJump(now) {
  if (INPUT.jumpPressed) {
    INPUT.jumpPressed = false;
    INPUT.jumpBufferUntil = now + 0.14;
    return true;
  }
  return false;
}

export function jumpBuffered(now) {
  return now <= INPUT.jumpBufferUntil;
}

export function clearJumpBuffer() {
  INPUT.jumpBufferUntil = -1;
}
