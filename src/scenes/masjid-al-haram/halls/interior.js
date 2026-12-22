// Everything seen inside the halls, made the first time someone comes near them and drawn round the visitor only:
// columns, piers and arches (arcade.js, placed by field.js), ceilings, floors, wall linings, carpets in rows that curve
// round the Kaaba, chandeliers, lanterns, fans, Zamzam barrels, Quran shelves and railings. Near ones in full, far ones
// plainer; chosen again every few metres walked, nothing is allocated per frame.
import { Group, BufferGeometry, Float32BufferAttribute, PlaneGeometry } from 'three';
import { frames, polygon } from '../path.js';
import { OTTO, RING } from '../plan.js';
import { MAIN, NORTH, MAIN_1, NORTH_1, FAN, FAHD_X, FAHD_WELL, FAHD_DOMES, STAIRS_S, STAIRS_N, STAIRS_NORTH, SKYLIGHTS, NORTH_DOMES, PORCHES, DOORS, inside, inset, edgeDist } from './outlines.js';
import { fields, hallAt, floorFree, skyRect, FAHD, FIRST, NORTH_GRID } from './field.js';
import { parts, archCurve, BAY, STOREY } from './arcade.js';
import { chandelier, lantern, fan } from './lamps.js';
import { barrels, shelves, railing } from './furniture.js';
import { archFace, carpet, CARPETS } from './ornament.js';
import { indoorMaterials } from './indoor.js';
import { flat, rect, pool, mesh } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-interior', name: { fa: 'درون شبستان‌ها', en: 'Inside the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 480, d: 530, h: 23 }, sources: ['places/masjid-al-haram/notes/halls.md'], budget: { tris: 900000 },
};
const G0 = OTTO.depth + RING.gap, F1 = RING.floors[1];
export const STOREYS = [{ y: 0, s: 1 }, { y: F1, s: 9.3 / STOREY }];
const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const circle = ([x, z, r], n = 24, m = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * (r + m), z + Math.sin(a) * (r + m)]; });
export const flightRect = (f, m = 0) => { const [x0, z0, x1, z1] = f, l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, w = 1.9 + m; return [[x0 - ux * m - uz * w, z0 - uz * m + ux * w], [x0 - ux * m + uz * w, z0 - uz * m - ux * w], [x1 + uz * w, z1 - ux * w], [x1 - uz * w, z1 + ux * w]]; };

// carpets lie in rows that curve round the Kaaba: slot (i, j) at radius 60 + 1.62 i; `null` where none can lie
const ROW = 1.62, CW = 4.15;
export function slot(i, j, storey, near) {
  if (i % 13 > 10) return null;                                         // every eleven rows a passage
  const r = 60 + i * ROW, n = Math.floor(Math.PI * 2 * r / CW), a = (j + 0.5) / n * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (j % 9 === 8) return null;
  const h = hallAt(x, z); if (!h || h === 'ring' || !floorFree(x, z, storey)) return null;
  if (h === 'fahd' && (Math.abs(z + 4) < 5 || (x > -181 && x < -161 && z > -36 && z < 28 && storey))) return null;
  if (h === 'north' && Math.abs(x - FAN.x) < 5.5) return null;
  if (h === 'first' && edgeDist(MAIN, x, z) < 6) return null;
  const c = -z / r, s = x / r;   // along the row
  for (const [px, pz, , k] of near(x, z)) { const dx = px - x, dz = pz - z, u = Math.abs(dx * c + dz * s), v = Math.abs(dx * x / r + dz * z / r); if (u < 2 + 0.8 * k && v < 0.62 + 0.8 * k) return null; }
  return [x, z, Math.atan2(-x, -z), h2(i, j + storey * 500), h];
}
export const slotRange = (x, z, R) => { const r = Math.hypot(x, z), i0 = Math.max(0, Math.floor((r - R - 60) / ROW)), i1 = Math.floor((r + R - 60) / ROW); return [i0, i1, Math.atan2(z, x)]; };
export function eachSlot(x, z, R, storey, near, fn) {
  const [i0, i1, a0] = slotRange(x, z, R);
  for (let i = i0; i <= i1; i++) {
    const r = 60 + i * ROW, n = Math.floor(Math.PI * 2 * r / CW), dj = Math.ceil(Math.min(Math.PI, Math.asin(Math.min(1, R / r)) || Math.PI) / (Math.PI * 2) * n), jc = Math.floor(a0 / (Math.PI * 2) * n);
    for (let q = -dj; q <= dj; q++) { const j = ((jc + q) % n + n) % n, a = (j + 0.5) / n * Math.PI * 2; if (Math.hypot(Math.cos(a) * r - x, Math.sin(a) * r - z) > R) continue; const s = slot(i, j, storey, near); if (s) fn(s, i, j); }
  }
}

