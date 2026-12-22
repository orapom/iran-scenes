// The twin twisted columns of the iwan: one shaft of pale stone each, eight rope strands winding up it, a small moulded
// base, and a tall fluted capital that flares in two tiers (refs/m09, refs3/flickr_f29).
import { BufferGeometry, Float32BufferAttribute, LatheGeometry, CylinderGeometry, Vector2, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { marbleTextures } from './tex.js';

export const meta = {
  id: 'golestan-palace/columns', name: { fa: 'ستون‌های مارپیچ ایوان', en: 'Twisted columns of the iwan' }, kind: 'building-part', place: 'golestan-palace', made: 'code',
  size: { w: 1.2, d: 1.2, h: 8.3 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 11000 },
};
export function column(H, r0) {   // H: from the floor to the lintel
  const cap = 1.75, h = H - cap, seg = 48, rings = 100, pos = [], idx = [], uvs = [];
  for (let j = 0; j <= rings; j++) { const y = h * j / rings; for (let i = 0; i <= seg; i++) {
    const t = i / seg * Math.PI * 2, rr = r0 * (1 - 0.06 * j / rings) * (1 - 0.13 * Math.pow(0.5 + 0.5 * Math.cos(8 * t - y * 2 * Math.PI / 1.9), 0.6));
    pos.push(Math.cos(t) * rr, y, Math.sin(t) * rr); uvs.push(i / seg, y / 3.2); } }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); g = g.toNonIndexed();
  const lathe = (P) => new LatheGeometry(P.map(([x, y]) => new Vector2(x * r0, y)), 28).toNonIndexed();
  const parts = [g, lathe([[0, 0], [1.35, 0], [1.35, 0.16], [1.2, 0.22], [1.25, 0.3], [1.02, 0.4], [0, 0.4]]), lathe([[0, H - 0.2], [1.62, H - 0.2], [1.62, H], [0, H]]), lathe([[0.9, h - 0.1], [1.12, h - 0.06], [1.12, h + 0.04], [0.96, h + 0.08]]), lathe([[1.1, h + 0.78], [1.3, h + 0.82], [1.3, h + 0.9], [1.14, h + 0.94]])];
  // the fluted drums: a ring of round reeds for each tier
  for (const [ya, yb, ra, rb] of [[h + 0.04, h + 0.82, 0.92, 1.12], [h + 0.9, H - 0.18, 1.1, 1.5]]) for (let k = 0; k < 16; k++) {
    const t = k / 16 * Math.PI * 2, c = new CylinderGeometry(r0 * rb * 0.21, r0 * ra * 0.21, yb - ya, 6, 1, true), p = c.attributes.position;
    for (let i = 0; i < p.count; i++) { const q = r0 * 0.86 * (p.getY(i) > 0 ? rb : ra); p.setX(i, p.getX(i) + Math.cos(t) * q); p.setZ(i, p.getZ(i) + Math.sin(t) * q); }
    c.translate(0, (ya + yb) / 2, 0); c.computeVertexNormals(); parts.push(c.toNonIndexed());
  }
  parts.push(new CylinderGeometry(r0 * 1.36, r0 * 0.84, cap - 0.1, 16, 1).translate(0, h + cap / 2, 0).toNonIndexed());
  return mergeGeometries(parts);
}
export function build({ marble } = {}) { return new Mesh(column(8.3, 0.4), new MeshStandardMaterial({ color: 0xd9bfa2, roughness: 0.5, map: (marble || marbleTextures(512)).map })); }
