// Low bushes of the plain: set up many times, and cut into cells, so that only what stands in the picture is drawn (an upright phone sees a fifth of the round).
import { Color, IcosahedronGeometry, InstancedMesh, Matrix4 } from 'three';
import { inCells } from '../../lib/cells.js';
import { rng } from '../../tex.js';
import { COURT } from './plan.js';
export const meta = { id: 'PLACE_ID/shrubs', name: { fa: 'بوته‌ها', en: 'Shrubs' }, kind: 'plant', place: 'PLACE_ID', made: 'code', size: { w: 180, d: 180, h: 0.8 }, sources: ['places/PLACE_ID/NOTES.md#plants'], budget: { tris: 60000 } };
export function build(S) {
  const R = rng(11), n = 900, m = new InstancedMesh(new IcosahedronGeometry(0.4, 1), S.far, n), M = new Matrix4(), c = new Color();
  for (let i = 0; i < n;) { const x = (R() - 0.5) * 180, z = (R() - 0.5) * 180; if (Math.abs(x) < COURT.w / 2 + 2 && z > -22 && z < 30) continue; const s = 0.5 + R(); m.setMatrixAt(i, M.makeScale(s * 1.2, s * 0.8, s * 1.2).setPosition(x, 0.12 * s, z)); m.setColorAt(i++, c.setHSL(0.17 + R() * 0.06, 0.25, 0.26 + R() * 0.1)); }
  m.name = 'shrubs'; m.castShadow = m.receiveShadow = true; const g = inCells(m, { cells: 16, least: 2000 }); g.traverse((o) => { o.userData.noCollide = true; }); return g;
}
