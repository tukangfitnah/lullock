// Every pixel of Lullock, drawn in code: the night sky, the ring of nests, the drifting
// stars, the dimming room and the words of each screen. Nothing is loaded from a file.

import { BREATH, PALETTE, RING, VIEW } from './config.js';
import {
  PHASE_BREATHING,
  PHASE_PLAY,
  PHASE_REST,
  PHASE_TITLE,
  breathState,
  nestAngle,
  nestDelta,
  nearestMote,
  progressOf,
  settledCount,
} from './world.js';

const TITLE_FONT = "76px Georgia, 'Times New Roman', serif";
const BIG_FONT = "54px Georgia, 'Times New Roman', serif";
const BREATH_FONT = "44px Georgia, 'Times New Roman', serif";
const BODY_FONT = "20px system-ui, -apple-system, 'Segoe UI', sans-serif";
const SMALL_FONT = "16px system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Draw the whole scene for the world's current phase. */
export function drawScene(ctx, world) {
  drawSky(ctx, world);
  drawStars(ctx, world);
  drawMoon(ctx, world);
  drawRing(ctx, world);
  drawMotes(ctx, world);
  drawCentre(ctx, world);
  drawDim(ctx, world);
  if (world.phase === PHASE_TITLE) drawTitle(ctx, world);
  else if (world.phase === PHASE_PLAY) drawPlayHint(ctx, world);
  else if (world.phase === PHASE_BREATHING) drawBreathing(ctx, world);
  else if (world.phase === PHASE_REST) drawRest(ctx, world);
}

