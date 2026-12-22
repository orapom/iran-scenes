// The plan of the inside of the Husayn shrine: one frame for every part. Local axes: u to the building's east, v to its south (the qibla side),
// the origin under the gold dome, y = 0 on the court's floor; the whole is turned 12.64 degrees, as the court's outline on the map is.
// Where the numbers come from (C unless said; NOTES.md, "Imam Husayn shrine, inside", 16):
//   outline     the court's roof on the map is a rectangle of 86.3 x 94.8 m in this frame (OpenStreetMap). The arcades stand 2 m outside it (assumed: that
//               gives 6000 m2 of floor beside the block, the published figure, and the width of ho98)
//   aisles      the 14 white roof domes stand in four straight lines, 33 m east and west, 39.5 m north, 37.5 m south of the gold dome: the middle lines of
//               the four aisles. With the outer walls they give the block's faces; the square opening in the roof (ho102, 41 m wide) gives the same width
//   heights     ho13, ho71, ho97 with people for scale and the roof's height (NOTES 10): +-10 %
//   floor       1.75 m below the plaza: ten risers counted on ho143. The old text's 2.30 m does not fit the photos
import { HUSAYN, HUSAYN_DOME, HUSAYN_FRONT } from '../plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-plan', name: { fa: 'نقشهٔ درون حرم امام حسین', en: 'Plan of the inside, Husayn shrine' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md', 'plans/husayn-inside.svg'], budget: { tris: 0 } };

export const TURN = 12.64 * Math.PI / 180, FLOOR = -1.75;
const C = Math.cos(TURN), S = Math.sin(TURN), [X0, Z0] = HUSAYN_DOME.c;
export const toLocal = (x, z) => [(x - X0) * C + (z - Z0) * S, -(x - X0) * S + (z - Z0) * C];
export const toWorld = (u, v) => [X0 + u * C - v * S, Z0 + u * S + v * C];
// puts a group into the local frame
export const seat = (g, y = FLOOR) => { g.position.set(X0, y, Z0); g.rotation.y = -TURN; return g; };

export const OUT = { u0: -43.2, u1: 47.1, v0: -49.4, v1: 49.4 };      // faces of the outer arcades
export const BLK = { u0: -21.8, u1: 19.3, v0: -29.8, v1: 26, back: 19 };      // the sanctuary block; its south 7 m (from `back`) are the tarma: with the gold iwan about the published 10 m. So deep, the minarets' feet stand half out of the back wall, as on hi09
export const UC = -1.25;      // the axis of gold iwan, minarets and Bab al-Qibla
export const AISLE = { n: -39.6, s: 37.7, w: -32.5, e: 33.2 };
// heights above the court's floor
export const H = { plat: 1.0, low: [4.3, 6.5], ledge: 7.95, up: [8.2, 9.2, 10.7], band: [10.9, 11.6], ceil: 11.6, impost: 5.6, small: 7.0, wall: 8.3, big: 8.75, mid: 10.6, tceil: 8.0, roof: 8.32 };
export const LOWW = 3.5, UPW = 3.2, PITCH = 4.7;      // arch widths; bay pitch about 4.7 m (ho96, by people's height)

// the raised lanterns: under each white dome of the roof, [u, v, half side]
export const LANTERNS = HUSAYN.domes.filter((d) => d.colour === 'white').map((d) => [...toLocal(...d.c), Math.min(4.7, d.r * 0.82), d.r]);

// chandeliers: two rows over each aisle (ho95, ho98): [first, step, count] along it, offsets across it
export const LAMPS = { s: { at: [-37, 8.8, 10], off: 6.3 }, n: { at: [-37, 8.8, 10], off: 5.2 }, w: { at: [-24, 8.8, 6], off: 5.6 }, e: { at: [-24, 8.8, 6], off: 6.4 } };
// [u, v, foot over the floor, scale]
export const lampSpots = () => [...rows(), [UC, 21, 5.0, 0.85], ...WAYS.flatMap((id) => { const { p, door } = way(id), [a, b] = p, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor((l - 7) / 6.5); void door; return Array.from({ length: n + 1 }, (_, i) => { const t = (8 + i * 6.5) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 3.7, 0.72]; }); })];
const rows = () => Object.entries(LAMPS).flatMap(([k, { at: [a, d, n], off }]) => Array.from({ length: n * 2 }, (_, i) => { const t = a + d * (i >> 1), q = AISLE[k] + (i % 2 ? off : -off); return k === 's' || k === 'n' ? [t, q, 5.5, 1] : [q, t, 5.5, 1]; }));

