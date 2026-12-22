// The coppersmiths' square (koj-3, ava-6): the worn plaster fronts round it with the pointed mouths of three vaulted lanes,
// the maroon and cream tiles, and the trade spread over the pavement beside the north-west mouth. The small mosque on the
// south-west side is known only by name: a plain front with an arched door (inferred).
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
import { rng } from '../../tex.js';
import { SQ, sq, squareFronts } from './layout.js';
import { shop } from './shops.js';
import { portal, curve } from './vault.js';
import { stack, burner, dish, pot } from './goods/pots.js';
import { box, ground } from './goods/kit.js';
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
  portal(B, sq(SQ.mouth - 2.8, -SQ.b), sq(SQ.mouth + 2.8, -SQ.b), rf, 4.2, top); portal(B, sq(10.5 - 2.6, -SQ.b), sq(10.5 + 2.6, -SQ.b), rf, 4, top); portal(B, sq(SQ.east + 2.6, SQ.b), sq(SQ.east - 2.6, SQ.b), rf, 3.9, top);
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
export function wares(M, old) {
  const g = new Group(), B = new Bufs(), r = rng(21), ALU = [0.47, 0.475, 0.48], CO = [0.5, 0.17, 0.075], TIN = [0.42, 0.41, 0.385], c = old ? CO : ALU, c2 = old ? TIN : ALU;
  pot(B, 2.95, 0, 1.75, 0.46, 0.44, c, true); pot(B, 2.93, 0.47, 1.75, 0.34, 0.34, c2, true); pot(B, 2.75, 0, 1.0, 0.31, 0.32, c2); pot(B, 2.76, 0.34, 1.0, 0.26, 0.28, c); pot(B, 2.75, 0.64, 1.0, 0.19, 0.2, c2);
  stack(B, 2.25, 0.55, 0.22, 5, r, 0, c); stack(B, 1.85, 0.28, 0.16, 5, r, 0, c2); stack(B, 2.2, 1.35, 0.19, 2, r, 0, c); pot(B, 1.95, 0, 0.9, 0.15, 0.17, c2);
  dish(B, 3.75, 0.36, 0.42, 0.38, 0.3, 0, c2); dish(B, -2.2, 1.62, 0.1, 0.36, 0.06, 0, [0.62, 0.63, 0.64]);
  if (!old) {
    burner(B, 3.35, 2.65, 0.25, 0.95); burner(B, 3.95, 3.35, 0.1, 1.15); burner(B, 4.75, 1.6, -0.3, 0.9); burner(B, 4.8, 1.55, 0.1, 0.85, 0.32);
    for (const y of [0, 0.34]) burner(B, 0.62, 2.0, 0.35, 0.8, y, [0.02, 0.045, 0.22]);
    box(B, 'paint', 3.95, 0, 0.95, 0.5, 0.3, 0.36, [0.2, 0.42, 0.09], 0.15); box(B, 'paint', 3.9, 0.3, 0.95, 0.46, 0.27, 0.36, [0.5, 0.31, 0.15], 0.05); box(B, 'paint', 4.35, 0, 0.85, 0.42, 0.42, 0.36, [0.52, 0.33, 0.17], -0.12);
    for (let i = 0; i < 5; i++) B.of('cloth').lathe(0.0 + r() * 0.35, 0, 1.5 + r() * 0.4, [[0.1, 0], [0.17, 0.08], [0.16, 0.2], [0.07, 0.3], [0.02, 0.33]], 9, { col: [0.86, 0.87, 0.88], sky: 0.8, lamp: 0.4 });   // clear plastic bags
  }
  box(B, 'wood', 1.62, 0, 0.78, 0.36, 0.44, 0.34, [0.6, 0.48, 0.36], 0.4);   // the stool
  const big = old ? CO : ALU; B.of('metal').lathe(4.9, 0, 4.4, [[0.02, 0.02], [0.4, 0], [0.62, 0.08], [0.78, 0.3], [0.86, 0.36], [0.87, 0.38], [0.76, 0.31], [0.6, 0.11], [0.4, 0.04], [0.004, 0.04]], 36, { col: big, sky: 0.9, lamp: 0.4 });
  for (let i = 0; i < 4; i++) { stack(B, -2.6 - i * 0.42, 0.45 + (i % 2) * 0.3, 0.2, 1 + i % 3, r, 0, i % 2 ? c : c2); }
  ground(B, 4.9, 4.4, 1.0); if (!old) ground(B, -4.1, 1.9, 1.0);
  if (!old) brokenPier(B, r); if (!old) moto.draw(B, -4.1, 1.9, 1.35);
  B.meshes(M, g); const o = mouth(0, 0); g.position.set(o[0], 0, o[1]); g.rotation.y = yawOut(); g.name = 'wares'; return g;
}
// right of the shutter the plaster has come off a pier from top to bottom, bare rubble and mortar behind (koj-3)
function brokenPier(B, r) {
  const n = 30, X = 5.66, e = Array.from({ length: n + 1 }, (_, i) => [0.13 + 0.1 * r() + 0.05 * Math.sin(i * 0.9), 0.13 + 0.14 * r() + 0.06 * Math.sin(i * 0.7 + 2)]), H = 3.7;
  for (const [m, k, z, col] of [['old', 1.22, 0.006, [0.5, 0.46, 0.4]], ['earth', 1, 0.012, [0.95, 0.98, 1.05]]]) B.of(m).sheet(4, n, (u, v) => { const [a, b] = e[Math.round(v * n)], x = X - a * k + (a + b) * k * u; return { p: [x, 0.02 + v * H, z + (k === 1 ? 0.018 * Math.sin(u * 9 + v * 31) + 0.018 : 0)], uv: [x, v * H], sky: 0.9, lamp: 0.35 }; }, { col });
}
export function build(ctx) { const g = new Group(), B = new Bufs(), M = mats(ctx); square(B, false); B.meshes(M, g); g.add(wares(M, false)); const o = new Group(); g.position.set(-SQ.c[0], 0, SQ.c[1]); o.add(g); return o; }
