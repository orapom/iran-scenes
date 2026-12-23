// The coppersmiths' square (koj-3, ava-6): the worn plaster fronts round it with the pointed mouths of three vaulted lanes,
// the maroon and cream tiles, and the trade spread over the pavement beside the north-west mouth. The small mosque on the
// south-west side is known only by name: a plain front with an arched door (inferred).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { SQ, sq, squareFronts, TURN, MR } from './layout.js';
import { shop } from './shops.js';
import { portal, curve } from './vault.js';
import { stack, burner, dish, pot } from './goods/pots.js';
import { box, ground } from './goods/kit.js';
import { pack } from './packs.js';
import { coping, dress, brokenPier, pole } from './square-walls.js';
import * as moto from './motorbike.js';

export const meta = {
  id: 'kazerun-bazaar/coppersmiths-square', name: { fa: 'میدان مسگرها', en: "Coppersmiths' Square" }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 28, d: 18, h: 8.6 }, sources: ['places/kazerun-bazaar/NOTES.md#plan', 'places/kazerun-bazaar/SOURCES.md'], budget: { tris: 60000 },
};
export const mouth = (x, z) => sq(SQ.mouth + x, -SQ.b + z);   // x to the right, z out of the wall, seen from the square facing the mouth
const yawOut = () => { const a = mouth(0, 0), b = mouth(0, 1); return Math.atan2(b[0] - a[0], b[1] - a[1]); };

