// The metal stair from the plaza to the big cave, set up in 2017: painted white by the time of the photos, open treads, tube
// rails, on posts standing on the rock (tikab-cave-of-kazerun-2.jpg, nc-big-cave-people-stair.jpg).
import { Group } from 'three';
import { Kit, plain, along, lengthOf, groundY } from './kit.js';
import { stone } from './stone-material.js';
import { STAIR, STAIR_W } from './site.js';

export const meta = {
  id: 'tang-e-tikab/stair', name: { fa: 'پلکان فلزی غار', en: 'Metal stair to the cave' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 27, d: 25, h: 14 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 14000 },
};
const L = lengthOf(STAIR), LAND = 1.5;
export const HEAD = { x: 36.55, z: -41.65, w: 1.3, d: 1.5, turn: -0.46, y: 43.02 };
export const onHead = (x, z) => { const c = Math.cos(HEAD.turn), s = Math.sin(HEAD.turn), a = (x - HEAD.x) * c - (z - HEAD.z) * s, b = (x - HEAD.x) * s + (z - HEAD.z) * c; return Math.abs(a) < HEAD.w / 2 && Math.abs(b) < HEAD.d / 2; };
// each flight climbs between two short landings
export function stairY(s) { let a = 0; for (let i = 1; i < STAIR.length; i++) { const l = Math.hypot(STAIR[i][0] - STAIR[i - 1][0], STAIR[i][1] - STAIR[i - 1][1]); if (s <= a + l || i === STAIR.length - 1) { const t = Math.min(1, Math.max(0, (s - a - LAND / 2) / (l - LAND))), h = STAIR[i][2] - STAIR[i - 1][2], n = Math.round(h / 0.19); return STAIR[i - 1][2] + h * Math.min(1, Math.ceil(t * n) / n); } a += l; } }
export function build(ctx) {
  const k = new Kit(), rail = '#dcd9cf', dir = (s) => along(STAIR, Math.min(L - 0.001, Math.max(0.001, s)));
  let last = -1, y0 = 0;
  for (let s = 0; s <= L; s += 0.02) { // treads: one plate for each height
    const y = stairY(s); if (Math.abs(y - y0) < 1e-4 && s + 0.02 <= L) continue; if (last >= 0 && y0 > STAIR[0][2] + 0.02) { const m = (last + s) / 2, q = dir(m), len = s - last; k.of(0).color('#8b8d8a'); if (len < 0.8) k.box(q[0], y0 - 0.02, q[1], STAIR_W, 0.04, len + 0.05, Math.atan2(q[3], q[4])); else for (let c = 0; c < 4; c++) { const p = dir(last + len * (c + 0.5) / 4); k.box(p[0], y0 - 0.02, p[1], STAIR_W, 0.04, len / 4 + 0.35, Math.atan2(p[3], p[4])); } }
    last = s; y0 = y;
  }
  const sm = (s) => { let y = 0; for (const d of [-0.5, -0.25, 0, 0.25, 0.5]) y += stairY(Math.min(L, Math.max(0, s + d))); return y / 5; };
  const n = Math.round(L / 1.45), at = (s, d) => { const q = dir(s); return [q[0] - q[4] * d, q[1] + q[3] * d]; };
  for (const e of [-1, 1]) {
    const d = e * STAIR_W / 2; k.color(rail); const pts = Array.from({ length: n + 1 }, (_, i) => [L * i / n, sm(L * i / n)]);
    for (const [h, r] of [[1.02, 0.03], [0.68, 0.018], [0.38, 0.018]]) k.tube(pts.map(([s, y]) => { const p = at(s, d); return [p[0], y + h, p[1], r]; }), 6);
    k.tube(pts.map(([s, y]) => { const p = at(s, d); return [p[0], y - 0.1, p[1], 0.075]; }), 6);
    for (const [s, y] of pts) { const p = at(s, d); k.tube([[p[0], y - 0.1, p[1], 0.026], [p[0], y + 1.02, p[1], 0.026]], 6); }
    for (let i = 1; i < n; i += 3) { const p = at(L * i / n, d), y = sm(L * i / n), g = groundY(p[0], p[1]); if (y - g > 0.25) k.tube([[p[0], g - 0.4, p[1], 0.07], [p[0], y - 0.1, p[1], 0.07]], 6); }
  }
  // its foot: one concrete block let into the gravel, a low step high; the stringers and the first tread stand on it
  const c = new Kit(), t0 = Math.atan2(STAIR[1][0] - STAIR[0][0], STAIR[1][1] - STAIR[0][1]), f = STAIR[0]; c.of(5).color('#d9d3c6'); c.at(f[0], 0, f[1], t0); c.box(0, f[2] - 0.52, -0.25, 2.3, 1.06, 2.1); 
  // its head: a cement step let into the rock of the lip, for the last height (inference)
  c.at(HEAD.x, 0, HEAD.z, HEAD.turn); c.box(0, HEAD.y - 0.45, 0, HEAD.w, 0.9, HEAD.d);
  const g = new Group(); g.add(k.mesh(plain(ctx), 'stair'), c.mesh(stone(ctx), 'stair-foot')); return g;
}
