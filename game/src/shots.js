// The screenshot scenes behind ?shot=start|play|hide|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (jump the fences and pumpkins, slide under the swinging knives, duck
// into a haystack when the farmer gets too close), so the frame is what a real game
// really looks like and the same seed always gives the same frame.
import { STEP, TURKEY } from './config.js';
import { EVENT_OVER, EVENT_HIDE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 45;
const END_LIMIT_SECONDS = 300;
const HIDE_LIMIT_SECONDS = 150;
const SAMPLE = STEP;

/** The autopilot's one decision per step: jump, slide, or keep running.
 * Reaction ranges scale with the world's speed, so the timing stays the same
 * in every stage: jump late enough that the jump still covers the hazard's
 * whole width as it passes under the turkey. */
function autopilot(world, hideBelow = 170) {
  const { state, nextHazard, nextHaystack } = world;
  const turkey = state.turkey;
  if (turkey.hidden || !turkey.grounded) return { jump: false, slide: false };
  const jumpRange = state.speed * 0.38;
  const slideRange = state.speed * 0.3;

  const hazard = nextHazard();
  if (hazard) {
    const gap = hazard.x - (TURKEY.x + TURKEY.width);
    if (gap < 0) {
      // Already passing under: stay put, it is gone in a step or two.
    } else if (hazard.kind === 'knife') {
      if (gap < slideRange) return { jump: false, slide: true };
    } else if (gap < jumpRange) {
      return { jump: true, slide: false };
    }
  }
  // Duck into the next haystack when the farmer is closing in.
  const hay = nextHaystack();
  if (hay && state.gap < hideBelow) {
    const overlap = TURKEY.x + TURKEY.width > hay.x + 10 && TURKEY.x < hay.x + hay.w - 10;
    if (overlap) return { jump: false, slide: true };
  }
  return { jump: false, slide: false };
}

/**
 * Set `world` to the named scene (start, play, hide or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'hide' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) world.step(STEP, { jump: false, slide: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'hide') {
    // The hide pilot ducks into the first haystack it meets, whatever the gap,
    // so the frame always catches the farmer running past.
    for (let i = 0; i < HIDE_LIMIT_SECONDS / STEP; i += 1) {
      const events = world.step(STEP, autopilot(world, Infinity), false);
      if (events & EVENT_HIDE) {
        // Let the farmer close on the haystack, then freeze the frame while
        // the stack is still centre-screen.
        for (let j = 0; j < 0.35 / STEP; j += 1) world.step(STEP, { jump: false, slide: false }, false);
        return { screen: SCREEN_PLAY, best: Math.floor(world.state.score) };
      }
      if (events & EVENT_OVER) break;
    }
    return { screen: SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = world.step(STEP, autopilot(world), false);
    if (events & EVENT_OVER) break;
  }
  const over = world.state.outcome !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
}