export function square(B, old) {
  const open = [], f = B.of(old ? 'earth' : 'scallop'), N = 14, K = 9;
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) {
    const u0 = -SQ.a + i * 2 * SQ.a / N, u1 = u0 + 2 * SQ.a / N, v0 = -SQ.b + j * 2 * SQ.b / K, v1 = v0 + 2 * SQ.b / K, P = (u, v) => { const p = sq(u, v); return [p[0], 0, p[1]]; }, k = (u, v) => 0.7 + 0.3 * Math.min(1, Math.min(SQ.a - Math.abs(u), SQ.b - Math.abs(v)) / 2);
    f.quad(P(u0, v1), P(u1, v1), P(u1, v0), P(u0, v0), { uv: [[u0, -v1], [u1, -v1], [u1, -v0], [u0, -v0]], sky: [k(u0, v1), k(u1, v1), k(u1, v0), k(u0, v0)], lamp: 0.42 });
  }
  for (const s of squareFronts()) { const o = shop(B, s, 'square', { old, sky: 0.95 }); if (o) open.push(o); }
  const rf = 'vaultOld', top = 4.9;
  portal(B, sq(SQ.mouth - 2.8, -SQ.b), sq(SQ.mouth + MR, -SQ.b), rf, 4.2, top); portal(B, sq(10.5 - 2.6, -SQ.b), sq(10.5 + 2.6, -SQ.b), rf, 4, top); portal(B, sq(SQ.east + 2.6, SQ.b), sq(SQ.east - 2.6, SQ.b), rf, 3.9, top);
  for (const s of squareFronts()) coping(B, [s.x - s.R[0] * s.w / 2, s.z - s.R[1] * s.w / 2], [s.x + s.R[0] * s.w / 2, s.z + s.R[1] * s.w / 2], top);
  coping(B, sq(SQ.mouth - 2.8, -SQ.b), sq(SQ.mouth + MR, -SQ.b), top); coping(B, sq(10.5 - 2.6, -SQ.b), sq(10.5 + 2.6, -SQ.b), top); coping(B, sq(SQ.east + 2.6, SQ.b), sq(SQ.east - 2.6, SQ.b), top);
  for (const s of squareFronts()) if (s.was) { const y = (a, b, h) => [a[0] + (b[0] - a[0]) * h, a[1] + (b[1] - a[1]) * h], p = s.b, q = s.was, o = { col: [0.95, 0.93, 0.9], sky: [0.5, 0.5, 0.9, 0.9], lamp: 0.4 }; void y; B.of('old').quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], top, q[1]], [p[0], top, p[1]], o); B.of('old').quad([s.a[0], top - 0.1, s.a[1]], [p[0], top - 0.1, p[1]], [q[0], top - 0.1, q[1]], [q[0], top - 0.1, q[1]], { ...o, sky: 1 }); coping(B, p, q, top); }   // back to the old line
  mosqueFront(B); return open;
}
function mosqueFront(B) {   // along the south-west side, north of the street to Abafath
  const a = sq(-SQ.a, -0.4), b = sq(-SQ.a, -SQ.b), len = Math.hypot(b[0] - a[0], b[1] - a[1]), R = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], In = [R[1], -R[0]], H = 5.6, W = B.of('old'), hi = 1.1, m = len / 2, sp = 2.1, ri = 1.1;
  const P = (u, y, d = 0) => [a[0] + R[0] * u + In[0] * d, y, a[1] + R[1] * u + In[1] * d], o = { col: [1.02, 1, 0.96], sky: 0.95, lamp: 0.35 };
  W.quad(P(0, 0), P(m - hi, 0), P(m - hi, H), P(0, H), o); W.quad(P(m + hi, 0), P(len, 0), P(len, H), P(m + hi, H), o);
  const n = 14; for (let i = 0; i < n; i++) { const x0 = -1 + 2 * i / n, x1 = -1 + 2 * (i + 1) / n, y0 = sp + ri * curve(x0), y1 = sp + ri * curve(x1); W.quad(P(m + hi * x0, y0), P(m + hi * x1, y1), P(m + hi * x1, H), P(m + hi * x0, H), o); W.quad(P(m + hi * x0, y0, 0.5), P(m + hi * x1, y1, 0.5), P(m + hi * x1, y1), P(m + hi * x0, y0), { ...o, sky: 0.5 }); B.of('wood').quad(P(m + hi * x0, sp, 0.5), P(m + hi * x1, sp, 0.5), P(m + hi * x1, y1, 0.5), P(m + hi * x0, y0, 0.5), { ...o, sky: 0.5, col: [0.5, 0.62, 0.55] }); }
  W.quad(P(m - hi, 0), P(m - hi, 0, 0.5), P(m - hi, sp, 0.5), P(m - hi, sp), { ...o, sky: 0.6 }); W.quad(P(m + hi, 0, 0.5), P(m + hi, 0), P(m + hi, sp), P(m + hi, sp, 0.5), { ...o, sky: 0.6 });
  B.of('wood').quad(P(m - hi, 0, 0.5), P(m + hi, 0, 0.5), P(m + hi, sp, 0.5), P(m - hi, sp, 0.5), { ...o, sky: 0.5, col: [0.5, 0.62, 0.55] });
  const h = B.of('house'); h.quad(P(0, H - 0.4), P(len, H - 0.4), P(len, H - 0.4, 10), P(0, H - 0.4, 10), o); h.quad(P(len, 0, 10), P(0, 0, 10), P(0, H, 10), P(len, H, 10), o); h.quad(P(0, 0, 10), P(0, 0), P(0, H), P(0, H, 10), o); h.quad(P(len, 0), P(len, 0, 10), P(len, H, 10), P(len, H), o); h.quad(P(len, H - 0.4), P(0, H - 0.4), P(0, H), P(len, H), o);
  const c = P(m, 0, 5); h.lathe(c[0], H - 0.4, c[2], [[2.7, 0], [2.7, 0.7], [2.55, 1.4], [2, 2.3], [1.1, 3], [0.004, 3.4]], 28, { col: [1, 0.99, 0.95] });   // a low plastered dome over the prayer room
}

