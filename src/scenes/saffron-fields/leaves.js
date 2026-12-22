// The crocus's leaves without flowers: a tuft of narrow dark green blades, 8-15 cm, arching over, each with a white
// midline (photos 09 and 13). Three levels of detail. Rows already picked show little else.
import { Group, Mesh, Color } from 'three';
import { Geo, hash, smooth } from './shade.js';
import { flowerMaterial } from './flower.js';

export const meta = {
  id: 'saffron-fields/leaves', name: { fa: 'برگ‌های زعفران', en: 'Saffron leaves' }, kind: 'plant', place: 'saffron-fields',
  made: 'code', size: { w: 0.14, d: 0.14, h: 0.12 }, sources: ['NOTES.md'], budget: { tris: 320 },
};
const lin = (h) => { const c = new Color(h); return [c.r, c.g, c.b]; };
const FOOT = lin('#c4c8a4'), DARK = lin('#2f4f28'), LIGHT = lin('#557338');
const BLADES = [20, 13, 5], SEG = [5, 3, 1], WIDE = [0.0013, 0.0017, 0.0042];

// lod 0 near, 1 middle, 2 far (fewer, wider blades)
// upright: as they stand among flowers (photo 13), some as high as the flowers
export function leafGeometry(seed, lod, upright = false) {
  const g = new Geo();
  for (let k = 0; k < BLADES[lod]; k++) {
    const r = (q) => hash(seed * 64 + k, q, 71), az = r(1) * 6.283, L = 0.075 + 0.075 * r(2), bend = upright ? 0.12 + 0.75 * r(3) ** 2.2 : 0.25 + 1.25 * r(3) ** 1.6, foot = (upright ? 0.022 : 0.016) * Math.sqrt(r(4)), fa = r(5) * 6.283;
    const ca = Math.cos(az), sa = Math.sin(az), side = az + 1.571 + (r(6) - 0.5) * 1.2, cs = Math.cos(side), ss = Math.sin(side), n = SEG[lod], path = [[foot, -0.006]];
    for (let i = 1; i <= n; i++) { const a = 0.08 + bend * ((i - 0.5) / n) ** 1.4, p = path[i - 1]; path.push([p[0] + Math.sin(a) * L / n, p[1] + Math.cos(a) * L / n]); }
    const tone = r(7), leaf = DARK.map((v, i) => v + (LIGHT[i] - v) * tone);
    g.grid(lod ? 1 : 2, n, (uu, v) => {
      const u = uu * 2 - 1, q = path[Math.round(v * n)], w = WIDE[lod] * (1 - 0.9 * v ** 3) * u, t = smooth(0, 0.3, v);
      return { p: [ca * q[0] + Math.cos(fa) * foot * 0.5 + cs * w, q[1], sa * q[0] + Math.sin(fa) * foot * 0.5 + ss * w], c: FOOT.map((x, i) => x + (leaf[i] - x) * t), a: [u, v, lod === 2 ? 0 : -1] };
    });
  }
  return g.done();
}
export const TUFTS = [[5, false], [17, false], [29, true], [43, true]];   // [seed, upright]: the tufts the field is planted with

export function build() {
  const g = new Group(), mat = flowerMaterial();
  for (let l = 0; l < 3; l++) TUFTS.forEach(([s, up], i) => { const m = new Mesh(leafGeometry(s, l, up), mat); m.position.set((l - 1) * 0.2, 0, (i - 1.5) * 0.2); g.add(m); });
  return g;
}
