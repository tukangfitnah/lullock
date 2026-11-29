// A tiny seeded random source, so a session staged for a screenshot always looks the
// same: the same seed deals the same stars, and the same seed plays the same way.

/** Mulberry32: a small, fast generator with a decent spread for a puzzle layout. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A number in [min, max) from the generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** A new array with the entries of `items` in a shuffled order. */
export function shuffle(random, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const held = out[i];
    out[i] = out[j];
    out[j] = held;
  }
  return out;
}

/** The shortest signed turn from `from` to `to`, in (-PI, PI]. */
export function wrapAngle(angle) {
  const twoPi = Math.PI * 2;
  let a = angle % twoPi;
  if (a > Math.PI) a -= twoPi;
  if (a <= -Math.PI) a += twoPi;
  return a;
}
