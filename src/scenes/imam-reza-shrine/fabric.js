// Everything between and round the courts: the roofed masses that join them, the museum, library, university, guest
// house, bazaars and clinic on their mapped outlines with arcaded brick fronts, the four basts, the city round about.
import { Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { mats, BAY, BAY_H } from './kit/mats.js';
import { bins, box, floorPlane, prism } from './kit/geo.js';
import { bayGeometry } from './kit/range.js';
import { lamps } from './kit/lamp-standard.js';
import { BOUNDS, BUILDINGS, COURTS, HALLS, WAYS } from './plan.js';
import { NEIGHBOURS, OUTLINES, ROADS } from './outlines.js';
export const meta = {
  id: 'imam-reza-shrine/fabric', name: { fa: 'ساختمان‌های پیرامون و بست‌ها', en: 'Buildings round the courts, and the basts' }, kind: 'building', place: 'imam-reza-shrine', made: 'code',
  size: { w: 1400, d: 1400, h: 34 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#buildings', 'OpenStreetMap contributors, ODbL 1.0'], budget: { tris: 400000 },
};
const taken = (x, z) => COURTS.some(({ rect: R, depth: d, skip = [] }) => x > R.x0 - (skip.includes('w') ? 0 : d) && x < R.x1 + (skip.includes('e') ? 0 : d) && z > R.z0 - d && z < R.z1 + d) || HALLS.some(({ rect: R }) => x > R.x0 - 0.5 && x < R.x1 + 0.5 && z > R.z0 - 0.5 && z < R.z1 + 0.5);
const area = (p) => p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * z; }, 0) / 2;
export const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export function build(ctx) {
  const K = mats(ctx), G = new Group(), B = bins(), r = rng(515), M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0), bays = []; G.name = meta.id;
  // a front of bays along an edge, facing out
  const front = (ax, az, bx, bz, h) => { const L = Math.hypot(bx - ax, bz - az); if (L < 4) return; const n = Math.max(1, Math.round(L / BAY)), w = L / n, a = Math.atan2(-(bz - az), bx - ax); Q.setFromAxisAngle(Y, a); const nx = Math.sin(a) * 1.3, nz = Math.cos(a) * 1.3; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; if (taken(ax + (bx - ax) * t + nx, az + (bz - az) * t + nz)) continue; bays.push(M.clone().compose(new Vector3(ax + (bx - ax) * t + nx, 0, az + (bz - az) * t + nz), Q, new Vector3((w + (n < 2 ? 2.6 : 0)) / BAY, h / BAY_H, 1))); } };
  const ring = (p, h, out) => { const q = (area(p) > 0) === out ? p : [...p].reverse(); for (let i = 0; i < q.length; i++) { const [ax, az] = q[i], [bx, bz] = q[(i + 1) % q.length]; front(bx, bz, ax, az, h); } };
  for (const b of BUILDINGS) { const o = OUTLINES[b.way]; if (!o) continue; const p = o.map(([x, z]) => [b.maxX ? Math.min(x, b.maxX) : x, b.minZ && x > -61.5 && z < 73.2 ? 73.2 : b.minZ ? Math.max(z, b.minZ) : z]); const holes = (b.courts || []).map(([x0, x1, z0, z1, oct]) => (oct ? Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * Math.PI * 2; return [(x0 + x1) / 2 + Math.cos(a) * (x1 - x0) / 2, (z0 + z1) / 2 + Math.sin(a) * (z1 - z0) / 2]; }) : [[x0, z0], [x1, z0], [x1, z1], [x0, z1]])); B.add(K.brick, prism(p, 0, b.h - 0.1, holes)); B.add(K.roofing, prism(p, b.h - 0.12, b.h - 0.06, holes)); ring(p, b.h, true); for (const h of holes) { ring(h, b.h, false); } }
  // the joined roofs between courts (porticos not yet built room by room stand as plain masses here)
  const MASS = [[-52, -45, -60, -36, 9.5], [-46, -38, -60, -36.2, 9.5], [-38, -26, -60, -38.7, 9.5], [-150, -122, -112, -60, 10], [-121, -58, -88, -59, 9.5], [-46, -32, -130, -89, 9.5], [-57, -47, -88, -60, 9.5], [40, 46, -124, -69, 9.5], [68, 88, -166, -57, 9.5], [61, 87, -17.5, 2, 8.4], [-65, -53, 3, 16, 9.5], [-46, -9, -167, -160.5, 9.5], [11, 45, -167, -160.5, 9.5]];
  for (const [x0, x1, z0, z1, h] of MASS) { B.add(K.brick, box(x0, x1, 0, h, z0, z1)); B.add(x0 > -60 && x1 < 50 && z0 > -90 ? K.roofMetal : K.roofing, floorPlane(x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, h + 0.03, 1)); }
  const inst = new InstancedMesh(bayGeometry(), K.front('brick'), bays.length); bays.forEach((m, i) => inst.setMatrixAt(i, m)); inst.computeBoundingSphere(); inst.receiveShadow = true; inst.userData.noCollide = true;
  // what stands on the roofs: vents, tanks and plant, low plaster domes and roof lights (aerial photos)
  const spots = [], onRoof = (x, z) => { for (const b of BUILDINGS) { const p = OUTLINES[b.way]; if (p && inside(p, x, z) && !(b.courts || []).some(([x0, x1, z0, z1]) => x > x0 - 4 && x < x1 + 4 && z > z0 - 4 && z < z1 + 4) && !taken(x, z) && [[4, 0], [-4, 0], [0, 4], [0, -4]].every(([i, j]) => inside(p, x + i, z + j))) return b.h - 0.1; } for (const [x0, x1, z0, z1, h] of MASS) if (x > x0 + 2 && x < x1 - 2 && z > z0 + 2 && z < z1 - 2) return h; return 0; };
  for (let x = -265; x < 260; x += 7) for (let z = -205; z < 226; z += 7) { const a = x + r() * 5, b = z + r() * 5, y = onRoof(a, b); if (y && r() < 0.62) spots.push([a, y, b, r()]); }
  const dm = spots.filter((s) => s[3] < 0.45), bx = spots.filter((s) => s[3] >= 0.45), D1 = new InstancedMesh(new SphereGeometry(1.6, 16, 7, 0, 7, 0, Math.PI / 2).scale(1, 0.6, 1), K.plaster, dm.length), D2 = new InstancedMesh(box(-0.5, 0.5, 0, 1, -0.5, 0.5), K.grey, bx.length);
  dm.forEach(([a, y, b, t], i) => D1.setMatrixAt(i, M.makeScale(0.6 + t * 1.6, 0.6 + t * 1.6, 0.6 + t * 1.6).setPosition(a, y, b))); bx.forEach(([a, y, b, t], i) => D2.setMatrixAt(i, M.makeScale(1 + (t - 0.45) * 5, 0.7 + (t * 7 % 1) * 1.1, 1 + (t * 13 % 1) * 2.4).setPosition(a, y, b))); for (const o of [D1, D2]) { o.computeBoundingSphere(); o.castShadow = true; o.userData.noCollide = true; G.add(o); }
  const built = B.mesh('buildings'); G.add(inst, built);
  // the ways: paved basts with their lamps, over one great floor for the precinct
  const g = new Group(), P = K.paving('plaza'), per = P.userData.P, posts = []; const slab = (x0, x1, z0, z1, y) => { const m = new Mesh(floorPlane(x0, x1, z0, z1, y, per), P); m.receiveShadow = true; g.add(m); };
  slab(-268, 260, -400, 226, -0.03); for (const w of WAYS) { slab(w.rect.x0, w.rect.x1, w.rect.z0, w.rect.z1, 0.004); const L = [], { x0, x1, z0, z1 } = w.rect, along = x1 - x0 > z1 - z0; for (let s = 10; s < (along ? x1 - x0 : z1 - z0) - 5; s += 20) for (const k of [0.2, 0.8]) { const x = along ? x0 + s : x0 + (x1 - x0) * k, z = along ? z0 + (z1 - z0) * k : z0 + s; if (!BUILDINGS.some((b) => OUTLINES[b.way] && inside(OUTLINES[b.way], x, z))) L.push([x, z]); } if (L.length) lamps(K, G, L, posts); }
  // the city: land, roads, the mapped neighbours, then plausible blocks of flats beyond them into the haze
  const C = bins(), land = new MeshStandardMaterial({ color: '#8f887b', roughness: 1 }); C.add(land, floorPlane(-2600, 2600, -2600, 2600, -0.12, 1));
  for (const p of ROADS) for (let i = 0; i + 1 < p.length; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], L = Math.hypot(bx - ax, bz - az); if (L < 1) continue; C.add(K.asphalt, floorPlane(-L / 2 - 2, L / 2 + 2, -6, 6, -0.07, 1).rotateY(Math.atan2(-(bz - az), bx - ax)).translate((ax + bx) / 2, 0, (az + bz) / 2)); }
  for (const p of NEIGHBOURS) if (p.length > 2 && Math.abs(area(p)) > 30 && !inside(BOUNDS, p[0][0], p[0][1])) C.add(K.plaster, prism(p, 0, 8 + r() * 16));
  const city = C.mesh('city', { cast: false }), cells = []; for (let x = -1500; x < 1500; x += 44) for (let z = -1500; z < 1500; z += 36) { const d = Math.hypot(x, z + 60); if (d < 430 || d > 1500 || r() < 0.12) continue; cells.push([x + r() * 10, z + r() * 8, 24 + r() * 14, 20 + r() * 10, 8 + r() * r() * 34, r()]); }
  const box1 = box(-0.5, 0.5, 0, 1, -0.5, 0.5), flats = new InstancedMesh(box1, K.flats, cells.length); cells.forEach(([x, z, w, d, h], i) => flats.setMatrixAt(i, M.makeScale(w, h, d).setPosition(x, -0.1, z))); flats.computeBoundingSphere(); city.add(flats); G.add(g, city);
  G.userData = { ground: g, solids: [built], posts, city }; return G;
}
