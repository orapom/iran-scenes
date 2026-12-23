// The postern NE of the palace (f006): an arched way 1.86 m wide through the first round tower E of the rampart's bend. Today the arch stands in
// the tower's front only, behind it the passage is open to the sky (satellite picture). 270 AD: the tower at the rampart's height, the passage
// vaulted all through, the walk and merlons on top; how it was closed is not known, so no door is shown.
import { Group, InstancedMesh, Object3D } from 'three';
import { HIGH, merlon } from '../city/wall.js';
import { POST, POST_Y, TOWER } from './plan.js';
import { Stonework } from './stonework.js';
import { postern as mass } from './masses.js';

export const meta = {
  id: 'bishapur/postern', name: { fa: 'درِ قوسی در برج گرد بارو', en: 'Arched postern in the rampart\'s round tower' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 9.4, d: 8.1, h: 3.9 },
  sources: ['f006', 'satellite picture z18', 'places/bishapur/NOTES.md#round-the-palace'],
  budget: { tris: 260000 },
};
export function postern({ core, stone, whole }) {
  const S = new Stonework(53, whole ? 1 : 0); mass(S, whole ? HIGH : 0); const G = S.finish('postern', core, stone); if (!whole) return G;
  const n = 7, o = new Object3D(), im = new InstancedMesh(merlon(), core, n), out = POST.at(0, 1), o0 = POST.at(0, 0), nx = out[0] - o0[0], nz = out[1] - o0[1], y = POST_Y() + HIGH;
  for (let i = 0; i < n; i++) { const t = Math.PI * (i + 0.5) / n, a = -Math.cos(t), b = Math.sin(t), [x, z] = POST.at(a * (TOWER.r - 0.02), TOWER.half + b * (TOWER.r - 0.02)), ax = POST.c * a + nx * b, az = POST.s * a + nz * b; o.position.set(x, y, z); o.rotation.y = Math.atan2(ax, az); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.castShadow = true; im.name = 'postern-merlons'; im.computeBoundingSphere(); G.add(im); return G;
}
export function build(ctx = {}) { const G = postern({ core: ctx.mat, stone: ctx.mat, whole: ctx.era === 'complete' }), [x, z] = POST.at(0, 2), R = new Group(); G.userData.near({ position: { x, y: 9, z } }); G.position.set(-x, -POST_Y(), -z); R.add(G); return R; }
