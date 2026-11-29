// The puzzle itself: a ring of eight nests, eight stars adrift around it, and the slow
// dimming that follows each star home. No score, no timer, no fail state — the world
// only turns, settles, dims and, at the end, breathes. Pure state: it knows nothing
// about the canvas or the speakers.

import { BREATH, DIM, PALETTE, RING, VIEW } from './config.js';
import { mulberry32, range, shuffle, wrapAngle } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATHING = 'breathing';
export const PHASE_REST = 'rest';

const TWO_PI = Math.PI * 2;
const NEST_STEP = TWO_PI / RING.nests;

/** The ring angle a nest sits at, in world space. */
export function nestAngle(world, index) {
  return world.ringAngle + index * NEST_STEP;
}

/** The signed turn still needed to bring a nest onto its star. */
export function nestDelta(world, mote) {
  return wrapAngle(mote.angle - nestAngle(world, mote.nest));
}

/** A fresh world: stars dealt from the seed, the room still bright. */
export function createWorld(seed) {
  const random = mulberry32(seed);
  const world = {
    seed,
    phase: PHASE_TITLE,
    phaseTime: 0,
    time: 0,
    ringAngle: 0,
    ringSpeed: 0,
    dim: DIM.start,
    breathTime: 0,
    motes: [],
    stars: [],
  };
  dealMotes(world, random);
  dealStars(world, random);
  return world;
}

/** Put the world back at its start, dealing the same stars again. */
export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  world.phase = fresh.phase;
  world.phaseTime = fresh.phaseTime;
  world.time = fresh.time;
  world.ringAngle = fresh.ringAngle;
  world.ringSpeed = fresh.ringSpeed;
  world.dim = fresh.dim;
  world.breathTime = fresh.breathTime;
  world.motes = fresh.motes;
  world.stars = fresh.stars;
}

/** Each star is dealt an angle well away from its nest, and away from other stars. */
function dealMotes(world, random) {
  const offsets = [];
  for (let i = 0; i < RING.nests; i += 1) {
    let offset = range(random, 0.9, TWO_PI - 0.9);
    let tries = 0;
    while (
      tries < 200 &&
      offsets.some((other) => Math.abs(wrapAngle(offset - other)) < 0.4)
    ) {
      offset = range(random, 0.9, TWO_PI - 0.9);
      tries += 1;
    }
    offsets.push(offset);
  }
  const order = shuffle(random, [...Array(RING.nests).keys()]);
  world.motes = order.map((nest, i) => ({
    nest,
    angle: nest * NEST_STEP + offsets[i],
    settled: false,
    settleAnim: 0,
    bobPhase: range(random, 0, TWO_PI),
    hue: PALETTE.nestHues[nest],
  }));
}

/** The quiet field of background stars the room dims over. */
function dealStars(world, random) {
  for (let i = 0; i < 80; i += 1) {
    world.stars.push({
      x: range(random, 0, VIEW.width),
      y: range(random, 0, VIEW.height),
      radius: range(random, 0.6, 1.9),
      alpha: range(random, 0.1, 0.45),
      twinkle: range(random, 0.2, 0.6),
      twinklePhase: range(random, 0, TWO_PI),
    });
  }
}

/** How many stars are home, out of the ring's nests. */
export function settledCount(world) {
  let count = 0;
  for (const mote of world.motes) if (mote.settled) count += 1;
  return count;
}

/** The share of the session done, 0 at the first turn and 1 at the last star. */
export function progressOf(world) {
  return settledCount(world) / RING.nests;
}

/** The unsettled star whose nest is closest to it, for the hint glow. */
export function nearestMote(world) {
  let best = null;
  let bestDelta = Infinity;
  for (const mote of world.motes) {
    if (mote.settled) continue;
    const delta = Math.abs(nestDelta(world, mote));
    if (delta < bestDelta) {
      bestDelta = delta;
      best = mote;
    }
  }
  return best;
}

/**
 * Where the breathing cue is: the hush before the first breath, an inhale or an
 * exhale, how far through it (0 to 1), and which round of three it is.
 */
export function breathState(world) {
  const cycle = BREATH.inhaleSeconds + BREATH.exhaleSeconds;
  const t = world.breathTime - BREATH.leadInSeconds;
  if (t < 0) return { stage: 'lead', scale: 0, round: 1, text: 'the stars are resting' };
  const round = Math.min(BREATH.rounds, Math.floor(t / cycle) + 1);
  const inCycle = t % cycle;
  if (inCycle < BREATH.inhaleSeconds) {
    return {
      stage: 'inhale',
      scale: easeInOut(inCycle / BREATH.inhaleSeconds),
      round,
      text: 'breathe in',
    };
  }
  return {
    stage: 'exhale',
    scale: 1 - easeInOut((inCycle - BREATH.inhaleSeconds) / BREATH.exhaleSeconds),
    round,
    text: 'breathe out',
  };
}

function easeInOut(t) {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped * clamped * (3 - 2 * clamped);
}

/**
 * One step of the world. `input` is { turn: -1..1, begin: bool, restart: bool }.
 * Returns the events of this step: 'settle:<nest>' when a star comes home,
 * 'breathing' when the last one does, 'rest' when the breathing cue is done.
 */
export function stepWorld(world, dt, input) {
  const events = [];
  world.time += dt;

  if (input.restart) {
    resetWorld(world);
    return events;
  }

  if (world.phase === PHASE_TITLE) {
    // The ring drifts on its own, barely, behind the title.
    world.ringAngle += 0.02 * dt;
    if (input.begin) {
      world.phase = PHASE_PLAY;
      world.phaseTime = world.time;
    }
    return events;
  }

  if (world.phase === PHASE_PLAY) {
    const wanted = input.turn * RING.maxTurnSpeed;
    world.ringSpeed += (wanted - world.ringSpeed) * Math.min(1, RING.turnEase * dt);
    world.ringAngle += world.ringSpeed * dt;
    for (const mote of world.motes) {
      if (mote.settled) {
        mote.settleAnim = Math.min(1, mote.settleAnim + dt / 0.9);
        continue;
      }
      if (Math.abs(nestDelta(world, mote)) < RING.settleTolerance) {
        mote.settled = true;
        mote.settleAnim = 0;
        events.push(`settle:${mote.nest}`);
      }
    }
    if (settledCount(world) === RING.nests) {
      world.phase = PHASE_BREATHING;
      world.phaseTime = world.time;
      world.breathTime = 0;
      events.push('breathing');
    }
  } else if (world.phase === PHASE_BREATHING) {
    world.breathTime += dt;
    const total = BREATH.leadInSeconds + BREATH.rounds * (BREATH.inhaleSeconds + BREATH.exhaleSeconds);
    if (world.breathTime >= total) {
      world.phase = PHASE_REST;
      world.phaseTime = world.time;
      events.push('rest');
    }
  }

  // The light eases toward where the settled stars have brought it, never jumping.
  const target = DIM.start + (DIM.end - DIM.start) * progressOf(world);
  world.dim += (target - world.dim) * Math.min(1, DIM.ease * dt);
  return events;
}
