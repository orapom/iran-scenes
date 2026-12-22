// The low annex on the White Palace's north side: a white block one floor high with barred windows and an open terrace on
// its roof under a sloping steel canopy on struts (seen from the east in white-palace-131, from the north-west in 264,
// from above on the satellite). Its plan is from the satellite (±1 m), its height from 131 and 264 (±0.5 m).
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, ZN } from './plan.js';
import { ANNEX, REVEAL } from './walls.js';

export const meta = {
  id: 'saadabad-palace/white-palace-annex', name: { fa: 'ساختمان کوتاه ضلع شمالی کاخ سفید', en: 'White Palace: the north annex' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 12.6, d: 6.3, h: 10 },
  sources: ['places/saadabad-palace/refs/white-palace (131, 264)', 'places/saadabad-palace/NOTES.md#white-palace'], budget: { tris: 1500 },
};
export function build() {
  const M = materials(), g = placed('white-palace-annex'), w = new Soup(), t = new Soup(), F = new Soup(), G = new Soup(), B = new Soup(), { x0, x1, d } = ANNEX, z = ZN - d, H = 5.6;
  const win = (p, n) => { const at = wallAt(p, n), h = 0.7, v0 = 0.9, v1 = 3.9; G.pane(at, -h, h, v0, v1, -0.2); for (const q of [[-h, -h + 0.07, v0, v1], [h - 0.07, h, v0, v1], [-0.04, 0.04, v0, v1], [-h, h, v1 - 1.1, v1 - 1.0], [-h, h, v0, v0 + 0.08], [-h, h, v1 - 0.07, v1]]) F.slab(at, ...q, -0.22, -0.13); for (let i = 0; i < 9; i++) { const u = -h + 0.06 + i * 0.16; B.slab(at, u - 0.012, u + 0.012, v0, v1, -0.07, -0.045); } for (const v of [1.0, 2.0, 2.9, 3.8]) B.slab(at, -h, h, v - 0.02, v + 0.02, -0.075, -0.04); };
  const hole = (u) => ({ u0: u - 0.7, u1: u + 0.7, v0: 0.9, v1: 3.9, reveal: REVEAL }), us = [1.8, 5.45, 9.1];
  w.wall([x1, z], [x0, z], -2.4, H, us.map(hole)); us.forEach((u) => win([x1 - u, z], [0, -1]));
  w.wall([x1, ZN], [x1, z], -5, H, [hole(d / 2)]); win([x1, ZN - d / 2], [1, 0]); w.wall([x0, z], [x0, ZN], -2.4, H);
  w.box(x0 + 0.25, H - 0.9, z + 0.25, x1 - 0.25, H - 0.85, ZN, 'xXzZy');   // the terrace floor behind the parapet
  t.box(x0 - 0.06, H, z - 0.06, x1 + 0.06, H + 0.09, z + 0.3); t.box(x0 - 0.06, H, z, x0 + 0.3, H + 0.09, ZN); t.box(x1 - 0.3, H, z, x1 + 0.06, H + 0.09, ZN);
  // canopy: a sheet falling outward on light trusses
  const c = new Soup(), y1 = 8.6, y0 = 7.5, zo = z - 0.9; c.prism((a, y, b) => [b, y, a], [[ZN, y1], [zo, y0], [zo, y0 + 0.08], [ZN, y1 + 0.08]], x0 - 0.8, x1 + 0.8);
  const k = new Soup(); for (let i = 0; i < 5; i++) { const x = x0 + 0.2 + (i * (x1 - x0 - 0.4)) / 4, f = (u, v, q) => [x + q, v, u]; k.wire(f, [[z + 0.15, H], [z + 0.15, 7.62]], 0.06, -0.03, 0.03); k.wire(f, [[ZN, y1 - 0.75], [z + 0.15, 7.15], [zo, y0]], 0.05, -0.025, 0.025); for (let j = 0; j < 4; j++) { const a = ZN - (j * d) / 4, b = a - d / 8; k.wire(f, [[a, y1 - 0.05 - j * 0.24], [b, y1 - 0.75 - j * 0.18]], 0.035, -0.018, 0.018); } }
  g.add(w.mesh(M.white, 'wp-annex-walls'), t.mesh(M.trim, 'wp-annex-coping'), F.mesh(M.paint, 'wp-annex-frames', false), G.mesh(M.glass, 'wp-annex-glass', false), B.mesh(M.bars, 'wp-annex-bars', false), c.mesh(M.bars, 'wp-annex-canopy'), k.mesh(M.bars, 'wp-annex-struts')); return g;
}
