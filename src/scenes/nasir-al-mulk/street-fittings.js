// What hangs about the portal on the alley (Nasir al-Mulk; r30): a floodlight on an arm over each end of the portal, its cable run down the
// corner and off along the wall, cables slung across the alley from house to house, round iron covers in the paving. The cables' courses
// and the covers' places are made up; the two lights are where r30 shows them. The portal's own frame: u across, y up, v inward.
import { Group, Mesh, MeshStandardMaterial, CylinderGeometry, CatmullRomCurve3, TubeGeometry, Vector3, Matrix4, Quaternion } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box } from './arch.js';
import { glassPatch, lightUniforms } from './light.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/street-fittings', name: { fa: 'نورافکن‌ها و کابل‌های کوچه', en: 'Floodlights and cables of the alley' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 14, d: 6, h: 8 }, sources: ['SOURCES.md r30', 'NOTES.md#night-floodlights'], budget: { tris: 2600 },
};
const flat = (gs) => mergeGeometries(gs.map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; }));
const rod = (a, b, r) => { const A = new Vector3(...a), B = new Vector3(...b), d = B.clone().sub(A), l = d.length(); return new CylinderGeometry(r, r, l, 7).applyMatrix4(new Matrix4().compose(A.add(B).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()), new Vector3(1, 1, 1))); };
const cable = (pts, r = 0.011) => { const c = new CatmullRomCurve3(pts.map((p) => new Vector3(...p))); return new TubeGeometry(c, pts.length * 7, r, 5); };
const sag = (a, b, s) => [0, 0.25, 0.5, 0.75, 1].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - s * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]);
export function build(ctx = {}, { M = new Matrix4() } = {}) {
  const U = lightUniforms(), mat = (color, roughness, metalness = 0) => glassPatch(new MeshStandardMaterial({ color, roughness, metalness }), U, { key: 'fitting', out: true, sky: 0.95 }), E = SITE.ENTRY, h = E.h, w = E.w / 2, dark = [], grey = [], glass = [];
  for (const s of [-1, 1]) {
    const a = [s * (w - 0.1), h + 0.1, 0.05], b = s > 0 ? [w + 0.25, h + 0.75, -0.75] : [-w - 0.05, h + 1.05, -0.35]; grey.push(rod(a, b, 0.022), box(0.2, 0.03, 0.2, a[0], h + 0.08, 0.05));
    const T = new Matrix4().makeRotationX(0.75).setPosition(b[0], b[1], b[2]), put = (g) => g.applyMatrix4(T); dark.push(put(box(0.42, 0.3, 0.13, 0, -0.15, 0)), put(box(0.46, 0.03, 0.2, 0, 0.14, -0.02)), ...[-0.12, 0, 0.12].map((x) => put(box(0.02, 0.22, 0.06, x, -0.11, 0.09)))); glass.push(put(box(0.36, 0.24, 0.012, 0, -0.12, -0.071)));
    dark.push(cable([b, [b[0], b[1] - 0.35, b[2] + 0.2], [s * (w + 0.08), h + 0.25, -0.12], [s * (w + 0.06), h - 0.4, -0.06], [s * (w + 0.07), 4.2, -0.05], [s * (w + 0.05), 2.4, -0.05]]));
  }
  dark.push(cable(sag([w + 0.06, h - 0.3, -0.08], [w + 5.6, 4.9, 0.35], 0.25)), cable(sag([w + 0.25, h + 0.7, -0.7], [w + 1.2, 5.6, -7.2], 0.5)), cable(sag([-w - 0.05, h + 1.0, -0.3], [-w - 3.6, 5.2, -7.4], 0.55)), cable(sag([-w - 3.4, 5.0, -7.4], [w + 1.2, 5.4, -7.2], 0.35)));
  for (const [u, v] of [[-2.3, -1.6], [0.9, -1.9], [2.6, -1.2]]) { grey.push(new CylinderGeometry(0.3, 0.3, 0.02, 28).translate(u, SITE.CY.y + 0.004, v), new CylinderGeometry(0.22, 0.22, 0.026, 24).translate(u, SITE.CY.y + 0.004, v)); }
  const g = new Group(); for (const [l, m, n] of [[dark, mat(0x24231f, 0.8), 'cables'], [grey, mat(0x6f6c66, 0.6, 0.2), 'arms'], [glass, mat(0xb9c4c8, 0.2), 'glass']]) { const o = new Mesh(flat(l).applyMatrix4(M), m); o.name = 'street-' + n; o.castShadow = n !== 'glass'; o.userData.noCollide = true; g.add(o); }
  g.name = 'street-fittings'; return g;
}
