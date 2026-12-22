// The shahneshin, the five-sided recess in the middle of each talar's back wall, under a half dome of plaster muqarnas in
// five tiers of concave cells, each tier stepping in over the one below (r0414, r0112, r0105). Local frame: X along the
// back wall, Y up, Z out into the talar; z = 0 at the back of the front arch.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { limePlaster } from '../materials/lime-plaster.js';
import { archFrame, bar, merge } from './window-kit.js';
import { basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/shahneshin', name: { fa: 'شاه‌نشین مقرنس', en: 'Shahneshin with muqarnas half dome' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 3.8, d: 1.6, h: 5.8 },
  sources: ['inventory #36', 'r0414: four rings of cells and a painted crown, tips hanging at the foot', 'r0112, r0105: proportions, blind niches under the dome, small windows below'],
  budget: { tris: 9000 },
};
const TIERS = [[4.78, 1, 13], [5.22, .985, 12], [5.62, .92, 11], [5.98, .81, 9], [6.3, .655, 7], [6.6, .45, 5]];   // foot height, radius (inside the front arch), cells

// `y0`, `top`: foot and crown of the dome; `box`: spread the lower tiers into the corners of a square bay; `walls`: the
// five walls below. The room vaults use it without walls (parts/room-vault.js).
export function shahneshinGeometry({ half = 1.89, depth = 1.6, floor = 1.1, y0 = 4.78, top = 6.9, box = false, walls = true } = {}) {
  const N = 156, pos = [], uv = [], fit = (y) => y0 + (y - 4.78) * (top - y0) / 2.12;
  const at = (f, k, y) => {
    const a = Math.PI * f, e = box ? Math.max(.3, Math.min(1, .3 + (y - 4.7) * .42)) : 1, c = Math.cos(a), s = Math.abs(Math.sin(a));
    return [-half * k * Math.sign(c) * Math.pow(Math.abs(c), e), y > 4.5 ? fit(y) : y, -depth * k * Math.pow(s, e)];
  };
  const quad = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); uv.push(p[0] / 1.2, p[1] / 1.2); } };
  // distance from a cell's edge, 0 at the edge and 1 in its middle
  const cell = (f, n) => 1 - Math.abs(((f * n) % 1) * 2 - 1);
  const prof = TIERS.map(([y, k, n], i) => {
    const next = TIERS[i + 1] || [6.9, .05, 5];
    return (f) => {
      const c = cell(Math.min(.99999, f), n), nc = cell(Math.min(.99999, f), next[2]), h = next[0] - y, hollow = .075 * Math.pow(c, .7);
      return [[k + hollow * .6 - .02, y - (i === 0 ? .2 : .05) * Math.pow(1 - c, 1.4)], [k + hollow, y + h * .42 - .06 * (1 - c)], [k + hollow * .7 - .035, y + h * (.62 + .16 * c)],
        [(k + next[1]) / 2 + .02 + hollow * .3, y + h * (.82 + .16 * c)], [next[1] + .075 * Math.pow(nc, .7) * .6 - .02, next[0] - .05 * Math.pow(1 - nc, 1.4)]];
    };
  });
  for (const p of prof) for (let i = 0; i < N; i++) { const f0 = i / N, f1 = (i + 1) / N, A = p(f0), B = p(f1); for (let j = 0; j < A.length - 1; j++) quad(at(f0, ...A[j]), at(f1, ...B[j]), at(f1, ...B[j + 1]), at(f0, ...A[j + 1])); }
  if (!walls) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }
  // the five walls below
  const corner = Array.from({ length: 6 }, (_, i) => at(i / 5, 1, 0)), extra = [];
  for (let i = 0; i < 5; i++) {
    const a = corner[i], b = corner[i + 1], w = Math.hypot(b[0] - a[0], b[2] - a[2]), ax = [(b[0] - a[0]) / w, 0, (b[2] - a[2]) / w], nx = [-ax[2], 0, ax[0]];
    quad([a[0], floor, a[2]], [b[0], floor, b[2]], [b[0], 5.05, b[2]], [a[0], 5.05, a[2]]);
    const m = basis({ o: [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2], a: ax, n: nx });
    extra.push(archFrame({ w: w * .62, spring: 4.3, rise: .32 }, 0, .05, 3.78, .035, .04), bar(-w / 2, 3.55, w / 2, 3.62, .07, .09), bar(-w / 2, 3.5, w / 2, 3.55, .04, .06),
      bar(-w * .36, 2.55, w * .36, 2.6, .03, .04), bar(-w * .36, 1.5, w * .36, 1.55, .03, .04), bar(-w * .36, 1.55, -w * .36 + .05, 2.55, .03, .04), bar(w * .36 - .05, 1.55, w * .36, 2.55, .03, .04));
    for (const g of extra.slice(-7)) g.applyMatrix4(m);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return merge([g, ...extra]);
}
export function build(ctx) {
  const root = new Group(), m = new Mesh(shahneshinGeometry({ floor: 0 }), limePlaster()); m.castShadow = m.receiveShadow = true; m.material.side = 2; root.add(m); return root;
}
