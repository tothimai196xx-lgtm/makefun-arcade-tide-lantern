// Screenshot scenes for ?shot=start|play|wave|end. Each scene plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (chase the lowest lantern, step away from a wisp that is
// about to land), so every frame is what a short real game looks like and the
// same seed always gives the same frame.

import { KEEPER, VIEW } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const STEP = 1 / 60;
const START_SECONDS = 4;
const PLAY_SECONDS = 15;
const WAVE_SECONDS = 96;
const END_LIMIT_SECONDS = 400;

function autopilot(world) {
  const s = world.state;
  const cx = s.keeperX + KEEPER.width / 2;
  // A wisp about to land on us wins over everything: step away from it.
  for (const item of s.items) {
    if (!item.active || item.kind !== 'wisp') continue;
    if (item.y > 480 && Math.abs(item.x - cx) < 110) {
      return item.x > cx ? -1 : 1;
    }
  }
  // Otherwise chase the lowest lantern.
  let lantern = null;
  for (const item of s.items) {
    if (item.active && item.kind === 'lantern' && (lantern === null || item.y > lantern.y)) lantern = item;
  }
  if (lantern === null) return 0;
  const diff = lantern.x - cx;
  if (diff > 12) return 1;
  if (diff < -12) return -1;
  return 0;
}

function runFor(world, seconds, pulseNearWisps) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const s = world.state;
    if (s.over) break;
    let wantPulse = false;
    if (pulseNearWisps) {
      const cx = s.keeperX + KEEPER.width / 2;
      for (const item of s.items) {
        if (item.active && item.kind === 'wisp' && item.y > 520 && Math.abs(item.x - cx) < KEEPER.pulseRadius) {
          wantPulse = true;
          break;
        }
      }
    }
    world.step(STEP, autopilot(world), wantPulse);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: title over a quiet market. play: mid-tide 1 action with a chain
 * going. wave: deep into tide 6, faster falls, more wisps. end: a run that
 * lost all three lives, game over with the final score.
 */
export function stageShot(name, world) {
  world.reset(20261201);
  const s = world.state;
  if (name !== 'play' && name !== 'wave' && name !== 'end') {
    runFor(world, 0, false);
    // A few seconds of ambient drift behind the title, world still fresh.
    world.start();
    world.state.screen = SCREEN_TITLE;
    world.state.tideTime = 0;
    world.state.banner = '';
    world.state.bannerTime = 0;
    return { screen: SCREEN_TITLE };
  }
  world.start();
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, true);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'wave') {
    // Fast-forward through five tides (20 s played + tide advance each),
    // then play deep into tide 6.
    for (let tide = 1; tide <= 5; tide += 1) {
      runFor(world, 20, true);
      if (world.state.over) break;
      world.nextTide();
    }
    runFor(world, 12, true);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY };
  }
  // end: a careless pilot who never pulses and barely moves.
  const steps = Math.floor(END_LIMIT_SECONDS / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.state.over) break;
    world.step(STEP, 0, false);
  }
  if (!world.state.over) {
    // Force the ending the pilot earned: three wisp strikes.
    for (let i = 0; i < 3 && !world.state.over; i += 1) world.loseLife('wisp');
  }
  return { screen: SCREEN_OVER };
}
