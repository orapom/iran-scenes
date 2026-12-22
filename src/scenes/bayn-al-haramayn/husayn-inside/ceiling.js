// The flat ceiling over the four aisles (ho02, ho95, ho98, ho99): three rows of sunken square panels in painted glass between pale strips with
// flowers, each in a bright mirror frame. In the middle row stand the raised lanterns of lantern.js, exactly under the white domes of the roof.
import { Group, Mesh } from 'three';
import { fit, join, level, plate, quads } from './geo.js';
import { make } from './mats.js';
import { AISLE, BLK, H, LANTERNS, OUT } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-ceiling', name: { fa: 'سقف آینه‌ای صحن', en: 'Mirror and glass ceiling of the court' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 90, d: 99, h: 0.4 }, sources: ['refs ho02, ho95, ho98, ho99', 'NOTES.md#roof'], budget: { tris: 9000, textures: 4 } };

const MID = 9.4, UP = 0.32, RIM = 0.38;
// every panel: { u0, u1, v0, v1, mid } in plan, and the lanterns' squares; also read by the floor for what it mirrors
export function panels() {
  const out = [], wells = [];
  const AIS = [{ long: 'u', a: OUT.u0, b: OUT.u1, c0: BLK.v1, c1: OUT.v1, mid: AISLE.s, own: ([, v]) => v > BLK.v1 }, { long: 'u', a: OUT.u0, b: OUT.u1, c0: OUT.v0, c1: BLK.v0, mid: AISLE.n, own: ([, v]) => v < BLK.v0 },
    { long: 'v', a: BLK.v0, b: BLK.v1, c0: OUT.u0, c1: BLK.u0, mid: AISLE.w, own: ([u, v]) => u < 0 && v > BLK.v0 && v < BLK.v1 }, { long: 'v', a: BLK.v0, b: BLK.v1, c0: BLK.u1, c1: OUT.u1, mid: AISLE.e, own: ([u, v]) => u > 0 && v > BLK.v0 && v < BLK.v1 }];
  for (const A of AIS) {
    const t = (l) => (A.long === 'u' ? l[0] : l[1]), L = LANTERNS.filter(A.own).sort((p, q) => t(p) - t(q)), cells = []; let at = A.a;
    const gap = (a, b) => { const n = Math.max(1, Math.round((b - a) / 5.8)); if (b - a < 0.8) return; for (let i = 0; i < n; i++) cells.push([a + (b - a) * i / n, a + (b - a) * (i + 1) / n, null]); };
    for (const l of L) { const s = l[2] + 0.35, a = Math.max(A.a, t(l) - s), b = Math.min(A.b, t(l) + s); gap(at, a); cells.push([a, b, l]); at = b; } gap(at, A.b);
    const m0 = A.mid - MID / 2, m1 = A.mid + MID / 2, put = (a, b, c, d, mid) => { if (b - a < 0.9 || d - c < 0.9) return; out.push(A.long === 'u' ? { u0: a, u1: b, v0: c, v1: d, mid } : { u0: c, u1: d, v0: a, v1: b, mid }); };
    for (const [a, b, l] of cells) { const x = a + 0.35, y = b - 0.35; put(x, y, A.c0 + 0.55, m0 - 0.35, false); put(x, y, m1 + 0.35, A.c1 - 0.55, false); if (l) wells.push(l); else put(x, y, m0 + 0.35, m1 - 0.35, true); }
  }
  return { out, wells };
}
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), { out, wells } = panels(), y = H.ceil, P = { ceilRound: [], ceilGarden: [], ceilNet: [] }, rim = []; g.name = 'inside-ceiling';
  const R = (p) => [[p.u0, -p.v0], [p.u1, -p.v0], [p.u1, -p.v1], [p.u0, -p.v1]], ring = (a, b, c, d) => [[a, -c], [b, -c], [b, -d], [a, -d]];
  const soffit = plate(ring(OUT.u0, OUT.u1, OUT.v0, OUT.v1), [ring(BLK.u0, BLK.u1, BLK.v0, BLK.v1), ...out.map(R), ...wells.map(([u, v, s]) => ring(u - s, u + s, v - s, v + s))]).rotateX(-Math.PI / 2).translate(0, y, 0);
  const turn = (q) => { const p = q.attributes.position, n = q.attributes.normal, u = q.attributes.uv; for (let i = 0; i < p.count; i++) n.setXYZ(i, 0, -1, 0); if (q.index) { const x = q.index; for (let i = 0; i < x.count; i += 3) { const a = x.getX(i); x.setX(i, x.getX(i + 2)); x.setX(i + 2, a); } } void u; return q; };      // seen from below
  g.add(new Mesh(turn(soffit), M.beam)); yield;
  out.forEach((p, i) => {
    const { u0, u1, v0, v1 } = p, k = RIM, h = y + UP, q = level(u0 + k, u1 - k, v0 + k, v1 - k, h, false); fit(q, u0 + k, v0 + k, u1 - u0 - 2 * k, v1 - v0 - 2 * k);
    (p.mid ? P.ceilRound : i % 3 === 0 ? P.ceilNet : i % 3 === 1 ? P.ceilGarden : P.ceilRound).push(q);
    const A = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], B = [[u0 + k, v0 + k], [u1 - k, v0 + k], [u1 - k, v1 - k], [u0 + k, v1 - k]], C = A.map((a, j) => [(a[0] * 0.55 + B[j][0] * 0.45), (a[1] * 0.55 + B[j][1] * 0.45)]);
    for (let j = 0; j < 4; j++) { const n = (j + 1) % 4, l = Math.hypot(A[n][0] - A[j][0], A[n][1] - A[j][1]); for (const [a, b, c, d, y0, y1] of [[A[j], A[n], C[n], C[j], y, y + UP * 0.75], [C[j], C[n], B[n], B[j], y + UP * 0.6, h]]) { const V = [[a, y0, 0, 0], [b, y0, l, 0], [c, y1, l, 0.4], [d, y1, 0, 0.4]], X = [0, 1, 2, 0, 2, 3]; rim.push(quads(X.flatMap((t) => [V[t][0][0], V[t][1], V[t][0][1]]), X.flatMap((t) => [V[t][2], V[t][3]]))); } }
  });
  for (const [k, l] of Object.entries(P)) if (l.length) { const m = new Mesh(join(l), M[k]); m.name = k; g.add(m); } yield; g.add(new Mesh(join(rim), M.trim));
  g.traverse((o) => { o.userData.noCollide = true; }); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
