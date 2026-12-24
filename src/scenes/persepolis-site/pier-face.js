// The outer face of a Persepolis mud-brick wall, as the Treasury's was dug (the 1953 report, pp. 158 f., fig. 69 A: M): piers and shallow recesses by turns, one pair every 5.50 to 5.55 m, the piers 2.86 m wide; in the middle of each pier a blind slot
// shaped like an arrow, 13 cm wide and 1.30 to 1.50 m high; each recess 35 cm deep, less than 5 m high, in it from half a metre up a niche of three steps, 17.5 cm each. The report takes this face as the clue to "the facades of other Persepolitan
// structures", whose mud brick is gone. So it stands on the walls nobody has dug (T by the report's word); the stretches that were dug, the northern bastion and the eastern tower, have plain faces and keep them.
import { SB } from './tachara-geo.js';

export const PIER = { pitch: 5.54, w: 2.86, deep: 0.35, h: 4.9, sill: 0.5, step: 0.175, slot: 0.13, slotH: 1.4 };
// a slot like an arrow standing on its tail, drawn dark a finger before the face: at(s, y) -> [x, y, z]; its tail at y0
export function arrow(b, at, s, y0, out, { h = PIER.slotH, w = PIER.slot } = {}) { const o = [out[0], 0, out[1]], t = h - 0.24; b.q(at(s - w / 2, y0), at(s + w / 2, y0), at(s + w / 2, y0 + t), at(s - w / 2, y0 + t), o, 0.1, 0); b.q(at(s - w, y0 + t), at(s + w, y0 + t), at(s, y0 + h), at(s, y0 + h), o, 0.1, 0); }
// the face from (x0, z0) to (x1, z1), looking toward out = [ox, oz], from yb up to yt; y: the level the recesses stand on; s0, s1: how far it runs on past its ends; loop: the height of the loopholes under the top (0: none)
export function pierFace(w, dark, [x0, z0], [x1, z1], out, { yb, yt, y = yb, s0 = 0, s1 = null, loop = 0, pitch = PIER.pitch, slots = true, arrowH = PIER.slotH } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, end = s1 ?? L, at = (s, h, d = 0) => [x0 + ex * s - out[0] * d, h, z0 + ez * s - out[1] * d], O = [out[0], 0, out[1]], P = PIER, front = (a, b, h0, h1, d = 0) => b - a > 1e-3 && h1 - h0 > 1e-3 && w.q(at(a, h0, d), at(b, h0, d), at(b, h1, d), at(a, h1, d), O, 0.5, 0);
  const n = Math.max(0, Math.floor((L - P.w) / pitch + 0.15)), p = n ? (L - P.w) / n : 0, top = Math.min(y + P.h, yt - 1.6), D = (s, h) => at(s, h, -0.012);
  if (loop) { const m = n || Math.max(1, Math.round(L / pitch) - 0); for (let i = n ? 0 : 0; i <= (n ? n : m - 1); i++) arrow(dark, D, n ? P.w / 2 + i * p : (i + 0.5) * L / m, yt - loop, out); }
  if (!n || top - y < 2.2) { front(s0, end, yb, yt); return 0; }
  front(s0, end, yb, y); front(s0, end, top, yt);
  for (let i = 0; i <= n; i++) { const c = P.w / 2 + i * p, a = i ? c - P.w / 2 : s0, b = i < n ? c + P.w / 2 : end; front(a, b, y, top); if (slots) arrow(dark, D, c, y + P.sill, out, { h: arrowH }); if (i === n) break;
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
export async function build() { const { Group, Mesh } = await import('three'), { SOUTH } = await import('./edge-light.js'), g = new Group(), w = new SB(), d = new SB(); pierFace(w, d, [-9.7, 0], [9.7, 0], [0, 1], { yb: 0, yt: 10, loop: 3.6 }); g.add(new Mesh(w.build(), SOUTH.ground('plaster', { foot: 0, top: 10 })), new Mesh(d.build(), SOUTH.ground('beam', { color: 0x2a221b }))); return g; }
