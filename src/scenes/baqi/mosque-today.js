// The Prophet's Mosque beyond the wall, at its true place: the minarets and the Green Dome of the mosque scene, and the
// enlargement as a plain mass with its parapet, seen from the cemetery only from afar.
import { Shape, ExtrudeGeometry, Mesh, Group } from 'three';
import { minarets } from '../prophets-mosque/minarets.js';
import { greenDome } from '../prophets-mosque/green-dome.js';
import { surface, K, tag } from '../prophets-mosque/surface.js';
import { noiseTexture } from '../prophets-mosque/noise.js';
import { SAUDI, SAUDI_H, OTT, UPPER } from '../prophets-mosque/plan.js';
export const meta = {
  id: 'baqi/mosque-today', name: { fa: 'مسجدالنبی در پس‌زمینه', en: 'The Prophet’s Mosque beyond' }, kind: 'building', place: 'baqi', made: 'code', size: { w: 418, d: 292, h: 104 },
  sources: ['src/scenes/prophets-mosque/plan.js', 'src/scenes/baqi/PLAN.md#5-parts-in-build-order'], budget: { tris: 140000 },
};
// from 300 m and more the joints and their relief are finer than a pixel and break into dashes: leave them out
function plain(m, key) {
  const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace(/gBump = [^;]+;/g, 'gBump = 0.0;').replace(/c \*= mix\(0\.72, 1\.0, a\.y\);/g, 'c *= 0.96;'); };
  m.customProgramCacheKey = () => 'baqi-mosque-' + key; return m;
}
export function build() {
  const U = { uNight: { value: 0 }, uLamp: { value: 0 }, uTime: { value: 0 }, uOpen: { value: 1 }, noise: noiseTexture(256) }; U.mat = plain(surface(U), 'm'); U.lit = plain(surface(U, { key: 'lit', lit: true }), 'l');
  const G = new Group(), mass = (pts, h, k) => { const g = new ExtrudeGeometry(new Shape(pts.map(([x, z]) => ({ x, y: -z }))), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); G.add(new Mesh(tag(g, k), U.mat)); };
  mass(SAUDI, SAUDI_H, K.SAUDI ?? K.CREAM); mass([[OTT.x0, OTT.zS], [OTT.x1, OTT.zS], [OTT.x1, OTT.zNE], [OTT.x0, OTT.zN]], UPPER.h, K.TAN);
  G.add(greenDome(U.mat), ...minarets(U.lit)); G.userData.U = U; return G;
}
