// Today's shelters over the Tripylon (part 7; photographs): a flat space-frame roof of white steel over the northern stairway and portico on slim posts, and a smaller one over the eastern
// doorway. Read off photographs and the satellite: their size is right to about a metre, their height to about half; the northern edge is drawn up to the Apadana shelter's end. The complete state has none.
import { Mesh, InstancedMesh, CylinderGeometry, Object3D, Vector3, Quaternion } from 'three';
import { TP, tripylonGroup, yF } from './tripylon-plan.js';
import { SB } from './tachara-geo.js';
import { lit, casts, hook } from './tripylon-stone.js';
import { taPlain } from './tachara-ground.js';

// roofs: [u0, u1, v0, v1, underside, depth, posts [[u, v, foot]]]
const ROOFS = [
  [-18.2, 21.0, -28.1, -14.2, 7.1, 1.3, [...[-16, -5.4, 5.4, 16].map((u) => [u, -27.5, TP.court]), ...[-17.4, 17.6].map((u) => [u, -16.4, TP.court]), [-8.8, -14.6, yF], [8.8, -14.6, yF]]],
  [3.7, 11.2, -5.3, 5.3, 10.6, 0.8, [[4.4, -4.7, yF], [4.4, 4.7, yF], [10.5, -4.7, yF], [10.5, 4.7, yF]]],
];
export function tripylonShelter(era = 'today') {
  const { site, g } = tripylonGroup('tripylon-shelter'); if (era === 'complete') return site;
  const M = [], add = (a, b, r = 0.035) => M.push([a, b, r]), sheet = new SB();
  for (const [u0, u1, v0, v1, yb, d, posts] of ROOFS) {
    const nu = Math.round((u1 - u0) / 2.2), nv = Math.round((v1 - v0) / 2.2), a = (u1 - u0) / nu, c = (v1 - v0) / nv, yt = yb + d;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = u0 + i * a, v = v0 + j * c; if (i < nu) add([u, yt, v], [u + a, yt, v]); if (j < nv) add([u, yt, v], [u, yt, v + c]);
      if (i < nu && j < nv) { const m = [u + a / 2, yb, v + c / 2]; for (const [p, q] of [[0, 0], [a, 0], [0, c], [a, c]]) add([u + p, yt, v + q], m, 0.027); if (i < nu - 1) add(m, [m[0] + a, yb, m[2]]); if (j < nv - 1) add(m, [m[0], yb, m[2] + c]); } }
    for (const [u, v, f] of posts) { add([u, f - 0.3, v], [u, yb, v], 0.1); for (const [p, q] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) add([u, yb - 1.0, v], [u + p * a / 2, yb + 0.02, v + q * c / 2], 0.045); }
    sheet.box(u0 - 0.3, u1 + 0.3, yt + 0.06, yt + 0.16, v0 - 0.3, v1 + 0.3, {}); for (const v of [v0 - 0.3, v1 + 0.26]) sheet.box(u0 - 0.3, u1 + 0.3, yt - 0.24, yt + 0.06, v, v + 0.04, {}); for (const u of [u0 - 0.3, u1 + 0.26]) sheet.box(u, u + 0.04, yt - 0.24, yt + 0.06, v0 - 0.3, v1 + 0.3, {});
  }
  const im = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6, 1, true), lit(taPlain(0xd8dadc, 0.5)), M.length), o = new Object3D(), up = new Vector3(0, 1, 0), D = new Vector3(), q = new Quaternion();
  M.forEach(([a, b, r], i) => { D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = D.length(); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.copy(q.setFromUnitVectors(up, D.normalize())); o.scale.set(r, L, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.computeBoundingSphere(); im.name = 'tripylon-shelter-frame'; im.userData.noCollide = true; g.add(im); hook(im);
  const s = new Mesh(sheet.build(), lit(taPlain(0xe2e2de, 0.7))); s.name = 'tripylon-shelter-roof'; s.userData.noCollide = true; casts(s); hook(s); g.add(s);
  const ps = new SB(); for (const R of ROOFS) for (const [u, v, f] of R[6]) ps.box(u - 0.09, u + 0.09, f - 0.3, R[4], v - 0.09, v + 0.09, {}); const p = new Mesh(ps.build(), s.material); p.visible = false; p.name = 'tripylon-shelter-posts'; casts(p); g.add(p);
  site.userData.tris = M.length * 12 + sheet.tris; return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-shelter', name: { fa: 'سایبان‌های کاخ سه‌دروازه', en: 'The Tripylon\'s shelters' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 39.8, d: 38, h: 12 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 24000 },
};
export function build(ctx = {}) { return tripylonShelter(ctx.era); }
