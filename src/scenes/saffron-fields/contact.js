// Soft shade on the soil at the foot of things: under each clump, person, bucket, sack and jacket, drawn out away from
// the sun. One small picture round the visitor, read once by the soil; it goes on where the real shadow map ends.
import { DataTexture, RedFormat, LinearFilter } from 'three';
import { U } from './shade.js';

export const meta = {
  id: 'saffron-fields/contact', name: { fa: 'سایهٔ پای چیزها', en: 'Contact shade' }, kind: 'material', place: 'saffron-fields',
  made: 'code', size: { w: 48, d: 48, h: 0 }, sources: ['NOTES.md'], budget: { tris: 0, textures: 1 },
};
const N = 1024, HALF = 24, PX = N / (2 * HALF), A = new Uint8Array(N * N), things = [];
let tex, X = 0, Z = 0, sx = 0, sz = 0, reach = 2;
export const lay = (x, z, r, h, dark = 0.8) => things.push([x, z, r, h, dark]);   // something that stands there by day
export function begin(x, z) {
  tex ??= U.uContact.value = Object.assign(new DataTexture(A, N, N, RedFormat), { minFilter: LinearFilter, magFilter: LinearFilter });
  A.fill(0); X = x; Z = z; const d = U.uSun.value, l = Math.hypot(d.x, d.z) || 1; sx = -d.x / l; sz = -d.z / l; reach = Math.min(3.2, l / Math.max(0.1, d.y));
}
// a foot of radius r, a thing h high: darkest at the foot, softer and fainter along its shadow
export function add(x, z, r, h, dark) {
  const cx = (x - X + HALF) * PX, cz = (z - Z + HALF) * PX, R = r * PX, L = h * reach * PX, m = R * 1.7 + 1, ex = cx + sx * L, ez = cz + sz * L;
  const i0 = Math.max(0, Math.floor(Math.min(cx, ex) - m)), i1 = Math.min(N - 1, Math.ceil(Math.max(cx, ex) + m)), j0 = Math.max(0, Math.floor(Math.min(cz, ez) - m)), j1 = Math.min(N - 1, Math.ceil(Math.max(cz, ez) + m));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const u = i + 0.5 - cx, v = j + 0.5 - cz, t = Math.min(1, Math.max(0, (u * sx + v * sz) / (L + 1e-3))), a = u - sx * L * t, b = v - sz * L * t, q = 1 - (a * a + b * b) / (m * m);
    if (q > 0) { const o = j * N + i, w = 255 * dark * q * (1 - 0.65 * t); if (w > A[o]) A[o] = w; }
  }
}
export function end() { if (U.uNight.value < 0.6) for (const t of things) add(...t); U.uContactAt.value.set(X, Z, HALF); tex.needsUpdate = true; }
