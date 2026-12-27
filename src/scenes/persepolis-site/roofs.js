// What stands under a closed roof is not drawn for an eye above it. As built the columns of the halls and the beasts on them were two fifths of all triangles seen from high up (810,000 of 1.83 million at 135 m, 27 Dec 2026), and
// nothing of them can be seen from there. The rule is exact: an eye over the roof sees a column only through a doorway, so where the line from the column's foot to the eye leaves the hall higher than the doors are, all of it is hidden.
// Only while the picture on the screen is drawn: shadows, the walk and the lists of parts see every column.
// A set of copies keeps those in view first; userData.open says how many they are for the eye userData.eye; far.js draws that many (shut(), below).
import { Object3D, Vector3 } from 'three';

// a hall (its own frame): cx, cz the middle; ix, iz half its inside; top: the highest doorway; roof: the roof's top (heights in the scene's metres). eye in the same frame; (x, z) a column, foot: the height of its lowest point
export function underRoof(H, eye, x, z, foot) {
  if (eye.y < H.roof + 1) return false; const px = x - (H.cx || 0), pz = z - (H.cz || 0), dx = eye.x - x, dz = eye.z - z, far = Math.hypot(dx, dz); if (Math.abs(px) > H.ix || Math.abs(pz) > H.iz) return false;
  const t = Math.min(dx ? ((dx > 0 ? H.ix : -H.ix) - px) / dx : 1e9, dz ? ((dz > 0 ? H.iz : -H.iz) - pz) / dz : 1e9); if (t >= 1) return true;
  return foot + Math.max(0, t - 1.3 / far) * (eye.y - foot) > H.top + 0.3;   // (1.3 m: the column's own breadth)
}
// a set has been laid out anew: n copies, the first `open` of them not hidden, for this eye (scene metres)
export function laid(m, n, open, eye) { const u = m.userData; u.open = open; (u.eye ||= new Vector3()).copy(eye); if (u.cut != null) { u.cut = n; m.count = open; } else m.count = n; }
const held = [];
export function shut(sets, eye) { for (const m of sets) { const u = m.userData; if (u.roof) { u.open = u.roof(eye); } else if (!u.eye || u.eye.distanceToSquared(eye) > 4) continue; if (u.open >= m.count || !m.visible) continue; u.cut = m.count; m.count = u.open; held.push(m); } }
export function reopen() { for (const m of held) { m.count = m.userData.cut; m.userData.cut = null; } held.length = 0; }

// The picture of a frame in which the sun's shadows are drawn anew was drawn in full, all shapes in their finest state, up to 5 million triangles instead of one: the shadows want the whole place, and both were asked for at once. three.js
// gathers what the screen shows first and goes over the scene for the shadows after that: so the whole place is put back in between, when the light sets up its shadow camera.
export function wholeForShadows(scene, light) {
  const back = scene.userData.back ||= [], s = light.shadow, was = s.updateMatrices; s.updateMatrices = function (...a) { for (const f of back) f(); return was.apply(this, a); };
  scene.userData.split = true;
}
export const meta = {
  id: 'persepolis-site/roofs', name: { fa: 'زیر سقف‌ها از بالا', en: 'Under the roofs, from above' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/NOTES.md#from-high-above'],
};
export function build() { return new Object3D(); }
