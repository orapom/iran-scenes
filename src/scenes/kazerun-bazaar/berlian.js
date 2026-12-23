// The Berlian shopping complex south-east of Bazar-e Now, its south-western part: two halls side by side under long ribbed skylights with a bridge of
// roof between them, both read off the satellite image. No photo of it was found: everything below the roof is INFERRED from such arcades of the
// 1990s and 2000s: two storeys of shops, a gallery with a steel rail, a stair, tube lights. Its north-eastern part under grey roofs is not built.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { shop } from './shops.js';
import { front, BE, beWorld, inBerlian } from './layout.js';
import { tube, fan } from './prayer-kit.js';
import { berlianLife } from './berlian-life.js';
export const meta = {
  id: 'kazerun-bazaar/berlian', name: { fa: 'مجتمع تجاری برلیان، دو تالار نورگیردار (درون آن حدسی است)', en: 'Berlian shopping complex, the two skylit halls (inside inferred)' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 33, d: 27, h: 9.4 }, sources: ['places/kazerun-bazaar/NOTES.md#berlian'], budget: { tris: 60000 },
};
const { U, S, C, G } = BE, H = 7.9, GAL = 1.35;   // half length; strip half width; outer face of the halls; gallery floor
// draws in the local frame (x = u along the halls, z = w across them), then `place` turns it into the scene
export function berlian(B, open = []) {
  const L = new Bufs(), W = L.of('white'), p = L.of('paint'), t = L.of('terrazzo'), CR = { col: [0.86, 0.82, 0.74], sky: 0.5, lamp: 0.75 }, DARK = { col: [0.05, 0.06, 0.065], sky: 0.5, lamp: 0.7 }, ST = { col: [0.55, 0.55, 0.54], sky: 0.6, lamp: 0.6, skip: '' };
  const n = 16; for (let i = 0; i < n; i++) for (let j = 0; j < 12; j++) { const a = -U - 0.6 + i * (2 * U + 0.6) / n, b = a + (2 * U + 0.6) / n, c = -C + j * 2 * C / 12, d = c + 2 * C / 12, k = Math.abs((c + d) / 2) < S + 0.5 ? 0.4 : 0.8; t.quad([a, 0.02, d], [b, 0.02, d], [b, 0.02, c], [a, 0.02, c], { uv: [[a, -d], [b, -d], [b, -c], [a, -c]], sky: k, lamp: 0.7, col: Math.abs(c + 6.5) < 1.2 || Math.abs(d - 6.5) < 1.2 ? [0.8, 0.5, 0.42] : [1.05, 1.02, 0.95] }); }
  // upper storey: glazed shop fronts behind the gallery, along both long sides
  const N = 8, bay = 2 * U / N;
  for (const e of [-1, 1]) {
    const z = e * C, q = (m, x0, y0, x1, y1, out, o) => { const v = [[x0, y0, z - e * out], [x1, y0, z - e * out], [x1, y1, z - e * out], [x0, y1, z - e * out]]; if (e > 0) v.reverse(); L.of(m).quad(...v, o); };
    q('white', -U, G, U, H, 0, CR);
    for (let i = 0; i < N; i++) { const a = -U + i * bay + 0.16, b = a + bay - 0.32, lit = (i * 5 + (e > 0 ? 3 : 0)) % 4 > 0; q('body', a, G + 0.1, b, G + 2.6, 0.02, lit ? { col: [0.42, 0.36, 0.26], sky: 0.4, lamp: 1.1 } : DARK); for (const x of [a, (a + b) / 2, b]) p.box(x, G, z - e * 0.03, 0.05, 2.65, 0.05, ST); p.box((a + b) / 2, G + 2.6, z - e * 0.05, b - a, 0.5, 0.08, { col: [[0.45, 0.05, 0.05], [0.05, 0.13, 0.33], [0.75, 0.74, 0.7], [0.04, 0.24, 0.16]][(i + (e > 0 ? 2 : 0)) % 4], sky: 0.6, lamp: 0.9 });   // blank boards
      if (lit) for (let k = 0; k < 4; k++) { const x = a + 0.35 + k * (b - a - 0.7) / 3; p.box(x, G + 0.45, z - e * 0.045, 0.34, 1.15 + (k % 2) * 0.25, 0.03, { col: [[0.16, 0.02, 0.05], [0.03, 0.05, 0.14], [0.3, 0.24, 0.14], [0.02, 0.02, 0.02], [0.05, 0.16, 0.12]][(i * 3 + k) % 5], sky: 0.4, lamp: 0.9 }); } }
  }
  // galleries and the bridge between the halls
  const slab = (x0, x1, z0, z1) => { t.quad([x0, G, z1], [x1, G, z1], [x1, G, z0], [x0, G, z0], { sky: 0.6, lamp: 0.7 }); W.quad([x0, G - 0.3, z0], [x1, G - 0.3, z0], [x1, G - 0.3, z1], [x0, G - 0.3, z1], { ...CR, sky: 0.25 }); for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]], [[x1, z1], [x1, z0]]]) W.quad([a[0], G - 0.3, a[1]], [b[0], G - 0.3, b[1]], [b[0], G, b[1]], [a[0], G, a[1]], CR); };
  const rail = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / 1.2)); for (const y of [0.25, 0.5, 0.75, 1.02]) p.bar([a[0], G + y, a[1]], [b[0], G + y, b[1]], y > 1 ? 0.06 : 0.025, { col: [0.62, 0.62, 0.6], sky: 0.7, lamp: 0.7 }); for (let i = 0; i <= m; i++) p.box(a[0] + (b[0] - a[0]) * i / m, G, a[1] + (b[1] - a[1]) * i / m, 0.045, 1.02, 0.045, ST); };
  for (const e of [-1, 1]) { slab(-U, U, Math.min(e * C, e * (C - GAL)), Math.max(e * C, e * (C - GAL))); rail([-U + GAL, e * (C - GAL)], [U - GAL, e * (C - GAL)]); }
  slab(U - GAL, U, -C + GAL, C - GAL); for (const e of [-1, 1]) rail([U - GAL, e * (C - GAL)], [U - GAL, e * S]); slab(-U, U - GAL, -S, S); rail([-U, -S], [U - GAL, -S]); rail([-4.2, S], [U - GAL, S]); rail([-U, S], [-5.6, S]);
  // the stair: up along the bridge from the south-western end
  const M = 24, x0 = 3.6, dx = -0.33; for (let i = 0; i < M; i++) { const y = (i + 1) * G / M, x = x0 + dx * i; t.quad([x + dx, y, S + 1.45], [x, y, S + 1.45], [x, y, S + 0.05], [x + dx, y, S + 0.05], { sky: 0.6, lamp: 0.7 }); W.quad([x, y - G / M, S + 1.45], [x, y - G / M, S + 0.05], [x, y, S + 0.05], [x, y, S + 1.45], CR); }
  { const xe = x0 + dx * M; slab(xe - 1.35, xe, S, S + 1.45); rail([xe - 1.35, S + 1.45], [xe, S + 1.45]); rail([xe - 1.35, S], [xe - 1.35, S + 1.45]); for (const z of [S + 0.05, S + 1.45]) { W.quad([xe, G - 0.35, z], [x0, -0.1, z], [x0, 0.1, z], [xe, G - 0.02, z], CR); W.quad([x0, -0.1, z - 0.01], [xe, G - 0.35, z - 0.01], [xe, G - 0.02, z - 0.01], [x0, 0.1, z - 0.01], CR); } for (const y of [0.55, 1]) p.bar([x0, y, S + 1.42], [xe, G + y, S + 1.42], 0.05, { col: [0.62, 0.62, 0.6], sky: 0.7, lamp: 0.7 }); for (let i = 0; i <= 6; i++) p.box(x0 + (xe - x0) * i / 6, G * i / 6, S + 1.42, 0.045, 1, 0.045, ST); p.box(xe - 1.2, 0, S + 1.3, 0.25, G - 0.3, 0.25, { ...CR, skip: '' }); }
  for (let i = 0; i < 6; i++) { const x = -U + 1.2 + i * (2 * U - 2.4) / 5; for (const e of [-1, 1]) L.of('white').box(x, 0, e * (S - 0.22), 0.42, H, 0.42, { col: [0.8, 0.74, 0.62], sky: 0.5, lamp: 0.7, skip: '' }); if (i < 5) { tube(L, x + 2.2, G - 0.3, 0); tube(L, x + 2.2, H, 0); } }
  // the ends: north-east closed, south-west open towards the passage between w = -5 and 5
  W.quad([U, 0, -C], [U, 0, C], [U, H, C], [U, H, -C], { ...CR, sky: 0.45 }); for (const e of [-1, 1]) { L.of('shutter').box(U - 0.06, 0.1, e * 6.4, 0.05, 2.7, 4.2, { col: [0.7, 0.7, 0.68], sky: 0.5, lamp: 0.7, skip: '' }); L.of('body').box(U - 0.05, G + 0.3, e * 6.4, 0.05, 2, 5, { ...DARK, skip: '' }); }
  for (const [a, b] of [[C, 5], [-5, -C]]) W.quad([-U, 0, a], [-U, 0, b], [-U, H, b], [-U, H, a], { ...CR, sky: 0.45 }); W.quad([-U, 3.3, 5], [-U, 3.3, -5], [-U, H, -5], [-U, H, 5], CR); W.quad([-U - 0.5, 0, 5], [-U, 0, 5], [-U, 3.3, 5], [-U - 0.5, 3.3, 5], CR); W.quad([-U, 0, -5], [-U - 0.5, 0, -5], [-U - 0.5, 3.3, -5], [-U, 3.3, -5], CR); W.quad([-U - 0.5, 3.3, -5], [-U, 3.3, -5], [-U, 3.3, 5], [-U - 0.5, 3.3, 5], { ...CR, sky: 0.3 });
  // roofs: flat ones round the halls, the ribbed skylights over them, dark from above and bright from below
  const RO = { col: [0.62, 0.62, 0.56], sky: 1 }, D = C + 4.7, E = U + 0.5, flat = (z0, z1) => { L.of('house').quad([-E, H + 0.35, z1], [E, H + 0.35, z1], [E, H + 0.35, z0], [-E, H + 0.35, z0], RO); W.quad([-E, H, z0], [E, H, z0], [E, H, z1], [-E, H, z1], { ...CR, sky: 0.35 }); };
  flat(-S - 0.1, S + 0.1); flat(-D, -C + 0.05); flat(C - 0.05, D); for (const s of [-1, 1]) {
    const zc = s * (S + C) / 2, hw = (C - S) / 2, K = 24, Y = (z) => H + 0.42 + 0.55 * (1 - Math.abs(z - zc) / hw);
    for (let i = 0; i < K; i++) for (const e of [-1, 1]) { const a = -U + i * 2 * U / K, b = a + 2 * U / K, k = (i % 2) * 0.12 + 0.88, v = e > 0 ? [[a, Y(zc + hw), zc + hw], [b, Y(zc + hw), zc + hw], [b, Y(zc), zc], [a, Y(zc), zc]] : [[b, Y(zc - hw), zc - hw], [a, Y(zc - hw), zc - hw], [a, Y(zc), zc], [b, Y(zc), zc]];
      L.of('body').quad(...v, { col: [0.1 * k, 0.1 * k, 0.085 * k], sky: 1 }); L.of('cloth').quad(...[...v].reverse().map(([x, y, z]) => [x, y - 0.03, z]), { col: [1.5 * k, 1.55 * k, 1.42 * k], sky: 1, lamp: 0.45 }); }
    for (let i = 0; i <= 8; i++) { const x = -U + i * U / 4; for (const e of [-1, 1]) p.bar([x, H + 0.3, zc + e * hw], [x, H + 0.85, zc], 0.07, { col: [0.3, 0.32, 0.33], sky: 0.6, lamp: 0.5 }); p.bar([x, H + 0.3, zc - hw], [x, H + 0.3, zc + hw], 0.05, { col: [0.3, 0.32, 0.33], sky: 0.6, lamp: 0.5 }); }
    for (const e of [-1, 1]) { W.box(e * (U + 0.08), H, zc, 0.2, 1, 2 * hw + 0.3, { ...CR, skip: '' }); W.box(0, H - 0.02, zc + e * (hw + 0.07), 2 * U + 0.3, 0.47, 0.16, { ...CR, skip: '' }); }   // the kerb the glass stands on
    for (const x of [-7, 0, 7]) fan(L, x, H + 0.3, zc);
  }
  // outside
  const OUT = { col: [0.74, 0.68, 0.56], sky: 0.9, lamp: 0.1 }; W.quad([-E, 0, D], [E, 0, D], [E, H + 0.7, D], [-E, H + 0.7, D], OUT); W.quad([E, 0, -D], [-E, 0, -D], [-E, H + 0.7, -D], [E, H + 0.7, -D], OUT); W.quad([E, 0, D], [E, 0, -D], [E, H + 0.7, -D], [E, H + 0.7, D], OUT);
  W.quad([-E, 3.4, -D], [-E, 3.4, D], [-E, H + 0.7, D], [-E, H + 0.7, -D], OUT); for (const [a, b] of [[5, D], [-D, -5]]) W.quad([-E, 0, a], [-E, 0, b], [-E, 3.4, b], [-E, 3.4, a], OUT); for (const [z0, z1] of [[-D, -D + 0.25], [D - 0.25, D]]) L.of('house').box(0, H + 0.35, (z0 + z1) / 2, 2 * E, 0.35, 0.25, { ...RO, skip: '' });
  berlianLife(L);
  for (const [k, b] of Object.entries(L.b)) move(B.of(k), b);
  // ground floor: real shops with their wares, both long sides
  for (const e of [-1, 1]) for (let i = 0; i < N; i++) { const a = beWorld(-U + i * bay, e * C), b = beWorld(-U + (i + 1) * bay, e * C), f = front(...(e < 0 ? [a, b] : [b, a]), { lane: 'berlian-hall', side: e, i, depth: 4.4, indoor: true, trade: ['clothes', 'shoes', 'cloth', 'clothes', 'gold', 'shoes', 'clothes', 'cloth'][(i * 3 + (e > 0 ? 1 : 0)) % 8], seed: 2300 + i * 41 + (e > 0 ? 500 : 0) }), o = shop(B, f, 'shed', { sky: 0.5 }); if (o) open.push(o); }
  return open;
}
function move(to, b) {   // from the local frame into the scene
  const i0 = to.count, [ax, az] = beWorld(0, 0), [ux, uz] = beWorld(1, 0), [wx, wz] = beWorld(0, 1), a = [ux - ax, uz - az], c = [wx - ax, wz - az];
  for (let i = 0; i < b.count; i++) { const x = b.p[i * 3], z = b.p[i * 3 + 2], nx = b.n[i * 3], nz = b.n[i * 3 + 2]; to.v(ax + a[0] * x + c[0] * z, b.p[i * 3 + 1], az + a[1] * x + c[1] * z, a[0] * nx + c[0] * nz, b.n[i * 3 + 1], a[1] * nx + c[1] * nz, b.t[i * 2], b.t[i * 2 + 1], [b.c[i * 3], b.c[i * 3 + 1], b.c[i * 3 + 2]], b.l[i * 2], b.l[i * 2 + 1], b.o[i * 2], b.o[i * 2 + 1]); }
  for (const k of b.i) to.i.push(i0 + k);
}
export function berlianAt(M, open) { const B = new Bufs(), g = new Group(); g.name = 'berlian'; berlian(B, open); B.meshes(M, g); return g; }
export function build(ctx) { const g = berlianAt(mats(ctx), []), o = new Group(), c = beWorld(0, 0); g.position.set(-c[0], 0, -c[1]); o.add(g); void inBerlian; return o; }
