// One large mesh drawn cell by cell: only the cells in sight, each with as many triangles as its size on the screen can show (./index.js decides when, ./jobs.js sorts).
// The cells are stretches of one index over the mesh's own corners, asked for as groups of the geometry: no corner is copied, no draw is made for a cell out of sight.
import { BufferAttribute, BufferGeometry, FrontSide, Sphere, Vector3 } from 'three';
import { ask } from './jobs.js';
import { SIZES } from './sizes.js';

const GAP = 240;   // so many corners out of sight are drawn along rather than asking twice (of the full triangles only: between the lighter ones lie other cells' levels)
const c = new Vector3(), ball = new Sphere();
const floats = (a) => a.array instanceof Float32Array && !a.isInterleavedBufferAttribute;
function numbers(a) { if (floats(a)) return a.array; const r = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) r[i * a.itemSize + j] = a.getComponent(i, j); return r; }

const READY = new WeakMap();   // what the worker has given for a shape before its scene stood (./ahead.js), taken once
export const prepareMesh = (g, per) => { const p = askFor(g, per).then((r) => { if (READY.get(g) === p) READY.set(g, r); return r; }); READY.set(g, p); return p; };
function askFor(g, per) {
  const all = Object.entries(g.attributes), plain = all.every(([, a]) => floats(a)), raw = !g.index, A = {};
  for (const [k, a] of all) if (k === 'position' || k === 'normal' || (raw && plain)) A[k] = [numbers(a), a.itemSize];
  const I = g.index ? g.index.array : plain ? null : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i);
  const seen = [g.attributes.position.version, g.index?.version];   // (a hole may be cut into the land, in place, while the worker is at it: then the work was for nothing)
  return ask('sortMesh', { A, I, sizes: SIZES, per, keep: 0.72 }).then((r) => (r ? { r, I: g.index && I, seen } : null));
}
// (what is ready is there at once, all else is a promise)
export function meshCells(m, per) { const g = m.geometry, q = READY.get(g); READY.delete(g); return q && !q.then ? cut(m, g, q) : (q || askFor(g, per)).then((a) => cut(m, g, a)); }
function cut(m, g, a) {
  if (!a || m.geometry !== g || (g.index && g.index.array !== a.I) || g.attributes.position.version !== a.seen[0] || g.index?.version !== a.seen[1]) return null; const { r } = a, all = Object.entries(g.attributes);
  const light = new BufferGeometry(); light.name = g.name; light.userData = g.userData;
  if (r.A) for (const [k, [a, s]] of Object.entries(r.A)) light.setAttribute(k, new BufferAttribute(a, s, g.attributes[k].normalized)); else for (const [k, a] of all) light.setAttribute(k, a);
  light.setIndex(new BufferAttribute(r.index, 1)); if (!g.boundingSphere) g.computeBoundingSphere(); light.boundingSphere = g.boundingSphere; light.boundingBox = g.boundingBox;
  return new MeshCells(m, g, light, r);
}