function drawSky(ctx, world) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawStars(ctx, world) {
  for (const star of world.stars) {
    const twinkle = 0.6 + 0.4 * Math.sin(world.time * star.twinkle + star.twinklePhase);
    ctx.globalAlpha = star.alpha * twinkle * (1 - world.dim * 0.7);
    ctx.fillStyle = PALETTE.centre;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, world) {
  const glow = ctx.createRadialGradient(1010, 140, 10, 1010, 140, 170);
  glow.addColorStop(0, hexWithAlpha(PALETTE.moon, 0.14 * (1 - world.dim)));
  glow.addColorStop(1, hexWithAlpha(PALETTE.moon, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(820, -50, 380, 380);
  ctx.globalAlpha = 0.55 * (1 - world.dim * 0.8);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1010, 140, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawRing(ctx, world) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = hexWithAlpha(PALETTE.ring, 0.22);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, RING.radius + 18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = hexWithAlpha(PALETTE.ring, 0.32);
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, RING.radius, 0, Math.PI * 2);
  ctx.stroke();

  const nearest = world.phase === PHASE_PLAY ? nearestMote(world) : null;
  for (let i = 0; i < RING.nests; i += 1) {
    const angle = nestAngle(world, i);
    const hue = PALETTE.nestHues[i];
    const settled = world.motes.some((mote) => mote.nest === i && mote.settled);
    let alpha = 0.26;
    if (settled) alpha = 0.85;
    else if (nearest !== null && nearest.nest === i && Math.abs(nestDelta(world, nearest)) < RING.hintTolerance) alpha = 0.6;
    ctx.strokeStyle = `hsla(${hue}, 55%, 74%, ${alpha})`;
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.arc(RING.x, RING.y, RING.radius, angle - 0.22, angle + 0.22);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

function drawMotes(ctx, world) {
  for (const mote of world.motes) {
    const angle = mote.settled
      ? nestAngle(world, mote.nest)
      : mote.angle + Math.sin(world.time * 0.35 + mote.bobPhase) * 0.012;
    const radius = RING.radius + Math.sin(world.time * 0.5 + mote.bobPhase) * 3;
    const x = RING.x + Math.cos(angle) * radius;
    const y = RING.y + Math.sin(angle) * radius;
    const glowRadius = mote.settled ? 30 + mote.settleAnim * 6 : 26;
    const glow = ctx.createRadialGradient(x, y, 1, x, y, glowRadius);
    glow.addColorStop(0, `hsla(${mote.hue}, 75%, 80%, 0.55)`);
    glow.addColorStop(1, `hsla(${mote.hue}, 75%, 80%, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `hsla(${mote.hue}, 75%, 84%, 0.95)`;
    ctx.beginPath();
    ctx.arc(x, y, mote.settled ? 8.5 : 7, 0, Math.PI * 2);
    ctx.fill();
    if (mote.settled) {
      ctx.strokeStyle = `hsla(${mote.hue}, 70%, 85%, ${0.7 * mote.settleAnim})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 14 + mote.settleAnim * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawCentre(ctx, world) {
  const pulse = 1 + 0.03 * Math.sin((world.time * Math.PI * 2) / 6);
  const glow = ctx.createRadialGradient(RING.x, RING.y, 4, RING.x, RING.y, 54 * pulse);
  glow.addColorStop(0, hexWithAlpha(PALETTE.centre, 0.2));
  glow.addColorStop(1, hexWithAlpha(PALETTE.centre, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, 54 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hexWithAlpha(PALETTE.centre, 0.5);
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, 7, 0, Math.PI * 2);
  ctx.fill();
}

/** The dimming veil: it darkens the room, never the words drawn after it. */
function drawDim(ctx, world) {
  ctx.fillStyle = `rgba(8, 10, 24, ${world.dim})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawTitle(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = TITLE_FONT;
  ctx.fillText('Lullock', VIEW.width / 2, 112);
  ctx.fillStyle = PALETTE.softText;
  ctx.font = BODY_FONT;
  ctx.fillText('a bedtime puzzle that dims you to sleep', VIEW.width / 2, 150);
  ctx.fillStyle = PALETTE.softText;
  ctx.font = SMALL_FONT;
  ctx.fillText('Turn the ring. Settle each star into its nest.', VIEW.width / 2, 730);
  ctx.fillText('As the stars settle, the light fades and the sound softens.', VIEW.width / 2, 754);
  ctx.fillText('When the last star rests, breathe with the circle — then sleep.', VIEW.width / 2, 778);
  const pulse = 0.55 + 0.35 * Math.sin(world.time * 1.6);
  ctx.fillStyle = hexWithAlpha(PALETTE.cream, pulse);
  ctx.font = BODY_FONT;
  ctx.fillText('click or press any key to begin', VIEW.width / 2, 700);
  ctx.fillStyle = hexWithAlpha(PALETTE.faintText, 0.8);
  ctx.font = SMALL_FONT;
  ctx.fillText('sound on, softly · no score · no timer', VIEW.width / 2, 52);
}

function drawPlayHint(ctx, world) {
  const sincePlay = world.time - world.phaseTime;
  if (sincePlay > 7) return;
  ctx.globalAlpha = Math.min(1, Math.max(0, 3.5 - sincePlay / 2));
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.softText;
  ctx.font = SMALL_FONT;
  ctx.fillText('← → or drag to turn the ring · settle each star into its nest', VIEW.width / 2, 730);
  ctx.globalAlpha = 1;
}

function drawBreathing(ctx, world) {
  const breath = breathState(world);
  const radius = 70 + 85 * breath.scale;
  const glow = ctx.createRadialGradient(RING.x, RING.y, 10, RING.x, RING.y, radius + 40);
  glow.addColorStop(0, hexWithAlpha(PALETTE.cream, 0.1 + 0.08 * breath.scale));
  glow.addColorStop(1, hexWithAlpha(PALETTE.cream, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, radius + 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexWithAlpha(PALETTE.cream, 0.55);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = BREATH_FONT;
  ctx.fillText(breath.text, RING.x, RING.y + 16);
  ctx.fillStyle = PALETTE.softText;
  ctx.font = SMALL_FONT;
  ctx.fillText(
    breath.stage === 'lead' ? 'slow breaths' : `round ${breath.round} of ${BREATH.rounds}`,
    RING.x,
    RING.y + radius + 52,
  );
}

function drawRest(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = BIG_FONT;
  ctx.fillText('Sleep well.', VIEW.width / 2, 400);
  ctx.fillStyle = PALETTE.softText;
  ctx.font = BODY_FONT;
  ctx.fillText('The stars are home and the light is low.', VIEW.width / 2, 448);
  ctx.fillStyle = PALETTE.faintText;
  ctx.font = SMALL_FONT;
  ctx.fillText('press R or click to begin again', VIEW.width / 2, 492);
}

/** '#rrggbb' with an alpha, as an rgba() string. */
function hexWithAlpha(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
