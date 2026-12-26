// Rain on the bare mud of the mound: many drops run downhill over a grid of heights, take soil where they run fast and leave it where they
// slow down, so that ribs and gullies run down the slopes and join, as on the mound in photo w36. Worked out once, when first asked for.
import { rng } from '../../noise.js';

export const meta = {
  id: 'chogha-zanbil/erosion', name: { fa: 'فرسایش باران بر تپه', en: 'Rain erosion of the mound' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 70, d: 70, h: 14 }, sources: ['NOTES.md#today'], budget: { tris: 0 },
};
// f(x, z) over -E..E both ways, eroded; returns a function of the same kind
export function eroded(f, { E = 35, step = 0.35, drops = 26000, seed = 77, rate = 0.3 } = {}) {
  const N = Math.round(2 * E / step) + 1, H = new Float32Array(N * N), R = rng(seed);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = f(-E + i * step, -E + j * step);
  const start = H.slice(), W = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const w = Math.max(0, 1.9 - Math.hypot(a, b)); if (w) W.push([b * N + a, w]); } const sum = W.reduce((s, w) => s + w[1], 0);
  for (let n = 0; n < drops; n++) {
    let x = 3 + R() * (N - 7), y = 3 + R() * (N - 7), dx = 0, dy = 0, v = 1, water = 1, soil = 0;
    for (let k = 0; k < 44; k++) {
      const i = Math.floor(x), j = Math.floor(y), u = x - i, w = y - j, c = j * N + i, a = H[c], b = H[c + 1], p = H[c + N], q = H[c + N + 1];
      const gx = (b - a) * (1 - w) + (q - p) * w, gy = (p - a) * (1 - u) + (q - b) * u, h = (a * (1 - u) + b * u) * (1 - w) + (p * (1 - u) + q * u) * w;
      dx = dx * 0.25 - gx * 0.75; dy = dy * 0.25 - gy * 0.75; const l = Math.hypot(dx, dy); if (l < 1e-5) break; dx /= l; dy /= l; x += dx; y += dy;
      if (x < 3 || y < 3 || x > N - 5 || y > N - 5) break;
      const I = Math.floor(x), J = Math.floor(y), U = x - I, V = y - J, C = J * N + I, h1 = (H[C] * (1 - U) + H[C + 1] * U) * (1 - V) + (H[C + N] * (1 - U) + H[C + N + 1] * U) * V, d = h1 - h, cap = Math.max(-d, 0.004) * v * water * 5;
      if (d > 0 || soil > cap) { const s = d > 0 ? Math.min(d, soil) : (soil - cap) * 0.3; soil -= s; H[c] += s * (1 - u) * (1 - w); H[c + 1] += s * u * (1 - w); H[c + N] += s * (1 - u) * w; H[c + N + 1] += s * u * w; }
      else { const s = Math.min((cap - soil) * rate, -d); for (const [o, m] of W) H[c + o] -= s * m / sum; soil += s; }
      v = Math.min(3, Math.sqrt(Math.max(0, v * v - d * 4))); water *= 0.97;
    }
  }
  for (let i = 0; i < H.length; i++) H[i] = Math.max(start[i] - 1.1, Math.min(start[i] + 0.35, H[i]));   // (no pit deeper than a man's waist)
  return between(H, E, step);
}
// the heights between the points of such a grid (its numbers: .grid)
export function between(H, E = 35, step = 0.35) {
  const N = Math.round(2 * E / step) + 1;
  return Object.assign((x, z) => { const u = Math.max(0, Math.min(N - 1.001, (x + E) / step)), v = Math.max(0, Math.min(N - 1.001, (z + E) / step)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, c = j * N + i; return (H[c] * (1 - a) + H[c + 1] * a) * (1 - b) + (H[c + N] * (1 - a) + H[c + N + 1] * a) * b; }, { grid: H });
}
export { meta as default };
