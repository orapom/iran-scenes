// The columns of the Hall of a Hundred Columns and its portico (part 5). As built: a hundred and sixteen shafts alike; on the hall's hundred the double
// bulls, on the portico's sixteen double man-bulls (both excavation reports, by shattered fragments: manbull-capital.js).
// Today (the plan of the remains, the satellite, photographs): every base in its place, whole, chipped or broken down, a stump of the shaft on about one
// in four, one column of the portico set up again whole; between them the fallen drums, bases and blocks gathered in rows.
// Each kind is drawn instanced in three levels; once a frame each stone goes to the level its distance asks for.
import { capitalBands, columnPaint, gridAt } from './column-paint.js';
import { InstancedMesh, Mesh, Object3D, Vector3, Group, MeshBasicMaterial, CylinderGeometry, BufferGeometry, Float32BufferAttribute, DynamicDrawUsage } from 'three';
import { COLS, G, HC, hallGroup, yF } from './hundred-plan.js';
import { COL, columnGeo } from './hundred-column.js';
import { SB, rnd } from './tachara-geo.js';
import { HALL } from './hundred-stone.js';
import { sculpt } from './gate-sculpt.js';
import { laid, underRoof } from './roofs.js';
import { bullUnit, UNIT_BOUNDS } from './apadana-capital.js';
import { manBullUnit, MAN_BOUNDS } from './manbull-capital.js';

