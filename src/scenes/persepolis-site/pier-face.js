// The outer face of a Persepolis mud-brick wall, as the Treasury's was dug (the 1953 report, pp. 158 f., fig. 69 A: M): piers and shallow recesses by turns, one pair every 5.50 to 5.55 m, the piers 2.86 m wide; in the middle of each pier a blind slot
// shaped like an arrow, 13 cm wide and half a metre deep (pier-slot.js); each recess 35 cm deep, less than 5 m high, in it from half a metre up a niche of three steps, 17.5 cm each. The report takes this face as the clue to "the facades of other Persepolitan
// structures", whose mud brick is gone. So it stands on the walls nobody has dug (T by the report's word); the stretches that were dug, the northern bastion and the eastern tower, have plain faces and keep them.
// The row of loopholes high on these walls is ours (A): plain narrow slits, for no page gives them a shape.
import { SB } from './tachara-geo.js';
import { ARROW, SLIT, halfOf } from './pier-slot.js';

export const PIER = { pitch: 5.54, w: 2.86, deep: 0.35, h: 4.9, sill: 0.5, step: 0.175 };
// a flat face a..b, h0..h1 with slots in it: holes [{ c, y, shape, kind }], c the middle, y the lip; at(s, y, d): d into the wall; the slots' insides go to `slots`
export function sheet(w, at, O, a, b, h0, h1, holes, slots, d = 0) {
  const q = (s0, s1, y0, y1) => s1 - s0 > 1e-3 && y1 - y0 > 1e-3 && w.q(at(s0, y0, d), at(s1, y0, d), at(s1, y1, d), at(s0, y1, d), O, 0.5, 0); let s = a;
  for (const h of holes.filter((k) => k.c - 0.2 > a && k.c + 0.2 < b && k.y > h0 && k.y + k.shape.h < h1).sort((p, r) => p.c - r.c)) { const H = halfOf(h.shape); q(s, h.c - H, h0, h1); q(h.c - H, h.c + H, h0, h.y); q(h.c - H, h.c + H, h.y + h.shape.h, h1); slots.cut((u, y, e) => at(h.c + u, y, d + e), h.y, { ...h, wall: w }); s = h.c + H; }
  q(s, b, h0, h1);
}
// the face from (x0, z0) to (x1, z1), looking toward out = [ox, oz], from yb up to yt; y: the level the recesses stand on; s0, s1: how far it runs on past its ends; loop: the height of the loopholes' lips under the top (0: none); cuts: the Slots that take the insides of slots and loopholes
export function pierFace(w, cuts, [x0, z0], [x1, z1], out, { yb, yt, y = yb, s0 = 0, s1 = null, loop = 0, pitch = PIER.pitch, slots = true } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, end = s1 ?? L, at = (s, h, d = 0) => [x0 + ex * s - out[0] * d, h, z0 + ez * s - out[1] * d], O = [out[0], 0, out[1]], P = PIER, front = (a, b, h0, h1, d = 0) => b - a > 1e-3 && h1 - h0 > 1e-3 && w.q(at(a, h0, d), at(b, h0, d), at(b, h1, d), at(a, h1, d), O, 0.5, 0);
  const n = Math.max(0, Math.floor((L - P.w) / pitch + 0.15)), p = n ? (L - P.w) / n : 0, top = Math.min(y + P.h, yt - 1.6);
  const m = n || Math.max(1, Math.round(L / pitch)), high = loop ? Array.from({ length: n ? n + 1 : m }, (_, i) => ({ c: n ? P.w / 2 + i * p : (i + 0.5) * L / m, y: yt - loop, shape: SLIT })) : [];
  if (!n || top - y < 2.2) { sheet(w, at, O, s0, end, yb, yt, high, cuts); return 0; }
  front(s0, end, yb, y); sheet(w, at, O, s0, end, top, yt, high, cuts);
  for (let i = 0; i <= n; i++) { const c = P.w / 2 + i * p, a = i ? c - P.w / 2 : s0, b = i < n ? c + P.w / 2 : end; sheet(w, at, O, a, b, y, top, slots ? [{ c, y: y + P.sill, shape: ARROW }] : [], cuts); if (i === n) break;
    // the recess and its niche, each a box open to the front: back, two sides, the head, the sill
    const r0 = b, r1 = b + p - P.w, box = (u0, u1, h0, h1, d0, d1) => { for (const [u, q] of [[u0, 1], [u1, -1]]) w.q(at(u, h0, d0), at(u, h0, d1), at(u, h1, d1), at(u, h1, d0), [ex * q, 0, ez * q], 0.5, 0); w.q(at(u0, h1, d0), at(u1, h1, d0), at(u1, h1, d1), at(u0, h1, d1), [0, -1, 0], 0.5, 0); w.q(at(u0, h0, d0), at(u1, h0, d0), at(u1, h0, d1), at(u0, h0, d1), [0, 1, 0], 0.5, 0); };
    const N = [[r0, r1, y, top, P.deep], ...[0, 1, 2].map((k) => [r0 + 0.44 + k * P.step, r1 - 0.44 - k * P.step, y + P.sill, top - 0.3 - k * P.step, P.deep + (k + 1) * P.step])];
    N.forEach(([u0, u1, h0, h1, d], k) => { box(u0, u1, h0, h1, k ? N[k - 1][4] : 0, d); const q = N[k + 1]; if (!q) return front(u0, u1, h0, h1, d); front(u0, u1, h0, q[2], d); front(u0, u1, q[3], h1, d); front(u0, q[0], q[2], q[3], d); front(q[1], u1, q[2], q[3], d); }); }
  return n;
}
export const meta = {
  id: 'persepolis-site/pier-face', name: { fa: 'نمای پشت‌بندی دیوار خشتی، با تیرکش و تاقچهٔ سه‌پله', en: 'The face of a mud-brick wall: piers, arrow slots, stepped niches' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 19.5, d: 1, h: 10 }, sources: ['places/persepolis-site/NOTES.md#white-grey-or-green'], budget: { tris: 1500 },
};
export async function build() { const { Group, Mesh } = await import('three'), { SOUTH } = await import('./edge-light.js'), { Slots, slotLook } = await import('./pier-slot.js'), g = new Group(), w = new SB(), d = new Slots(), P = () => SOUTH.ground('plaster', { foot: 0, top: 10 }); pierFace(w, d, [-9.7, 0], [9.7, 0], [0, 1], { yb: 0, yt: 10, loop: 3.6 }); g.add(new Mesh(w.build(), P()), new Mesh(d.build(), slotLook(P()))); return g; }
