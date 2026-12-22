// The heaps of fallen rubble round the palace today, where b105 and c034 show them (read off the drone picture with its
// camera fitted to the plan): the broken row along the N rooms' outer side, the stubs and the low line of stones NE of the
// mosaic iwan, the great wall's fallen end, and the excavators' brown spoil heaps SE of the palace. Each is an
// uneven mound of earth and grit (walked on in explore mode) under loose angular stones, which are laid only from near by.
import { Object3D, Color, Group } from 'three';
import { nearShapes, farShapes, LOOSE } from './stone-shapes.js';
import { scatter } from './scatter.js';
import { buffer } from './masonry.js';
import { fbm, groundY } from '../site.js';
import { mulberry, PF, toWorld } from './plan.js';
import { bankRise } from './banks.js';

export const meta = {
  id: 'bishapur/palace-heaps', name: { fa: 'توده‌های آوار پیرامون کاخ', en: 'Palace: heaps of fallen rubble' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 110, d: 95, h: 1.7 },
  sources: ['b105', 'c034', 'b008', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 160000 },
};

// x, z, half length, half width, height, turn, stones to the square metre, spoil (brown earth, small stones)
const HEAPS = [
  [33.6, -22.6, 2.0, 1.4, 1.0, 0.3, 26], [33.2, -27.2, 2.3, 1.5, 1.1, -0.4, 26], [31.6, -32.0, 2.6, 1.5, 0.9, 0.2, 24], [26.0, -32.6, 2.2, 1.3, 0.8, 0.1, 22], [35.0, -18.4, 1.5, 1.1, 0.8, 0.8, 24],
  [55.8, 1.2, 1.2, 0.75, 1.2, 0.5, 34], [55.6, -2.0, 1.4, 0.7, 1.35, 1.2, 34], [59.4, 4.2, 3.4, 0.55, 0.38, 1.5, 20], [60.4, -3.2, 3.6, 0.55, 0.42, 1.65, 20],
  [57.6, -10.8, 2.6, 1.9, 1.5, 0.2, 34], [61.8, -13.0, 2.4, 1.4, 0.8, 0.1, 26],
  [-27, 39.6, 5.2, 3.2, 1.5, 0.3, 9, 1], [-36.4, 43.5, 6.5, 3.4, 1.2, -0.2, 8, 1], [-46, 38.5, 5.4, 3.0, 1.3, 0.4, 8, 1], [-34, 53, 7, 3.0, 0.9, 0.15, 7, 1], [-20.6, 52.5, 4.2, 2.6, 1.0, 0.7, 9, 1],
];
const ss = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
const ground = (x, z) => groundY(...toWorld(x, z)) - PF + bankRise(x, z);
function riseOf([a, b, l, w, h, r], x, z) {
  const c = Math.cos(r), s = Math.sin(r), u = ((x - a) * c + (z - b) * s) / l, v = (-(x - a) * s + (z - b) * c) / w, d = Math.hypot(u, v) + (fbm(x * 0.9, z * 0.9, 2) - 0.5) * 0.7;
  return d >= 1 ? 0 : h * ss((1 - d) * 1.35) * (0.72 + fbm(x * 1.4 + 7, z * 1.4, 2) * 0.56);
}

// ctx: walls (the rubble's material), stone
export function build(ctx = {}) {
  const G = new Group(), B = buffer(), at = [], r = mulberry(6607); G.name = 'palace-heaps'; if (ctx.era === 'complete') return G;
  for (const H of HEAPS) {
    const [a, b, l, w, , , per, spoil] = H, R = Math.max(l, w) * 1.15, st = spoil ? 0.55 : 0.32, n = Math.ceil(2 * R / st);
    const y = (x, z) => { const k = riseOf(H, x, z); return ground(x, z) + (k > 0.02 ? k : -0.25); };
    const col = (p) => { const f = 0.62 + fbm(p[0] * 1.6, p[2] * 1.6, 2) * 0.5; return spoil ? [f * 1.75, f * 1.5, f * 1.18] : [f * 1.7, f * 1.55, f * 1.3]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x0 = a - R + i * st, z0 = b - R + j * st, x1 = x0 + st, z1 = z0 + st; if (![[x0, z0], [x1, z0], [x1, z1], [x0, z1]].some(([x, z]) => riseOf(H, x, z) > 0.02)) continue;
      B.quad([x0, y(x0, z0), z0], [x1, y(x1, z0), z0], [x1, y(x1, z1), z1], [x0, y(x0, z1), z1], [0, 1, 0], col);
    }
    for (let k = Math.floor(4 * R * R * per * (spoil ? 3.2 : 1.9)); k > 0; k--) {
      const x = a + (r() * 2 - 1) * R * 1.15, z = b + (r() * 2 - 1) * R * 1.15, h = riseOf(H, x, z), s = (spoil ? 0.04 : 0.08) + Math.pow(r(), 2.4) * (spoil ? 0.2 : 0.26);
      if (h > 0.02) at.push([x, ground(x, z) + h + s * 0.2, z, s, spoil]); else if (r() < 0.03) at.push([x, ground(x, z) + s * 0.15, z, s, spoil]);   // (a few rolled off)
    }
  }
  const core = B.mesh(ctx.walls, 'palace-heap-cores'); G.add(core);
  const o = new Object3D(), c = new Color(), set = (q, i, m) => {
    o.position.set(q[0], q[1], q[2]); o.rotation.set((r() - 0.5) * 1.3, r() * 6.3, (r() - 0.5) * 0.9); o.scale.set(q[3] * (1.3 + r() * 0.8), q[3] * (0.9 + r() * 0.5), q[3] * (1.1 + r() * 0.4)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    const k = 0.4 + r() * 0.5; m.setColorAt(i, q[4] ? c.setRGB(k * 0.88, k * 0.77, k * 0.62) : c.setRGB(k, k * 0.93, k * 0.82));
  };
  // (the big stones in their full shape, the small ones plain)
  const S = [at.filter((q) => q[3] > 0.17), at.filter((q) => q[3] <= 0.17)].map((L, k) => scatter(L, (k ? farShapes : nearShapes)()[LOOSE + 1], ctx.stone, set, { cell: 14, range: 95, name: 'palace-heap-stones', shadow: true }));
  G.add(...S); G.userData.near = (cam) => { for (const g of S) g.userData.near(cam); }; return G;
}
