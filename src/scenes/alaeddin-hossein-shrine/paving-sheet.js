// The paving of the court and the square (photos mhr-48, mhr-39, mh-16, bl08): courses of sawn pale stone, 0.4 and 0.5 m deep, slabs 0.5 to
// 1.15 m long with broken joints, all near one warm buff, a few a little rosier or greyer, close joints, a smooth face with faint clouds and
// small pits. Measured against the shoes and the manhole cover (0.8 m) of mhr-39. The picture repeats every 9 m. Colour; roughness in the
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
const TONES = [[206, 187, 161], [203, 184, 158], [208, 190, 165], [201, 182, 156], [207, 186, 163], [204, 180, 160], [199, 184, 163], [205, 188, 160], [202, 183, 157], [206, 182, 164]];
export function pavingSheet(px = 1024, metres = 9) {
  const R = rng(171), rows = []; let y = 0; while (y < metres - 0.01) { let h = R() < 0.55 ? 0.4 : 0.5; if (metres - y - h < 0.39) h = metres - y; const L = [], off = R() * 0.6; let x = 0; while (x < metres - 0.01) { let w = 0.5 + Math.round(R() * 6.5) * 0.1; if (metres - x - w < 0.5) w = metres - x; L.push({ x, w, t: TONES[Math.floor(R() * TONES.length)], v: 0.96 + R() * 0.07, s: R() * 60, a: R() * 3 }); x += w; } rows.push({ y, h, off, L }); y += h; }
  const nA = noise2(172, 24), nB = noise2(173, 96), d = new Uint8Array(px * px * 4), H = new Float32Array(px * px); let r = 0;
  for (let j = 0; j < px; j++) { const my = (j + 0.5) / px * metres; while (r < rows.length - 1 && my >= rows[r].y + rows[r].h) r++; const W = rows[r], ly = my - W.y; let c = 0; for (let i = 0; i < px; i++) {
    const mx = ((i + 0.5) / px * metres + W.off) % metres; if (mx < W.L[c].x || mx >= W.L[c].x + W.L[c].w) c = W.L.findIndex((q) => mx >= q.x && mx < q.x + q.w); const q = W.L[c], lx = mx - q.x, jd = Math.min(lx, q.w - lx, ly, W.h - ly), u = i / px, v = j / px;
    const cl = fbm(nA, u * 24 + q.s, v * 24, 2), fi = nB(u * 96, v * 96), wear = fbm(nA, u * 5, v * 5, 2), a = Math.abs(Math.sin((mx * Math.cos(q.a) + my * Math.sin(q.a)) * 5 + q.s + cl * 5)), vein = a < 0.08 ? 1 - a / 0.08 : 0, pit = Math.max(0, nB(u * 192 + 7, v * 192 + 3) - 0.68);
    const L = q.v * (0.965 + (cl - 0.5) * 0.09 - vein * 0.016 + (fi - 0.5) * 0.045 - pit * 0.2 - Math.max(0, wear - 0.55) * 0.22), m = Math.min(1, Math.max(0, jd * 100 / 0.9)), e = 0.76 + 0.24 * m, k = (j * px + i) * 4;
    for (let z = 0; z < 3; z++) d[k + z] = Math.min(255, q.t[z] * L * e); d[k + 3] = (0.26 + (1 - m) * 0.4 + wear * 0.3) * 255; H[j * px + i] = m * 0.32 + (fi - 0.5) * 0.05 - pit * 0.2; } }
  return { map: dataTex(d, px, px, true), normalMap: dataTex(normalBytes(H, px, px, 1.0), px), metres };
}