export function build({ M }) {
  const G = new Group(); G.name = 'halls-interior';
  const FF = fields(), P = parts();
  const pal = { fahd: { ground: '#e9dfca', leaf: '#cbbb9d', line: '#b39f7e', gold: '#c79a3c', seed: 5 }, first: { ground: '#ebe4cc', leaf: '#b4ab86', line: '#8f8a68', gold: '#caa23a', seed: 8 }, north: { ground: '#dcd6c9', leaf: '#b3ac9c', line: '#8a6a44', gold: '#a9793a', seed: 11 } };
  const face = Object.fromEntries(Object.entries(pal).map(([k, p]) => [k, archFace(archCurve, p)]));
  const I = indoorMaterials(M, { carpet: carpet(CARPETS.green) });
  const archM = Object.fromEntries(Object.entries(face).map(([k, t]) => [k, I.arch(t)]));
  // one list of every column and arch, hashed by 12 m cells, with its style
  const cell = 12, key = (x, z) => Math.floor(x / cell) * 4096 + Math.floor(z / cell), nodes = new Map();
  const N = [], E = [];
  for (const f of Object.values(FF)) { for (const n of f.N) { n.style = f.style; N.push(n); const k = key(n[0], n[1]); if (!nodes.has(k)) nodes.set(k, []); nodes.get(k).push(n); } for (const e of f.E) { e.style = f.style; E.push(e); } }
  const hits = []; const near = (x, z) => { hits.length = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = nodes.get(key(x + a * cell, z + b * cell)); if (L) for (const n of L) if (Math.abs(n[0] - x) < 5 && Math.abs(n[1] - z) < 5) hits.push(n); } return hits; };

  // ---- floors, ceilings and linings (whole, once)
  const courtHole = polygon(G0 + 0.4), backHole = polygon(G0 + 9.2), stS = rect(STAIRS_S), stN = rect(STAIRS_N);
  const fahdPoly = [[FAHD_X, -100.6], [-137.6, -100.6], ...MAIN.slice(15, 19), [-249.5, -20.4], [-249.5, 8.6], ...MAIN.slice(23, 28), [FAHD_X, 93.8]], in1 = inset(MAIN, 1.15), inN = inset(NORTH, 1.15);
  const wellsN = [...SKYLIGHTS.map((s) => skyRect(s)), ...NORTH_DOMES.map((d) => circle(d))], flN = STAIRS_NORTH.map((f) => flightRect(f));
  const add = (g, m, n) => { const o = mesh(g, m, n); o.receiveShadow = false; G.add(o); return o; };
  add(flat(in1, [courtHole], 0.012), I.floor, 'floor-g'); add(flat(inN, [], 0.03), I.floor, 'floor-g-north');
  add(flat(MAIN_1, [backHole, FAHD_WELL, stS], F1 + 0.012), I.floor, 'floor-1'); add(flat(NORTH_1, [...wellsN, ...flN], F1 + 0.012), I.floor, 'floor-1-north');
  const cg = (x0, z0, p, warm) => I.ceilGrid({ x0: x0 + p / 2, z0: z0 + p / 2, px: p, pz: p, warm }), cFahd = cg(FAHD.x0, FAHD.z0, FAHD.p, 0), cFirst = cg(0, 0, FIRST.p, 1), cNorth = I.ceilFan({ x: FAN.x, z: FAN.z, r0: NORTH_GRID.r0 - NORTH_GRID.dr / 2, dr: NORTH_GRID.dr, da: NORTH_GRID.da });
  const ringC = ringCeil(), ringM = I.ceilRing;
  for (const [y, st, hole, fl, out1] of [[12.28, stS, FAHD_WELL, flN, MAIN_1], [22.48, stN, FAHD_WELL, [], in1]]) {
    add(flat(out1, [courtHole, FAHD_WELL, st], y + 0.012, true), cFirst, 'ceiling-first'); add(flat(fahdPoly, [hole, st], y, true), cFahd, 'ceiling-fahd');
    add(flat(NORTH_1, [...wellsN, ...fl], y, true), cNorth, 'ceiling-north');
    add(ringC.clone().translate(0, y - 0.02, 0), ringM, 'ceiling-ring');
  }
  lining(add, I.lining);
  function ringCeil() {   // one coffer to each radial bay, with its own 0..1
    const F = frames(G0, RING.bay), n = F.length, D = [0.9, 8.6, 16.6, 24.6, 32.4, 36], pos = [], uv = [], nor = [];
    const at = (i, d) => { const f = F[i % n]; return [f.x - f.tx * RING.bay / 2 + f.nx * d, f.z - f.tz * RING.bay / 2 + f.nz * d]; };
    for (let i = 0; i < n; i++) for (let k = 0; k < D.length - 1; k++) {
      const q = [at(i, D[k]), at(i + 1, D[k]), at(i + 1, D[k + 1]), at(i, D[k + 1])]; if (q.some(([x, z]) => !inside(in1, x, z))) continue;
      const area = q.reduce((s, p, a) => { const o = q[(a + 1) % 4]; return s + p[0] * o[1] - o[0] * p[1]; }, 0);
      for (const v of area > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { pos.push(q[v][0], 0, q[v][1]); uv.push(v === 1 || v === 2 ? 1 : 0, v > 1 ? 1 : 0); nor.push(0, -1, 0); }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
  }

  // ---- the pools
  const pools = {}, mk = (k, g, m, max) => { pools[k] = pool(g, m, max, 'halls-' + k); G.add(pools[k].im); return pools[k]; };
  mk('shaftN', P.shaftNear, I.column, 260); mk('shaftF', P.shaftFar, I.column, 900); mk('pier', P.pierShaft, I.column, 260);
  mk('capN', P.capNear, I.capital, 260); mk('capF', P.capFar, I.capital, 900); mk('pierCap', P.pierCap, I.capital, 260);
  for (const k of Object.keys(archM)) { mk('archN_' + k, P.archNear, archM[k], 260); mk('archF_' + k, P.archFar, archM[k], 1500); }
  const ch = chandelier(), la = lantern(), ba = barrels(), sh = shelves();
  mk('chB', ch.brass, I.brass, 90); mk('chG', ch.glow, I.glow, 90); mk('laB', la.brass, I.brass, 260); mk('laG', la.glow, I.warmGlow, 260); mk('fan', fan(), I.dark, 120);
  mk('barB', ba.body, I.barrel, 60); mk('barD', ba.dark, I.dark, 60); mk('shB', sh.brass, I.brass, 130); mk('shK', sh.books, I.books, 130); mk('rail', railing(), I.brass, 220);
  const cp = new PlaneGeometry(4.0, 1.26); cp.rotateX(-Math.PI / 2); mk('carpet', cp, I.carpet, 2600);

  // lamps: [x, z, kind, scale], hung from the ceiling of each storey
  const L = [];
  for (let i = -20; i < 8; i++) for (let j = -12; j < 22; j++) if ((i + 60) % 3 === 0 && (j + 60) % 3 === 0) { const x = i < -2 ? -180 + (i + 3.5) * FAHD.p : -162 + (i + 0.5) * FAHD.p, z = FAHD.z0 + (j + 1.5) * FAHD.p; if (hallAt(x, z) === 'fahd' && floorFree(x, z, 1) && x < FAHD_X - 4 && !(x > -181 && x < -161)) L.push([x, z, 'ch', 1]); }
  for (let i = -30; i < 32; i++) for (let j = -34; j < 30; j++) { const x = (i + 0.5) * FIRST.p, z = (j + 0.5) * FIRST.p; if (hallAt(x, z) !== 'first' || !floorFree(x, z, 1)) continue; if ((i + 60) % 4 === 0 && (j + 60) % 4 === 0) L.push([x, z, 'ch', 0.62]); else if ((i + j + 90) % 2 === 0) L.push([x, z, 'fan', 1]); }
  for (let k = 0; k < 18; k++) for (let i = -19; i <= 19; i++) { const a = i * NORTH_GRID.da, r = NORTH_GRID.r0 + (k + 0.5) * NORTH_GRID.dr, x = FAN.x + Math.sin(a) * r, z = FAN.z - Math.cos(a) * r; if (hallAt(x, z) === 'north' && floorFree(x, z, 1)) L.push([x, z, 'la', 1.15]); }
  for (const f of frames(G0 + 12.6, 13)) if (hallAt(f.x, f.z) === 'ring') L.push([f.x, f.z, 'la', 1.1]);
  // the great lamps in the wells: [x, y of the hook, z, scale]
  const BIG = [...FAHD_DOMES.map(([x, z]) => [x, 21, z, 1.9]), ...NORTH_DOMES.map(([x, z, r]) => [x, 30, z, r > 10 ? 4 : 2.6]), ...SKYLIGHTS.map(([x, z]) => [x, 26, z, 2.4])];

  const last = { x: 1e9, z: 1e9, s: -1 };
  function gather(x, z, s) {
    for (const k in pools) pools[k].begin();
    const o = pools, wells = Math.hypot(Math.max(0, Math.abs(x + 171) - 9), Math.max(0, Math.abs(z + 4) - 30)) < 40 || z < -200;
    for (let t = 0; t < 2; t++) {
      if (t !== s && !wells) continue;
      const { y, s: k } = STOREYS[t], far = t === s ? 135 : 52, nr = t === s ? 27 : 0;
      for (const n of N) {
        const d = Math.hypot(n[0] - x, n[1] - z); if (d > far) continue;
        if (n[4]) { o.pier.push(n[0], y, n[1], n[2], n[3], k, n[3]); o.pierCap.push(n[0], y, n[1], n[2], n[3], k, n[3]); if (d < 70 && t === s) shelf(n, y); } else if (d < nr) { o.shaftN.push(n[0], y, n[1], n[2], n[3], k, n[3]); o.capN.push(n[0], y, n[1], n[2], n[3], k, n[3]); } else { o.shaftF.push(n[0], y, n[1], n[2], n[3], k, n[3]); o.capF.push(n[0], y, n[1], n[2], n[3], k, n[3]); }
      }
      for (const e of E) { const d = Math.hypot(e[0] - x, e[1] - z); if (d > far) continue; o[(d < nr + 6 ? 'archN_' : 'archF_') + e.style].push(e[0], y, e[1], e[2], e[3] / BAY, k, e.style === 'first' ? 0.8 : 1); }
      const top = t ? 22.45 : 12.25;
      for (const [lx, lz, kind, c] of L) { const d = Math.hypot(lx - x, lz - z); if (d > (kind === 'fan' ? 50 : far)) continue; if (kind === 'ch') { o.chB.push(lx, top, lz, 0, c, Math.max(0.7, k * 0.95), c); o.chG.push(lx, top, lz, 0, c, Math.max(0.7, k * 0.95), c); } else if (kind === 'la') { o.laB.push(lx, top, lz, 0, c, c * k, c); o.laG.push(lx, top, lz, 0, c, c * k, c); } else o.fan.push(lx, top, lz, h2(lx, lz) * 6, 1, 1, 1); }
      eachSlot(x, z, t === s ? 62 : 34, t, near, ([cx, cz, ry]) => o.carpet.push(cx, y + 0.035, cz, ry));
    }
    for (const [lx, ly, lz, c] of BIG) if (Math.hypot(lx - x, lz - z) < 150) { o.chB.push(lx, ly, lz, 0, c, 2, c); o.chG.push(lx, ly, lz, 0, c, 2, c); }
    const y = STOREYS[s].y;
    // barrels and railings along the King Fahd halls' middle aisle, toward the gate, and by the older halls' passages
    for (const e of E) {
      const [ex, ez, er, el] = e, d = Math.hypot(ex - x, ez - z); if (d > 75 || !floorFree(ex, ez, s)) continue;
      const h = h2(Math.round(ex * 3), Math.round(ez * 3));
      if (e.style === 'fahd' && Math.abs(er) < 0.1 && Math.abs(Math.abs(ez + 4) - 3.33) < 0.3 && ex < FAHD_X) { if (h < 0.3) barrel(ex, y, ez, ez > -4 ? Math.PI : 0); else if (h < 0.85) for (const q of [-1, 1]) o.rail.push(ex + q * el * 0.21, y, ez, 0); }
      else if (e.style === 'north' && Math.abs(Math.abs(ex - FAN.x) - Math.abs(ez - FAN.z) * Math.tan(NORTH_GRID.da / 2)) < 0.8) { if (h < 0.35) barrel(ex, y, ez, ex > FAN.x ? -Math.PI / 2 : Math.PI / 2); else for (const q of [-1, 1]) o.rail.push(ex, y, ez + q * el * 0.2, Math.PI / 2, 1.5, 1, 1); }
      else if (e.style === 'first' && h < 0.05) barrel(ex, y, ez, er);
    }
    for (const k in pools) pools[k].end();
    function barrel(a, b, c, r) { o.barB.push(a, b, c, r); o.barD.push(a, b, c, r); }
    function shelf(n, y0) { const q = Math.atan2(-n[0], -n[1]), side = Math.round(q / (Math.PI / 2)) * Math.PI / 2 + n[2] + Math.PI / 2, r = 0.62 * n[3] + 0.2; for (const f of [0, Math.PI]) { const a = side + f, px = n[0] + Math.sin(a) * r, pz = n[1] + Math.cos(a) * r; o.shB.push(px, y0, pz, a); o.shK.push(px, y0, pz, a); } }
  }
  return { group: G, I, archM, near, N, E,
    update(eye, s) { I.U.uEye.value.copy(eye); if (Math.hypot(eye.x - last.x, eye.z - last.z) > 5 || s !== last.s) { last.x = eye.x; last.z = eye.z; last.s = s; gather(eye.x, eye.z, s); } } };
}
// how high the outer wall is open at (x, z): a gate's porch, a door on the court, or not at all
export const openAt = (x, z) => (PORCHES.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) ? (z < -300 ? 22.5 : 13.3) : DOORS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r) ? 6 : 0);
// the marble lining of the outer walls (their outside is gates/'s and the Mas'a's), open at the gates' porches
function lining(add, mat) {
  const pos = [], nor = [];
  const quad = (a, b, y0, y1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const [p, y] of [[a, y0], [b, y0], [b, y1], [a, y0], [b, y1], [a, y1]]) { pos.push(p[0], y, p[1]); nor.push(nx, 0, nz); } };
  for (const [P, toMasa] of [[inset(MAIN, 1.2), 43], [inset(NORTH, 1.2), 1e9]]) P.forEach((a, i) => {
    const b = P[(i + 1) % P.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4), at = (k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
    if (i >= toMasa) return;   // the long side open to the Mas'a
    for (let k = 0; k < n; k++) { const p = at(k), q = at(k + 1), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2; const gate = openAt(mx, mz); if (gate < 22) quad(p, q, gate, 22.5); }
  });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); add(g, mat, 'lining');
}
