// The Hall of Thirty-two Columns' columns: today its small round stone bases in four rows of eight on the dark earth (the satellite shows each); as built, wooden shafts under plain double-fan brackets in the
// hall and in the portico's two rows of eight, whose places the report marks (their bases are gone).
import { Mesh, MeshBasicMaterial, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { shaft, bracket, CAP } from './treasury-timber.js';
import { EAST } from './edge-light.js';
import { groundH } from './hundred-ground.js';
import { put } from './mudworks.js';
import { GH, H32, yG } from './garrison-plan.js';

// a flat round cushion of stone with a narrow seat for the shaft: r its radius, h its height
export function cushion(b, x, y, z, { r = 0.42, h = 0.2, id = 0.5, worn = 0, seed = 0, n = 24, seat = 0.3 } = {}) {
  const chip = (a, t) => worn * Math.max(0, vn(Math.cos(a) * 2.3 + seed, t * 4, Math.sin(a) * 2.3) - 0.58) * 0.3;
  b.grid((u, t) => { const a = -u * Math.PI * 2, w = 2 * t - 1, q = r - 0.05 + 0.05 * Math.sqrt(Math.max(0, 1 - w * w)) - chip(a, t); return [x + Math.cos(a) * q, y + h * t, z + Math.sin(a) * q]; }, n, 5, [0, 0, 0], id, worn ? 0.5 : 0.05);
  b.grid((u, t) => { const a = -u * Math.PI * 2, q = t < 0.34 ? r - 0.05 : t < 0.67 ? seat : 0.001; return [x + Math.cos(a) * q, y + h + (t < 0.34 ? 0 : 0.02), z + Math.sin(a) * q]; }, n, 3, [0, 1, 0], id, worn ? 0.6 : 0.05);
}
export function garrisonColumns(era = 'today') {
  const C = era === 'complete', site = terraceGroup('garrison-columns'), st = new SB(), wood = new SB(), r = rnd(6.1), S = [];
  if (!C) { H32.cols.forEach(([x, z], i) => { if (i === 13) return; const y = groundH(x, z) + 0.01 - 0.05 * r(); cushion(st, x, y, z, { id: r(), worn: 1, seed: i * 1.7, r: 0.4 + 0.03 * r() }); S.push([x, y, z, 0.22]); }); }
  else for (const [L, beam] of [[H32.cols, GH.beam + 0.6], [H32.pcols, GH.porchBeam]]) L.forEach(([x, z]) => { cushion(st, x, yG, z, { id: r() }); shaft(wood, x, yG + 0.2, beam - CAP.h, z, 0.26, 14, r()); bracket(wood, x, beam - CAP.h, z, 'v', { id: r(), far: true }); S.push([x, yG, z, beam]); });
  put(site, EAST, st, EAST.stone({ fresh: C, seed: 2.9, tint: [1.1, 1.05, 0.98] }), 'garrison-bases', { noCollide: true }); put(site, EAST, wood, EAST.ground('beam', { color: 0xd8cfc6, upright: true }), 'garrison-shafts', { noCollide: true });
  const m = new Mesh(mergeGeometries(S.map(([x, y, z, h]) => new CylinderGeometry(0.36, 0.36, h, 8).translate(x, y + h / 2, z))), new MeshBasicMaterial({ visible: false })); m.name = 'garrison-columns-solid'; site.add(m);
  site.userData.tris = st.tris + wood.tris; return site;
}
export const meta = {
  id: 'persepolis-site/garrison-columns', name: { fa: 'ستون‌های تالار سی‌ودو ستون', en: 'The columns of the Hall of Thirty-two Columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 28, d: 28, h: 6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 30000 },
};
export function build(ctx = {}) { return garrisonColumns(ctx.era); }
