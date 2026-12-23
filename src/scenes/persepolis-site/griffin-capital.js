// The double griffin capital by the Army Road: two lion-headed, horned and winged foreparts back to back, found buried near here in the 1950s and set up on a low kerbed bed behind ropes (photographs; its place: OpenStreetMap, ±2 m; its
// size as the Apadana's impost blocks, 2.1 m: photographs beside people). Carved by the Apadana's own griffin (apadana-capital.js). As built none stood here: the complete state has none.
import { BoxGeometry, Float32BufferAttribute, LOD, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { griffinUnit, UNIT_BOUNDS } from './apadana-capital.js';
import { sculpt } from './gate-sculpt.js';
import { WEST } from './edge-light.js';
import { taPlain } from './tachara-ground.js';

export const AT = [112.2, -2.6];
export function griffinCapital(era = 'today') {
  const site = terraceGroup('court-griffin'); if (era === 'complete') return site; const [x, z] = AT, y = 0.07;
  const bed = [new BoxGeometry(5.4, 0.22, 2.9).translate(x, y + 0.08, z), new BoxGeometry(3.7, 0.34, 1.35).translate(x, y + 0.3, z)], m = new Mesh(mergeGeometries(bed), WEST.lit(taPlain(0xa8a297, 0.85))); m.name = 'court-griffin-bed'; WEST.casts(m); WEST.hook(m); site.add(m);
  const lod = new LOD(), mat = WEST.stone({ seed: 4.9, tint: [0.98, 0.94, 0.88] }); lod.position.set(x, y + 0.46, z); site.add(lod);
  const put = (geo, d) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = 0.35; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); const q = new Mesh(geo, mat); q.name = 'court-griffin-capital'; if (!d) WEST.casts(q); lod.addLevel(q, d); WEST.hook(q); };
  site.userData.ready = sculpt({ prims: griffinUnit(), cell: 0.12, bounds: UNIT_BOUNDS, noise: 0 }).then((q) => { put(q, 38); return sculpt({ prims: griffinUnit(), cell: 0.045, bounds: UNIT_BOUNDS, noise: 0.005 }); }).then((q) => put(q, 0)); return site;
}
export const meta = {
  id: 'persepolis-site/griffin-capital', name: { fa: 'سرستون شیردال (هما)', en: 'The griffin capital' }, kind: 'statue', place: 'persepolis-site', made: 'code',
  size: { w: 5.4, d: 2.9, h: 2.8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return griffinCapital(ctx.era); }
