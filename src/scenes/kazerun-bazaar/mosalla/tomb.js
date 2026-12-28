// The tomb inside the prayer hall, very probably Shah Hamzeh's: a low eight-sided room of long thin bricks with tiled faces, a turquoise eave, and a
// squat bulbous dome (outline off the photos of 2024) whose finial almost meets the ceiling (local news photos of 2017-2022, NOTES.md#prayer-hall). Eight sides are likely, not counted: no
// photo shows more than three. Its inside is not on any photo: the panes are dark.
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { FACE, mosallaMats } from './tiles.js';
export const meta = { id: 'kazerun-bazaar/mosalla-tomb', name: { fa: 'بقعهٔ شاه‌حمزه درون مصلا', en: 'Tomb of Shah Hamzeh inside the prayer hall' }, kind: 'building', place: 'kazerun-bazaar', made: 'code', size: { w: 7.2, d: 7.2, h: 8 }, sources: ['places/kazerun-bazaar/NOTES.md#prayer-hall'], budget: { tris: 9000 } };
const L = { sky: 0.3, lamp: 1 };
export function tomb(B, cx, cz) {
  const n = 8, a = FACE.w / 2 / Math.tan(Math.PI / n), h = FACE.h, F = B.of('mz-face'), p = B.of('mq-glaze'), w = B.of('white');
  for (let i = 0; i < n; i++) {
    const t = i * Math.PI / 4 + Math.PI / 8, O = [Math.cos(t), Math.sin(t)], R = [O[1], -O[0]], P = (u, y, d = 0) => [cx + O[0] * (a + d) + R[0] * u, y, cz + O[1] * (a + d) + R[1] * u], s = FACE.w / 2;
    F.quad(P(-s, 0), P(s, 0), P(s, h), P(-s, h), { ...L, uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
    const q = (a + 0.04) / a, rows = [[0, h, 1], [0.03, h + 0.02, (a + 0.03) / a], [0.04, h + 0.08, q], [0.06, h + 0.42, (a + 0.06) / a], [0.02, h + 0.5, (a + 0.02) / a]], cols = [[0.4, 0.34, 0.25], [0.3, 0.42, 0.38], [0.1, 0.42, 0.4], [0.3, 0.42, 0.38]];   // the pierced turquoise parapet, hardly wider than the wall (photos of 2017 and 2024)
    for (let j = 0; j < 4; j++) { const [d0, y0, k0] = rows[j], [d1, y1, k1] = rows[j + 1]; p.quad(P(-s * k0, y0, d0), P(s * k0, y0, d0), P(s * k1, y1, d1), P(-s * k1, y1, d1), { ...L, col: cols[j] }); }
    for (let j = 0; j < 26; j++) for (let l = 0; l < 3; l++) { const u = -s + (j + 0.5 + (l % 2) * 0.5 - 0.25) * FACE.w / 26, y = h + 0.15 + l * 0.095, d = 0.05 + (y - h - 0.08) / 0.34 * 0.02, e = 0.034; p.quad(P(u - e, y, d), P(u, y - e, d - 0.006), P(u + e, y, d), P(u, y + e, d + 0.006), { ...L, col: [0.02, 0.13, 0.14] }); }   // its star-shaped holes
    const k = (a + 0.1) / a; w.quad(P(-s * k, h + 0.5, 0.1), P(s * k, h + 0.5, 0.1), [cx, h + 0.56, cz], [cx, h + 0.56, cz], { ...L, col: [0.5, 0.4, 0.33] });
  }
  const prof = [[1.64, 0], [1.64, 0.42], [1.74, 0.5], [1.84, 0.82], [1.88, 1.15], [1.85, 1.5], [1.74, 1.86], [1.53, 2.2], [1.23, 2.5], [0.88, 2.75], [0.52, 2.95], [0.22, 3.1], [0.05, 3.2]], y0 = h + 0.46, D = B.of('mz-dome'), m = prof.length - 1;   // full below, drawn in to a soft point (DSC_9317-2)
  p.lathe(cx, y0, cz, [[1.66, 0], [1.67, 0.05], [1.655, 0.055], [1.655, 0.37], [1.67, 0.375], [1.68, 0.43], [1.64, 0.46]], 40, { col: [0.035, 0.07, 0.36], ...L }); for (const y of [0.03, 0.4]) p.lathe(cx, y0 + y - 0.025, cz, [[1.67, 0], [1.688, 0.012], [1.688, 0.038], [1.67, 0.05]], 40, { col: [0.62, 0.64, 0.58], ...L });   // the blue band: its verse is read, not yet drawn
  D.sheet(48, m, (u, v) => { const [r, y] = prof[Math.round(v * m)], t = -u * Math.PI * 2; return { p: [cx + Math.cos(t) * r, y0 + y, cz + Math.sin(t) * r], uv: [u * 4, y / 3.2], ...L }; });
  B.of('metal').lathe(cx, y0 + 3.17, cz, [[0.05, 0], [0.16, 0.12], [0.05, 0.26], [0.13, 0.38], [0.04, 0.5], [0.09, 0.6], [0.03, 0.7], [0.004, 1.0]], 12, { col: [0.75, 0.52, 0.14], ...L });
}
export function build(ctx) { const B = new Bufs(), M = mats(ctx), g = new Group(); const more = mosallaMats(M, ctx.renderer); while (more()); M['mq-glaze'] ??= M.paint; tomb(B, 0, 0); return B.meshes(M, g); }
