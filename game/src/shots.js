// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (jump what must be jumped, slide under what hangs low), so the frame is
// what a short game really looks like and the same seed always gives the same frame.
import { FIELD, RUN, STEP, TURKEY } from './config.js';
import { EVENT_OVER, EVENT_ESCAPED } from './world.js';
import { SCREEN_OVER, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 14;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** The nearest hazard ahead of the turkey, if any. */
function nearestHazard(state) {
  let best = null;
  for (const o of state.obstacles) {
    if (o.x + o.w < TURKEY.x) continue;
    if (!best || o.x < best.x) best = o;
  }
  return best;
}

/**
 * The autopilot: jump what must be jumped, slide under what hangs low.
 * Jump timing: the jump's airtime carries the turkey `travel` px, so it jumps
 * when the gap to the hazard is `travel - width - turkey - margin`: late enough
 * to still be airborne past the hazard's far edge, early enough to be high
 * over it. `horizon` scales the whole reaction: a wide horizon plays well,
 * a narrow one gets caught — as a hurried player is.
 */
function autopilot(state, horizon) {
  const o = nearestHazard(state);
  if (!o) return 0;
  const gapPx = o.x - (TURKEY.x + TURKEY.width);
  if (o.need === 'slide') {
    // Keep sliding while any part of the hazard is overhead, even once its
    // front edge has passed the turkey: standing up early is what gets hit.
    if (o.x < TURKEY.x + TURKEY.width && o.x + o.w > TURKEY.x) return 2;
    if (gapPx < -20) return 0;
    if (gapPx <= state.speed * 0.5 * horizon) return 2;
    return 0;
  }
  if (gapPx < -20) return 0;
  const airtime = (2 * TURKEY.jumpVelocity) / 2600;
  const travel = state.speed * airtime;
  const jumpAt = Math.max(30, (travel - o.w - TURKEY.width - 16) * horizon);
  if (gapPx <= jumpAt && state.turkey.y === 0) return 1;
  return 0;
}

/** Run the world forward with the autopilot until the seconds run out or it ends. */
function runForward(world, seconds, horizon) {
  for (let index = 0; index < seconds / STEP; index += 1) {
    const events = world.step(STEP, autopilot(world.state, horizon), false);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. start: title over the farmyard. play: a mid-run farmyard.
 * kitchen: the kitchen stage, ovens lit. end: caught by the farmer.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'kitchen') {
    // Start the run at the kitchen door, then play it forward into the ovens.
    world.state.distance = 950;
    world.state.nextSpawnAt = 962;
    runForward(world, KITCHEN_SECONDS, 0.55);
    return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    runForward(world, END_LIMIT_SECONDS, 0.1);
    return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_OVER, best: world.state.score };
  }
  runForward(world, PLAY_SECONDS, 0.55);
  return { screen: world.state.escaped ? SCREEN_ESCAPED : SCREEN_PLAY, best: world.state.score };
}
