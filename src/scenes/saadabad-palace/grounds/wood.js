// The park's trees, a first planting: plane trees over the whole complex with dark conifers among them, kept clear of the
// buildings, roads, water and the White Palace's lawn and forecourt. Where wood and clearings lie round the palace is read
// from the satellite and the photos (white-palace-118, 122, 131, 264); single trees elsewhere are not surveyed, only the
// density is right (the palace's own few named trees are set by hand below). Two levels of detail by distance, swapped as
// the eye moves; everything is instanced.
import { InstancedMesh, Group, Matrix4, Quaternion, Vector3, Color } from 'three';
import { rng } from '../../../tex.js';
import { groundY, padAt, insidePoly, distToPoly, riverDist } from '../height.js';
import { BOUNDARY, PATHS, POOLS } from '../layout.js';
import { toLocal, toSite } from '../white-palace/plan.js';
import { greenOpen } from '../green-palace/plan.js';
import { planeGeometry, PLANE_GREEN } from './plane-tree.js';
import { coniferGeometry, CONIFER_GREEN } from './conifer.js';
import { pineGeometry, PINE_GREEN } from './pine.js';
import { leafMaterial, barkMaterial, wind } from './foliage.js';

export const meta = {
  id: 'saadabad-palace/wood', name: { fa: 'درختان باغ', en: 'The park\'s trees' },
  kind: 'tree', place: 'saadabad-palace', made: 'code', size: { w: 930, d: 1190, h: 170 },
  sources: ['places/saadabad-palace/NOTES.md#grounds', 'places/saadabad-palace/refs/trees', 'src/scenes/saadabad-palace/layout.js'], budget: { tris: 700000 },
};
const NEAR = 60, CELL = 8.5;
// trees set by hand round the palace: [x, z (building frame), kind, height]; the spruces before the forecourt (167, satellite),
// the big evergreen by the stair's north end (084, 113, 131)
const SET = [[33.5, -25.5, 'evergreen', 8], [66, 6, 'conifer', 15], [64, -6, 'conifer', 12], [43, 35, 'conifer', 14], [50, 34, 'plane', 22], [35.5, 41, 'plane', 21], [14.5, 43, 'plane', 24], [40, 45, 'plane', 22], [27, -40, 'pine', 15], [20, -44, 'pine', 17], [33, -47, 'pine', 16], [13, -47, 'conifer', 14], [40, -44, 'pine', 13], [26, -53, 'pine', 18], [38, -55, 'conifer', 17], [17, -56, 'pine', 16], [46, -50, 'pine', 15], [51, -57, 'conifer', 16], [-26, 30, 'conifer', 9], [12, 33, 'evergreen', 5], [-30, 20, 'plane', 23], [-31, 40, 'plane', 24]];
// open ground round the palace, in its own frame
function open(x, z) {
  if (x > -28 && x < 21 && z > 14 && z < 50) return true;                     // the garden's lawn
  if (z >= 50 && z < 135 && Math.abs(x + 6 + (z - 50) * 0.12) < 17) return true;   // the lawn running down to the south-south-west
  if (x > 17 && x < 47 && z > -29 && z < 27) return true;                     // the forecourt
  if (((x - 48.6) / 9) ** 2 + ((z + 4.9) / 12) ** 2 < 1) return true;         // the archer's bed
  if (x > 46 && x < 72 && z > 6 && z < 34) return true;                       // where the classic photo is taken from
  return x > -27 && x < 22 && z > -36 && z < 20;                              // the building
}
let PLANT = null;
function plant() {
  if (PLANT) return PLANT; const r = rng(2026), T = [], xs = BOUNDARY.map((p) => p[0]), zs = BOUNDARY.map((p) => p[1]);
  const grid = new Map(), key = (x, z) => Math.floor(x / 20) + ',' + Math.floor(z / 20);   // path segments by 20 m cell
  for (const p of PATHS) for (let i = 0; i < p.pts.length - 1; i++) { const [ax, az] = p.pts[i], [bx, bz] = p.pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 2); for (let k = 0; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n, c = key(x, z); (grid.get(c) || grid.set(c, []).get(c)).push([x, z, p.w / 2]); } }
  const onPath = (x, z) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const [a, b, w] of grid.get(key(x + i * 20, z + j * 20)) || []) if (Math.hypot(a - x, b - z) < w + 1.7) return true; return false; };
  for (let gx = Math.min(...xs); gx < Math.max(...xs); gx += CELL) for (let gz = Math.min(...zs); gz < Math.max(...zs); gz += CELL) {
    const x = gx + r() * CELL * 0.85, z = gz + r() * CELL * 0.85, a = r(), b = r(), c = r(), d = r(); if (!insidePoly(BOUNDARY, x, z)) continue;
    const clear = Math.sin(x * 0.021 + 1.3) * Math.sin(z * 0.018 + 0.4) + 0.5 * Math.sin(x * 0.047 - z * 0.039); if (clear > 0.82 || a < 0.1) continue;
    const near = x * x + z * z < 160 * 160; const [u, v] = toLocal(x, z); if ((near && open(u, v)) || greenOpen(x, z)) continue;
    const bank = u > -70 && u < 100 && v < -28 && v > -250;   // the pines on the bank north-east of the palace (082, 167)
    if (padAt(x, z) || riverDist(x, z) < 3.4 || onPath(x, z) || POOLS.some((p) => insidePoly(p.poly, x, z) || distToPoly(p.poly, x, z) < 3)) continue;
    const con = b < 0.13 + 0.12 * Math.sin(x * 0.03 + z * 0.02); T.push({ x, y: groundY(x, z) - 0.15, z, k: bank ? (b < 0.8 ? 'pine' : 'conifer') : con ? 'conifer' : 'plane', s: bank ? 0.95 + c * 0.35 : con ? 0.7 + c * 0.55 : 0.8 + c * 0.38, a: d * 6.28, v: (d * 7919) % 1 });
  }
  for (const [u, v, k, h] of SET) { const [x, z] = toSite(u, v); T.push({ x, y: groundY(x, z) - 0.1, z, k: k === 'evergreen' ? 'plane' : k, s: h / (k === 'conifer' || k === 'pine' ? 14 : 23), a: u, v: 0.3, squat: k === 'evergreen' }); }
  return PLANT = T;
}
export function build() {
  const g = new Group(); g.name = 'wood'; const T = plant(), KIND = { plane: [planeGeometry, PLANE_GREEN, 2], conifer: [coniferGeometry, CONIFER_GREEN, 1], pine: [pineGeometry, PINE_GREEN, 2] }, sets = [], col = new Color(), dark = new Color(0x647a4c);
  for (const [k, [make, greens, nv]] of Object.entries(KIND)) for (let v = 0; v < nv; v++) { const L = T.filter((t) => t.k === k && Math.floor(t.v * nv) === v); for (const lod of [0, 1]) {
    const q = make(v + 1, lod), cap = lod ? L.length : Math.min(L.length, 420), wood = new InstancedMesh(q.wood, barkMaterial(k), cap), leaf = new InstancedMesh(q.leaf, leafMaterial(k), cap); leaf.setColorAt(0, col.set(0xffffff));
    for (const m of [wood, leaf]) { m.count = 0; m.frustumCulled = false; m.receiveShadow = false; m.castShadow = lod === 0; m.userData.noCollide = true; m.name = `${k}-${v}-${lod}`; g.add(m); } leaf.receiveShadow = lod === 0; sets.push({ L, lod, wood, leaf, greens, cap }); } }
  const m = new Matrix4(), q = new Quaternion(), Y = new Vector3(0, 1, 0), p = new Vector3(), s = new Vector3(), last = new Vector3(1e9, 0, 0);
  const dir = new Vector3(), was = new Vector3(0, 0, -1);
  const place = (cam, look) => { last.copy(cam); const lx = look?.x || 0, lz = look?.z || 0, ll = Math.hypot(lx, lz), all = !look || ll < 0.55; /* looking steeply down: all round */ for (const S of sets) { let n = 0; for (const t of S.L) { const d = Math.hypot(t.x - cam.x, t.z - cam.z), nearT = d < NEAR || Math.hypot(t.x - 5, t.z + 5) < 54; if (nearT !== (S.lod === 0) || n >= S.cap || (!all && !nearT && (t.x - cam.x) * lx + (t.z - cam.z) * lz < 0.34 * d * ll)) continue; /* far trees outside the view (±70°) are left out */
    q.setFromAxisAngle(Y, t.a); p.set(t.x, t.y, t.z); s.set(t.squat ? t.s * 1.35 : t.s * (0.9 + 0.2 * t.v), t.s, t.squat ? t.s * 1.35 : t.s * (0.9 + 0.2 * t.v)); m.compose(p, q, s); S.wood.setMatrixAt(n, m); S.leaf.setMatrixAt(n, m); col.set(S.greens[Math.floor(t.v * 53) % S.greens.length]); if (t.squat) col.copy(dark); S.leaf.setColorAt(n, col); n++; }
    for (const o of [S.wood, S.leaf]) { o.count = n; o.instanceMatrix.needsUpdate = true; } S.leaf.instanceColor.needsUpdate = true; } };
  place(new Vector3(47, 0, 43));
  g.userData.update = (t, dt, cam) => { wind.uT.value = t; cam.getWorldDirection(dir); if (Math.hypot(cam.position.x - last.x, cam.position.z - last.z) > 12 || dir.dot(was) < 0.97) { was.copy(dir); place(cam.position, dir); return true; } };
  g.userData.posts = T.map((t) => [t.x, t.z, t.k === 'plane' ? 0.42 * t.s : 0.3]); return g;
}
