// The municipality at the roundabout's north-west side: pale pink stone on a dark plinth, low ground-floor windows, tall windows above with
// green-tinted glass, and a bowed entrance in the inner corner of the two wings. Outline: OpenStreetMap way 449163609. No writing.
import { Group, Mesh } from 'three';
import { build as townWall } from '../materials/town-wall.js';
import { DARK, GLASS, RENDER, STONE, bays, kit } from './facade-kit.js';
import { around } from '../sitemap-around.js';

export const meta = {
  id: 'arg-karim-khan/town-municipality', name: { fa: 'ساختمان شهرداری شیراز', en: 'Shiraz municipality' },
  kind: 'building', place: 'arg-karim-khan', made: 'code', size: { w: 32, d: 54, h: 10.3 },
  sources: ['refs/commons-municipality.jpg (storeys, windows, bow, stone)', 'refs/commons-roundabout-night.jpg (lit windows)', 'OpenStreetMap outline; heights judged from the doors and people'], budget: { tris: 6000 },
};
export const ID = 'osm-449163609', TOP = 9.6;
const PINK = 0xc4b6ab, PALE = 0xd0c7bc, PLINTH = 0x4d5054, GREEN = 0x36555a;
export function fill(K) {
  K.lit = .3;   // floodlit softly by night
  const poly = around.find((a) => a.id === ID).poly;
  K.edges(poly).forEach(([p, q], i) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), bow = L < 4 && Math.max(p[0], q[0]) < -60 && Math.min(p[1], q[1]) > -132 && Math.max(p[1], q[1]) < -124.9, holes = [], lamp = (u) => (Math.sin(p[0] * 3.1 + u * 7.7 + i) > .1 ? .9 : 0);
    if (bow && L > 2) {   // the bow: glass doors under a band of windows, tall windows above
      holes.push({ u0: .3, u1: L - .3, y0: .9, y1: 3.2, deep: .5, col: 0x2a4a46, grid: [2, 2], glow: .8 }, { u0: .3, u1: L - .3, y0: 3.5, y1: 4.6, deep: .3, col: GREEN, grid: [3, 1], glow: .7 }, { u0: .3, u1: L - .3, y0: 5.2, y1: 8.2, deep: .3, col: GREEN, grid: [3, 4], glow: .9 });
    } else if (L > 4) for (const u of bays(L, 2.7)) holes.push({ u0: u - .55, u1: u + .55, y0: 1.7, y1: 3.4, deep: .25, col: 0x2c3f3c, grid: [2, 2], glow: lamp(u) * .8 }, { u0: u - .55, u1: u + .55, y0: 5.1, y1: 7.9, deep: .25, col: GREEN, grid: [2, 4], glow: lamp(u + 3) });
    const w = K.wall(p, q, 0, bow ? TOP + .7 : TOP, bow ? PALE : PINK, STONE, holes);
    w.ledge(0, .95, .07, PLINTH, STONE, 0, bow && L > 2 ? .3 : L); if (bow && L > 2) w.ledge(0, .95, .07, PLINTH, STONE, L - .3, L);
    w.ledge(4.62, 4.82, .08, PALE, RENDER); w.ledge(TOP + (bow ? .3 : -.4), TOP + (bow ? .72 : .02), .22, PALE, RENDER);
  });
  K.roof(poly, TOP - .5, 0xaaa195);
  K.lit = 0;
  // broad steps before the bow
  const c = [-66.5, -124.2]; for (let s = 0; s < 4; s++) { const r = 8.2 - s * 1.1, a = [], y = .22 * (s + 1); for (let j = 0; j <= 8; j++) { const t = Math.PI * (.5 + j / 16); a.push([c[0] + 4.4 + Math.cos(t) * r, c[1] - 4.4 + Math.sin(t) * r]); } for (let j = 0; j < 8; j++) { K.quad([a[j][0], y - .22, a[j][1]], [a[j + 1][0], y - .22, a[j + 1][1]], [a[j + 1][0], y, a[j + 1][1]], [a[j][0], y, a[j][1]], PALE, STONE); K.quad([a[j][0], y, a[j][1]], [a[j + 1][0], y, a[j + 1][1]], [c[0] + 4.4, y, c[1] - 4.4], [c[0] + 4.4, y, c[1] - 4.4], PALE, RENDER); } }
}
export function build() {
  const K = kit(); fill(K); const g = K.geometry(); g.computeBoundingBox(); const c = g.boundingBox.min.clone().add(g.boundingBox.max).multiplyScalar(.5); g.translate(-c.x, 0, -c.z);
  const mat = townWall(), root = new Group(); root.add(new Mesh(g, mat)); root.userData.applyColors = (col, n) => { mat.userData.night.value = n; }; return root;
}
