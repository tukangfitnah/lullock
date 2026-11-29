// Lullock's fixed numbers: the geometry of the ring, the palette, and the pace of
// everything. Nothing here changes at runtime, so the whole session reads the same
// values the screenshots were staged with.
export const VIEW = { width: 1280, height: 800 };
export const RING = {
  x: 640,
  y: 420,
  radius: 225,
  // Eight nests, one per star, spaced evenly around the ring.
  nests: 8,
  // A nest holds its star when the ring has turned it this close (radians).
  settleTolerance: 0.1,
  // A nest this close to its star glows, a soft hint of where to turn next.
  hintTolerance: 0.38,
  // The ring never turns faster than this (radians a second), however hard it is pushed.
  maxTurnSpeed: 0.34,
  // How quickly the ring eases toward the speed the player asks for.
  turnEase: 3.2,
};

export const DIM = {
  // How dark the room is before any star has settled, and after the last one.
  start: 0.08,
  end: 0.58,
  // The dimming eases toward its target this fast, so light never jumps.
  ease: 0.55,
};

// The breathing cue that closes the session: three slow rounds, inhale then exhale.
export const BREATH = {
  inhaleSeconds: 4,
  exhaleSeconds: 6,
  rounds: 3,
  // A short hush between the last settled star and the first breath.
  leadInSeconds: 1.4,
};

// A calm, low-contrast palette that stays readable as the room darkens.
export const PALETTE = {
  skyTop: '#252c4e',
  skyBottom: '#12162b',
  moon: '#e8ddc0',
  cream: '#f2ead9',
  softText: '#b9bdd4',
  faintText: '#7d82a0',
  ring: '#8b90b8',
  centre: '#cfd3ea',
  // One muted hue per nest, in nest order around the ring.
  nestHues: [265, 28, 160, 205, 340, 45, 290, 185],
};

export const AUDIO = {
  humBaseHz: 110,
  humFifthHz: 164.81,
  humGain: 0.045,
  // The hum is this much quieter by the last star, on top of the dimming.
  humQuietByEnd: 0.72,
  chimeGain: 0.11,
  breathGain: 0.028,
};
