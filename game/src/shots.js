// The screenshot scenes behind ?shot=start|turning|dimmed|breathing. Each one plays the
// real rules forward from a fresh world, steered by a gentle autopilot that turns the
// ring toward the nearest unsettled star, so the frame is what a short session really
// looks like and the same seed always gives the same frame.

import { BREATH } from './config.js';
import { PHASE_BREATHING, nestDelta, stepWorld } from './world.js';

const STEP = 1 / 60;
const MAX_STEPS = 60 * 240;

/** Turn toward the nearest unsettled star, gently: full speed far away, easing near. */
function autopilotTurn(world) {
  let bestMote = null;
  let bestDelta = Infinity;
  for (const mote of world.motes) {
    if (mote.settled) continue;
    const delta = Math.abs(nestDelta(world, mote));
    if (delta < bestDelta) {
      bestDelta = delta;
      bestMote = mote;
    }
  }
  if (bestMote === null) return 0;
  return Math.max(-1, Math.min(1, nestDelta(world, bestMote) * 3));
}

function countSettled(world) {
  return world.motes.filter((mote) => mote.settled).length;
}

function stepUntil(world, done) {
  const input = { turn: 0, begin: true, restart: false };
  for (let i = 0; i < MAX_STEPS; i += 1) {
    input.turn = autopilotTurn(world);
    stepWorld(world, STEP, input);
    input.begin = false;
    if (done(world)) return;
  }
}

/**
 * Set `world` to the named scene (start, turning, dimmed or breathing; any other name
 * is start) and return the phase the screenshot shows.
 */
export function stageShot(name, world) {
  if (name === 'turning') {
    stepUntil(world, (w) => countSettled(w) >= 3);
    return 'play';
  }
  if (name === 'dimmed') {
    stepUntil(world, (w) => countSettled(w) >= 7);
    return 'play';
  }
  if (name === 'breathing') {
    const midSecondInhale =
      BREATH.leadInSeconds +
      (BREATH.inhaleSeconds + BREATH.exhaleSeconds) +
      BREATH.inhaleSeconds / 2;
    stepUntil(
      world,
      (w) => w.phase === PHASE_BREATHING && w.breathTime >= midSecondInhale,
    );
    return 'breathing';
  }
  // Start: the title, the ring drifting a few seconds behind it.
  const input = { turn: 0, begin: false, restart: false };
  for (let i = 0; i < 3 / STEP; i += 1) stepWorld(world, STEP, input);
  return 'title';
}
