// The brick castle of the archaeological mission on the Acropolis (late 1890s): its wings round the triangular court, the
// square tower to the north, the round tower with its drum and balustrade, traced from the satellite view (NOTES.md#castle).
import { Mesh, Group } from 'three';
import { Geo } from './geo.js';
import { hash } from './tex.js';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { courts } from './courtyard.js';
export const meta = { id: 'apadana-of-susa/castle', name: { fa: 'قلعهٔ شوش', en: 'Susa Castle' }, kind: 'building', place: 'apadana-of-susa', made: 'code', size: { w: 78, d: 98, h: 22 }, sources: ['NOTES.md#castle'], budget: { tris: 16000 } };
const Y = 9.0;
// polygons clockwise from above (x east, z south); heights over the hilltop
const TOWER = [[-143.9, 291.8], [-137, 294.6], [-141.3, 303.8], [-148.2, 300.8]], WEST = [[-144.3, 302], [-133.6, 307], [-145.2, 338.5], [-155, 334], [-154.6, 329]], EAST = [[-121.5, 312.5], [-109.5, 308.5], [-105.2, 337.5], [-116.2, 340]], CROSS = [[-156, 339], [-106, 338.5], [-105, 346], [-155, 346]];
const SWB = [[-156.3, 344], [-146.8, 345], [-149.2, 362.3], [-158.6, 359]], HALL = [[-146.8, 352.4], [-102.8, 364.8], [-104.5, 370.8], [-148.5, 357.6]], SMALL = [[-112.5, 347.5], [-106, 345.5], [-103.5, 356], [-109, 358.5]], TAIL = [[-99, 360], [-92, 357], [-87.3, 377.5], [-92.3, 384], [-104.5, 381], [-102, 370]], WT = [[-161.4, 328.5], [-153, 330.2], [-146.5, 334], [-148, 338], [-160, 336]];
const NCURT = [[-138, 294.3], [-119.5, 302.6], [-123, 309.5], [-141, 302.5]];
const centre = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
export function prism(g, P, y0, y1, batter = 0, roof = null) {
  const c = centre(P), off = (p, d) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [p[0] + (p[0] - c[0]) / l * d, p[1] + (p[1] - c[1]) / l * d]; }, n = P.length, A = P.map((p) => off(p, batter));
  for (let k = 0; k < n; k++) { const a = A[k], b = A[(k + 1) % n], d = P[(k + 1) % n], e = P[k]; g.quad([b[0], y0, b[1]], [a[0], y0, a[1]], [e[0], y1, e[1]], [d[0], y1, d[1]]); }
  const t = roof || g, m = t.p.length / 3; P.forEach((p) => t.v(p[0], y1 - (roof ? 0.5 : 0), p[1], 0, 1, 0)); for (let k = 1; k < n - 1; k++) t.i.push(m, m + k + 1, m + k);
}
/** merlons along the edges of a polygon */
export function crenels(g, P, y, w = 0.9, h = 0.75, gap = 0.8, d = 0.45) {
  for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(L / (w + gap))), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, st = L / n; for (let s = 0; s < n; s++) block(g, a, ux, uz, s * st + (st - w) / 2, w, y, h, d); }
}
function block(g, a, ux, uz, s, w, y, h, d, out = 0) { const px = -uz, pz = ux, q = (t, e) => [a[0] + ux * t + px * e, a[1] + uz * t + pz * e], A = [q(s, -out), q(s + w, -out), q(s + w, d), q(s, d)]; for (let k = 0; k < 4; k++) { const b = A[k], c = A[(k + 1) % 4]; g.quad([c[0], y, c[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [c[0], y + h, c[1]]); } g.quad(...[3, 2, 1, 0].map((k) => [A[k][0], y + h, A[k][1]])); }
function openings(dark, g, pale, P, edges, rows) {   // tall narrow windows with a lighter frame, set proud by a hair of the battered wall
  for (const e of edges) { const a = P[e], b = P[(e + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; for (const [y, n, w, h, o] of rows) for (let k = 0; k < n; k++) { const s = L * (k + 0.7) / (n + 0.4) - w / 2; block(dark, a, ux, uz, s, w, y, h, 0.1, o); for (const [ds, dw, dy, dh] of [[-0.14, 0.14, -0.1, h + 0.2], [w, 0.14, -0.1, h + 0.2], [-0.2, w + 0.4, h, 0.2], [-0.2, w + 0.4, -0.22, 0.16]]) block(g, a, ux, uz, s + ds, dw, y + dy, dh, 0.1, o + 0.12); if (w > 0.55) { block(pale, a, ux, uz, s + w / 2 - 0.035, 0.07, y, h, 0.05, o + 0.03); block(pale, a, ux, uz, s, w, y + h * 0.62, 0.07, 0.05, o + 0.03); } } }
}
export function build(env) {
  env = standalone(env, 'today');
  const G = new Group(), g = new Geo(), roof = new Geo(), dark = new Geo(), pale = new Geo(); G.name = 'castle'; g.tint(1, 0.97, 0.94);
  const wing = (P, h, bat, edges, rows, cr = true) => { prism(g, P, Y - 5, Y + h, bat, roof); if (cr) crenels(g, P, Y + h); for (const y of [h - 1.6, h - 5.6, h - 9.8]) if (y > 3) { const o = bat * (h - y) / h; strip(g, P, Y + y, 0.16, o); g.tint(0.62, 0.56, 0.52); strip(g, P, Y + y + 0.20, 0.10, o); g.tint(1.06, 1.02, 0.98); strip(g, P, Y + y + 0.40, 0.34, o); g.tint(1, 0.97, 0.94); } holes(dark, P, h, bat); if (rows) openings(dark, g, pale, P, edges, rows); };
  wing(TOWER, 17.5, 1.5, [0, 3, 1], [[Y + 12.2, 2, 0.95, 1.6, 0.55], [Y + 7.0, 3, 0.42, 1.25, 1.0]]); wing(WEST, 13, 0.9, [4, 3], [[Y + 8, 5, 0.6, 1.5, 0.4], [Y + 3.4, 4, 0.4, 1.0, 0.7]]); wing(EAST, 13, 0.9, [1], [[Y + 8, 7, 0.6, 1.5, 0.4], [Y + 3.4, 5, 0.4, 1.0, 0.7]]);
  wing(CROSS, 12, 0.5, [], null); wing(NCURT, 13, 0.7, [0], [[Y + 8.4, 5, 0.6, 1.4, 0.4], [Y + 4, 4, 0.4, 1.0, 0.6]]); wing(WT, 14.5, 0.8, [0], [[Y + 9, 1, 0.6, 1.5, 0.4]]); wing(SWB, 11, 0.6, [2, 3], [[Y + 6, 4, 0.7, 1.6, 0.35]]); wing(HALL, 9, 0.3, [2], [[Y + 4, 9, 1.0, 2.0, 0.2]], false); wing(SMALL, 11, 0.3, [0, 1], [[Y + 6.4, 3, 1.1, 2.2, 0.2]]); wing(TAIL, 6.5, 0.4, [1, 2], [[Y + 2.6, 5, 0.6, 1.2, 0.3]]);
  const stone = new Geo(), pave = new Geo(); courts({ g, dark, pale, stone, pave }, { WEST, EAST, CROSS, HALL }, 9.23);
  // the round tower: string courses, the drum with the flag, the iron-railed platform
  const rx = -116, rz = 307.2; g.lathe(rx, rz, [[7.0, Y - 5], [6.4, Y], [5.9, Y + 6], [5.9, Y + 6.2], [6.02, Y + 6.2], [6.02, Y + 6.45], [5.85, Y + 6.45], [5.6, Y + 11.4], [5.75, Y + 11.4], [5.75, Y + 11.7], [5.6, Y + 11.7], [5.5, Y + 14.2]], 48); roof.disc(rx, rz, 5.5, Y + 14.1, 32);
  g.lathe(rx - 0.9, rz - 0.6, [[2.9, Y + 14], [2.8, Y + 18.4], [2.9, Y + 18.4], [2.9, Y + 18.7], [2.7, Y + 18.7]], 28); roof.disc(rx - 0.9, rz - 0.6, 2.75, Y + 18.7, 24);
  // the balustrade: a light arcade of small round arches between brick posts (ref c085)
  { const R = 5.62, y0 = Y + 14.2, B = 36, at = (t, y, r = R) => { const a = t / B * 6.2832; return [rx + r * Math.cos(a), y, rz + r * Math.sin(a)]; }; for (let k = 0; k < B; k++) { if (k % 6 === 0) { const p = at(k, y0); g.box(p[0] - 0.24, y0 - 0.1, p[2] - 0.24, p[0] + 0.24, y0 + 2.0, p[2] + 0.24); } pale.rod(at(k, y0), at(k, y0 + 1.25), 0.075, 5); for (let s = 0; s < 6; s++) { const u = s / 6 * 3.1416, v = (s + 1) / 6 * 3.1416, f = (w) => at(k + 0.5 - 0.46 * Math.cos(w), y0 + 1.2 + 0.42 * Math.sin(w)); pale.rod(f(u), f(v), 0.075, 4); } for (const [y, r] of [[1.72, 0.1], [1.86, 0.08], [0.05, 0.08]]) pale.rod(at(k, y0 + y), at(k + 1, y0 + y), r, 4); } }
  // the small round tower at the western corner (satellite, c106)
  { const x = -159.3, z = 341; g.lathe(x, z, [[2.9, Y - 5], [2.5, Y + 6], [2.35, Y + 13.4], [2.5, Y + 13.4], [2.5, Y + 13.7], [2.35, Y + 13.7], [2.3, Y + 16.4], [2.45, Y + 16.4], [2.45, Y + 16.7], [2.3, Y + 16.7]], 28); roof.disc(x, z, 2.3, Y + 16.4, 20); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.2832, b = a + 0.36, p = (t, r, y) => [x + r * Math.cos(t), y, z + r * Math.sin(t)]; for (const [r, s] of [[2.32, 0], [1.95, 1]]) { const q = [p(b, r, Y + 16.6), p(a, r, Y + 16.6), p(a, r, Y + 17.3), p(b, r, Y + 17.3)]; s ? g.quad(q[3], q[2], q[1], q[0]) : g.quad(...q); } g.quad(p(b, 2.32, Y + 17.3), p(a, 2.32, Y + 17.3), p(a, 1.95, Y + 17.3), p(b, 1.95, Y + 17.3)); for (const [t, f] of [[a, 0], [b, 1]]) { const q = [p(t, 2.32, Y + 16.6), p(t, 1.95, Y + 16.6), p(t, 1.95, Y + 17.3), p(t, 2.32, Y + 17.3)]; f ? g.quad(q[3], q[2], q[1], q[0]) : g.quad(...q); } } }
  pale.rod([rx - 0.9, Y + 18.7, rz - 0.6], [rx - 0.9, Y + 25, rz - 0.6], 0.05, 5);
  for (const [a, y] of [[-2.2, 8.2], [-1.2, 8.2], [-0.3, 8.2], [-1.7, 4], [-0.7, 4]]) { const c = Math.cos(a), s = Math.sin(a), r = 5.84; dark.quad([rx + r * c - s * -0.3, Y + y, rz + r * s + c * -0.3], [rx + r * c - s * 0.3, Y + y, rz + r * s + c * 0.3], [rx + r * c - s * 0.3, Y + y + 1.5, rz + r * s + c * 0.3], [rx + r * c - s * -0.3, Y + y + 1.5, rz + r * s + c * -0.3]); }
  // the tall retaining wall: round the foot of the hill in a curved corner below the square tower (ref c117; its line is inferred, the
  // satellite view has it in shadow)
  { const RW = [[-160.5, 317], [-156.5, 304], [-154, 295], [-152, 290.2], [-149, 287], [-145, 285.6], [-140.5, 285.8], [-132, 288.6], [-122, 293], [-112, 296.4], [-104, 300]], n = RW.length, N = RW.map((p, k) => { const a = RW[Math.max(0, k - 1)], b = RW[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), P = (k, o, h) => [RW[k][0] + N[k][0] * o, h, RW[k][1] + N[k][1] * o];
    for (let k = 0; k + 1 < n; k++) for (const [o0, h0, o1, h1] of [[1.5, Y - 14, 0.12, Y - 0.35], [0.24, Y - 0.35, 0.2, Y + 0.3], [0.2, Y + 0.3, -6, Y + 0.25]]) g.quad(P(k + 1, o0, h0), P(k, o0, h0), P(k, o1, h1), P(k + 1, o1, h1)); }
  const brick = surf(env.u, { tex: 'brick', tile: [1.9, 0.96], stain: 0.42, far: true, putlog: true, color: 0xfff2e6, side: 2 }), add = (q, m, n) => { const o = new Mesh(q.build(), m); o.castShadow = o.receiveShadow = true; o.name = n; G.add(o); return o; };
  brick.color.setRGB(1.52, 1.56, 1.56); add(g, brick, 'castle-brick'); brick.emissive.set(0x8a5c38); env.night.push((l) => { brick.emissiveIntensity = l * 0.11; });   // lit from below in the evening
  add(roof, surf(env.u, { tex: 'kahgel', tile: [2, 2], color: 0xfff0dc }), 'castle-roof'); add(dark, surf(env.u, { tex: 'wood', tile: [1, 1], color: 0x6e645c }), 'castle-windows').castShadow = false; add(pale, surf(env.u, { tex: 'plaster', tile: [1, 1], color: 0xd9d4c8 }), 'castle-rail'); add(stone, surf(env.u, { tex: 'limestone', tile: [1.6, 1.6], tri: true, stain: 0.4, color: 0xf0e4cc }), 'castle-stones'); add(pave, surf(env.u, { tex: 'herring', tile: [2.9, 2.9], stain: 0.3, far: true }), 'castle-paving').castShadow = false; G.children[G.children.length - 1].material.color.setRGB(1.26, 1.10, 0.92); G.children[G.children.length - 2].material.color.setRGB(1.30, 1.18, 1.0);
  return G;
}
/** the square holes left by the masons' scaffold, in rows */
function holes(g, P, h, bat) {
  const c = centre(P); for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 1.75); for (let y = 1.2, j = 0; y < h - 1.9; y += 1.45, j++) for (let i = 0; i < n; i++) { if (hash(i + k * 40, j, 61) < 0.34) continue; const t = (i + 0.5 + (hash(i, j + k * 9, 62) - 0.5) * 0.3) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, l = Math.hypot(x - c[0], z - c[1]) || 1, o = bat * (h - y) / h + 0.05, w = 0.045 + 0.03 * hash(i, j + k * 7, 63), ux = (b[0] - a[0]) / L * w, uz = (b[1] - a[1]) / L * w, X = x + (x - c[0]) / l * o, Z = z + (z - c[1]) / l * o; g.quad([X + ux, Y + y, Z + uz], [X - ux, Y + y, Z - uz], [X - ux, Y + y + 0.12, Z - uz], [X + ux, Y + y + 0.12, Z + uz]); } }
}
function strip(g, P, y, d, off) { const c = centre(P), Q = P.map((p) => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (p[0] - c[0]) / l * (off + d), p[1] + (p[1] - c[1]) / l * (off + d)]; }); const n = Q.length; for (let k = 0; k < n; k++) { const a = Q[k], b = Q[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); block(g, a, (b[0] - a[0]) / L, (b[1] - a[1]) / L, 0, L, y, 0.22, 0.6); } }
