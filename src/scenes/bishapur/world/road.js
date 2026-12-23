// The road up the valley from the gorge's last relief to the village under the cave, with its bridge over the Shapur river, the dirt track that leaves it for
// the foot of the climb, and the river itself (OpenStreetMap's lines, shapur-cave/valley-road.js and osm.js). Complete, about 270: no asphalt and no
// bridge; that a trodden way went up the valley then is assumed.
import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshLambertMaterial, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { stoneMat } from '../mats.js';
import { BRIDGE, ROAD, TRACK } from '../../shapur-cave/valley-road.js';
export const meta = {
  id: 'bishapur/valley-road', name: { fa: 'جادهٔ دره تا روستای زیر غار، با پل', en: 'Valley road to the village under the cave, with its bridge' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 3560, d: 2280, h: 3 }, sources: ['OpenStreetMap (ODbL): ways 318203824, 485867206, 485867205, 318205399, 737395889, 1549096803, 459551634'], budget: { tris: 30000 },
};
export const WAYS = { road: ROAD.filter(([x]) => x > 1250), track: TRACK };
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, DIR = (() => { const [a, b] = [[4857, -1691], [4824, -1791]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
// the bridge's deck over the river: 24 m level, ramps of 30 m
export const BUMP = (x, z) => { const t = (x - BRIDGE[0]) * DIR[0] + (z - BRIDGE[1]) * DIR[1], d = Math.hypot(x - BRIDGE[0], z - BRIDGE[1]); return d > 60 ? 0 : 1.7 * sm(42, 12, Math.abs(t)); };
function lay(L, w, y, across = 4, flat = false) {
  const pts = []; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / 4)); for (let k = i > 1 ? 1 : 0; k <= n; k++) pts.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
  const P = [], I = [], M = across + 1; pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; let top = -1e9; const row = []; for (let k = 0; k < M; k++) { const e = (k / across - 0.5) * w, u = x + nx * e, v = z + nz * e; row.push([u, y(u, v, e), v]); top = Math.max(top, row[k][1]); } for (const p of row) P.push(p[0], flat ? top : p[1], p[2]); if (i) for (let k = 0; k < across; k++) { const q = i * M + k; I.push(q - M, q - M + 1, q, q, q - M + 1, q + 1); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function* steps({ whole, land, river, detail }) {
  const G = new Group(), under = { side: 2, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -30 }, add = (g, m, n) => { const o = new Mesh(g, m); o.receiveShadow = true; o.name = n; G.add(o); return o; }; G.name = 'valley-road';
  const earth = detail ? Object.assign(stoneMat(detail, whole ? '#c9b48e' : '#cdb894', { scale: 0.6, bump: 0.35, amp: 0.95 }), under) : new MeshLambertMaterial({ color: new Color(0xc4ac84), ...under });
  if (!whole) {
    const asphalt = Object.assign(detail ? stoneMat(detail, '#8d8983', { scale: 0.35, bump: 0.12, amp: 0.8 }) : new MeshStandardMaterial({ color: 0x8d8983 }), under);
    add(lay(ROAD, 9.4, (x, z, e) => land(x, z) + 0.05 + BUMP(x, z)), earth, 'road-shoulder'); yield; add(lay(ROAD, 6.4, (x, z, e) => land(x, z) + 0.12 + BUMP(x, z) - 0.004 * e * e), asphalt, 'valley-road').renderOrder = 1; yield;
    add(lay(TRACK, 3.4, (x, z) => land(x, z) + 0.06, 2), earth, 'dirt-track');
    // the bridge: a plain concrete deck with low parapets, its sides down into the ground
    const C = [], y0 = land(...BRIDGE), turn = Math.atan2(DIR[0], DIR[1]), at = (w, h, l, side, y, t = 0) => { const b = new BoxGeometry(w, h, l); b.translate(side, y, t); b.rotateY(turn); b.translate(BRIDGE[0], y0, BRIDGE[1]); C.push(b); };
    at(8.2, 0.5, 26, 0, 1.52); for (const s of [-1, 1]) { at(0.28, 0.85, 26, s * 3.95, 2.1); for (const t of [-1, 1]) at(0.5, 2.6, 16, s * 3.7, 0.1, t * 20.5); } for (const t of [-12, -4, 4, 12]) at(7.6, 2.4, 0.9, 0, 0.2, t);
    add(mergeGeometries(C), detail ? stoneMat(detail, '#b8b0a2', { scale: 0.5, bump: 0.15, amp: 0.6 }) : earth, 'valley-bridge');
  } else add(lay([...ROAD, ...TRACK], 2.6, (x, z) => land(x, z) + 0.06, 2), earth, 'trodden-way');
  yield; add(lay(river, 9, (x, z) => land(x, z) + 0.1, 2, true), new MeshStandardMaterial({ color: 0x3d4a44, roughness: 0.12, metalness: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -20 }), 'river-valley');
  return G;
}
export function build() { const it = steps({ whole: false, land: () => 0, river: [[4700, -1735], [4811, -1743], [4980, -1792]] }); for (;;) { const r = it.next(); if (r.done) { r.value.position.set(-3400, 0, 1300); return r.value; } } }      // by itself: laid on a level
