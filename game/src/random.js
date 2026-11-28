// A tiny seeded random source (mulberry32) so a ?seed=N run is the same run every
// time: the same hazards, the same corn, the same screenshot for the same seed.
export function createRandom(seed) {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // An integer in [min, max).
    int(min, max) {
      return min + Math.floor(this.next() * (max - min));
    },
    // One entry of a weighted list: [[value, weight], ...].
    weighted(pairs) {
      let total = 0;
      for (const [, weight] of pairs) total += weight;
      let roll = this.next() * total;
      for (const [value, weight] of pairs) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      return pairs[pairs.length - 1][0];
    },
  };
}
