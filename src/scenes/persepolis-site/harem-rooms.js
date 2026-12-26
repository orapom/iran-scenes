// The harem's rooms fitted out, as built: carpets, couches, low tables, stools, censers, chests, jars, and vessels standing in the niches (which "served as shelves": the report). Every columned main
// room has its own arrangement, some sparser, one or two nearly bare. The furnishing of a kind is sourced in harem-furniture.js; its places are a judgement (A).
import { BoxGeometry, Group, LOD, Mesh, MeshBasicMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { H_COLS, H_ROOMS, treasuryGroup, yT } from './treasury-plan.js';
import { APART, CURTAINS, DOORS, LEAVES, NICHES, foot, has, inMain, west } from './harem-plan.js';
import { FURNITURE as F, carpetMap, rug } from './harem-furniture.js';
import { rnd } from './tachara-geo.js';
import { lit, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';
import { haremDoors } from './harem-doors.js';
import { whole } from './slices.js';

const DYE = [[0x7a2a22, 0x2f4668], [0x2f4668, 0x8a6a35], [0x6a2a2c, 0x41603f], [0x8a5a2c, 0x6a2a2c]];
export function haremRooms(g, rooms = APART, cell = null) {   // cell: [x0, x1]: also the niches, stores and the hall whose middle lies between
  const r = rnd(5.5 + (cell ? cell[0] : 0) * 0.01), here = (x) => cell && x >= cell[0] && x < cell[1], L = [], rugs = [[], []], solid = [], cols = [...H_COLS.west, ...H_COLS.south];
  const put = (q, x, y, z, a = 0) => L.push(q.rotateY(a).translate(x, y, z)), clear = (x, z, e) => !cols.some(([a, b]) => Math.hypot(a - x, b - z) < e + 0.4) && !DOORS.some((d) => (d.ax === 'u' ? Math.abs(d.c - x) < d.w / 2 + e && Math.min(Math.abs(d.t0 - z), Math.abs(d.t1 - z)) < e + 1.2 : Math.abs(d.c - z) < d.w / 2 + e && Math.min(Math.abs(d.t0 - x), Math.abs(d.t1 - x)) < e + 1.2));
  rooms.forEach((R) => { const i = APART.indexOf(R);
    const [x0, x1, z0, z1] = R, y = foot(R), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, Z = z1 - z0, bare = i % 7 === 4, D = DYE[i % 4];
    const w = Math.min(2.1, W / 3), l = Math.min(3.0, Z / 2.6), long = W > Z; { const q = rug(w, l); if (long) q.rotateY(Math.PI / 2); rugs[i & 1].push(q.translate(cx, y, cz)); }
    if (W > 9 && !bare) for (const s of [-1, 1]) rugs[(i + 1) & 1].push(rug(1.35, 2.0).translate(cx + s * W * 0.36, y, cz + 0.3));
    // couches along the walls where neither a column nor a doorway is in the way
    let n = 0; for (const [x, z, a] of [[x0 + 0.62, cz + Z * 0.02, Math.PI / 2], [x1 - 0.62, cz - Z * 0.02, -Math.PI / 2], [x0 + 0.62, z1 - 1.5, Math.PI / 2], [x1 - 0.62, z0 + 1.5, -Math.PI / 2], [cx, z1 - 0.62, Math.PI], [cx, z0 + 0.62, 0]]) { if (n >= (bare ? 1 : 2) || !clear(x, z, 0.75)) continue; n++; put(F.couch(...(n > 1 ? [D[1], D[0]] : D)), x, y, z, a); solid.push([x, z, y, a]);
      const px = x + (a > 0 && a < 3 ? 0.95 : a < 0 ? -0.95 : 0.3), pz = z + (Math.abs(a) > 1.6 ? -0.95 : a === 0 ? 0.95 : 0.35); if (clear(px, pz, 0.1)) { put(F.table(), px, y, pz, r() * 6); put(F.jar(2, 0.8), px + 0.1, y + 0.54, pz + 0.05); put(F.jar(1, 0.75), px - 0.13, y + 0.54, pz - 0.08, r() * 6); } }
    if (!bare) { const s = r() < 0.5 ? 1 : -1; put(F.stool(), cx + s * (w / 2 + 0.35), y, cz - 0.7, r()); put(F.stool(), cx - s * (w / 2 + 0.3), y, cz + 0.8, r()); put(F.censer(), cx - s * 0.2, y, cz - l / 2 - 0.35); }
    for (const [x, z] of [[x0 + 0.5, z0 + 0.5], [x1 - 0.5, z0 + 0.5], [x0 + 0.5, z1 - 0.5], [x1 - 0.5, z1 - 0.5]]) { if (!clear(x, z, 0.45)) continue; const t = r(); if (t < 0.4) { put(F.jar(0, 0.9 + r() * 0.5), x, y, z, r() * 6); if (t < 0.2) put(F.jar(0, 0.7), x + (x > cx ? -0.62 : 0.62), y, z); } else if (t < 0.7) put(F.chest(), x + (x > cx ? -0.25 : 0.25), y, z - Math.sign(z - cz) * -0.05, z > cz ? Math.PI : 0); }
  });
  // vessels and folded cloth on the niches' sills
  if (cell) for (const { r: q, side: [ax, s, R] } of NICHES) { if (!APART.includes(R) || !here(q[0]) || r() < 0.3) continue; const y = foot(R) + (inMain(R) ? 0.93 : 0.92), t = r(), k = t < 0.5 ? 1 : 2, n = 1 + Math.floor(r() * 2.4), back = ax === 'u' ? (s > 0 ? q[2] + 0.3 : q[3] - 0.3) : s > 0 ? q[0] + 0.3 : q[1] - 0.3, c = ax === 'u' ? (q[0] + q[1]) / 2 : (q[2] + q[3]) / 2; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.34; put(F.jar(i & 1 ? 3 - k : k, 0.8 + r() * 0.35), ax === 'u' ? c + o : back, y, ax === 'u' ? back : c + o, r() * 6); } }
  // stores: rows of large jars in the plain rooms of the northern service quarters
  if (cell) for (const R of H_ROOMS) { if (!here(R[0]) || inMain(R) || west(R) || APART.includes(R) || R[2] > 230 || R[2] < 217 || R[3] - R[2] > 5) continue; for (let x = R[0] + 0.45; x < R[1] - 0.4; x += 0.78) if (clear(x, R[2] + 0.45, 0.35) && r() < 0.8) put(F.jar(0, 1 + r() * 0.25), x, foot(R), R[2] + 0.45, r() * 6); }
  if (here(150)) hall(L, rugs);
  const T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; o.userData.noCollide = true; hook(o); g.add(o); return o; };
  const m = taPlain(0xffffff, 0.7); m.vertexColors = true; if (L.length) T(mergeGeometries(L), lit(m, { roof: true }, 'complete'), 'harem-furniture');
  rugs.forEach((q, i) => { if (!q.length) return; const k = taPlain(0xffffff, 0.97); k.map = carpetMap(3 + i, i ? '#26405a' : '#7c2a20'); T(mergeGeometries(q), lit(k, { roof: true }, 'complete'), 'harem-carpets-' + i); });
  return solid;
}
// the main hall: two long carpets between the rows of columns, censers and stools by the way in; everything else is left open
function hall(L, rugs) { const y = yT + 0.02; for (const x of [148.42, 154.82]) for (const z of [261.2, 267.6]) rugs[x > 150 ? 1 : 0].push(rug(1.9, 3.6).translate(x, y, z)); for (const x of [150.35, 152.9]) L.push(F.censer().translate(x, y, 270.8)); for (const [x, z, a] of [[146.0, 263.6, 0.3], [157.4, 266.6, 1.7]]) L.push(F.stool().rotateY(a).translate(x, y, z)); }
// the part of the site: doors, curtains, furniture, and what of it the walk goes round
export const haremInside = whole(function* haremInside(era = 'today') {
  const { site, g } = treasuryGroup('treasury-inside'); if (era !== 'complete') return site;
  // in five lengths of the building, each left out when the eye is far from it: nothing in here is seen from outside
  const S = [], X = [24, 58, 86, 113, 134.4, 172]; for (let k = 0; k < 5; k++) { const cell = [X[k], X[k + 1]], q = new Group(), lod = new LOD(), c = [(cell[0] + cell[1]) / 2, k < 4 ? 318 : 285], in1 = (d) => d.q[0] >= cell[0] && d.q[0] < cell[1]; q.position.set(-c[0], -yT, -c[1]); haremDoors(q, LEAVES.filter(in1), CURTAINS.filter(in1), 2.7 + k); yield; S.push(...haremRooms(q, APART.filter((R) => R[0] >= cell[0] && R[0] < cell[1]), cell)); const h = new Group(); h.add(q); lod.position.set(c[0], yT, c[1]); lod.addLevel(h, 0); lod.addLevel(new Group(), k < 4 ? 62 : 95); g.add(lod); yield; }
  const o = new Mesh(mergeGeometries(S.map(([x, z, y, a]) => new BoxGeometry(2.0, 0.8, 0.8).rotateY(a).translate(x, y + 0.4, z))), new MeshBasicMaterial({ visible: false })); o.name = 'harem-couches-solid'; g.add(o); return site;
});
export const meta = {
  id: 'persepolis-site/harem-rooms', name: { fa: 'اتاق‌های حرم‌سرا با اثاث', en: 'The harem\'s rooms, furnished' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 14, d: 11, h: 1.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 260000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); haremRooms(g, APART.slice(0, 1)); return g; }
