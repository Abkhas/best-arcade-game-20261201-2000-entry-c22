// VOID SACRIFICE — physics: the orbit, the pull, the trail, the seeded dice.
// Everything deterministic: the same seed builds the same field, and the
// same inputs fly the same comet. No Math.random anywhere in the game.

/** A tiny seeded generator (mulberry32): one seed, one stream, every run. */
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The comet: position, velocity, and the trail behind it. */
export function createComet(x, y) {
  return { x, y, vx: 0, vy: 0, trail: [] };
}

/** One step of the orbit: the nearest planet pulls the comet, the velocity
 * carries it, the trail remembers where it has been (capped at 240 points). */
export function stepComet(comet, planets, pull, dt) {
  let px = 0;
  let py = 0;
  let best = Infinity;
  for (const p of planets) {
    const dx = p.x - comet.x;
    const dy = p.y - comet.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < best) {
      best = d2;
      px = dx;
      py = dy;
    }
  }
  const d = Math.sqrt(best) || 1;
  comet.vx += (px / d) * pull * dt;
  comet.vy += (py / d) * pull * dt;
  comet.x += comet.vx * dt;
  comet.y += comet.vy * dt;
  comet.trail.push({ x: comet.x, y: comet.y });
  if (comet.trail.length > 240) comet.trail.shift();
  return { nearestDistance: d };
}

/** The comet's distance to a point, in field units. */
export function distanceTo(comet, x, y) {
  const dx = comet.x - x;
  const dy = comet.y - y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Whether the comet is close enough to a planet for a slingshot pass. */
export function isSlingshot(comet, planet, band) {
  const d = distanceTo(comet, planet.x, planet.y);
  return d > planet.r && d < planet.r + band;
}

/** A point on a circle: where the orbit ring sits at an angle. */
export function orbitPoint(cx, cy, r, angle) {
  return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
}

/** Clamp a value into a range. */
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
