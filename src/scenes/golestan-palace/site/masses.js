// The buildings of the grounds that are not built yet: plain brick volumes on their true outlines, so that the gardens
// have their right shape. Each is replaced by the real building in a later pass.
import { Shape, ExtrudeGeometry, Mesh, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { alone } from '../alone.js';
import { siteMaterials, tiled } from './kit.js';
import { MASSES } from './plan.js';

export const meta = {
  id: 'golestan-palace/masses', name: { fa: 'حجم سادهٔ عمارت‌های ساخته‌نشده', en: 'Plain volumes of buildings not built yet' }, kind: 'building', place: 'golestan-palace', made: 'code',
  size: { w: 210, d: 192, h: 13.3 }, sources: ['places/golestan-palace/NOTES.md#site-map'], budget: { tris: 400 },
};
export function masses(U, stone) {
  const M = siteMaterials(U, stone), G = new Group(), ex = (P, h, y) => { const s = new Shape(); s.moveTo(P[0][0], -P[0][1]); for (const [x, z] of P.slice(1)) s.lineTo(x, -z); s.closePath(); const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g.toNonIndexed(); };
  const V = Object.values(MASSES);
  for (const [gs, m] of [[V.map((v) => tiled(ex(v.p, v.h, 0))), M.brick], [V.map((v) => ex(v.p, 0.3, v.h)), M.zinc]]) { const o = new Mesh(mergeGeometries(gs), m); o.castShadow = o.receiveShadow = true; G.add(o); }
  return G;
}
export function build() { return alone((U, stone) => { const g = masses(U, stone); g.position.set(-155, 0, 25); return g; }); }
