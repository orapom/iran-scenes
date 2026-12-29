// One large mesh drawn cell by cell: only the cells in sight, each with as many triangles as its size on the screen can show (./index.js decides when, ./jobs.js sorts).
// The cells are stretches of one index over the mesh's own corners, asked for as groups of the geometry: no corner is copied, no draw is made for a cell out of sight.
import { BufferAttribute, BufferGeometry, DataUtils, FrontSide, InterleavedBuffer, InterleavedBufferAttribute, Sphere, Vector3 } from 'three';
import { ask } from './jobs.js';
import { SIZES } from './sizes.js';
import { phone } from './fit.js';

const GAP = 600;   // so many corners out of sight are drawn along rather than asking twice (between two lists of one level lie the same level's lists of other cells)
const c = new Vector3(), ball = new Sphere();
const versions = (g) => { let n = 0; for (const k in g.attributes) n += g.attributes[k].version ?? g.attributes[k].data.version; return n; };
const floats = (a) => a.array instanceof Float32Array && !a.isInterleavedBufferAttribute;
function numbers(a) { if (floats(a)) return a.array; const r = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) r[i * a.itemSize + j] = a.getComponent(i, j); return r; }

const READY = new WeakMap();   // what the worker has given for a shape before its scene stood (./ahead.js), taken once
export const prepareMesh = (g, per) => { const p = askFor(g, per).then((r) => { if (READY.get(g) === p) READY.set(g, r); return r; }); READY.set(g, p); return p; };
function askFor(g, per) {
  const all = Object.entries(g.attributes), plain = all.every(([, a]) => floats(a)), raw = !g.index, A = {};
  for (const [k, a] of all) A[k] = [numbers(a), a.itemSize];
  const I = g.index ? g.index.array : plain ? null : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i);
  const seen = [versions(g), g.index?.version];   // (a hole may be cut into the land, in place, while the worker is at it: then the work was for nothing)
  return ask('sortMesh', { A, I, sizes: SIZES, per, keep: phone() ? 0.55 : 0.66, fine: phone() ? 0.004 : 0 }).then((r) => (r ? { r, I: g.index && I, seen } : null));
}
// (what is ready is there at once, all else is a promise)
export function meshCells(m, per) { const g = m.geometry, q = READY.get(g); READY.delete(g); return q && !q.then ? cut(m, g, q) : (q || askFor(g, per)).then((a) => cut(m, g, a)); }
// The corners as they go to the graphics card, once for each shape: places (and pictures' places) as they are, all else packed (./jobs.js). Land that is cut anew keeps them, only its list of triangles is new.
const PACKS = new WeakMap();
function packed(g, r) {
  let p = r.A ? null : PACKS.get(g); if (p && p.ver === versions(g)) return p; p = { ver: versions(g), at: {}, users: 0 }; const of = {};
  r.packs.forEach((q, short) => { if (!q) return; const b = new InterleavedBuffer(q.data, q.wide); if (short) b.isFloat16BufferAttribute = true; for (const [k, [o, s]] of Object.entries(q.parts)) of[k] = { at: new InterleavedBufferAttribute(b, s, o, !short), q, o, s, short }; });
  for (const [k, a] of Object.entries(g.attributes)) p.at[k] = of[k] ? of[k].at : r.A ? new BufferAttribute(...r.A[k]) : a.isInterleavedBufferAttribute ? new InterleavedBufferAttribute(new InterleavedBuffer(a.data.array, a.data.stride), a.itemSize, a.offset, a.normalized) : new BufferAttribute(a.array, a.itemSize, a.normalized);
  if (!r.A) { PACKS.set(g, p); if (phone()) for (const k in of) spare(g.attributes[k], of[k]); } return p;
}
// on a phone the page keeps the packed numbers alone; who asks for the first ones (nobody does, as a rule) has them made again
function spare(at, { q: { data, wide }, o, s, short }) {
  if (!floats(at) || at.usage !== 35044) return; const n = at.count, { version } = at, own = (v) => { Object.defineProperty(at, 'array', { value: v, writable: true, configurable: true, enumerable: true }); };
  // (lean: what was made again for a look from above is let go once more, if nobody has put other numbers there: 30 MB for relief I)
  let made = null; const lean = () => Object.defineProperty(at, 'array', { configurable: true, enumerable: true, set: own, get() { const v = new Float32Array(n * s); for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) { const x = data[i * wide + o + c]; v[i * s + c] = short ? DataUtils.fromHalfFloat(x) : x / 32767; } made = v; own(v); return v; } }); lean();
  at.__lean = () => { if (made && at.version === version && Object.getOwnPropertyDescriptor(at, 'array').value === made) { made = null; lean(); } };
}
function cut(m, g, a) {
  if (!a || m.geometry !== g || (g.index && g.index.array !== a.I) || versions(g) !== a.seen[0] || g.index?.version !== a.seen[1]) return null; const { r } = a, p = packed(g, r); p.users++;
  const light = new BufferGeometry(); light.name = g.name; light.userData = g.userData; for (const k in p.at) light.setAttribute(k, p.at[k]);
  light.setIndex(new BufferAttribute(r.index, 1)); if (!g.boundingSphere) g.computeBoundingSphere(); light.boundingSphere = g.boundingSphere; light.boundingBox = g.boundingBox;
  return new MeshCells(m, g, light, r, p);
}

