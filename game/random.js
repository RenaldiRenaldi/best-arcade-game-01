// Independent streams keep cosmetic effects from changing combat outcomes.
export function randomStream(seed = 0x1a6e2026) {
  let state = seed >>> 0;
  return {
    next() { state = (state + 0x6d2b79f5) >>> 0; let n = state; n = Math.imul(n ^ n >>> 15, n | 1); n ^= n + Math.imul(n ^ n >>> 7, n | 61); return ((n ^ n >>> 14) >>> 0) / 4294967296; },
    range(low, high) { return low + this.next() * (high - low); },
    int(low, high) { return Math.floor(this.range(low, high + 1)); },
    pick(items) { return items[Math.floor(this.next() * items.length)]; },
    get state() { return state >>> 0; },
  };
}
