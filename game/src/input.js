// Keyboard and mouse input: one frame of intent at a time. Space / W / ArrowUp (or a
// click on the upper half) jumps; S / ArrowDown (or a click on the lower half)
// slides; Space or a click confirms on the title and end screens; P pauses; M mutes.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;

export function createInput(canvas) {
  let held = 0;
  let pressed = 0;
  let sliding = false;

  function press(action) {
    held |= action;
    pressed |= action;
  }

  function release(action) {
    held &= ~action;
    if (action === ACTION_SLIDE) sliding = false;
  }

  function keyAction(code) {
    // Space both jumps in play and confirms on the menus, so the title screen's
    // "press Space to run" is true for the keyboard as well as the mouse.
    if (code === 'Space') return ACTION_JUMP | ACTION_CONFIRM;
    if (code === 'KeyW' || code === 'ArrowUp') return ACTION_JUMP;
    if (code === 'KeyS' || code === 'ArrowDown') return ACTION_SLIDE;
    if (code === 'KeyP' || code === 'Escape') return ACTION_PAUSE;
    if (code === 'KeyM') return ACTION_MUTE;
    if (code === 'Enter') return ACTION_CONFIRM;
    return 0;
  }

  window.addEventListener('keydown', (event) => {
    const action = keyAction(event.code);
    if (!action) return;
    if (event.repeat) {
      if (action === ACTION_SLIDE) sliding = true;
      return;
    }
    event.preventDefault();
    if (action === ACTION_SLIDE) sliding = true;
    press(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = keyAction(event.code);
    if (action) release(action);
  });
  window.addEventListener('blur', () => {
    held = 0;
    sliding = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const y = (event.clientY - rect.top) / rect.height;
    if (y < 0.5) press(ACTION_JUMP | ACTION_CONFIRM);
    else {
      sliding = true;
      press(ACTION_SLIDE | ACTION_CONFIRM);
    }
  });
  canvas.addEventListener('pointerup', () => release(ACTION_SLIDE));
  canvas.addEventListener('pointercancel', () => release(ACTION_SLIDE));

  return {
    // The held slide state plus this frame's presses, then the presses are spent.
    takeActions() {
      const actions = pressed | (sliding ? ACTION_SLIDE : 0) | (held & ACTION_SLIDE ? ACTION_SLIDE : 0);
      pressed = 0;
      return actions;
    },
  };
}
