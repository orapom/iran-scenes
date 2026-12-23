// Longer tufts in the lawn and under the trees (the mown turf itself is lawn-near.js): laid cell by cell (12 m) as one comes near, never
// more than about thirty metres off; further away the ground's own colour does it.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3, Color, Sphere } from 'three';
import { foliage, uvOf } from './foliage.js';
import { groundY, padY, surface, polyDist, near2, westTop } from './field.js';
import { ISLAND, ISLAND_BUS, WEDGE_N, WEDGE_S } from './west-plan.js';
import { inTunnel } from './light-tunnel.js';
import { BASIN, POOL, DISCS, LAWN, LAWN_Y, TERRACE, RED_PAD, onSteps } from './site.js';
import { northTop, TOP } from './north-field.js';
import { salmanTop, KIND } from './salman-field.js';
import { TONE as LAWNS_TONE } from './north-lawns.js';
import { fbm3, h01, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/grass', name: { fa: 'چمن و علف پای درختان', en: 'Lawn and grass under the trees' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 60, d: 60, h: 0.3 }, sources: ['taleghani-park-of-kazerun-4.jpg', 'mount-tange-tikab-of-kazerun-6.jpg'], budget: { tris: 60000 },
};
const TURF = [ISLAND, ISLAND_BUS, WEDGE_N, WEDGE_S];
const S = 12, PER = 150, NEAR = 26;
const o = {};
// under the pines the grass is thin and the earth shows; the watered lawns are closed
const DRY = (x, z) => { const t = LAWNS_TONE.find(([P]) => near2(P, x, z, 0)); return !t || t[1] > 1 ? -1 : -0.12; };
// the height of the turf at a place, or undefined where there is none: paving, water, rock, bare earth
export function turfAt(x, z) {
  if (z > 188 && x < 74) { KIND.is = ''; const y = salmanTop(x, z, groundY); return KIND.is === 'turf' ? y - 0.02 : undefined; }
  if (x < -214 && z < 60) { TOP.kind = ''; const y = northTop(x, z); return y !== undefined && TOP.kind === 'turf' && LAWNS_TONE.some(([P]) => near2(P, x, z, -0.24)) && fbm3(x * 0.07, 8, z * 0.07, 2) > DRY(x, z) ? y : undefined; }
  if (x > 66 && z < -9 && x + 1.8 * fbm3(x * 0.5, 7, z * 0.5, 2) + 1.2 * h01(Math.round(x * 5), 3, Math.round(z * 5)) > 70.5) return;   // towards the slot the grass gives way to gravel
  if (polyDist(LAWN, x, z) < -0.35) return onSteps(x, z) || DISCS.some((d) => Math.hypot(x - d[0], z - d[1]) < d[2] + 0.1) ? undefined : LAWN_Y;
  if (x < -140 && TURF.some((P) => near2(P, x, z, -0.3))) return westTop(x, z) - 0.03;
  if (padY(x, z) !== undefined || polyDist(LAWN, x, z) < 0.4 || polyDist(TERRACE, x, z) < 0.4 || polyDist(RED_PAD, x, z) < 0.4 || inTunnel(x, z) !== null || onSteps(x, z)) return;
  surface(x, z, o); if (o.rock > 0.05 || Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 0.6 || Math.hypot(x - POOL.x, z - POOL.z) < POOL.ring) return; return o.H;
}
export function build(ctx) {
  const g = new Group(), mat = foliage(ctx), cells = new Map(), p = [], n = [], c = [], s = [], uv = [], I = [], r = ctx.rng(12);
  for (let i = 0; i < 2; i++) { const a = i * 1.7 + 0.3, X = [Math.cos(a), Math.sin(a)], b = p.length / 3; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { p.push((u - 0.5) * 0.34 * X[0] - v * 0.05 * X[1], v * 0.2, (u - 0.5) * 0.34 * X[1] + v * 0.05 * X[0]); n.push(0, 1, 0); const k = 0.55 + 0.6 * v; c.push(k, k, k); s.push(v * 0.25); uv.push(...uvOf('grass', 0.12 + u * 0.76, v * 0.9)); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new Float32BufferAttribute(n, 3)); geo.setAttribute('color', new Float32BufferAttribute(c, 3)); geo.setAttribute('aSway', new Float32BufferAttribute(s, 1)); geo.setAttribute('uv', new Float32BufferAttribute(uv, 2)); geo.setIndex(I);
  const M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0), P = new Vector3(), Z = new Vector3(), C = new Color();
  function make(i, j) {
    const L = []; let lo = 1e9, hi = -1e9; for (let k = 0; k < PER; k++) { const x = (i + h01(i * 977 + k, j, 1)) * S, z = (j + h01(i, j * 977 + k, 2)) * S; const y = turfAt(x, z); if (y === undefined) continue;
      const d = fbm3(x * 0.09, 4, z * 0.09, 3); if (d < -0.12 && h01(k, i, j) > 0.12) continue; L.push([x, y, z, 0.4 + 0.4 * h01(k, 5, j) + 0.3 * smooth(0, 0.4, d), h01(k, 9, i)]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if (!L.length) return null; const m = new InstancedMesh(geo, mat, L.length); L.forEach(([x, y, z, k, q], a) => { M.compose(P.set(x, y - 0.02, z), Q.setFromAxisAngle(Y, q * 6.28), Z.set(k, k * (0.7 + q * 0.6), k)); m.setMatrixAt(a, M); m.setColorAt(a, C.setRGB(0.17 + 0.08 * q, 0.26 + 0.08 * q, 0.075 + 0.03 * q)); });
    m.receiveShadow = true; m.boundingSphere = new Sphere(new Vector3((i + 0.5) * S, (lo + hi) / 2, (j + 0.5) * S), S * 0.8 + (hi - lo) / 2); m.userData.noCollide = true; g.add(m); return m;
  }
  g.userData.update = (t, dt, cam) => { // one new cell a frame at most
    const x = cam.position.x, z = cam.position.z, i0 = Math.floor(x / S), j0 = Math.floor(z / S); let made = false;
    for (const [k, m] of cells) if (m) { const b = m.boundingSphere.center, d = Math.hypot(b.x - x, b.z - z, (b.y - cam.position.y) * 0.8); m.visible = d < NEAR + 6; }
    if (x > 60 || x < -570 || z < -440 || z > 535) return;
    for (let a = -2; a <= 2 && !made; a++) for (let b = -2; b <= 2 && !made; b++) { const k = (i0 + a) + ',' + (j0 + b); if (cells.has(k)) continue; cells.set(k, make(i0 + a, j0 + b)); made = true; }
  };
  if (ctx.standalone) make(4, 0); return g;
}