class MeshCells {
  constructor(m, g, light, r) { Object.assign(this, { m, g, light, T: r.cells, row: r.row, n: r.cells.length / r.row, full: r.full, own: !!r.A, mat: null, ver: g.attributes.position.version, I: g.index, iver: g.index?.version, runs: [], state: 0 }); }
  get stale() { const g = this.g; return this.m.geometry !== g || g.attributes.position.version !== this.ver || g.index !== this.I || g.index?.version !== this.iver; }   // (the gorge and the bank cut their own ground out of the land)
  // S: { sight, eye, px, lens (metres a pixel at 1 m), shade: the sun's frustum when its map is drawn along with this picture, or null }; -> triangles
  settle(S) {
    const { T, row, m } = this, M = m.matrixWorld, e = M.elements, still = e[0] === 1 && e[5] === 1 && e[10] === 1 && e[1] === 0 && e[2] === 0 && e[4] === 0, s = still ? 1 : M.getMaxScaleOnAxis(), hid = S.rest?.on && this.hidAt === S.rest.mask ? this.hid : null, front = m.material.side === FrontSide && still, runs = this.runs; let k = 0, tris = 0;
    const cast = S.shade && m.castShadow; ball.copy(this.light.boundingSphere).applyMatrix4(M); if (!S.sight.intersectsSphere(ball) && !(cast && S.shade.intersectsSphere(ball))) { this.k = 0; return 0; }
    for (let i = 0; i < T.length; i += row) {
      c.set(T[i], T[i + 1], T[i + 2]); if (still) { c.x += e[12]; c.y += e[13]; c.z += e[14]; } else c.applyMatrix4(M); const rad = T[i + 3] * s; ball.center = c; ball.radius = rad;
      const dx = c.x - S.eye.x, dy = c.y - S.eye.y, dz = c.z - S.eye.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); let see = !(hid && hid[i / row]) && S.sight.intersectsSphere(ball);
      if (see && front && T[i + 7] < 2 && dx * T[i + 4] + dy * T[i + 5] + dz * T[i + 6] >= T[i + 7] * d + rad) see = false;   // (all its faces are turned away)
      if (!see && !(cast && S.shade.intersectsSphere(ball))) continue;
      const p = Math.max(0, d - rad) * S.px / s; let l = 0; while (l < SIZES.length && SIZES[l] < p) l++;
      const a = T[i + 8 + l * 2], n = T[i + 9 + l * 2]; if (!n) continue; tris += n / 3;
      const q = k && runs[k - 1]; if (q && a >= q.start + q.count && a - q.start - q.count <= (a < this.full ? GAP : 0)) q.count = a + n - q.start; else { const o = runs[k] || (runs[k] = { start: 0, count: 0, materialIndex: 0 }); o.start = a; o.count = n; k++; }
    }
    this.k = k; if (this.light.groups.length !== k) this.light.groups = runs.slice(0, k); else for (let i = 0; i < k; i++) this.light.groups[i] = runs[i]; return tris;
  }
  // the boxes of the cells now drawn, in the world, for ./rest.js
  boxes(m, list, frame) {
    const { T, row } = this, P = this.light.attributes.position, I = this.light.index.array, e = m.matrixWorld.elements, A = P.array; this.box ??= [];
    for (let i = 0, n = 0; i < T.length; i += row, n++) {
      const a = T[i + 8], z = a + T[i + 9]; if (z - a < 600) continue; let b = this.box[n];
      if (!b) { b = this.box[n] = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (let j = a; j < z; j++) { const o = I[j] * 3; for (let d = 0; d < 3; d++) { const x = A[o + d]; if (x < b[d]) b[d] = x; if (x > b[d + 3]) b[d + 3] = x; } } }
      c.set(T[i], T[i + 1], T[i + 2]).applyMatrix4(m.matrixWorld); ball.center = c; ball.radius = T[i + 3] * m.matrixWorld.getMaxScaleOnAxis(); if (!frame.intersectsSphere(ball)) continue;
      const w = [0, 0, 0, 0, 0, 0]; for (let d = 0; d < 3; d++) { let mid = e[12 + d], half = 0; for (let k = 0; k < 3; k++) { mid += e[k * 4 + d] * (b[k] + b[k + 3]) / 2; half += Math.abs(e[k * 4 + d]) * (b[k + 3] - b[k]) / 2; } w[d] = mid - half; w[d + 3] = mid + half; }
      list.push({ view: this, i: n, box: w, q: null, hid: false });
    }
  }
  put(changed) {   // for the drawing of this frame only: the walk's floors, rays and the parts themselves go on seeing the mesh as it was made
    const m = this.m; changed.push(m, this.g, m.material, true); if (!this.k) { m.visible = false; return; }
    if (this.mat?.[0] !== m.material) this.mat = [m.material]; m.geometry = this.light; m.material = this.mat;
  }
  gone() { if (this.own) this.light.dispose(); else { this.light.setIndex(null); } }
}
