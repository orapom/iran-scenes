// What the opening picture cannot show: parts that stand wholly behind others from there (measured, 22 Dec 2026: hiding
// each one changes no more than a few pixels of the frame, by day or night, on a desktop or a phone). They are left out only while the eye is in
// the set view and looks its way; the first step or turn of a visitor brings them back.
import { Vector3 } from 'three';

// [name of the part it belongs to, mesh name, a test of the middle of the mesh in the site's frame]
const north = (c) => c.z < -340, any = () => true;
const RULES = [
  ['gates', /^arch-bay:/, (c) => north(c) || c.x < -100], ['gates', /^arch-bay:gilt/, any], ['gates', /^crest:trim/, north],
  ['ottoman-arcade', /^vaults$/, any], ['halls', /^upper-windows$|^halls-escalators/, any],
  ['masa', /./, any],   // behind the camera, but drawn in one piece, so nothing else leaves it out
];

export function unseen(root) {
  const L = [], c = new Vector3(); root.updateMatrixWorld(true);
  for (const [part, name, at] of RULES) root.getObjectByName(part)?.traverse((m) => {
    if (!m.isMesh || !name.test(m.name || '-')) return;
    if (m.isInstancedMesh) { m.computeBoundingSphere(); c.copy(m.boundingSphere.center); } else { m.geometry.computeBoundingSphere(); c.copy(m.geometry.boundingSphere.center); }
    if (at(c)) L.push(m);
  });
  let was = false; const own = new Map();
  return (set) => {   // set: is this the opening picture?
    if (set === was) return; was = set;
    for (const m of new Set(L)) if (set) { own.set(m, m.visible); m.visible = false; } else m.visible = own.get(m);
  };
}
