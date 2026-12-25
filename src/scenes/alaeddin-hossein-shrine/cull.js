// What cannot be seen from where one stands is not drawn. The opening view, the square, the court and every room is a cell;
// for each, `unseen.js` lists the meshes that left no pixel in any picture taken all round from a grid of eyes in it
// (make-unseen.mjs beside this file finds them, by the graphics chip's own occlusion queries). Out of all cells (flying, on the
// roofs) everything is drawn. The first cell is the set view itself, and holds only while one looks that way. People and birds move, so they are never listed;
// nor do plants count that change their mesh with the distance (`userData.grades`): the one shown from near was not there when the list was made.
import { BoxGeometry, InstancedMesh, Matrix4, MeshBasicMaterial } from 'three';
import { CELLS, NAMES } from './unseen.js';

export const SKIP = ['visitors', 'pigeons', 'pilgrims', 'traffic', 'yard-trees'];
// every mesh of the parts, by a name that is the same each time: part/group/material, and a number where that repeats;
// letters by their text, for some of them stand only once they are fetched, in any order
export function named(P) {
  const L = new Map(), n = {};
  for (const [id, part] of Object.entries(P)) if (!SKIP.includes(id)) part.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isLine && !o.isPoints) return; const q = o.parent, k = q.name === 'inscription' ? `${id}/inscription/${q.userData.text}` : `${id}/${q === part ? '' : q.name}/${o.material.name || o.material.type}`; n[k] = (n[k] || 0) + 1; L.set(n[k] > 1 ? `${k}#${n[k]}` : k, o); });
  // cars stand still in groups, each with the list of its places (traffic.js): such a group is one thing of the list
  P.traffic?.children.forEach((o) => { if (o.userData.stands) L.set(`traffic/${o.name}`, o); });
  return L;
}
// boxes as large as the cars of such a group, for make-unseen.mjs: if no box is ever seen, no car is
export function boxes(o) { const at = o.userData.stands, m = new InstancedMesh(new BoxGeometry(5.4, 2.1, 5.4).translate(0, 1.02, 0), new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), at.length), M = new Matrix4(); at.forEach(([x, z], i) => m.setMatrixAt(i, M.makeTranslation(x, 0, z))); m.frustumCulled = false; return m; }
export function culler(P) {
  let lists = null, now = null; const off = [];
  const all = () => { for (const o of off) o.visible = true; off.length = 0; now = null; };
  return {
    all,
    ready() { const L = named(P); lists = CELLS.map(({ box, look, tall, hide }) => ({ box, look, tall: !!tall, hide: hide.map((i) => L.get(NAMES[i])).filter((o) => o && !o.userData.grades) })); },
    // `tall`: a phone's set view, taken from further back with the street gate left out: a cell of its own
    // after the parts' own rules: `whole`, this frame draws the shadow map, which needs all of them
    see(e, whole, dir, tall = false) {
      if (!lists) return; const c = whole ? null : lists.find(({ box: b, look: l, tall: t }) => (!t || tall) && (!l || (dir && dir.x * l[0] + dir.y * l[1] + dir.z * l[2] > 0.99)) && e.x >= b[0] && e.x <= b[1] && e.y >= b[2] && e.y <= b[3] && e.z >= b[4] && e.z <= b[5]) || null;
      if (c === now && c) { for (const o of off) o.visible = false; return; }
      all(); now = c; if (c) for (const o of c.hide) if (o.visible) { o.visible = false; off.push(o); }
    },
  };
}
