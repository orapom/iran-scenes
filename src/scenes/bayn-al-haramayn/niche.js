// The upper recess of an ordinary bay of the Husayn front (p04, p02, ho37): a stone surround standing out from the wall, two slanting tiled cheeks, a
// back with a pointed window over a square panel with a rosette, and a small stalactite head with pale rims. All its tile is one drawing.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, Path, Shape } from 'three';
import { muqarnasHood } from '../../lib/shrine/muqarnas.js';
import { arch, curve, join, rect, slab } from './front-geo.js';
import { husaynTiles } from './husayn-tiles.js';

export const meta = {
  id: 'bayn-al-haramayn/niche', name: { fa: 'طاق‌نمای بالای دیوار', en: 'Upper recess of a bay' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 2.9, d: 1.1, h: 4.6 }, sources: ['NOTES.md#front', 'refs p02, p04, ho37'], budget: { tris: 1900, textures: 1 },
};

// the parts of the drawing (husayn-tiles.js): the cheek, the back over the window's sides, the rosette panel
const CHEEK = [0, 0.375, 0, 1], BACK = [0.375, 0.8125, 0.4375, 1], ROSE = [0.375, 0.8125, 0, 0.4375];
// a flat piece between four corners (x, y, z), anticlockwise from the lower left, showing the part [u0, u1, v0, v1] of the drawing
function piece(p, [u0, u1, v0, v1]) {
  const P = [], U = [], uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...p[k]); U.push(...uv[k]); }
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
// a stalactite hood whose cells have pale rims: the front edge of each niche carries the lightest shade
export function rimmed(o, rim = 2.6, inner = 0.72) { const g = muqarnasHood(o), c = g.attributes.color; for (let i = 0; i < c.count; i++) { const v = c.getX(i), k = v > 0.999 ? rim : v * inner; c.setXYZ(i, k, k, k); } return g; }

// a: [width, sill, tip]; win: [width, sill, tip]; front: the wall's face; back: where the back stands. Returns lists of geometries by what they are made of
export function recess([aw, a0, a1], [ww, w0, w1], front, back) {
  const hb = ww / 2 + 0.09, ph = w0 - a0 - 0.06, yH = curve(aw, a1).s + 0.32, r = aw / 2, out = front + 0.34;
  const outer = (w, y0, y1) => arch(new Shape(), w, y0, y1);
  return {
    stone: join([slab(outer(aw + 0.56, a0 - 0.5, a1 + 0.36), [arch(new Path(), aw, a0, a1)], 0.24, front - 0.02), slab(outer(aw + 0.42, a0 - 0.42, a1 + 0.27), [arch(new Path(), aw + 0.02, a0 - 0.01, a1 + 0.01)], 0.1, front + 0.22)]),
    rope: join([slab(outer(aw + 0.16, a0 - 0.02, a1 + 0.09), [arch(new Path(), aw - 0.02, a0 + 0.01, a1 - 0.01)], 0.05, out - 0.03), slab(outer(ww + 0.18, w0 - 0.08, w1 + 0.12), [arch(new Path(), ww, w0, w1)], 0.09, back)]),
    tile: join([
      piece([[-r, a0, out - 0.04], [-hb, a0, back], [-hb, yH, back], [-r, yH, out - 0.04]], CHEEK), piece([[hb, a0, back], [r, a0, out - 0.04], [r, yH, out - 0.04], [hb, yH, back]], CHEEK),
      piece([[-hb, a0, back], [hb, a0, back], [hb, a0 + ph, back], [-hb, a0 + ph, back]], ROSE), piece([[-hb, a0 + ph, back], [hb, a0 + ph, back], [hb, yH, back], [-hb, yH, back]], BACK),
    ]),
    hood: rimmed({ W: aw, D: front - back - 0.06, zs: curve(aw, a1).s, zt: a1, start: yH, tiers: 3, cell: 0.42, phi: 6, psi: 2 }).translate(0, 0, front - 0.03),
    sill: slab(rect(new Shape(), -r, r, a0 - 0.02, a0 + 0.02), [], out - back - 0.02, back),
  };
}
export function build() {
  const M = husaynTiles(), R = recess([2.35, 4.42, 8.45], [0.92, 5.34, 7.4], 0.3, -0.39), g = new Group();
  for (const [k, m] of [['stone', M.trim], ['rope', M.chevron], ['tile', M.recess], ['hood', M.hood], ['sill', M.trim]]) g.add(new Mesh(R[k], m)); return g;
}
