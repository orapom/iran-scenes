// The low wings either side of the pavilion, on the line of its back wall right across the garden (OpenStreetMap way
// 592848995): a row of deep pointed arches in buff kahgel, 6 m high, a door or a blind panel at the back of each, a plain
// coping, small brick air vents on the roof (w01, c36, c37).
import { Mesh, Group } from 'three';
import { SOUTH, HX, WALLS } from '../layout.js';
import { archPts, shoulder, rect, box, slab, tube, edging, finish, merge } from '../geom.js';
import { litPatch } from '../kahgel.js';
import { shared } from '../context.js';
import { MeshStandardMaterial } from 'three';

export const meta = {
  id: 'dowlatabad-garden/wings', name: { fa: 'حجره‌های دو سوی عمارت', en: 'Arcaded wings' }, kind: 'building', place: 'dowlatabad-garden', made: 'code',
  size: { w: 116, d: 6, h: 6.4 }, sources: ['OpenStreetMap way 592848995', 'refs w01, c36, c37'], budget: { tris: 9000 },
};
export const WING = { h: 6.0, d: 6, bay: 4.4 };
export function build(ctx) {
  const { U, mat } = shared(ctx), G = new Group(), W = [], D = [];
  for (const [xa, xb] of [[WALLS.west, -HX], [HX, WALLS.east]]) {
    const L = xb - xa, f = { cx: (xa + xb) / 2, cz: SOUTH, nx: 0, nz: 1 }, n = Math.floor(L / WING.bay), b = L / n, holes = [];
    for (let i = 0; i < n; i++) {
      const u = -L / 2 + (i + 0.5) * b, p = archPts(u - 1.55, u + 1.55, 0.02, 3.3, 9, 0.16); holes.push(p);
      W.push(finish(tube(p, 0, -1.3, { back: true }), f, (q, y, w) => 0.72 - 0.34 * Math.min(1, -w / 1.3), 0.05), finish(edging(p, 0.05, 0.02), f, 1.15));
      W.push(finish(edging(rect(u - b / 2 + 0.2, u + b / 2 - 0.2, 0.3, 5.3), 0.04, 0.012), f, 1.12));
      if (i % 2) { const q = shoulder(u - 0.62, u + 0.62, 0.04, 2.25, 0.08); D.push(finish(box(u - 0.58, u - 0.02, 0.05, 2.2, -1.3, -1.24), f, 0.6), finish(box(u + 0.02, u + 0.58, 0.05, 2.2, -1.3, -1.24), f, 0.6)); W.push(finish(edging(q, 0.08, -1.25), f, 0.6)); }
      else W.push(finish(edging(archPts(u - 0.6, u + 0.6, 1.1, 2.1, 6, 0.14), 0.05, -1.28), f, 0.6));
    }
    W.push(finish(slab(rect(-L / 2, L / 2, -0.1, WING.h - 0.25), holes, 0.6), f, (u, y, w) => (w < -0.01 ? 0.6 : 1)));
    W.push(finish(box(-L / 2, L / 2, WING.h - 0.25, WING.h - 0.14, -0.6, 0.05), f, 0.75), finish(box(-L / 2, L / 2, WING.h - 0.14, WING.h, -0.6, 0.12), f, 1.02), finish(box(-L / 2, L / 2, WING.h - 0.5, WING.h - 0.3, -WING.d, -0.6), f, 0.95), finish(box(-L / 2, L / 2, -0.1, WING.h, -WING.d, -WING.d + 0.5), f, 0.9));
    for (let i = 1; i < n; i += 3) { const u = -L / 2 + i * b; W.push(finish(box(u - 0.55, u + 0.55, WING.h - 0.3, WING.h + 0.9, -3.4, -2.3), f, 0.95), finish(box(u - 0.65, u + 0.65, WING.h + 0.9, WING.h + 1.02, -3.5, -2.2), f, 1.02)); }
  }
  const m = new Mesh(merge(W), mat); m.castShadow = m.receiveShadow = true; G.add(m);
  const wood = new MeshStandardMaterial({ color: 0x5b3f29, roughness: 0.85 }); litPatch(wood, U, 'wing-door', 0.4); const d = new Mesh(merge(D), wood); d.receiveShadow = true; G.add(d); return G;
}
