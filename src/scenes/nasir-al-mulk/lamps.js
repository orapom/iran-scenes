// The brass lamps of the prayer hall (Nasir al-Mulk, r11, r01): a deep brass bowl about 0.9 m across, a pierced band
// with a flared rim over a shallow domed underside with a small finial, an opal glass disc in its mouth; three rods
// from the rim meet at a ring, a long rod runs from there up to the vault. One per bay down each side aisle. By night
// the glass glows and the hall is lit from them (../light.js, LAMPS).
import { Group, Mesh, Vector2, Vector3, LatheGeometry, CylinderGeometry, TorusGeometry, CircleGeometry, MeshStandardMaterial, MeshBasicMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAMPS } from './light.js';

export const meta = {
  id: 'nasir-al-mulk/lamp', name: { fa: 'چراغ برنجی', en: 'Brass bowl lamp' }, kind: 'prop', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.92, d: 0.92, h: 3.3 }, sources: ['SOURCES.md r01 r11', 'NOTES.md#lamps'], budget: { tris: 2600 },
};

// the bowl's profile (r, y) about its centre: finial, domed underside, the band, the flared rim, the inside
const BOWL = [[0, -0.3], [0.025, -0.28], [0.03, -0.24], [0.05, -0.2], [0.16, -0.17], [0.3, -0.12], [0.4, -0.05], [0.43, 0.02],
  [0.43, 0.16], [0.455, 0.2], [0.47, 0.23], [0.455, 0.24], [0.42, 0.21], [0.405, 0.03], [0.3, -0.06], [0, -0.1]];

export function build(ctx = {}, at = LAMPS) {
  const g = new Group(); g.name = 'lamps';
  const brass = new MeshStandardMaterial({ color: 0xa8823f, metalness: 0.55, roughness: 0.42 });
  const glow = new MeshBasicMaterial({ color: 0xffd9a0 });
  const bowlG = new LatheGeometry(BOWL.map(([r, y]) => new Vector2(r, y)), 28);
  const parts = [], glass = [], o = new Object3D();
  const piece = (geo, arr, f) => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); f(o); o.updateMatrix(); arr.push(geo.clone().applyMatrix4(o.matrix)); };
  for (const p of at) {
    const top = Math.abs(p.z) > 3 ? 6.55 : 7.0, ringY = p.y + 1.05;
    piece(bowlG, parts, (o) => o.position.copy(p));
    piece(new TorusGeometry(0.44, 0.012, 6, 28), parts, (o) => { o.position.set(p.x, p.y + 0.09, p.z); o.rotation.x = Math.PI / 2; });   // a moulding round the band
    piece(new TorusGeometry(0.045, 0.01, 6, 14), parts, (o) => { o.position.set(p.x, ringY, p.z); o.rotation.x = Math.PI / 2; });
    for (let k = 0; k < 3; k++) {   // rods from the rim to the ring
      const a = k / 3 * Math.PI * 2 + 0.3, from = new Vector3(p.x + Math.cos(a) * 0.45, p.y + 0.22, p.z + Math.sin(a) * 0.45), to = new Vector3(p.x, ringY, p.z);
      const dir = to.clone().sub(from), L = dir.length();
      piece(new CylinderGeometry(0.007, 0.007, L, 5), parts, (o) => { o.position.copy(from).add(to).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize()); });
    }
    piece(new CylinderGeometry(0.011, 0.011, top - ringY, 6), parts, (o) => o.position.set(p.x, (top + ringY) / 2, p.z));
    piece(new CylinderGeometry(0.06, 0.08, 0.06, 12), parts, (o) => o.position.set(p.x, top, p.z));   // the rose at the vault
    piece(new CircleGeometry(0.39, 24), glass, (o) => { o.position.set(p.x, p.y + 0.025, p.z); o.rotation.x = Math.PI / 2; });   // the opal glass, seen from below
    piece(new CylinderGeometry(0.433, 0.433, 0.09, 28, 1, true), glass, (o) => o.position.set(p.x, p.y + 0.1, p.z));   // light through the pierced band
    piece(new CircleGeometry(0.4, 24), glass, (o) => { o.position.set(p.x, p.y + 0.03, p.z); o.rotation.x = -Math.PI / 2; });
  }
  const clean = (list) => list.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; });
  const lamps = new Mesh(mergeGeometries(clean(parts)), brass), lit = new Mesh(mergeGeometries(clean(glass)), glow);
  lamps.castShadow = true; lamps.name = 'lamp-brass'; lit.name = 'lamp-glass';
  g.add(lamps, lit);
  g.userData = { brass, glow };
  g.traverse((m) => { if (m.isMesh) m.userData.noCollide = true; });
  return g;
}
