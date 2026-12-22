// The round island before the municipality: a planted edge, a cobbled ring walk, four lawns with low palms, and a round basin with a two-tiered
// stone fountain, its jets lit yellow by night. The boulevard's two lanes dive under it west of the ring.
import { Group, Mesh } from 'three';
import { build as townWall } from '../materials/town-wall.js';
import { COBBLE, DARK, GRASS, RENDER, SLABS, STONE, WATER, kit } from './facade-kit.js';
import { ISLAND, WALK, hash } from '../town-layout.js';

export const meta = {
  id: 'arg-karim-khan/town-roundabout', name: { fa: 'میدان شهرداری و فواره', en: 'Roundabout and fountain' },
  kind: 'building', place: 'arg-karim-khan', made: 'code', size: { w: 41, d: 41, h: 5 },
  sources: ['refs/commons-roundabout-night.jpg (rings, paths, palms, jets)', 'refs/commons-fountain-2.jpg, refs/commons-fountain-1.jpg (the bowls)', 'OpenStreetMap way 464941173 (size and place); heights judged from the cars behind'], budget: { tris: 9000 },
};
const STONE_ = 0x8d8a80, KERB = 0xb9b2a4, PATH = 0x857a6b, TURF = 0x4f6a30, HEDGE = 0x39512a, WATER_ = 0x4a6a62;
export function fill(K, { x: X, z: Z, r: R } = ISLAND) {
  const TAU = Math.PI * 2, at = (a, r, y) => [X + Math.cos(a) * r, y, Z + Math.sin(a) * r];
  const ring = (r0, r1, y0, y1, col, kind, a0 = 0, a1 = TAU, n = 72, glow = 0) => { const m = Math.max(1, Math.ceil(n * (a1 - a0) / TAU)); for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / m, b = a0 + (a1 - a0) * (i + 1) / m, q = [at(a, r0, y0), at(b, r0, y0), at(b, r1, y1), at(a, r1, y1)]; K.quad(...q, col, kind, Math.abs(r1 - r0) < .01 ? [[a * r0, y0], [b * r0, y0], [b * r0, y1], [a * r0, y1]] : q.map((p) => [p[0], p[2]]), glow); } };
  // a low kerb: outer face, top, inner face
  const kerb = (r, w, h, col = KERB, base = 0) => { ring(r, r, base, h, col, RENDER); ring(r, r - w, h, h, col, RENDER); ring(r - w, r - w, h, base, col, RENDER); };
  kerb(R, .25, .2); ring(R - .25, R - 1.3, .2, .42, HEDGE, GRASS); ring(R - 1.3, R - 1.3, .42, .1, HEDGE, GRASS);
  ring(R - 1.3, 8.1, .1, .1, PATH, COBBLE);
  const inner = 9.8, outer = 15.6, gap = .13, n = 4;
  for (let i = 0; i < n; i++) {
    const a0 = i * TAU / n + .5 + gap, a1 = (i + 1) * TAU / n + .5 - gap;
    ring(inner, outer, .24, .3, TURF, GRASS, a0, a1);
    for (const r of [inner, outer]) { ring(r - .12, r - .12, .1, .3, KERB, RENDER, a0, a1); ring(r + .12, r + .12, .3, .1, KERB, RENDER, a0, a1); ring(r - .12, r + .12, .3, .3, KERB, RENDER, a0, a1); }
    for (const a of [a0, a1]) { const p = at(a, inner, .3), q = at(a, outer, .3), t = [-Math.sin(a) * .1, Math.cos(a) * .1]; K.quad([p[0] - t[0], .32, p[2] - t[1]], [q[0] - t[0], .32, q[2] - t[1]], [q[0] + t[0], .32, q[2] + t[1]], [p[0] + t[0], .32, p[2] + t[1]], KERB); }
    for (let k = 0; k < 2; k++) {   // low palms in a disc of earth
      const c = at(a0 + (a1 - a0) * (.27 + .46 * k), 12.9, .3), h = .45 + .35 * hash(i, k), fr = 13;
      for (let j = 0; j < 10; j++) { const s = (t) => [c[0] + Math.cos(t * TAU / 10) * .95, .335, c[2] + Math.sin(t * TAU / 10) * .95]; K.quad(s(j + 1), s(j), [c[0], .37, c[2]], [c[0], .37, c[2]], 0x6b5544, GRASS); }
      for (let j = 0; j < 5; j++) { const s = (t, y, r) => [c[0] + Math.cos(t * TAU / 5) * r, y, c[2] + Math.sin(t * TAU / 5) * r]; K.quad(s(j + 1, .3, .2), s(j, .3, .2), s(j, .4 + h, .15), s(j + 1, .4 + h, .15), 0x5a4a38); }
      for (let j = 0; j < fr; j++) { const a = j / fr * TAU + hash(j, i + k), up = .5 + .75 * hash(j + 3, k), L = 1.25 + .4 * hash(j, k + 7), pt = (f, w) => { const rr = L * f, y = .4 + h + L * up * f - L * 1.15 * f * f; return [c[0] + Math.cos(a) * rr - Math.sin(a) * w, y - Math.abs(w) * .5, c[2] + Math.sin(a) * rr + Math.cos(a) * w]; }; let f0 = 0; for (const f of [.33, .66, 1]) { const w0 = .17 * Math.sin(Math.PI * (.12 + f0 * .8)), w1 = f === 1 ? .015 : .17 * Math.sin(Math.PI * (.12 + f * .8)), c1 = j % 3 ? 0x4b6534 : 0x5b7440; for (const s of [-1, 1]) K.quad(pt(f0, 0), pt(f, 0), pt(f, w1 * s), pt(f0, w0 * s), c1, GRASS); f0 = f; } }
    }
  }
  // the basin: an outer pool behind a low wall, a higher one inside it
  kerb(8.1, .45, .55, STONE_, .1); ring(7.65, 4.9, .42, .42, WATER_, WATER, 0, TAU, 48, .5); kerb(4.9, .35, .72, STONE_, .3); ring(4.55, 0, .6, .6, WATER_, WATER, 0, TAU, 40, .75);
  // the fountain: eight-sided, a flaring lower bowl, a tapering stem, a smaller bowl and the spout
  const prof = [[.62, .55], [.55, 1.15], [1.75, 2.15], [1.8, 2.42], [1.55, 2.42], [.6, 2.3], [.5, 3.45], [.95, 3.95], [1.0, 4.15], [.84, 4.15], [.36, 4.1], [.26, 4.6], [.08, 4.85]];
  for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < 8; j++) { const a = (j + .5) * TAU / 8, b = (j + 1.5) * TAU / 8, [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; K.quad(at(b, r0, y0), at(a, r0, y0), at(a, r1, y1), at(b, r1, y1), i === 3 || i === 9 ? 0x5d7a72 : STONE_, i === 3 || i === 9 ? WATER : RENDER, [[b, y0], [a, y0], [a, y1], [b, y1]], i === 3 || i === 9 ? .9 : .42); }
  for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + TAU / 8, p = at(a, 1.35, .55), t = [-Math.sin(a) * .16, Math.cos(a) * .16], q = at(a, .55, .55); for (const s of [-1, 1]) K.quad([p[0] + t[0] * s, .55, p[2] + t[1] * s], [q[0] + t[0] * s, .55, q[2] + t[1] * s], [q[0] + t[0] * s, 1.25, q[2] + t[1] * s], [p[0] + t[0] * s, .8, p[2] + t[1] * s], STONE_); K.quad([p[0] - t[0], .55, p[2] - t[1]], [p[0] + t[0], .55, p[2] + t[1]], [p[0] + t[0], .8, p[2] + t[1]], [p[0] - t[0], .8, p[2] - t[1]], STONE_); }
  for (const [r, m, y] of [[6.2, 14, .42], [3.2, 8, .6]]) for (let i = 0; i < m; i++) { const c = at((i + .3) * TAU / m, r, y); for (let j = 0; j < 4; j++) { const s = (t, w, h) => [c[0] + Math.cos(t * TAU / 4) * w, y + h, c[2] + Math.sin(t * TAU / 4) * w]; K.quad(s(j + 1, .1, 0), s(j, .1, 0), s(j, .03, .75), s(j + 1, .03, .75), 0xc7d3d3, WATER, null, 1.3); } }
  // stone benches and bins on the ring walk
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .1, c = at(a, 17.3, .1), u = [-Math.sin(a), Math.cos(a)], v = [Math.cos(a), Math.sin(a)], P = (s, t, y) => [c[0] + u[0] * s + v[0] * t, y, c[2] + u[1] * s + v[1] * t]; const slab = (s0, s1, t0, t1, y0, y1) => { K.quad(P(s0, t1, y0), P(s1, t1, y0), P(s1, t1, y1), P(s0, t1, y1), KERB); K.quad(P(s1, t0, y0), P(s0, t0, y0), P(s0, t0, y1), P(s1, t0, y1), KERB); K.quad(P(s0, t1, y1), P(s1, t1, y1), P(s1, t0, y1), P(s0, t0, y1), KERB); K.quad(P(s1, t1, y0), P(s1, t0, y0), P(s1, t0, y1), P(s1, t1, y1), KERB); K.quad(P(s0, t0, y0), P(s0, t1, y0), P(s0, t1, y1), P(s0, t0, y1), KERB); }; slab(-.8, .8, -.22, .22, .45, .56); slab(-.65, -.45, -.18, .18, .1, .45); slab(.45, .65, -.18, .18, .1, .45); }
}
// the paving over the tunnel, between the square and the justice building, and the tunnel's mouth
export function ground(K) {
  const { x: [a, b], z: [c, d] } = WALK; K.quad([a, .03, d], [b, .03, d], [b, .03, c], [a, .03, c], 0xb9ad9b, SLABS);
  K.quad([-93, .03, -115.9], [-60.5, .03, -115.9], [-60.5, .03, -131], [-93, .03, -131], 0xa9a59f, SLABS);   // before the municipality
  const mouth = [[-119.6, -128], [-107.4, -129.2], [-106.4, -115.5], [-118.3, -114.2]]; K.quad(...[mouth[3], mouth[2], mouth[1], mouth[0]].map(([x, z], i) => [x, .07, z]), 0x17181a, DARK);
  for (const [i, j] of [[1, 2], [2, 3], [3, 0]]) { const p = mouth[i], q = mouth[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / L * .15, (q[0] - p[0]) / L * .15]; const e = [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]]; e.forEach((u, k) => { const v = e[(k + 1) % 4]; K.quad([u[0], 0, u[1]], [v[0], 0, v[1]], [v[0], .95, v[1]], [u[0], .95, u[1]], 0xb3aca0, STONE); }); K.quad(...e.map(([x, z]) => [x, .95, z]), 0xc2bbb0); }
}
export function build() {
  const K = kit(); fill(K, { x: 0, z: 0, r: ISLAND.r }); const mat = townWall(), root = new Group(); root.add(new Mesh(K.geometry(), mat)); root.userData.applyColors = (col, n) => { mat.userData.night.value = n; }; return root;
}
