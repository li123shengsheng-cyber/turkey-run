// Keyboard, mouse and touch input, reduced to the game's five actions.
// Jump, slide/hide, pause, mute and confirm. A held key repeats nothing: each
// press is one action, taken once by the loop.

export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_CONFIRM = 16;

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const SLIDE_KEYS = new Set(['ArrowDown', 'KeyS']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const MUTE_KEYS = new Set(['KeyM']);
const CONFIRM_KEYS = new Set(['Enter', 'Space']);

export function createInput(canvas) {
  let held = 0;
  let queued = 0;
  let slideHeld = false;

  function press(action) {
    queued |= action;
    held |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    if (JUMP_KEYS.has(event.code)) {
      event.preventDefault();
      press(ACTION_JUMP | ACTION_CONFIRM);
    } else if (SLIDE_KEYS.has(event.code)) {
      event.preventDefault();
      slideHeld = true;
      press(ACTION_SLIDE);
    } else if (PAUSE_KEYS.has(event.code)) {
      press(ACTION_PAUSE);
    } else if (MUTE_KEYS.has(event.code)) {
      press(ACTION_MUTE);
    } else if (CONFIRM_KEYS.has(event.code)) {
      press(ACTION_CONFIRM);
    }
  }

  function onKeyUp(event) {
    if (SLIDE_KEYS.has(event.code)) slideHeld = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** Actions pressed since the last take, then cleared. */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    /** True while the slide key is held down. */
    slideHeld() {
      return slideHeld;
    },
  };
}
