// Lullock's wiring: the canvas, the loop, the input and the sound, and the two query
// strings the maker uses — ?shot=start|turning|dimmed|breathing stages a screenshot
// scene, ?probe=1 writes the session's numbers into the page for a headless check.

import { PALETTE, VIEW } from './config.js';
import { AudioEngine } from './audio.js';
import { attachInput, createInput } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, progressOf, settledCount, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const world = createWorld(seed);
const input = createInput();
const audio = new AudioEngine();
const { refreshTurn } = attachInput(canvas, world, input, () => audio.ensure());

// A staged scene plays the real rules forward before the first frame is drawn.
const shot = params.get('shot');
if (shot) stageShot(shot, world);

// A probe writes the staged session's numbers into the page, for a headless check.
if (params.get('probe') === '1') {
  const probe = document.createElement('p');
  probe.id = 'probe';
  probe.textContent = JSON.stringify({
    phase: world.phase,
    settled: settledCount(world),
    progress: Number(progressOf(world).toFixed(3)),
    dim: Number(world.dim.toFixed(3)),
    breathTime: Number(world.breathTime.toFixed(2)),
  });
  document.body.appendChild(probe);
}

// A small handle for the maker's own checks; the game never needs it to play.
window.lullock = { world, input, audio };

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
  canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
}
window.addEventListener('resize', resize);
resize();

let lastPhase = null;
let lastSettled = -1;
function announcePhase() {
  const settled = settledCount(world);
  if (world.phase === lastPhase && settled === lastSettled) return;
  lastPhase = world.phase;
  lastSettled = settled;
  if (world.phase === 'title') status.textContent = 'Lullock: a bedtime puzzle. Press any key to begin.';
  else if (world.phase === 'play') status.textContent = `Lullock: ${settledCount(world)} of 8 stars settled.`;
  else if (world.phase === 'breathing') status.textContent = 'Lullock: breathing cue. Breathe in, breathe out.';
  else status.textContent = 'Lullock: sleep well.';
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  refreshTurn();
  const events = stepWorld(world, dt, input);
  input.begin = false;
  input.restart = false;
  for (const event of events) {
    if (event.startsWith('settle:')) {
      audio.chime(settledCount(world) - 1, progressOf(world));
      announcePhase();
    }
  }
  announcePhase();
  audio.update(world);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = PALETTE.skyBottom;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  const offsetX = (canvas.width - VIEW.width * scale) / 2;
  const offsetY = (canvas.height - VIEW.height * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawScene(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
