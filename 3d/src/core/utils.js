// Shared deterministic math, PRNG, geometry helpers (browser & Node safe)
export function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function angDiff(a, b) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const rand = (a, b) => a + Math.random() * (b - a);
export const irand = (a, b) => Math.floor(rand(a, b + 1));
export const round2 = (v) => Math.round(v * 100) / 100;

export function segHit(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0;
  t = clamp(t, 0, 1);
  const px = ax + dx * t - cx;
  const pz = az + dz * t - cz;
  return px * px + pz * pz <= r * r ? t : -1;
}

export function pointInBox(px, pz, bx, bz, hw, hd) {
  return px >= bx - hw && px <= bx + hw && pz >= bz - hd && pz <= bz + hd;
}

export function clampWorldPos(x, z, bounds, margin = 0.4) {
  if (!bounds) return [x, z];
  if (bounds.shape === 'rect') {
    return [
      clamp(x, -bounds.hw + margin, bounds.hw - margin),
      clamp(z, -bounds.hd + margin, bounds.hd - margin),
    ];
  }
  const R = (bounds.radius || 70) - margin;
  const l = Math.hypot(x, z);
  return l > R ? [(x * R) / l, (z * R) / l] : [x, z];
}
