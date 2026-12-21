// The lamp columns of the south plaza (day02, day10, night01): a square shaft of polished brown-grey granite on a
// moulded plinth, a carved capital block, a six-sided brass lantern with tall glass panes, a domed brass cap and a
// gilded pointed finial; about 11.8 m in all. By night the lanterns burn white-warm (night01, night04).
import { BoxGeometry, CylinderGeometry, LatheGeometry, Vector2, InstancedMesh, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { K, tag } from './surface.js';
import { LAMPS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/lamps', name: { fa: 'ستون‌های چراغ', en: 'The lamp columns' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 1.5, d: 1.5, h: 11.8 }, sources: ['places/prophets-mosque/NOTES.md#lamps'], budget: { tris: 3000 },
};

export function lampGeometry() {
  const G = [], b = (w, h, d, y, k) => { const g = new BoxGeometry(w, h, d); g.translate(0, y + h / 2, 0); G.push(tag(g, k)); };
  b(1.5, 0.35, 1.5, 0, K.GRANITE); b(1.25, 0.5, 1.25, 0.35, K.GRANITE); b(1.05, 0.2, 1.05, 0.85, K.GRANITE);
  const sh = new CylinderGeometry(0.4, 0.46, 6.2, 4, 1); sh.rotateY(Math.PI / 4); sh.translate(0, 1.05 + 3.1, 0); G.push(tag(sh, K.GRANITE));
  b(1.0, 0.25, 1.0, 7.25, K.GRANITE); b(0.95, 0.75, 0.95, 7.5, K.PANEL); b(1.15, 0.18, 1.15, 8.25, K.GRANITE);
  // the lantern
  const lp = [[0.42, 8.43], [0.62, 8.6], [0.66, 9.9], [0.5, 10.1]].map(([r, y]) => new Vector2(r, y));
  G.push(tag(new LatheGeometry(lp, 6), K.LANTERN));
  const cap = [[0.75, 10.1], [0.72, 10.25], [0.5, 10.45], [0.2, 10.75], [0.12, 10.85]].map(([r, y]) => new Vector2(r, y));
  G.push(tag(new LatheGeometry(cap, 6), K.GOLD));
  const fin = [[0.16, 10.85], [0.2, 11.0], [0.1, 11.2], [0.17, 11.35], [0.05, 11.8], [0.0, 11.82]].map(([r, y]) => new Vector2(r, y));
  G.push(tag(new LatheGeometry(fin, 8), K.GOLD));
  return mergeGeometries(G);
}

export function lamps(mat) {
  const im = new InstancedMesh(lampGeometry(), mat, LAMPS.length), o = new Object3D();
  LAMPS.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.castShadow = true; im.receiveShadow = true;
  return im;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = lamps(U.mat); return partRoot(U, o); }
