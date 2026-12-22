// The two courts: their paving, stone pools and drains, and the brick fronts round them. The high front between the
// first court and the west hall has tall and small windows by turns, each in a blind arch between flat pilasters; the
// low fronts have doors and windows in brick panels; two taller arched gateways stand in the corners (13 up into the
// castle, 14 to the passage). Round the second court runs one storey of latticed windows between brick pilasters.
import { Geo, flatPoly } from './geo.js';
import { S, G0, H } from './plan.js';
import { OPEN, FACE } from './rooms-plan.js';
import { frameTo, holeIn } from './rooms.js';
import { panel, reveal, setF, quadF } from './panel.js';

import { show } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/courts', name: { fa: 'حیاط‌ها و نماهای آن‌ها', en: 'Courts and their fronts' }, kind: 'building-part', place: 'falak-ol-aflak', made: 'code',
  size: { w: 62, d: 34, h: 6.5 }, sources: ['NOTES.md#the-plan', 'NOTES.md#the-courts'], budget: { tris: 30000 },
};
export const RAMP = [[128, 286], [161, 360], [249, 374], [105, 306]];
export const COURT1 = [[150, 150], [311, 150], [311, 387], [249, 387], [249, 357], [161, 360], [150, 316]];

export function boxF(G, F, u0, u1, y0, y1, d0, d1, col = [1, 1, 1], tile = 4) {   // a box on a frame: along u, up y, out d0..d1
  setF(G, F);
  const uv = (q, a) => q.map((p) => (a === 0 ? [p[0] / tile, p[1] / tile] : a === 1 ? [p[2] / tile, p[1] / tile] : [p[0] / tile, p[2] / tile])), c = (k) => col.map((v) => v * k);
  const Q = (a, b, e, f, n, k, m) => quadF(G, F, a, b, e, f, n, uv([a, b, e, f], m), c(k));
  Q([u0, y0, d1], [u1, y0, d1], [u1, y1, d1], [u0, y1, d1], [0, 0, 1], 1, 0); Q([u1, y0, d0], [u0, y0, d0], [u0, y1, d0], [u1, y1, d0], [0, 0, -1], 0.9, 0);
  Q([u0, y0, d0], [u0, y0, d1], [u0, y1, d1], [u0, y1, d0], [-1, 0, 0], 0.88, 1); Q([u1, y0, d1], [u1, y0, d0], [u1, y1, d0], [u1, y1, d1], [1, 0, 0], 0.88, 1);
  Q([u0, y1, d1], [u1, y1, d1], [u1, y1, d0], [u0, y1, d0], [0, 1, 0], 1.04, 2); Q([u0, y0, d0], [u1, y0, d0], [u1, y0, d1], [u0, y0, d1], [0, -1, 0], 0.55, 2);
}
export function make() {
  const brick = new Geo(), pave = new Geo(), stone = new Geo(), wood = new Geo(), water = new Geo(), steps = new Geo();
  const shade = (y0, yT) => (u, y) => { const k = (0.8 + 0.2 * Math.min(1, (y - y0) / 0.8)) * (y > yT - 0.5 ? 0.92 : 1); return [k, k * 0.96, k * 0.92]; };
  const C1 = G0, C2 = G0 + H.court2, BL = [0.86, 0.87, 0.9], WARM = [1.0, 0.93, 0.84];
  // ---- paving
  flatPoly(pave, COURT1.map((p) => S(...p)), C1, { tile: 2, col: WARM });
  flatPoly(pave, [[381, 236], [586.5, 236], [586.5, 386], [381, 386]].map((p) => S(...p)), C2, { tile: 2, col: BL });
  const strip = (a, b, w, y, col, G = pave) => { const [ax, az] = S(...a), [bx, bz] = S(...b), l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * w / 2, nz = (bx - ax) / l * w / 2; flatPoly(G, [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], y, { tile: 1.1, col }); };
  for (const x of [395, 430, 465, 495, 530, 565]) strip([x, 238], [x, 384], 0.35, C2 + 0.006, [0.95, 0.86, 0.74]); for (const y of [262, 290, 330, 360]) strip([383, y], [584, y], 0.35, C2 + 0.007, [0.95, 0.86, 0.74]);
  strip([290, 152], [290, 384], 0.32, C1 + 0.008, [0.12, 0.12, 0.13]);                                   // the long drain in front of the high front
  for (const y of [195, 240, 285, 330]) strip([153, y], [286, y], 0.3, C1 + 0.007, [0.82, 0.76, 0.7]);
  // ---- the pools: a moulded stone kerb round shallow water (the second one with a stone jar in the middle)
  const pool = (x0, y0, x1, y1, y) => {
    const c = [(x0 + x1) / 2, (y0 + y1) / 2], P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], K = [0.8, 0.79, 0.76];
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], F = frameTo(a, b, [c[0] * 2 - (a[0] + b[0]) / 2, c[1] * 2 - (a[1] + b[1]) / 2]); const n = F.n.map((v) => -v), G = { ...F, n }; boxF(stone, G, -0.02, F.len + 0.02, y, y + 0.42, -0.42, -0.06, K, 1.6); boxF(stone, G, -0.06, F.len + 0.06, y + 0.42, y + 0.54, -0.5, 0.02, K.map((v) => v * 1.08), 1.6); boxF(stone, G, -0.06, F.len + 0.06, y, y + 0.1, -0.1, 0.03, K, 1.6); }
    flatPoly(water, P.map((p) => S(...p)), y + 0.3, { tile: 3 });
  };
  pool(220.5, 233, 245.5, 272, C1); pool(460, 297, 499.5, 321.7, C2);
  { const [x, z] = S(480, 309.3), prof = [[0.16, 0], [0.3, 0.12], [0.36, 0.34], [0.26, 0.58], [0.14, 0.7], [0.24, 0.8]]; stone.grid(16, prof.length - 1, (u, v) => { const k = Math.min(prof.length - 1, Math.round(v * (prof.length - 1))), a = -u * 6.2832; return { p: [x + Math.cos(a) * prof[k][0], C2 + 0.2 + prof[k][1], z + Math.sin(a) * prof[k][0]], n: [Math.cos(a), 0.1, Math.sin(a)], uv: [u * 2, v], c: [0.72, 0.7, 0.66] }; }); }
  // ---- the fronts
  const cornice = (F, L, yT) => { boxF(brick, F, 0, L, yT - 0.12, yT + 0.12, -0.3, 0.2, [1.02, 0.97, 0.92]); boxF(brick, F, 0, L, yT - 0.36, yT - 0.26, 0, 0.12, [1, 0.95, 0.9]); for (let u = 0.12; u < L - 0.1; u += 0.32) boxF(brick, F, u, u + 0.15, yT - 0.26, yT - 0.12, 0, 0.13, [0.98, 0.93, 0.88]); };
  const pipe = (F, u, y0, yT) => { const c = [0.95, 0.94, 0.88]; boxF(wood, F, u - 0.055, u + 0.055, y0 + 0.12, yT + 0.1, 0.08, 0.19, c); boxF(wood, F, u - 0.055, u + 0.055, y0 + 0.05, y0 + 0.16, 0.08, 0.34, c); };
  const bench = (F, u, y) => { const W = [0.24, 0.14, 0.09], I = [0.06, 0.06, 0.06]; for (let k = 0; k < 4; k++) boxF(wood, F, u - 0.85, u + 0.85, y + 0.42, y + 0.45, 0.32 + k * 0.12, 0.42 + k * 0.12, W); for (let k = 0; k < 3; k++) boxF(wood, F, u - 0.85, u + 0.85, y + 0.55 + k * 0.13, y + 0.65 + k * 0.13, 0.25 - k * 0.03, 0.28 - k * 0.03, W); for (const s of [-0.88, 0.88]) { boxF(wood, F, u + s - 0.03, u + s + 0.03, y, y + 0.92, 0.2, 0.27, I); boxF(wood, F, u + s - 0.03, u + s + 0.03, y, y + 0.62, 0.72, 0.78, I); boxF(wood, F, u + s - 0.03, u + s + 0.03, y + 0.58, y + 0.64, 0.24, 0.78, I); } };
  // a brick band round the head of an opening
  const hood = (F, h, th = 0.14, d = 0.05) => { setF(brick, F); const w = h.w / 2, sp = h.y + h.h - h.rise, N = 10, P = (i, o) => { const t = -Math.cos(i / N * Math.PI); return [h.c + t * (w + o), sp + Math.sqrt(Math.max(0, 1 - t * t)) * (h.rise + o), d]; }; for (let i = 0; i < N; i++) { const a = P(i, 0.01), b = P(i + 1, 0.01), c = P(i + 1, th), e = P(i, th); quadF(brick, F, a, b, c, e, [0, 0, 1], [a, b, c, e].map((p) => [p[1] / 4, p[0] / 4]), [1.06, 0.98, 0.9]); } };
  const front = (a, b, q, dir, plane, y0, yT, opt = {}) => {
    const F = frameTo(a, b, q), L = F.len, lo = dir === 'x' ? a[1] : a[0], hi = dir === 'x' ? b[1] : b[0];
    const os = OPEN.filter((o) => o.dir === dir && (Math.abs(o.a - plane) < 0.1 || Math.abs(o.b - plane) < 0.1) && o.c > lo && o.c < hi), hs = os.map((o) => holeIn(o, lo));
    const holes = [...hs, ...(opt.holes || [])];
    panel(brick, F, 0, L, y0, yT, holes, shade(y0, yT), 4, 0, 1.2);
    if (opt.tall) {   // the high front: every window in its own blind arch, a skin of brick 13 cm proud
      const bw = L / hs.length, skin = hs.map((h) => ({ c: h.c, w: Math.min(2.45, bw * 0.72), y: y0 + 1.05, h: yT - y0 - 1.75, rise: 0.95, pt: true }));
      panel(brick, F, 0, L, y0, yT - 0.4, skin, shade(y0, yT), 4, 0.13, 1.2); for (const s of skin) reveal(brick, F, s, 0.13, [0.5, 0.45, 0.4], 4, 0.13);
      hs.forEach((h, i) => { hood(F, h); boxF(brick, F, h.c - h.w / 2 - 0.12, h.c + h.w / 2 + 0.12, h.y - 0.1, h.y, 0, 0.08, [1.05, 1, 0.94]); if (i % 2 === 1 && i < hs.length - 1) pipe(F, (h.c + hs[i + 1].c) / 2 + 0.3, y0, yT); if (i % 2 === 0) bench(F, h.c, y0); });
    } else {
      // brick pilasters between the openings and a flat band over them
      const xs = [0, ...hs.slice(0, -1).map((h, i) => (h.c + h.w / 2 + hs[i + 1].c - hs[i + 1].w / 2) / 2), L];
      xs.forEach((x, i) => { const w = 0.24; boxF(brick, F, Math.max(0, x - w), Math.min(L, x + w), y0, yT - 0.3, 0, 0.09, [1, 0.94, 0.88]); if (i % 3 === 1) pipe(F, x, y0, yT); });
      boxF(brick, F, 0, L, yT - 0.55, yT - 0.36, 0, 0.09, [1, 0.94, 0.88]);
      hs.forEach((h, i) => { hood(F, h, 0.12, 0.03); if (h.k === 'win') { boxF(brick, F, h.c - h.w / 2 - 0.1, h.c + h.w / 2 + 0.1, h.y - 0.09, h.y, 0, 0.1, [1.05, 1, 0.94]); if (i % 4 === 1) bench(F, h.c, y0); } });
    }
    cornice(F, L, yT);
    // the steps up to the doors
    for (const h of hs) if (h.k === 'door' && h.y - y0 > 0.3) { const n = Math.round((h.y - y0) / 0.175); for (let k = 0; k < n; k++) boxF(steps, F, h.c - h.w / 2 - 0.12, h.c + h.w / 2 + 0.12, y0, y0 + (n - k) * (h.y - y0) / n - (k ? 0 : 0.002), k * 0.29, (k + 1) * 0.29 + 0.001, [0.92, 0.88, 0.8], 1.6); }
    return { F, hs };
  };
  front([FACE.w1, 150], [FACE.w1, 387], [200, 260], 'x', FACE.w1, C1, G0 + H.roof, { tall: true });
  front([381, 236], [586.5, 236], [480, 300], 'y', FACE.n2, C2, G0 + H.roof); front([381, 386], [586.5, 386], [480, 300], 'y', FACE.s2, C2, G0 + H.roof, { holes: [{ c: (391.5 - 381) / 7, w: 1.9, y: C2, h: 2.75, rise: 0.7, k: 'pass' }] });
  front([381, 236], [381, 386], [480, 300], 'x', FACE.w2, C2, G0 + H.roof); front([586.5, 236], [586.5, 386], [480, 300], 'x', FACE.e2, C2, G0 + H.roof);
  front([150, 150], [289, 150], [220, 260], 'y', FACE.n1, C1, G0 + H.roofLow); front([249, 387], [288, 387], [260, 260], 'y', FACE.s1, C1, G0 + H.roofLow); front([161, 387], [249, 387], [220, 260], 'y', FACE.s1, G0 - 4.7, G0 + H.roofLow);
  // the two gateways in the corners: taller than the wings, a wide arch in a frame of mouldings
  const gateway = (y, q, tint) => {
    const F = frameTo([288, y], [311, y], [300, q]), h = { c: 1.65, w: 2.05, y: C1, h: 3.75, rise: 0.95, k: 'pass' }, top = C1 + 5.55;
    panel(brick, F, 0, F.len, C1, top, [h], shade(C1, top), 4, 0.35, 1.1); reveal(brick, F, h, 1.5, tint, 4, 0.35, false); boxF(brick, F, -0.01, 0, C1, top, -1.2, 0.35); boxF(brick, F, 0, F.len, top, top + 0.16, -1.2, 0.5, [1.04, 1, 0.94]);
    panel(brick, { ...F, n: F.n.map((v) => -v) }, 0, F.len, C1, top, [h], shade(C1, top), 4, 1.15, 1.1);
    boxF(brick, F, 0, F.len, top - 0.6, top - 0.48, 0.35, 0.44); for (const u of [0.02, F.len - 0.3]) boxF(brick, F, u, u + 0.28, C1, top - 0.6, 0.35, 0.44, [1, 0.95, 0.9]);
    const P = (i, o) => { const t = -Math.cos(i / 12 * Math.PI); return [h.c + t * (h.w / 2 + o), h.y + h.h - h.rise + Math.sqrt(Math.max(0, 1 - t * t)) * (h.rise + o), 0.46]; }; setF(brick, F);
    for (const [o0, o1] of [[0.05, 0.17], [0.3, 0.38]]) for (let i = 0; i < 12; i++) { const a = P(i, o0), b = P(i + 1, o0), c = P(i + 1, o1), e = P(i, o1); quadF(brick, F, a, b, c, e, [0, 0, 1], [a, b, c, e].map((p) => [p[1] / 4, p[0] / 4]), [1.08, 1, 0.92]); }
  };
  gateway(150, 260, [0.8, 0.72, 0.62]); gateway(387, 260, [0.8, 0.72, 0.62]);
  // the plain inner face of the curtain on the town's side of the court
  { const F = frameTo([150, 150], [150, 270], [220, 210]); panel(brick, F, 0, F.len, C1, C1 + 4.45, [], shade(C1, C1 + 4.45), 4, 0, 1.2); }
  return { brick, pave, stone, wood, water, steps };
}
// alone, for the part viewer
export function build() { return show(make()); }
