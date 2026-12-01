// Seeded random numbers: one tiny generator, shared by weather, crossbreeds
// and every deterministic screenshot scene so the same seed replays the same garden.
export function makeRandom(seed) {
  let state = seed >>> 0;
  const next = function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value = value ^ (value + Math.imul(value ^ (value >>> 7), value | 61));
    const mixed = (value ^ (value >>> 14)) >>> 0;
    const result = mixed / 4294967296;
    return result;
  };
  const pick = function pickFrom(list) {
    const index = Math.floor(next() * list.length);
    const chosen = list[index];
    return chosen;
  };
  const range = function rangeBetween(low, high) {
    const span = high - low;
    const value = low + Math.floor(next() * span);
    return value;
  };
  const chance = function chanceOf(probability) {
    const rolled = next() < probability;
    return rolled;
  };
  const api = { next, pick, range, chance };
  return api;
}

// A stable hash of a short string, used to seed per-day weather from the day number.
export function hashSeed(text) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash = hash ^ text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const seeded = hash >>> 0;
  return seeded;
}
