// The paving of the court and the square (photos dh-court-paving-above, dh-seminary-face, mhr-48, mhr-39, mh-16, bl08): pale stone slabs of many sizes, tooled in fine rows, laid
// without courses, all near one warm buff, close joints, worn, the skin flaked off here and there. Measured against the shoes and the manhole cover (0.8 m) of mhr-39. The picture repeats every 9 m. Colour; roughness in the
// alpha; joints in the normal map.
import { fbm, noise2, rng } from '../../tex.js';
import { dataTex, normalBytes } from '../../lib/shrine/textures.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/paving-sheet', name: { fa: 'سنگ‌فرش صحن و میدان', en: 'The paving of the court and the square' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 9, d: 9, h: 0 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#court', 'reference photos mhr-48, mhr-39, mh-16, bl08 (SOURCES.md)'],
  budget: { tris: 0, textures: 2 },
};
export const PAVE_PX = [1024, 576];
// one warm buff with hardly a difference from slab to slab, a few rosier, a few greyer, now and then a new brown one (dh-court-paving-above, dh-seminary-face, bl08: colours measured there)
const TONES = [[216, 203, 184], [213, 199, 180], [218, 206, 188], [211, 198, 179], [216, 200, 182], [214, 197, 180], [209, 197, 180], [205, 195, 180], [219, 207, 189], [213, 201, 183], [215, 196, 180], [221, 193, 176], [217, 194, 168], [203, 193, 180]];   // the last three: rosy, ochre and grey slabs, plain to see on bl08 and nd22
// Slabs of many sizes laid without courses (dh-court-paving-above, dh-seminary-face): 0.8 to 1.1 by 0.4 to 0.8 m among halves and strips (os2282, bl08: beside shoes and tubs). Packed on a grid of 0.1 m that closes on itself: each free cell, row by row, takes a slab that fits.
function pack(R, n) {
  const own = new Int16Array(n * n).fill(-1), L = [], SIZES = [[11, 7], [9, 8], [10, 6], [9, 5], [8, 5], [8, 4], [9, 4], [6, 4], [7, 5], [5, 7], [10, 4], [5, 4], [4, 7]], free = (x, y, w, h) => { for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (own[((y + b) % n) * n + (x + a) % n] >= 0) return false; return true; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (own[y * n + x] >= 0) continue; let m = 1; while (m < 13 && own[y * n + (x + m) % n] < 0) m++; let pick = null; for (let t = 0; t < 14 && !pick; t++) { const [w, h] = SIZES[Math.floor(R() * SIZES.length)]; if (w <= m && (m - w === 0 || m - w > 3) && free(x, y, w, h)) pick = [w, h]; }
    if (!pick) { let h = 9; while (h > 1 && !free(x, y, m, h)) h--; pick = [m, h > 5 && R() < 0.5 ? 5 : h]; } const id = L.length; for (let b = 0; b < pick[1]; b++) for (let a = 0; a < pick[0]; a++) own[((y + b) % n) * n + (x + a) % n] = id; L.push({ x, y, w: pick[0], h: pick[1], t: TONES[Math.floor(R() * TONES.length)], v: (R() < 0.03 ? 0.9 : 0.96) + R() * 0.035, g: R(), s: R() * 60, up: R() < 0.5, skin: R() }); }
  return { own, L };
}
export function pavingSheet(px = 1024, metres = 9) {
  const R = rng(171), n = Math.round(metres * 10), { own, L: SL } = pack(R, n), nA = noise2(172, 24), nB = noise2(173, 96), d = new Uint8Array(px * px * 4), H = new Float32Array(px * px);
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
    const cx = (i + 0.5) / px * n, cy = (j + 0.5) / px * n, q = SL[own[Math.floor(cy) * n + Math.floor(cx)]], lx = (((cx - q.x) % n) + n) % n, ly = (((cy - q.y) % n) + n) % n, jd = Math.min(lx, q.w - lx, ly, q.h - ly) * 0.1, u = i / px, v = j / px;
    const cl = fbm(nA, u * 24 + q.s, v * 24, 2), fi = nB(u * 96, v * 96), wear = fbm(nA, u * 5, v * 5, 2), pit = Math.max(0, nB(u * 192 + 7, v * 192 + 3) - 0.68);
    // the mason's tooling, close rows of small picks along the slab; in places the tooled skin has come off in a smooth, yellower patch with a clear edge
    const flake = Math.min(1, Math.max(0, (fbm(nA, u * 13 + q.s, v * 13, 3) - (q.skin < 0.3 ? 0.52 : 0.68)) * 26)), t = q.up ? i : j, w = q.up ? j : i, pick = (1 - flake) * ((t % 3 === 0 ? 0.03 : -0.012) + ((w + t) % 3 === 0 ? 0.014 : 0)), spot = Math.max(0, nB(u * 48 + 3, v * 48 + 9) - 0.8);
    const L = q.v * (0.985 + (cl - 0.5) * 0.11 + pick + (fi - 0.5) * 0.035 - pit * 0.18 - spot * 0.3 - Math.max(0, wear - 0.46) * 0.62), m = Math.min(1, Math.max(0, (jd * 100 - 0.12) / 1.0)), e = 0.76 + 0.24 * m, k = (j * px + i) * 4, y = [1 + flake * 0.015, 1 - flake * 0.01, 1 - flake * 0.06];
    for (let z = 0; z < 3; z++) d[k + z] = Math.min(255, (q.t[z] * 0.45 + [213, 199, 183][z] * 0.55 + Math.max(0, wear - 0.5) * [22, -26, -46][z]) * [0.955, 0.945, 0.93][z] * L * e * y[z]); d[k + 3] = Math.min(1, 0.12 + q.g * q.g * 0.3 + (1 - m) * 0.4 + wear * 0.24 + flake * 0.1) * 255;   // some slabs are worn to a polish, their neighbours are not (mh-16)
    H[j * px + i] = m * 0.13 + (fi - 0.5) * 0.05 + pick * 1.2 - pit * 0.2 - flake * 0.06; }
  return { map: dataTex(d, px, px, true), normalMap: dataTex(normalBytes(H, px, px, 1.0), px), metres };
}
