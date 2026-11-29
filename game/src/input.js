// Keyboard, mouse and wheel, all turning the same slow ring: hold an arrow key or
// A/D, drag around the centre, or roll the wheel a little. Any key or click begins
// the session from the title; R (or a click at rest) begins again.

import { PHASE_PLAY, PHASE_REST, PHASE_TITLE } from './world.js';
import { RING, VIEW } from './config.js';

/** The live input state the world reads each step. */
export function createInput() {
  return {
    // -1 (turn left) .. 1 (turn right), from keys, drag or wheel.
    turn: 0,
    begin: false,
    restart: false,
  };
}

/** The per-frame left/right keys, -1, 0 or 1. */
function keyTurn(keys) {
  const left = keys.has('ArrowLeft') || keys.has('KeyA');
  const right = keys.has('ArrowRight') || keys.has('KeyD');
  if (left && !right) return -1;
  if (right && !left) return 1;
  return 0;
}

/**
 * Wire the canvas and the window to `input` and `world`. `onFirstGesture` runs once,
 * on the first key or pointer gesture, so sound can start with it.
 */
export function attachInput(canvas, world, input, onFirstGesture) {
  const keys = new Set();
  let gestureDone = false;
  let dragging = false;
  let lastPointerAngle = 0;
  let wheelTurn = 0;
  let wheelTimer = 0;

  function firstGesture() {
    if (gestureDone) return;
    gestureDone = true;
    onFirstGesture();
  }

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * VIEW.width - RING.x;
    const y = ((event.clientY - rect.top) / rect.height) * VIEW.height - RING.y;
    return Math.atan2(y, x);
  }

  window.addEventListener('keydown', (event) => {
    firstGesture();
    if (event.repeat) return;
    keys.add(event.code);
    if (world.phase === PHASE_TITLE) input.begin = true;
    if (event.code === 'KeyR') input.restart = true;
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
  });

  canvas.addEventListener('pointerdown', (event) => {
    firstGesture();
    if (world.phase === PHASE_TITLE) {
      input.begin = true;
      return;
    }
    if (world.phase === PHASE_REST) {
      input.restart = true;
      return;
    }
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    lastPointerAngle = angle;
    // A drag turns the ring by hand, but no faster than the keys allow.
    world.ringAngle += Math.max(-0.03, Math.min(0.03, delta));
  });
  canvas.addEventListener('pointerup', () => {
    dragging = false;
  });
  canvas.addEventListener('pointercancel', () => {
    dragging = false;
  });
  canvas.addEventListener('wheel', (event) => {
    firstGesture();
    if (world.phase !== PHASE_PLAY) return;
    event.preventDefault();
    wheelTurn = Math.max(-1, Math.min(1, wheelTurn + event.deltaY / 240));
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      wheelTurn = 0;
    }, 180);
  }, { passive: false });

  /** Refresh `input.turn` from the keys and the wheel; call once a frame. */
  function refreshTurn() {
    input.turn = keyTurn(keys) || wheelTurn;
  }

  return { refreshTurn };
}
