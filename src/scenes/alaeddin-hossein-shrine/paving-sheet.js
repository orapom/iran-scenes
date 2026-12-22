// The paving of the court and the square (photos nd22, bl07, bl08): big rough-coursed slabs of travertine from 0.8 to
// 2.4 m, no two alike, all near one buff, a few a little greyer or rosier, fine joints, a pitted, granular face
// worn smooth in the paths of feet (mh-16, nd22, bl08).
// Slabs are packed on a 0.4 m grid that repeats every 12 m. Colour; roughness in the alpha; joints in the normal map.
import { fbm, noise2, rng } from '../../tex.js';
import { dataTex, normalBytes } from '../../lib/shrine/textures.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/paving-sheet', name: { fa: 'سنگ‌فرش صحن و میدان', en: 'The paving of the court and the square' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 12, d: 12, h: 0 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#court', 'reference photos nd22, bl07, bl08 (SOURCES.md)'],
  budget: { tris: 0, textures: 2 },
};
export const PAVE_PX = [800, 480];
const TONES = [[203, 185, 160], [200, 182, 157], [206, 190, 166], [198, 180, 156], [203, 183, 160], [201, 179, 158], [196, 182, 162], [199, 185, 166], [204, 185, 157]];
export function pavingSheet(px = 800, metres = 12) {
  const R = rng(171), n = 30, unit = metres / n, own = new Int16Array(n * n).fill(-1), S = [], free = (x, y) => own[((y + n) % n) * n + ((x + n) % n)] < 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!free(x, y)) continue; const wW = 3 + Math.floor(R() * 4), hW = 2 + Math.floor(R() * 2.2); let w = 1, h = 1; while (w < wW && free(x + w, y) && w < n) w++;
    if (x + w < n && !free(x + w + 1, y) && free(x + w, y)) w++;   // leave no sliver one unit wide
    row: while (h < hW && y + h < n) { for (let i = 0; i < w; i++) if (!free(x + i, y + h)) break row; h++; } if (y + h === n - 1) h++;
    const id = S.length; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) own[(y + j) % n * n + (x + i) % n] = id; S.push([x * unit, y * unit, w * unit, h * unit, TONES[Math.floor(R() * TONES.length)], 0.93 + R() * 0.12, R() * 60, R() * 3]); }
  const nA = noise2(172, 24), nB = noise2(173, 96), d = new Uint8Array(px * px * 4), H = new Float32Array(px * px);
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
    const mx = (i + 0.5) / px * metres, my = (j + 0.5) / px * metres, c = S[own[Math.floor(my / unit) * n + Math.floor(mx / unit)]], lx = (mx - c[0] + metres) % metres, ly = my - c[1], jd = Math.min(lx, c[2] - lx, ly, c[3] - ly), u = i / px, v = j / px;
    const cl = fbm(nA, u * 24 + c[6], v * 24, 2), fi = nB(u * 96, v * 96), wear = fbm(nA, u * 5, v * 5, 2), a = Math.abs(Math.sin((mx * Math.cos(c[7]) + my * Math.sin(c[7])) * 3 + c[6] + cl * 5)), vein = a < 0.1 ? 1 - a / 0.1 : 0, pit = Math.max(0, nB(u * 192 + 7, v * 192 + 3) - 0.62);
    const L = c[5] * (0.92 + cl * 0.17 - vein * 0.018 + (fi - 0.5) * 0.1 - pit * 0.34 - Math.max(0, wear - 0.55) * 0.3), m = Math.min(1, Math.max(0, jd * 100 / 1.5)), e = 0.72 + 0.28 * m, k = (j * px + i) * 4;
    for (let q = 0; q < 3; q++) d[k + q] = Math.min(255, c[4][q] * L * e); d[k + 3] = (0.3 + (1 - m) * 0.4 + wear * 0.3) * 255; H[j * px + i] = m * 0.4 + (fi - 0.5) * 0.09 - pit * 0.25; }
  return { map: dataTex(d, px, px, true), normalMap: dataTex(normalBytes(H, px, px, 1.0), px), metres };
}