class MeshCells {
  constructor(m, g, light, r, p) { Object.assign(this, { m, g, light, T: r.cells, row: r.row, n: r.cells.length / r.row, full: r.full, joined: !!r.A, p, whole: null, mat: null, ver: versions(g), I: g.index, iver: g.index?.version, runs: [], state: 0 }); }
  get stale() { const g = this.g; return this.m.geometry !== g || versions(g) !== this.ver || g.index !== this.I || g.index?.version !== this.iver; }   // (the gorge and the bank cut their own ground out of the land)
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
      const q = k && runs[k - 1]; if (q && a >= q.start + q.count && a - q.start - q.count <= GAP && a < this.full === q.start < this.full) q.count = a + n - q.start; else { const o = runs[k] || (runs[k] = { start: 0, count: 0, materialIndex: 0 }); o.start = a; o.count = n; k++; }
    }
    this.k = k; if (this.light.groups.length !== k) this.light.groups = runs.slice(0, k); else for (let i = 0; i < k; i++) this.light.groups[i] = runs[i]; return tris;
  }
  // the boxes of the cells now drawn, in the world, for ./rest.js
  boxes(m, list, frame) {
    const { T, row } = this, e = m.matrixWorld.elements;
    for (let i = 0, n = 0; i < T.length; i += row, n++) {
      if (T[i + 9] < 600) continue; const o = i + row - 6;
      c.set(T[i], T[i + 1], T[i + 2]).applyMatrix4(m.matrixWorld); ball.center = c; ball.radius = T[i + 3] * m.matrixWorld.getMaxScaleOnAxis(); if (!frame.intersectsSphere(ball)) continue;
      const w = [0, 0, 0, 0, 0, 0]; for (let d = 0; d < 3; d++) { let mid = e[12 + d], half = 0; for (let k = 0; k < 3; k++) { mid += e[k * 4 + d] * (T[o + k] + T[o + k + 3]) / 2; half += Math.abs(e[k * 4 + d]) * (T[o + k + 3] - T[o + k]) / 2; } w[d] = mid - half; w[d + 3] = mid + half; }
      list.push({ view: this, i: n, box: w, q: null, hid: false });
    }
  }
  put(changed) {   // for the drawing of this frame only: the walk's floors, rays and the parts themselves go on seeing the mesh as it was made
    const m = this.m; changed.push(m, this.g, m.material, true); if (!this.k) { m.visible = false; return; }
    if (this.mat?.[0] !== m.material) this.mat = [m.material]; m.geometry = this.light; m.material = this.mat;
  }
  // only its list of triangles was changed (a hole cut): until the cells are made anew it is drawn whole, with the corners that lie on the card already. -> false: more was changed
  get cutOnly() { return !this.joined && !!this.I && this.m.geometry === this.g && !!this.g.index && versions(this.g) === this.ver; }
  putWhole(changed) {
    const m = this.m; if (!this.whole) { this.whole = new BufferGeometry(); this.whole.name = this.g.name; for (const k in this.p.at) this.whole.setAttribute(k, this.p.at[k]); } const w = this.whole; if (w.index !== this.g.index) w.setIndex(this.g.index); w.boundingSphere = this.g.boundingSphere; w.boundingBox = this.g.boundingBox;
    changed.push(m, this.g, m.material, true); m.geometry = w;
  }
  unwhole() { const w = this.whole; if (!w) return; this.whole = null; for (const k of Object.keys(w.attributes)) w.deleteAttribute(k); w.dispose(); }   // (its list of triangles leaves the card, the corners stay)
  lean() { for (const a of Object.values(this.g.attributes)) a.__lean?.(); }
  // kept for its turn (land with and without a hole in it), not drawn now: its lists leave the card, the corners stay for the other one
  sleep() { this.unwhole(); const { light } = this, A = { ...light.attributes }; for (const k in A) light.deleteAttribute(k); light.dispose(); for (const k in A) light.setAttribute(k, A[k]); }
  gone() {
    if (this.dead) return; this.dead = true; const last = --this.p.users === 0; if (last && PACKS.get(this.g) === this.p) PACKS.delete(this.g);
    this.unwhole(); if (!last) for (const k of Object.keys(this.light.attributes)) this.light.deleteAttribute(k); this.light.dispose();
  }
}
