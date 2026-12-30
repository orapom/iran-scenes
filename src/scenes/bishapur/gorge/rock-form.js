// Noise and broken pieces for the gorge's rock where it is shaped in code (cliff.js's S bank, scarp.js, boulders.js); the N mountain's own relief
// is face-map.js.

const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function n3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w);
  const e = (q) => { const p = h3(i, j, k + q), r = h3(i + 1, j, k + q), s = h3(i, j + 1, k + q), t = h3(i + 1, j + 1, k + q); return (p + (r - p) * a) * (1 - b) + (s + (t - s) * a) * b; };
  const e0 = e(0); return e0 + (e(1) - e0) * c;
}
export const f3 = (x, y, z, o = 3) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += n3(x * f, y * f, z * f) * a; f *= 2.07; a *= 0.5; } return s / (1 - Math.pow(0.5, o)); };
export { h3 };

// broken rock: chunks some `size` metres across, each with a flat face of its own, tilted its own way, sharp edges between (-1 .. 1)
// (asked for some 700 000 times by the gorge. x - floor(x) is the same number as x % 1 here, to the last bit, and h3 written out in the loop too; `%` alone took most of the time, 30 Dec 2026)
export function chunk(x, y, z, size) {
  const px = x / size, py = y / size * 1.35, pz = z / size, i = Math.floor(px), j = Math.floor(py), k = Math.floor(pz); let best = 9, a = 0, b = 0, c = 0, ux = 0, uy = 0, uz = 0;
  for (let l = i - 1; l < i + 2; l++) { const L = Math.imul(l, 374761393); for (let m = j - 1; m < j + 2; m++) { const M = (L + Math.imul(m, 668265263)) | 0; for (let n = k - 1; n < k + 2; n++) {
    let e = (M + Math.imul(n, 1274126177)) | 0; e = Math.imul(e ^ (e >>> 13), 1103515245);
    const h = ((e ^ (e >>> 16)) >>> 0) / 4294967296, dx = px - l - h; let d = dx * dx; if (d >= best) continue;
    const g1 = h * 97.13, g = g1 - Math.floor(g1), dy = py - m - g; d += dy * dy; if (d >= best) continue;
    const q1 = h * 389.7, q = q1 - Math.floor(q1), dz = pz - n - q; d += dz * dz; if (d < best) { best = d; a = h; b = g; c = q; ux = dx; uy = dy; uz = dz; }
  } } }
  const t = a * 1543.3; return (t - Math.floor(t)) * 1.2 - 0.6 + (b - 0.5) * 1.7 * ux + (c - 0.65) * 1.7 * uy + (a - 0.5) * 1.7 * uz;
}