// the ten gates where they meet the court (C: the ends of the gates' passages on the map): w the portal's bay, m its opening, no its plate's number
export const GATES = [
  { id: 'bab-al-karama', wall: 'e', at: -41, w: 8.4, m: 5.4, no: 5, open: true }, { id: 'bab-al-shuhada', wall: 'e', at: -5.6, w: 7.6, m: 5.4, no: 4, open: true }, { id: 'qadi-al-hajat', wall: 'e', at: 21.7, w: 6.8, m: 4.6, no: 3, open: true },
  { id: 'bab-al-raja', wall: 's', at: 40.3, w: 6.8, m: 5, no: 2 }, { id: 'bab-al-qibla', wall: 's', at: -1.25, w: 11.4, m: 9, no: 1 },
  { id: 'bab-al-zaynabiyya', wall: 'w', at: 33.7, w: 7.2, m: 5, no: 10 }, { id: 'bab-al-ras', wall: 'w', at: 0.1, w: 7.2, m: 5, no: 9 }, { id: 'bab-al-sultaniyya', wall: 'w', at: -30.2, w: 7.2, m: 5, no: 8 },
  { id: 'bab-al-sidra', wall: 'n', at: -32.3, w: 7.2, m: 5, no: 7 }, { id: 'bab-al-salam', wall: 'n', at: -1.7, w: 9.2, m: 6.8, no: 6 },
];
// each wall seen from the court: x runs along it to the right, z towards the court
const WALL = {
  n: { ry: 0, from: OUT.u0, to: OUT.u1, at: (t) => [t, OUT.v0], dir: 1 }, s: { ry: Math.PI, from: OUT.u0, to: OUT.u1, at: (t) => [t, OUT.v1], dir: -1 },
  e: { ry: -Math.PI / 2, from: OUT.v0, to: OUT.v1, at: (t) => [OUT.u1, t], dir: 1 }, w: { ry: Math.PI / 2, from: OUT.v0, to: OUT.v1, at: (t) => [OUT.u0, t], dir: -1 },
};
// the iwans between the gates: { u, v, ry, w, k } and the gates with u, v, ry
export function arcades() {
  const bays = [], gates = [];
  for (const [k, W] of Object.entries(WALL)) {
    const L = GATES.filter((g) => g.wall === k).sort((a, b) => a.at - b.at); let t = W.from;
    const fill = (a, b) => { const n = Math.max(1, Math.round((b - a) / PITCH)); if (b - a < 0.5) return; for (let i = 0; i < n; i++) { const w = (b - a) / n, [u, v] = W.at(a + (i + 0.5) * w); bays.push({ u, v, ry: W.ry, w, k: bays.length, wall: k }); } };
    for (const g of L) { const a = Math.max(W.from, g.at - g.w / 2); fill(t, a); const [u, v] = W.at(g.at); gates.push({ ...g, u, v, ry: W.ry }); t = g.at + g.w / 2; }
    fill(t, W.to);
  }
  return { bays, gates };
}

// the way from an open gate's hall into the court: its centre line, from the hall's back wall to the arcade's face
const HALL = 7.4 - HUSAYN_FRONT.proud;      // the hall's back wall behind the front's line
export function way(id) {
  const q = HUSAYN_FRONT.gates.find((g) => g.id === id), g = GATES.find((o) => o.id === id), a = toLocal(...q.s), b = toLocal(...q.n), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; if (n[0] > 0) n = [-n[0], -n[1]];      // into the building
  const at = (d) => [c[0] + n[0] * d, c[1] + n[1] * d], end = [OUT.u1, g.at];
  return { id, door: at(HALL), mouth: end, n, width: Math.min(q.arch[0], 5.4), p: Math.abs(n[1]) > 0.2 ? [at(HALL), at((c[0] - OUT.u1 - 6) / -n[0]), end] : [at(HALL), end], hall: at(HALL - 5), m: g.m };
}
export const WAYS = ['bab-al-karama', 'bab-al-shuhada', 'qadi-al-hajat'];
export const STAIR = { from: 1.4, risers: 10, tread: 0.34 };
// the line pushed sideways by s metres (mitred at its bend)
export function beside(p, s) { return p.map((c, i) => { const n = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = i ? n(p[i - 1], c) : n(c, p[1]), b = i < p.length - 1 ? n(c, p[i + 1]) : a, m = [a[0] + b[0], a[1] + b[1]], k = 2 / (m[0] ** 2 + m[1] ** 2); return [c[0] + m[0] * s * k, c[1] + m[1] * s * k]; }); }
export const outlineOf = (id) => { const w = way(id), h = w.width / 2; return [...beside(w.p, h), ...beside(w.p, -h).reverse()]; };
// the hole the inside leaves in the plaza's ground, in the world's x, z: the court and the three passages down to it
export function pit() {
  const p = [[OUT.u0, OUT.v1], [OUT.u0, OUT.v0], [OUT.u1, OUT.v0]];
  for (const id of ['bab-al-karama', 'bab-al-shuhada', 'qadi-al-hajat']) { const o = outlineOf(id), n = o.length / 2; let a = o.slice(0, n).reverse(), b = o.slice(n); if (a[0][1] > b[0][1]) [a, b] = [b, a]; p.push(...a, ...[...b].reverse()); }
  return [...p, [OUT.u1, OUT.v1]].map(([u, v]) => toWorld(u, v));
}
