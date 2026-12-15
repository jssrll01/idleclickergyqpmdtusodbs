export const MAX_VAL = 1e300;

export function safe(n, fallback = 0) {
  if (typeof n !== 'number' || n !== n) return fallback;
  if (n === Infinity) return MAX_VAL;
  if (n === -Infinity) return -MAX_VAL;
  return n;
}

export function clampVal(n) {
  n = safe(n);
  return n > MAX_VAL ? MAX_VAL : n < -MAX_VAL ? -MAX_VAL : n;
}

export function add(a, b) {
  return clampVal(safe(a) + safe(b));
}

export function clamp(n, lo, hi) {
  n = safe(n, lo);
  return n < lo ? lo : n > hi ? hi : n;
}

export function int(v, d, lo, hi) {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
}

export function num(v, d, lo = 0, hi = MAX_VAL) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
}
