// The shop rows on the far side of Astaneh street, opposite the square (frames v-209IE-112.5, -117, -123: two storeys of yellow-grey brick, below roller shutters and
// glazed fronts under long sign boards and sheet awnings, above wide metal windows with air conditioners, a thin roof edge; blue, green and white boards).
// The kind is from the film (C); which shop stands where is ours (D). The boards carry no names and no words. By night some fronts are lit.
import { BoxGeometry, CylinderGeometry, Group } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { Bag, box, face, lath, quads, reveal } from './kit.js';
import { field, ribbon } from './yard-kit.js';
import { DEPTH, KERB, PAVED, ROWS } from './shops-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/shops', name: { fa: 'ردیف مغازه‌های روبه‌روی میدان', en: 'The shop rows opposite the square' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 205, d: 11, h: 7.6 },
  sources: ['reference frames v-209IE-112.5, -117, -123 (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/shops-plan.js'], budget: { tris: 60000 },
};
const rc = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// one row of them, into the bag S; row: where it stands (shops-plan.js, lanes-plan.js)
export function shopRow(S, M, R, row) {
  const D = row.depth ?? DEPTH;
  // local x runs along the front as one looks at it from the street, z = 0 the front, +z toward the street
  const o = [row.p[0] + row.u[0] * row.l, row.p[1] + row.u[1] * row.l], put = (m, g) => S.add(m, g.rotateY(row.ry).translate(o[0], 0, o[1])), W = row.l, H = row.low ? 4.1 : 7.1, wall = [M.shopBrick, M.oldBrick, M.plasterWall, M.shopBrick][row.i % 4], n = Math.max(2, Math.round(W / 4.4)), w = W / n, holes = [], up = [];
  for (let i = 0; i < n; i++) { const c = (i + 0.5) * w; holes.push(rc(c - w / 2 + 0.2, c + w / 2 - 0.2, 0.12, 2.75)); if (!row.low) { const ww = w * (0.62 + R() * 0.16); up.push([c, ww]); holes.push(rc(c - ww / 2, c + ww / 2, 4.7, 6.3)); } }
  put(wall, face(rc(0, W, 0, H), holes)); for (const [x, s] of [[0, -1], [W, 1]]) put(wall, face(rc(-D, 0, 0, H)).rotateY(s * Math.PI / 2).translate(x, 0, s < 0 ? 0 : -D)); put(wall, face(rc(0, W, 0, H)).rotateY(Math.PI).translate(W, 0, -D));
  put(M.roof, box(0, W, H - 0.35, H - 0.3, -D, 0)); put(M.concrete, box(-0.1, W + 0.1, H, H + 0.12, -D - 0.1, row.low ? 0.12 : 0.5)); if (!row.low) { put(M.concrete, box(0, W, 3.55, 3.75, 0, 0.1)); put(M.soffit, box(-0.1, W + 0.1, H - 0.1, H, 0, 0.48)); }
  for (let i = 0; i < n; i++) { const c = (i + 0.5) * w, a = c - w / 2 + 0.2, b = c + w / 2 - 0.2, k = R(), open = k < 0.42, half = k > 0.86; put(M.concrete, box(a, b, 0, 0.12, -0.5, 0.08)); put(wall, reveal(rc(a, b, 0.12, 2.75), 0, -0.3, false));
    if (open) {   // a glazed front: frames, a door, shelves of goods seen inside
      put(M.doorway, face(rc(a, b, 0.12, 2.75)).translate(0, 0, -1.7)); put(M.concrete, box(a, b, 0.1, 0.13, -1.7, -0.3)); for (const s of [-1, 1]) put(M.cream, face(rc(0, 1.4, 0.12, 2.75)).rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2).translate(s < 0 ? a : b, 0, s < 0 ? -0.3 : -1.7)); put(M.cream, box(a, b, 2.75, 2.8, -1.7, -0.3));
      for (let q = 0; q < 4; q++) { put(M.wood, box(a + 0.1, b - 1.2, 0.35 + q * 0.5, 0.38 + q * 0.5, -1.65, -1.3)); for (let x = a + 0.15; x < b - 1.4; x += 0.1 + R() * 0.22) { const h = 0.12 + R() * 0.26, m = [M.bikeRed, M.kerbY, M.green2, M.railWhite, M.blue, M.gateBlue, M.sign2, M.cream2][Math.floor(R() * 8)]; put(m, box(x, x + 0.08 + R() * 0.1, 0.38 + q * 0.5, 0.38 + q * 0.5 + h, -1.55, -1.38)); } }
      for (const x of [a, b - 1.05, b]) put(M.louvreGrey, box(x - 0.03, x + 0.03, 0.12, 2.75, -0.3, -0.24)); for (const y of [0.12, 2.12, 2.7]) put(M.louvreGrey, box(a, b, y, y + 0.05, -0.3, -0.24)); put(M.shopGlass, face(rc(a, b - 1.05, 0.17, 2.7)).translate(0, 0, -0.27));
    } else { const y0 = half ? 1.15 : 0.12, m = [M.cabin, M.louvreGrey, M.shutterBlue, M.louvreGrey][Math.floor(R() * 4)]; if (half) put(M.shade, face(rc(a, b, 0.12, 1.2)).translate(0, 0, -0.34)); put(m, box(a, b, y0, 2.75, -0.3, -0.27)); for (let y = y0; y < 2.72; y += 0.105) put(m, lath(a, b, y + 0.02, y + 0.085, -0.27, -0.252)); put(M.louvreGrey, box(a, b, y0 - 0.02, y0 + 0.06, -0.31, -0.24)); }
    // the board over it, plain; an awning or a small air conditioner
    const bm = [M.boardBlue, M.boardWhite, M.boardGreen, M.boardRed, M.boardWhite, M.boardBlue][Math.floor(R() * 6)], bh = 0.62 + R() * 0.2; put(bm, box(a - 0.1, b + 0.1, 2.84, 2.84 + bh, 0, 0.14)); put(M.louvreGrey, box(a - 0.12, b + 0.12, 2.82, 2.85, 0, 0.17)); put(bm === M.boardWhite ? M.boardBlue : M.boardWhite, box(a + 0.1, b - 0.1, 2.93, 2.955, 0.14, 0.146)); put(bm === M.boardWhite ? M.boardGreen : M.boardWhite, box(b - 0.62, b - 0.16, 3.0, 2.84 + bh - 0.1, 0.14, 0.146));
    if (R() < 0.34) { const m = [M.sheetBlue, M.sheetPale, M.sheetGrey][Math.floor(R() * 3)]; put(m, quads([[[a - 0.1, 2.78, 0.15], [b + 0.1, 2.78, 0.15], [b + 0.1, 2.36, 1.45], [a - 0.1, 2.36, 1.45], [0, 0.95, 0.3], [[0, 0], [w, 0], [w, 1.4], [0, 1.4]]], [[a - 0.1, 2.77, 0.15], [b + 0.1, 2.77, 0.15], [b + 0.1, 2.35, 1.45], [a - 0.1, 2.35, 1.45], [0, -0.95, -0.3], [[0, 0], [w, 0], [w, 1.4], [0, 1.4]]]])); for (const x of [a, b]) put(M.louvreGrey, new BoxGeometry(0.03, 0.03, 1.36).rotateX(0.31).translate(x, 2.55, 0.8)); }
    if (up[i]) { const [c2, ww] = up[i], x0 = c2 - ww / 2, x1 = c2 + ww / 2, sh = R(); put(wall, reveal(rc(x0, x1, 4.7, 6.3), 0, -0.16)); put(sh < 0.3 ? M.curtainBlue : sh < 0.5 ? M.cream2 : M.glass, face(rc(x0, x1, 4.7, 6.3)).translate(0, 0, -0.15)); const m = R() < 0.5 ? M.louvreGrey : M.gateBlue; for (let q = 0; q <= 3; q++) { const x = x0 + (x1 - x0) * q / 3; put(m, box(x - 0.03, x + 0.03, 4.7, 6.3, -0.15, -0.09)); } for (const y of [4.7, 5.8, 6.25]) put(m, box(x0, x1, y, y + 0.05, -0.15, -0.09)); put(M.concrete, box(x0 - 0.1, x1 + 0.1, 4.6, 4.7, 0, 0.12)); if (R() < 0.3) for (let x = x0 + 0.06; x < x1; x += 0.14) put(m, box(x, x + 0.014, 4.7, 6.3, 0.03, 0.044)); }
    if (R() < 0.42) { const x = a + 0.3 + R() * (w - 1.6), y = row.low ? 3.3 : 3.85 + R() * 0.15, d = 0.32; put(M.cabin, box(x, x + 0.8, y, y + 0.56, 0.06, 0.06 + d)); put(M.shade, new CylinderGeometry(0.21, 0.21, 0.012, 20).rotateX(Math.PI / 2).translate(x + 0.32, y + 0.28, 0.066 + d)); for (const r2 of [0.08, 0.14, 0.2]) put(M.louvreGrey, box(x + 0.32 - r2, x + 0.32 + r2, y + 0.275, y + 0.285, 0.07 + d, 0.076 + d)); put(M.louvreGrey, box(x + 0.05, x + 0.75, y - 0.05, y, 0, 0.36)); put(M.iron, box(x + 0.78, x + 0.8, y - 0.9, y, 0.02, 0.04)); } }
  // on the roof: coolers and tanks
  for (let q = 0; q < n; q++) if (R() < 0.7) { const x = 1 + R() * (W - 2.4), z = -2 - R() * 6; put(M.cabin, box(x, x + 1, H + 0.3, H + 1.25, z, z + 1)); for (let y = 0; y < 6; y++) put(M.louvreGrey, box(x + 0.08, x + 0.92, H + 0.42 + y * 0.13, H + 0.47 + y * 0.13, z + 1, z + 1.012)); put(M.iron, box(x + 0.1, x + 0.9, H, H + 0.3, z + 0.1, z + 0.9)); }
}
export function build(ctx) {
  const { M, U } = shared(ctx), S = new Bag('shops'), F = new Bag('shops-floor'), G = new Group(), R = rng(61); G.name = 'shops';
  for (const row of ROWS) shopRow(S, M, R, row);
  // the pavement before them, its kerb, and at both ends of every lane a gutter; poles with their wires (v-209IE-123)
  F.add(M.pavers, ribbon(KERB, PAVED, 0.06)); for (let i = 0; i < KERB.length - 1; i++) { const [a, b] = [KERB[i], KERB[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); F.add(M.kerbW, box(0, l + 0.04, -0.1, 0.08, -0.16, 0).rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(a[0], 0, a[1])); }
  for (let i = 0; i < ROWS.length - 1; i++) { const p = ROWS[i].poly, q = ROWS[i + 1].poly, gap = Math.hypot(q[0][0] - p[1][0], q[0][1] - p[1][1]); if (gap > 1 && gap < 12) F.add(M.pavers, field([p[1], q[0], q[3], p[2]], 0.05)); }
  const T = []; for (let i = 1; i < KERB.length; i++) for (let t = i === 1 ? 0 : 0; t < 1; t += 34 / Math.hypot(KERB[i][0] - KERB[i - 1][0], KERB[i][1] - KERB[i - 1][1])) T.push([KERB[i - 1][0] + (KERB[i][0] - KERB[i - 1][0]) * t, KERB[i - 1][1] + (KERB[i][1] - KERB[i - 1][1]) * t + 0.7]);
  T.forEach(([x, z], i) => { S.add(M.concrete, new CylinderGeometry(0.1, 0.17, 9.2, 8).translate(x, 4.6, z)); S.add(M.iron, box(x - 0.7, x + 0.7, 8.7, 8.78, z - 0.04, z + 0.04)); const q = T[i + 1]; if (!q || Math.hypot(q[0] - x, q[1] - z) > 45) return; const l = Math.hypot(q[0] - x, q[1] - z), n = 8, ry = -Math.atan2(q[1] - z, q[0] - x); for (const [d, y] of [[-0.6, 8.8], [0, 8.8], [0.6, 8.8], [0, 7.6]]) for (let j = 0; j < n; j++) { const s = (k) => y - 0.75 * 4 * (k / n) * (1 - k / n), a = s(j), b = s(j + 1), L = l / n; S.add(M.dark, new BoxGeometry(Math.hypot(L, b - a) + 0.01, 0.016, 0.016).rotateZ(Math.atan2(b - a, L)).translate((j + 0.5) * L, (a + b) / 2, d).rotateY(ry).translate(x, 0, z)); } });
  const so = S.group((m) => ![M.doorway, M.shopGlass, M.dark, M.boardWhite].includes(m)), fl = F.group(false); so.name = 'shops-front'; fl.name = 'shops-floor'; G.add(so, fl); G.userData.walls = [so]; G.userData.floors = [fl]; void U; return G;
}