// what stands on the pavement by the mouth, in the mouth's own frame (x right, z towards the viewer), after koj-3
// a place by the turned wall right of the mouth: x along it, z out of it
export const T = (x, z) => { const c = Math.cos(TURN), s = Math.sin(TURN); return [MR + (x - 2.8) * c - z * s, (x - 2.8) * s + z * c]; };
export function turned(B, draw) {   // draws as for the straight wall, then turns what was drawn
  const n = new Map(); for (const k of ['crust', 'paint', 'pack', 'metal', 'shade', 'cloth', 'sign', 'old']) n.set(k, B.of(k).count); draw(); const c = Math.cos(TURN), s = Math.sin(TURN);
  for (const [k, i0] of n) { const b = B.of(k); for (let i = i0; i < b.count; i++) { const x = b.p[i * 3] - 2.8, z = b.p[i * 3 + 2], nx = b.n[i * 3], nz = b.n[i * 3 + 2]; b.p[i * 3] = MR + x * c - z * s; b.p[i * 3 + 2] = x * s + z * c; b.n[i * 3] = nx * c - nz * s; b.n[i * 3 + 2] = nx * s + nz * c; } }
}
export function wares(M, old) {
  const g = new Group(), B = new Bufs(), r = rng(21), ALU = [0.68, 0.685, 0.69], CO = [0.5, 0.17, 0.075], TIN = [0.42, 0.41, 0.385], c = old ? CO : ALU, c2 = old ? TIN : ALU;
  pot(B, 2.4, 0, 2.05, 0.46, 0.44, c, true); pot(B, 2.38, 0.47, 2.05, 0.34, 0.34, c2, true); pot(B, 2.75, 0, 1.0, 0.31, 0.32, c2); pot(B, 2.76, 0.34, 1.0, 0.26, 0.28, c); pot(B, 2.75, 0.64, 1.0, 0.19, 0.2, c2);
  stack(B, 2.25, 0.55, 0.22, 5, r, 0, c); stack(B, 1.85, 0.28, 0.16, 5, r, 0, c2); stack(B, 2.2, 1.35, 0.19, 2, r, 0, c); pot(B, 1.95, 0, 0.9, 0.15, 0.17, c2);
  { const [x, z] = T(3.75, 0.36); dish(B, x, z, 0.42, 0.38, 0.3, 0, c2); }
  if (!old) {
    burner(B, 3.35, 2.65, 0.25, 0.95); burner(B, 3.95, 3.35, 0.1, 1.15); burner(B, 4.72, 2.95, -0.3, 0.85, 0.5); burner(B, 4.74, 2.9, 0.3, 0.8, 0.78); burner(B, 4.9, 2.92, 0.5, 0.75, 1.02); burner(B, 5.45, 3.5, -0.4, 0.95); burner(B, 5.42, 3.52, 0.2, 0.85, 0.4);
    for (const y of [0, 0.34]) burner(B, 0.62, 2.0, 0.35, 0.8, y, [0.02, 0.045, 0.22]); B.of('metal').box(0.62, 0.52, 2.0, 0.42, 0.05, 0.42, { yaw: 0.35, col: ALU, sky: 0.85, lamp: 0.4 });
    const O = { sky: 0.85, lamp: 0.4 }; turned(B, () => { pack(B, 3.95, 0, 0.95, 0.5, 0.3, 0.36, 2, { yaw: 0.15, ...O }); pack(B, 3.9, 0.3, 0.95, 0.46, 0.27, 0.36, 0, { yaw: 0.05, ...O }); pack(B, 4.35, 0, 0.85, 0.42, 0.42, 0.36, 1, { yaw: -0.12, ...O }); pack(B, 2.78, 0.86, 1.02, 0.1, 0.32, 0.1, 4, { yaw: 0.3, ...O }); ground(B, 4.1, 0.9, 0.55); pack(B, 4.75, 0, 0.7, 0.5, 0.4, 0.4, 0, { yaw: 0.2, ...O }); pack(B, 4.72, 0.4, 0.7, 0.44, 0.3, 0.36, 2, { yaw: -0.1, ...O }); pack(B, 4.2, 0.42, 0.82, 0.42, 0.26, 0.34, 0, { yaw: 0.22, ...O }); }); barrow(B, 4.76, 3.05);
    pot(B, 2.85, 0, 1.6, 0.24, 0.26, c2, true); pot(B, 2.86, 0.27, 1.59, 0.17, 0.2, c); pot(B, 1.78, 0, 2.25, 0.2, 0.2, c2); pot(B, 1.77, 0.21, 2.25, 0.15, 0.16, c2); stack(B, 1.5, 0.75, 0.13, 6, r, 0, c2);
    for (let i = 0; i < 5; i++) B.of('cloth').lathe(0.0 + r() * 0.35, 0, 1.5 + r() * 0.4, [[0.1, 0], [0.17, 0.08], [0.16, 0.2], [0.07, 0.3], [0.02, 0.33]], 9, { col: [0.86, 0.87, 0.88], sky: 0.8, lamp: 0.4 });   // clear plastic bags
  }
  box(B, 'wood', 1.62, 0, 0.78, 0.36, 0.44, 0.34, [0.6, 0.48, 0.36], 0.4);   // the stool
  const big = old ? CO : ALU; B.of('metal').lathe(4.9, 0, 4.4, [[0.02, 0.02], [0.4, 0], [0.62, 0.08], [0.78, 0.3], [0.86, 0.36], [0.87, 0.38], [0.76, 0.31], [0.6, 0.11], [0.4, 0.04], [0.004, 0.04]], 48, { col: big, sky: 0.9, lamp: 0.4 });
  for (let i = 0; i < 4; i++) { stack(B, -2.6 - i * 0.42, 0.45 + (i % 2) * 0.3, 0.2, 1 + i % 3, r, 0, i % 2 ? c : c2); }
  // the great pan in the foreground with a lid leaning on its rim (koj-3)
  if (!old) { const L = { sky: 0.95, lamp: 0.4 }; B.of('metal').lathe(3.15, 0, 5.75, [[0.02, 0.02], [0.5, 0], [0.6, 0.06], [0.68, 0.34], [0.76, 0.38], [0.765, 0.4], [0.67, 0.36], [0.58, 0.09], [0.48, 0.035], [0.004, 0.035]], 56, { col: ALU, ...L }); ground(B, 3.15, 5.75, 0.95);
    const q = 0.42, C = [2.42, 0.34, 5.85], at = (a, r, h) => { const X = Math.cos(a) * r, Z = Math.sin(a) * r; return [C[0] + X * Math.cos(q) - h * Math.sin(q), C[1] + X * Math.sin(q) + h * Math.cos(q), C[2] + Z]; }; B.of('metal').sheet(48, 7, (u, v) => { const r = [0.44, 0.45, 0.43, 0.36, 0.26, 0.15, 0.07, 0.004][Math.round(v * 7)], h = [0, 0.015, 0.035, 0.055, 0.075, 0.09, 0.095, 0.096][Math.round(v * 7)]; return { p: at(-u * 6.2832, r, h), uv: [u * 3, v], ...L }; }, { col: [0.74, 0.745, 0.75] }); B.of('metal').bar(at(1.57, 0.08, 0.13), at(-1.57, 0.08, 0.13), 0.022, { col: [0.6, 0.6, 0.6], ...L }); for (const e of [1.57, -1.57]) B.of('metal').bar(at(e, 0.08, 0.09), at(e, 0.08, 0.13), 0.018, { col: [0.6, 0.6, 0.6], ...L }); }
  ground(B, 4.9, 4.4, 1.0); if (!old) ground(B, -1.75, 3.6, 1.0);
  if (!old) turned(B, () => { brokenPier(B, 5.62, 1.06, 4.78); pole(B, 4.98); }); dress(B, old); if (!old) moto.draw(B, -1.75, 3.6, -1.42);
  B.meshes(M, g); const o = mouth(0, 0); g.position.set(o[0], 0, o[1]); g.rotation.y = yawOut(); g.name = 'wares'; return g;
}
// a builder's barrow used as a stand for burners (koj-3)
function barrow(B, x, z) {
  const p = B.of('paint'), G = [0.12, 0.12, 0.11], o = { col: G, sky: 0.8, lamp: 0.35 }; ground(B, x, z, 0.6);
  p.sheet(8, 4, (u, v) => { const a = u * 2 - 1, k = Math.round(v * 4), w = [0.24, 0.3, 0.36, 0.38, 0.35][k], l = [0.3, 0.38, 0.46, 0.48, 0.45][k], y = [0.3, 0.32, 0.46, 0.5, 0.5][k], q = u * 6.2832; void a; return { p: [x + Math.cos(q) * w, y, z - Math.sin(q) * l], uv: [u, v], sky: 0.8, lamp: 0.35 }; }, { col: G }); p.quad([x - 0.3, 0.44, z + 0.36], [x + 0.3, 0.44, z + 0.36], [x + 0.3, 0.44, z - 0.36], [x - 0.3, 0.44, z - 0.36], { ...o, col: [0.07, 0.065, 0.06] });
  for (const e of [-1, 1]) { p.bar([x + e * 0.2, 0.32, z - 0.6], [x + e * 0.3, 0.52, z + 0.95], 0.035, o); p.bar([x + e * 0.27, 0.42, z + 0.3], [x + e * 0.27, 0, z + 0.36], 0.03, o); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + 1) / 14 * 6.2832; p.bar([x, 0.18 + Math.sin(a) * 0.15, z - 0.62 + Math.cos(a) * 0.15], [x, 0.18 + Math.sin(b) * 0.15, z - 0.62 + Math.cos(b) * 0.15], 0.06, { ...o, col: [0.02, 0.02, 0.02] }); }
}
export function build(ctx) { const g = new Group(), B = new Bufs(), M = mats(ctx); square(B, false); B.meshes(M, g); g.add(wares(M, false)); const o = new Group(); g.position.set(-SQ.c[0], 0, SQ.c[1]); o.add(g); return o; }
