// Pure geometry for the 3D skill space: no React, no three.js, same result on every load.

export const POINTS_PER_CLUSTER = 90;
const SPREAD = [0.36, 0.28, 0.34];

/** Small seeded random generator (mulberry32), so the clusters never change between visits. */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Roughly normal value in -1..1 (mean of four uniforms). */
function bell(random) {
  return (random() + random() + random() + random()) / 2 - 1;
}

/** Flat [x, y, z, …] positions of one cluster around `centre`. */
export function createCluster(centre, seed) {
  const random = createRandom(seed);
  const positions = new Float32Array(POINTS_PER_CLUSTER * 3);
  for (let i = 0; i < positions.length; i += 1) {
    const axis = i % 3;
    positions[i] = centre[axis] + bell(random) * SPREAD[axis] * 1.6;
  }
  return positions;
}
