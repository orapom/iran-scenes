// The justice building across the roundabout: white, three storeys, a porch of four square columns between two set-back links, tall window
// slots in the forward end wings. Outline: OpenStreetMap way 464899235. No writing, no portraits, no flags.
import { Group, Mesh } from 'three';
import { build as townWall } from '../materials/town-wall.js';
import { RENDER, bays, kit } from './facade-kit.js';
import { around } from '../sitemap-around.js';

export const meta = {
  id: 'arg-karim-khan/town-justice', name: { fa: 'ساختمان دادگستری', en: 'Justice building' },
  kind: 'building', place: 'arg-karim-khan', made: 'code', size: { w: 99, d: 80, h: 14.4 },
  sources: ['refs/commons-justice.jpg (storeys, porch, wings, windows)', 'OpenStreetMap outline; heights judged from the cars and people'], budget: { tris: 12000 },
};
export const ID = 'osm-464899235', TOP = 11.6;
const WHITE = 0xd3d1ca, SHADE = 0xc4c2bb, GLASS_ = 0x39444a;
const near = (p, x, z) => Math.hypot(p[0] - x, p[1] - z) < .6;
export function fill(K) {
  const poly = around.find((a) => a.id === ID).poly;
  K.edges(poly).forEach(([p, q], i) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), porch = [p, q].some((v) => near(v, -154.3, -38.5)) && [p, q].some((v) => near(v, -146.4, -31.9)), holes = [], lamp = (u, k) => (Math.sin(p[0] * 2.3 + u * 5.1 + k * 4 + i) > .55 ? .7 : 0);
    const wing = L > 6.5 && L < 10 && ([p, q].some((v) => near(v, -133.5, -27.4)) || [p, q].some((v) => near(v, -160.1, -57.1)));   // the forward end wings
    const H = porch ? TOP + 2.2 : wing ? TOP + 1 : TOP;
    if (porch) { for (let k = 0; k < 3; k++) for (const u of bays(L, 2.45, .5)) holes.push({ u0: u - .62, u1: u + .62, y0: .9 + k * 3.7, y1: 3.4 + k * 3.7, deep: .3, col: GLASS_, grid: [2, 3], glow: lamp(u, k) }); }
    else if (wing) for (let k = 0; k < 3; k++) holes.push({ u0: L / 2 - 1.1, u1: L / 2 + 1.1, y0: 1 + k * 3.6, y1: 3.7 + k * 3.6, deep: .45, col: GLASS_, grid: [4, 4], glow: lamp(k, 3) });
    else if (L > 3) for (let k = 0; k < 3; k++) for (const u of bays(L, 2.5, .5)) holes.push({ u0: u - .5, u1: u + .5, y0: 1.2 + k * 3.6, y1: 3 + k * 3.6, deep: .2, col: GLASS_, grid: [2, 2], glow: lamp(u, k) });
    const w = K.wall(p, q, 0, H, porch || wing ? WHITE : SHADE, RENDER, holes);
    w.ledge(H - .35, H + .02, .16, WHITE); w.ledge(0, .55, .05, 0x8f8d88);
    if (porch) {   // four square columns on a stepped base, a deep entablature over them
      for (let k = 0; k < 4; k++) { const u = .55 + k * (L - 1.1) / 3, a = w.at(u, 0, 2.4), s = .32, t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; for (const [d0, d1] of [[[-s, -s], [s, -s]], [[s, -s], [s, s]], [[s, s], [-s, s]], [[-s, s], [-s, -s]]]) { const f = ([x, y]) => [a[0] + t[0] * x + t[1] * y, a[2] + t[1] * x - t[0] * y], e = f(d0), g = f(d1); K.quad([e[0], .5, e[1]], [g[0], .5, g[1]], [g[0], 11, g[1]], [e[0], 11, e[1]], WHITE); } }
      const slab = (y0, y1, o, e = 0) => { const a = w.at(-e, 0, o), b = w.at(L + e, 0, o), c = w.at(L + e, 0, 0), d = w.at(-e, 0, 0); for (const [m, n] of [[a, b], [b, c], [d, a]]) K.quad([m[0], y0, m[2]], [n[0], y0, n[2]], [n[0], y1, n[2]], [m[0], y1, m[2]], WHITE); K.quad([a[0], y1, a[2]], [b[0], y1, b[2]], [c[0], y1, c[2]], [d[0], y1, d[2]], WHITE); K.quad([d[0], y0, d[2]], [c[0], y0, c[2]], [b[0], y0, b[2]], [a[0], y0, a[2]], SHADE); };
      slab(11, TOP + 2.2, 2.9, .2); for (let s = 0; s < 3; s++) slab(0, .17 * (3 - s), 3.2 + s * .4, .6 + s * .4);
    }
  });
  K.roof(poly, TOP - .4, 0xb1aca2);
}
export function build() {
  const K = kit(); fill(K); const g = K.geometry(); g.computeBoundingBox(); const c = g.boundingBox.min.clone().add(g.boundingBox.max).multiplyScalar(.5); g.translate(-c.x, 0, -c.z);
  const mat = townWall(), root = new Group(); root.add(new Mesh(g, mat)); root.userData.applyColors = (col, n) => { mat.userData.night.value = n; }; return root;
}
