// The buildings along the north street, from photo 020: old one-storey brick shops with roller shutters under a corrugated awning, a four-storey
// brown brick block and a pale yellow one behind them, water tanks on the roofs. West of what the photo shows, plain shops of one and
// two storeys, and the two long blocks of the west street (judged).
import { Group, Mesh } from 'three';
import { build as townWall } from '../materials/town-wall.js';
import { BRICK, DARK, RENDER, SHEET, SHUTTER, bays, kit } from './facade-kit.js';
import { around } from '../sitemap-around.js';
import { hash } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-north-row', name: { fa: 'ردیف شمالی میدان', en: 'North row of the square' },
  kind: 'building', place: 'arg-karim-khan', made: 'code', size: { w: 155, d: 248, h: 16.4 },
  sources: ['pass 2 photo 020 (refs/commons-020.jpg): heights by its solved camera, 14.9 m for the brown block, awning 4 to 5.5 m, shop roofs 5.8 m', 'OpenStreetMap outlines', 'the shops west of z 64: judged'], budget: { tris: 16000 },
};
const BROWN = 0x9c826d, OLD = 0xb39d7f, YELLOW = 0xc0ae8d, CREAM = 0xc6bba8, SHUT = 0x6f7473, GLASS_ = 0x343b3d;
// outline id: [storeys, height, colour, kind of wall, front]; shops face the street (x smallest)
export const ROW = {
  'osm-1328192730': { h: 5.8, col: OLD, kind: BRICK, shops: true, awning: true }, 'osm-1328192728': { h: 14.9, levels: 4, col: BROWN, kind: BRICK, blind: true, tanks: 3 }, 'osm-1328192729': { h: 13.6, levels: 4, col: YELLOW, kind: RENDER, band: 0xb06a3c, tanks: 1 },
  'osm-1270618293': { h: 5.4, levels: 1, col: OLD, kind: BRICK, shops: true, tanks: 1 }, 'osm-1270618295': { h: 8.2, levels: 2, col: CREAM, kind: RENDER, shops: true, tanks: 2 }, 'osm-1270618296': { h: 5, levels: 1, col: 0xbfae93, kind: RENDER, shops: true },
  'osm-1270618301': { h: 5.6, levels: 1, col: OLD, kind: BRICK, shops: true, tanks: 1 }, 'osm-1270618302': { h: 6.4, levels: 1, col: 0xb79a72, kind: BRICK, arches: true }, 'osm-1270618298': { h: 8.6, levels: 2, col: 0xc2b39a, kind: RENDER, shops: true, tanks: 1 }, // the west street's two long blocks (no photo: storeys and fronts judged)
  'osm-16405649-1': { h: 11, levels: 3, col: 0xb9b0a1, kind: RENDER, shops: true, tanks: 3, west: true }, 'osm-976759662': { h: 8.4, levels: 2, col: 0xb3a084, kind: BRICK, shops: true, tanks: 2, west: true },
  'osm-1270618297': { h: 5.2, levels: 1, col: OLD, kind: BRICK, shops: true, awning: true },
};
export function fill(K) {
  for (const [id, b] of Object.entries(ROW)) {
    const poly = around.find((a) => a.id === id).poly, X0 = Math.min(...poly.map((p) => p[0])), seed = Number(id.replace(/-1$/, '').slice(-3));
    K.edges(poly).forEach(([p, q], i) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]), mid = (p[0] + q[0]) / 2, front = b.west ? Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) * 1.3 && Math.max(p[1], q[1]) > -98 : q[1] !== p[1] && mid < X0 + 5.5 && Math.abs(q[0] - p[0]) < Math.abs(q[1] - p[1]) * 1.3, holes = [], lamp = (u) => (hash(u + seed, i) > .86 ? .8 : 0);
      if (b.shops && front) for (const u of bays(L, 3.5, .35)) { const open = hash(u, seed + i) > .55, w = 1.42; holes.push({ u0: u - w, u1: u + w, y0: .12, y1: b.kind === BRICK ? 3.35 : 3, deep: open ? .7 : .16, col: open ? 0x2b2a28 : [SHUT, 0x7d7a70, 0x5c666c][Math.floor(hash(u, 3) * 3)], kind: open ? DARK : SHUTTER, arch: b.kind === BRICK && !b.awning ? .7 : 0 }); }
      if (b.arches && L > 5) for (const u of bays(L, 3.6, .8)) holes.push({ u0: u - 1.15, u1: u + 1.15, y0: .8, y1: 4.7, deep: .3, col: 0x9c8462, kind: BRICK, arch: 1.15 });
      const lv = b.levels ?? 1, f0 = b.shops ? 1 : 0, sh = (b.h - .7) / lv;
      if (L > 4 && !b.arches) for (let k = f0; k < lv; k++) for (const u of bays(L, b.blind ? 4.6 : 3.1, .8)) if (hash(u + k * 9, seed + i) > (b.blind ? .45 : .12)) holes.push({ u0: u - .55, u1: u + .55, y0: k * sh + 1.25, y1: k * sh + 2.6, deep: .18, col: GLASS_, grid: [2, 1], glow: lamp(u + k) });
      const w = K.wall(p, q, 0, b.h, b.col, b.kind, holes);
      w.ledge(b.h - .22, b.h + .02, .12, b.kind === BRICK ? 0xa08a70 : 0xbdb2a0); if (b.band) w.ledge(b.h - 1.3, b.h - .75, .04, b.band);
      if (b.blind && L > 9) w.ledge(sh * 2 + .1, sh * 2 + .3, .05, 0xa48b72, BRICK);
      if (b.awning && front && L > 1.5) { const a = w.at(0, 5.4), c = w.at(L, 5.4), d = w.at(L, 4, 2.1), e = w.at(0, 4, 2.1); K.quad(e, d, c, a, 0xbfc0ba, SHEET, [[0, 0], [L, 0], [L, 2.5], [0, 2.5]]); K.quad([e[0], 3.75, e[2]], [d[0], 3.75, d[2]], d, e, 0xaeb0ab, SHEET, [[0, 0], [L, 0], [L, .25], [0, .25]]); }
      else if (b.shops && front && b.kind === RENDER) w.ledge(3.3, 3.5, .9, 0xaaa598);
    });
    K.roof(poly, b.h - .45, 0xa79d90);
    // tanks and a stair hut on the roof, set in from its edges
    const c = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]);
    if (b.blind) K.box(c[0] - 2, c[0] + 2.2, b.h - .5, b.h + 1.5, c[1] - 7, c[1] - 3, BROWN, BRICK);
    for (let k = 0; k < (b.tanks ?? 0); k++) { const x = c[0] - 1.5 + 2.4 * hash(k, seed), z = c[1] + (k - 1) * 3.1, y = b.h - .1, n = 10; for (let j = 0; j < n; j++) { const s = (t) => [x + Math.cos(t / n * 6.2832) * .62, z + Math.sin(t / n * 6.2832) * .62], a = s(j), d = s(j + 1); K.quad([d[0], y, d[1]], [a[0], y, a[1]], [a[0], y + 1.3, a[1]], [d[0], y + 1.3, d[1]], 0xa9adad); K.quad([a[0], y + 1.3, a[1]], [d[0], y + 1.3, d[1]], [x, y + 1.42, z], [x, y + 1.42, z], 0xb4b8b8); } }
  }
}
export function build() {
  const K = kit(); fill(K); const g = K.geometry(); g.translate(-24, 0, 24); const mat = townWall(), root = new Group(); root.add(new Mesh(g, mat)); root.userData.applyColors = (col, n) => { mat.userData.night.value = n; }; return root;
}