// instanced levels: kinds [{ geos: [near, mid, far], dist: [d0, d1], places: [[u, y, v, turn, scale]] }]
class Levels {
  constructor(root) { this.root = root; this.kinds = []; this.cam = new Vector3(); this.last = new Vector3(1e9, 0, 0); this.dirty = true; this.o = new Object3D(); this.eye = new Vector3(1e9, 0, 0); this.roof = null;
    const t = this.tick = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(new Array(9).fill(0), 3)), new MeshBasicMaterial({ colorWrite: false, depthWrite: false })); t.frustumCulled = false; t.userData.noCollide = true; t.name = 'hundred-lod';
    t.onBeforeRender = (r, s, c) => { if (c.isOrthographicCamera) return; this.eye.setFromMatrixPosition(c.matrixWorld); this.cam.copy(this.eye); root.worldToLocal(this.cam); if (!this.dirty && this.cam.distanceToSquared(this.last) < 1) return; this.last.copy(this.cam); this.dirty = false; for (const k of this.kinds) this.assign(k); }; root.add(t); }
  add(geos, mat, places, dist, name) { const k = { places, dist, mesh: [] }; geos.forEach((g, i) => g && this.set(k, i, g, mat, name)); this.kinds.push(k); this.assign(k); return k; }
  set(k, i, g, mat, name) { const m = new InstancedMesh(g, mat, k.places.length); m.instanceMatrix.setUsage(DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.userData.noCollide = true; m.name = `${name}-${i}`; k.mesh[i] = m; this.root.add(m); this.dirty = true; }
  // (roof: the hall as built, whose columns are not seen from over it: roofs.js; where nothing has changed its level the matrices are not sent again)
  assign(k) { const n = [0, 0, 0], open = [0, 0, 0], o = this.o, lev = [], hid = k.places.map((q) => !!this.roof && underRoof(this.roof, this.cam, q[0], q[2], q[1]));
    k.places.forEach((q, i) => { const d = Math.hypot(q[0] - this.cam.x, q[1] + 3 - this.cam.y, q[2] - this.cam.z); let l = d < k.dist[0] ? 0 : d < k.dist[1] ? 1 : 2; while (l < 2 && !k.mesh[l]) l++; lev[i] = l; });
    const sign = lev.join('') + hid.map(Number).join('') + k.mesh.map((m) => (m ? m.id : 0)).join(); if (sign === k.sign) { k.mesh.forEach((m) => m?.userData.eye?.copy(this.eye)); return; } k.sign = sign;
    for (const h of [false, true]) k.places.forEach((q, i) => { if (hid[i] !== h) return; const l = lev[i], m = k.mesh[l], [u, y, v, a, s = 1] = q; if (!m) return; if (q.m) m.setMatrixAt(n[l]++, q.m); else { o.position.set(u, y, v); o.rotation.set(0, a, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(n[l]++, o.matrix); } if (!h) open[l]++; });
    k.mesh.forEach((m, i) => { if (!m) return; if (this.roof) laid(m, n[i], open[i], this.eye); else m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); }
}
const LOW = new Set(['9,0', '8,0', '9,1', '5,1', '9,2', '4,2', '8,3', '4,3', '2,3', '1,3', '0,3', '9,4', '8,4', '7,4', '6,4', '3,4', '1,4', '9,5', '5,5', '2,5', '2,7', '9,8', '6,8', '5,8', '0,8', '6,9']);   // "column,row" lost to their beds in the 1930s plan
// as built: the capitals' leaves and scrolls and the beasts painted (column-paint.js)
const painted = (m, unit = 0.9, tag = 'hh') => columnPaint(m, { cx: HC.cx, cz: HC.cz, y: yF, centre: `if (q.y > -37.0) { ${gridAt(G, 0.5, G, 0.5)} } else { ${gridAt(G, 0.5, G, 0)} cc.y = q.y < ${(-HC.nw - 1.5 * G).toFixed(3)} ? ${(-HC.nw - 2 * G).toFixed(3)} : ${(-HC.nw - G).toFixed(3)}; }`, bands: capitalBands({ ...COL, unit }), tag });
export function hundredColumns(era = 'today') {
  const C = era === 'complete', { site, g } = hallGroup('hundred-columns'), L = new Levels(g), mat = C ? painted(HALL.stone({ fresh: C, coat: true, seed: 4.1 })) : HALL.stone({ fresh: C, seed: 4.1, tint: [1.02, 0.99, 0.945] }), ghost = new SB(), solid = []; if (C) L.roof = { ix: HC.h, iz: HC.h, top: yF + 12.75, roof: yF + HC.roof };
  const shade = (u, v, r, h) => { for (const [a, b] of [[r, r * 0.7], [r * 0.7, r]]) ghost.box(u - a * 0.92, u + a * 0.92, yF, yF + h - 0.14, v - b * 0.92, v + b * 0.92, { skip: '-y' }); };
  if (C) {
    const P = COLS.map(([u, v]) => [u, yF - 0.02, v, 0]); L.add(['near', 'mid', 'far'].map((l) => columnGeo(l, { whole: true })), mat, P, [11, 42], 'hundred-col');
    for (const [u, v] of COLS) { shade(u, v, 0.74, 1.0); shade(u, v, 0.46, COL.head); shade(u, v, 0.55, COL.foot); solid.push([u, v, 0.8, 2.6]); ghost.box(u - 1.1, u + 1.1, yF + COL.foot, yF + COL.foot + 1.0, v - 0.33, v + 0.33); }
    // the beasts: the hall's bulls, the portico's man-bulls, each in three finenesses, the coarse one first
    const at = (w) => COLS.filter((c) => (c[2] === 'portico') === w).map(([u, v]) => [u, yF - 0.02 + COL.foot, v, 0, COL.unit]);
    const man = painted(HALL.stone({ fresh: C, coat: true, seed: 4.1 }), 0.33, 'hm');   // the man-bulls: blue bodies up to the beard's foot, the heads left bare
    const kind = (P, name, prims, bounds, cells, mt = mat) => { const k = L.add([], mt, P, [14, 45], name); let q = Promise.resolve(); cells.forEach((cell, i) => { q = q.then(() => sculpt({ prims, cell, bounds, noise: 0 })).then((geo) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let j = 0; j < n; j++) s[j * 2] = 0.4; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); L.set(k, 2 - i, geo, mt, name); }); }); return q; };
    site.userData.ready = Promise.all([kind(at(false), 'hundred-bulls', bullUnit(), UNIT_BOUNDS, [0.13, 0.07, 0.04]), kind(at(true), 'hundred-manbulls', manBullUnit(), MAN_BOUNDS, [0.12, 0.06, 0.03], man)]);
  } else {
    const r = rnd(6.1), kinds = {}, push = (k, p) => (kinds[k] ||= []).push(p);
    for (const [u, v, w, i, j] of COLS) {
      const a = r() * 6.28, q = r(), p = [u, yF - 0.04 - r() * 0.05, v, a];
      if (w === 'portico' && i === 1 + 0 && j === 0) { push('full', p); shade(u, v, 0.7, 1); shade(u, v, 0.44, COL.head); shade(u, v, 0.5, COL.foot + 0.4); solid.push([u, v, 0.8, 2.6]); continue; }
      if (w === 'portico' && i === 0 && j === 1) { push('s2', p); shade(u, v, 0.7, 1); shade(u, v, 0.44, 3.3); solid.push([u, v, 0.78, 2.6]); continue; }
      let k, h; if (w === 'hall' && LOW.has(i + ',' + j)) { k = q < 0.5 ? 'low' : 'bit'; h = 0.6; } else if (q < 0.09) { k = 's1'; h = 2.1; } else if (q < 0.17) { k = 's2'; h = 3.3; } else if (q < 0.25) { k = 's3'; h = 2.7; } else if (q < 0.55) { k = 'bell'; h = 1; } else if (q < 0.7) { k = 'torus'; h = 1.22; } else { k = q < 0.86 ? 'bit' : 'bit2'; h = 1; }
      push(k, p); shade(u, v, 0.72, Math.min(h, 1)); if (h > 1.3) shade(u, v, 0.45, h - 0.2); solid.push([u, v, 0.8, 1.4]);
    }
    const V = { full: {}, bell: { h: 1.0 }, torus: { h: 1.22, seed: 2.3 }, bit: { h: 1.0, bite: 1, seed: 3.1 }, bit2: { h: 1.0, bite: 1.6, seed: 5.2 }, low: { h: 0.62, seed: 4.4 }, s1: { h: 2.15, seed: 1.9 }, s2: { h: 3.5, seed: 6.3 }, s3: { h: 2.8, bite: 0.8, seed: 7.7 } };
    for (const [k, P] of Object.entries(kinds)) L.add(['near', 'mid', 'far'].map((l) => columnGeo(l, V[k])), mat, P, k === 'full' ? [40, 130] : [14, 60], 'hundred-' + k);
    fallen(L, mat, ghost, solid, r);
  }
  // the unseen copies: one for the place's own sun shadow, one for the walk
  const gm = new Mesh(ghost.build(), mat); gm.visible = false; gm.userData.noCollide = true; HALL.casts(gm); g.add(gm);
  { const o = new Object3D(), S = new InstancedMesh(new CylinderGeometry(1, 1, 1, 9).translate(0, 0.5, 0), new MeshBasicMaterial({ visible: false }), solid.length); solid.forEach(([u, v, rr, h], i) => { o.position.set(u, yF, v); o.scale.set(rr, h, rr); o.updateMatrix(); S.setMatrixAt(i, o.matrix); }); S.frustumCulled = false; const q = new Group(); q.name = 'hundred-columns-solid'; q.add(S); g.add(q); site.userData.solid = q; }
  HALL.hook(L.tick, L.tick.onBeforeRender);
  return site;
}
// the fallen stones: fluted drums lying in rows, blocks of capitals and lintels, rubble; the rows as the satellite shows them
function fallen(L, mat, ghost, solid, r) {
  const o = new Object3D(), drum = (n, seed) => { const b = new SB(), R = 0.45, L = 0.5, N = 36; b.grid((s, t) => { const a = s * Math.PI * 2, f = n < 100 ? 0.12 : s * N % 1, q = 2 * f - 1, rr = R - 0.028 * Math.sqrt(Math.max(0, 1 - q * q)) - (Math.cos(a - seed) > 0.55 ? 0.16 * (Math.cos(a - seed) - 0.55) : 0); const x = (t - 0.5) * 2 * L + (t === 0 || t === 1 ? 0.05 * (Math.cos(a * 2 + seed * 3) - 1) * (t ? 1 : -1) : 0); return [x, Math.sin(a) * rr, -Math.cos(a) * rr]; }, n, 3, [0, 0, 0], 0.3 + seed * 0.1, 0);
    for (const e of [-1, 1]) for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, c = (i + 1) / 18 * Math.PI * 2, x = (q) => e * (L + 0.05 * (Math.cos(q * 2 + seed * 3) - 1)); b.q([e * (L - 0.1), 0, 0], [x(a), Math.sin(a) * 0.43, Math.cos(a) * 0.43], [x(c), Math.sin(c) * 0.43, Math.cos(c) * 0.43], [e * (L - 0.1), 0, 0], [e, 0, 0], 0.4, 2); } return b.build(); };
  const rock = (seed, amp, step) => { const b = new SB(); b.rock(-0.5, 0.5, 0, 0.7, -0.38, 0.38, { id: (seed * 0.31) % 1, fin: { all: 1.3, '+y': seed % 2 ? 0.2 : 1.6, '+d': 0.4 }, amp, wear: 0.05, step, seed, fq: 1.9 }); return b.build(); };
  const lv = (f, a) => a.map((q) => f(q)), G = [lv((n) => drum(n, 1), [144, 36, 10]), lv((n) => drum(n, 2.4), [144, 36, 10]), ...[[1, 0.1], [2, 0.14], [3, 0.08], [4, 0.17]].map(([k, a]) => lv((st) => rock(k, a, st), [0.18, 0.4, 2]))], P = G.map(() => []);
  const spot = (u, v, big) => { if (COLS.some(([a, b]) => Math.hypot(a - u, b - v) < 1.35) || Math.abs(u + 12.46) < 2.4 || (Math.abs(v - 12.46) < 1.9 && u < -10) || Math.abs(u) > 33.4 || (v < -34 && v > -38.4)) return; const d = r() < 0.38, k = d ? (r() < 0.5 ? 0 : 1) : 2 + Math.floor(r() * 4), s = d ? 1 : (0.45 + r() * r() * 1.3) * (big || 1), a = r() * 6.28, len = d ? 0.7 + r() * 1.3 : 0.7 + r() * 0.9; P[k].push([u, d ? 0.36 : -0.06, v, a, s, len]);
    if (s * len > 0.5) { const q = Math.max(0.35, 0.42 * s); ghost.box(u - q, u + q, yF, yF + (d ? 0.75 : 0.55 * s), v - q, v + q, { skip: '-y' }); if (d || s > 0.8) solid.push([u, v, 0.5 * Math.max(1, s), 0.8]); } };
  // the portico: three heaps in rows; the hall: along its east and west sides, the north-west, a few loose
  for (const [u0, u1, v0, v1, n] of [[-8.5, -3, -58, -47, 34], [5, 9.5, -61, -42, 52], [15, 21, -64, -44, 60], [-24, -15, -47, -44, 14], [21, 27, -48, -39, 16], [-28.5, -22.8, -28, 9, 120], [-3, 4, -31, -24, 44], [9, 30, -33, -28, 60], [27, 32.8, -24, 32, 170], [-28, -20, 24, 32, 60], [-7, 7, 26, 32, 44], [-31, 31, -31, 31, 90]]) for (let i = 0; i < n; i++) spot(u0 + r() * (u1 - u0), v0 + r() * (v1 - v0));
  G.forEach((geos, k) => { P[k].forEach((q) => { const [u, y, v, a, s, len] = q; o.position.set(u, yF + y, v); o.rotation.set((r() - 0.5) * (k < 2 ? 3 : 0.4), a, (r() - 0.5) * 0.16); o.scale.set(s * len, s * (k < 2 ? 1 : 0.8 + r() * 0.5), s); o.updateMatrix(); q.m = o.matrix.clone(); }); L.add(geos, mat, P[k], [20, 62], 'hundred-fallen'); });
}
export const meta = {
  id: 'persepolis-site/hundred-columns', name: { fa: 'ستون‌های تالار صدستون', en: 'The columns of the Hall of a Hundred Columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 58, d: 80, h: 13 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 900000 },
};
export function build(ctx = {}) { return hundredColumns(ctx.era); }
void HC;
