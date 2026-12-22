// Everything seen inside the halls, made the first time someone comes near them and drawn round the visitor only:
// columns, piers and arches (arcade.js, placed by field.js), ceilings, floors, wall linings, carpets in rows that curve
// round the Kaaba, chandeliers, lanterns, fans, Zamzam barrels, Quran shelves and railings. Near ones in full, far ones
// plainer; chosen again every few metres walked, nothing is allocated per frame.
import { Group, BufferGeometry, Float32BufferAttribute, PlaneGeometry, Matrix4, Vector3 } from 'three';
import { frames, polygon } from '../path.js';
import { OTTO, RING } from '../plan.js';
import { MAIN, NORTH, MAIN_1, NORTH_1, FAN, FAHD_X, FAHD_WELL, FAHD_DOMES, STAIRS_S, STAIRS_N, STAIRS_NORTH, STAIRS_UP, SKYLIGHTS, NORTH_DOMES, PORCHES, DOORS, inside, through, inset, edgeDist } from './outlines.js';
import { fields, hallAt, floorFree, skyRect, FAHD, FIRST, NORTH_GRID } from './field.js';
import { parts, STYLE, STOREY } from './arcade.js';
import { parts as northParts, LINTEL } from './arcade-north.js';
import { parts as cofferParts, BAYS } from './coffer.js';
import { chandelier, lantern, octagonLamp, farLamps, fan } from './lamps.js';
import { barrels, shelves, marbleCase, railing } from './furniture.js';
import { clock, wallFan, wallLantern, sign } from './fixtures.js';
import { carpet, CARPETS } from './ornament.js';
import { archFace, scrollStrip, capitalSide, ceilingFahd, ceilingFirst, ceilingNorth } from './carving.js';
import { indoorMaterials } from './indoor.js';
import { build as upperOf } from './upper.js';
import { inUpper, Y2, CEIL } from './upper-plan.js';
import { planMap } from './plan-map.js';
import { flat, rect, pool, mesh } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/halls-interior', name: { fa: 'درون شبستان‌ها', en: 'Inside the halls' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 480, d: 530, h: 23 }, sources: ['places/masjid-al-haram/notes/halls.md'], budget: { tris: 900000 },
};
const G0 = OTTO.depth + RING.gap, F1 = RING.floors[1];
export const STOREYS = [{ y: 0, s: 1 }, { y: F1, s: 9.3 / STOREY }, { y: Y2, s: (CEIL - Y2) / STOREY }];
const inv = new Matrix4();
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
  const FF = fields(), P = { ...parts(), ...northParts(), ...cofferParts() };
  const I = indoorMaterials(M, { carpet: carpet(CARPETS.green), fahd: archFace('fahd'), first: archFace('first'), north: archFace('north', 512), strip: scrollStrip(), capital: capitalSide(), cFahd: ceilingFahd(), cFirst: ceilingFirst(), cNorth: ceilingNorth() }), archM = I.arch;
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
  const cFahd = I.ceilFahd(FAHD.x0 + FAHD.p / 2, FAHD.z0 + FAHD.p / 2, FAHD.p), cFirst = I.ceilFirst(FIRST.p / 2, FIRST.p / 2, FIRST.p), cNorth = I.ceilFan(FAN);
  const ringC = ringCeil(), ringM = I.ceilRing;
  for (const [y, st, hole, fl, out1] of [[12.28, stS, FAHD_WELL, flN, MAIN_1], [22.48, stN, FAHD_WELL, STAIRS_UP.map((f) => flightRect(f)), in1]]) {
    add(flat(out1, [courtHole, FAHD_WELL, st], y + 0.012, true), cFirst, 'ceiling-first'); add(flat(fahdPoly, [hole, st], y, true), cFahd, 'ceiling-fahd');
    add(flat(NORTH_1, [...wellsN, ...fl], y, true), cNorth, 'ceiling-north');
    add(ringC.clone().translate(0, y - 0.02, 0), ringM, 'ceiling-ring');
  }
  lining(add, I.lining);
  const UPPER = upperOf({ I, wells: wellsN }); G.add(UPPER);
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
  for (const k of ['fahd', 'first', 'north']) {
    mk('shaftN_' + k, P['shaftN_' + k], I.column[k], 140); mk('shaftF_' + k, P['shaftF_' + k], I.column[k], 900); mk('capN_' + k, P['capN_' + k], I.capital[k], 140); mk('capF_' + k, P['capF_' + k], I.capital[k], 900);
    if (k === 'north') mk('pier_north', P.pier_north, I.capital.north, 120); else { mk('pier_' + k, P['pier_' + k], I.pier[k], 260); mk('pcapN_' + k, P['pcapN_' + k], I.capital[k], 60); mk('pcapF_' + k, P['pcapF_' + k], I.capital[k], 260); }
    mk('archN_' + k, P['archN_' + k], archM[k], 260); mk('archF_' + k, P['archF_' + k], archM[k], 1500);
  }
  mk('beamN', P.beamN, I.capital.north, 60); mk('beamF', P.beamF, I.capital.north, 500); mk('colGlow', P.colGlow, I.warmGlow, 420); mk('colCaps', P.colCaps, I.brass, 140);
  mk('cof_fahd', P.cofFahd, I.coffer.fahd, 170); mk('cof_first', P.cofFirst, I.coffer.first, 230); mk('cof_north', P.cofNorth, I.coffer.north, 90);
  const ch = chandelier(), la = lantern(), oc = octagonLamp(), ba = barrels(), sh = shelves(), mc = marbleCase(), ck = clock(), wl = wallLantern();
  mk('chB', ch.brass, I.brass, 90); mk('chG', ch.glow, I.glow, 90); mk('laB', la.brass, I.brass, 260); mk('laG', la.glow, I.warmGlow, 260); mk('ocB', oc.brass, I.brass, 90); mk('ocG', oc.glow, I.warmGlow, 90);
  { const f = farLamps(), B = { chB: I.brass, chG: I.glow, laB: I.brass, laG: I.warmGlow, ocB: I.brass, ocG: I.warmGlow }; for (const k in B) mk(k + 'f', f[k], B[k], 260); } mk('fan', fan(), I.dark, 120);
  mk('barB', ba.body, I.barrel, 60); mk('barD', ba.dark, I.dark, 60); mk('shB', sh.brass, I.brass, 150); mk('shK', sh.books, I.books, 150); mk('mcW', mc.white, I.white, 60); mk('mcK', mc.books, I.books, 60); mk('rail', railing(), I.brass, 220);
  mk('ckF', ck.face, I.clock, 40); mk('ckB', ck.brass, I.brass, 40); mk('wfan', wallFan(), I.white, 90); mk('wlG', wl.glow, I.warmGlow, 160); mk('wlB', wl.brass, I.brass, 160); mk('sign', sign(), I.sign, 60);
  const cp = new PlaneGeometry(4.0, 1.26); cp.rotateX(-Math.PI / 2); mk('carpet', cp, I.carpet, 2600);
  mk('halo', new PlaneGeometry(2, 2), I.halo, 420); pools.halo.im.renderOrder = 5;

  // lamps: [x, z, kind, scale], hung from the ceiling of each storey
  const L = [];
  for (let i = -20; i < 8; i++) for (let j = -12; j < 22; j++) if ((i + 60) % 3 === 0 && (j + 60) % 3 === 0) { const x = i < -2 ? -180 + (i + 3.5) * FAHD.p : -162 + (i + 0.5) * FAHD.p, z = FAHD.z0 + (j + 1.5) * FAHD.p; if (hallAt(x, z) === 'fahd' && floorFree(x, z, 1) && x < FAHD_X - 4 && !(x > -181 && x < -161)) L.push([x, z, 'ch', 1]); }
  for (let i = -30; i < 32; i++) for (let j = -34; j < 30; j++) { const x = (i + 0.5) * FIRST.p, z = (j + 0.5) * FIRST.p; if (hallAt(x, z) !== 'first' || !floorFree(x, z, 1)) continue; if ((i + 60) % 4 === 0 && (j + 60) % 4 === 0) L.push([x, z, 'ch', 0.62]); else if ((i + j + 90) % 2 === 0) L.push([x, z, 'fan', 1]); }
  for (let k = 0; k < 18; k++) for (let i = -19; i <= 19; i++) { const a = i * NORTH_GRID.da, r = NORTH_GRID.r0 + (k + 0.5) * NORTH_GRID.dr, x = FAN.x + Math.sin(a) * r, z = FAN.z - Math.cos(a) * r; if (hallAt(x, z) === 'north' && floorFree(x, z, 1)) { L.push([x, z, k % 3 === 1 ? 'oc' : 'la', k % 3 === 1 ? 1 : 1.15]); } }
  for (const f of frames(G0 + 12.6, 13)) if (hallAt(f.x, f.z) === 'ring') L.push([f.x, f.z, 'la', 1.1]);
  // the great lamps in the wells: [x, y of the hook, z, scale]
  const BIG = [...FAHD_DOMES.map(([x, z]) => [x, 21, z, 1.9]), ...NORTH_DOMES.map(([x, z, r]) => [x, 30, z, r > 10 ? 4 : 2.6]), ...SKYLIGHTS.map(([x, z]) => [x, 26, z, 2.4])];

  // the ceilings' bays: [x, z, turn, width, depth, hall] in the coffer's own measure
  const B = [], bay = (x, z, ry, sx, sz, h) => { if (hallAt(x, z) === h && floorFree(x, z, 1)) B.push([x, z, ry, sx, sz, h]); };
  for (let i = -16; i < 7; i++) for (let j = -12; j < 22; j++) { const x = i < 0 ? -180 + (i + 0.5) * FAHD.p : -162 + (i + 0.5) * FAHD.p, z = FAHD.z0 + (j + 0.5) * FAHD.p; if (x < FAHD_X - 2) bay(x, z, 0, 1, 1, 'fahd'); if (i < 3 && i >= 0 && (z < FAHD_WELL[0][1] || z > FAHD_WELL[2][1])) bay(-177 + i * 6, z, 0, 0.9, 1, 'fahd'); }
  for (let i = -30; i < 32; i++) for (let j = -34; j < 30; j++) bay((i + 0.5) * FIRST.p, (j + 0.5) * FIRST.p, 0, 1, 1, 'first');
  for (let k = 0; k < 18; k++) for (let i = -19; i <= 19; i++) { const a = i * NORTH_GRID.da, r = NORTH_GRID.r0 + (k + 0.5) * NORTH_GRID.dr; bay(FAN.x + Math.sin(a) * r, FAN.z - Math.cos(a) * r, -a, r * NORTH_GRID.da / BAYS.north[0], 1, 'north'); }
  // the clocks: along the King Fahd axis between its chandeliers, and here and there in the older halls
  const CK = B.filter(([x, z, , , , h]) => (h === 'fahd' ? Math.abs(z + 4) < 1 && L.every(([a, b]) => Math.hypot(a - x, b - z) > 6) && h2(Math.round(x), 3) < 0.6 : h === 'first' && h2(Math.round(x * 2), Math.round(z * 2)) < 0.03));

  // ---- the map of columns and light the materials read (plan-map.js); both floors have the same columns and lamps
  const lights = () => [...L.filter((l) => l[2] !== 'fan').map(([x, z, k, c]) => (k === 'ch' ? [x, z, 1.05 * c, 1.6 * c, 0.05] : k === 'oc' ? [x, z, 0.8, 1.5, 0.75] : [x, z, 0.36, 0.36, 0.85])), ...BIG.map(([x, , z, c]) => [x, z, 0.75 * c, 1.7 * c, z < -150 ? 0.7 : 0.1]), ...N.filter((n) => n.style === 'north' && !n[4]).map((n) => [n[0], n[1], 0.09, -9, 1])];
  const daylit = [...FAHD_DOMES.map(([x, z]) => [x, z, 8, 0.35]), ...SKYLIGHTS.map(([x, z]) => [x, z, 12, 0.9]), ...NORTH_DOMES.map(([x, z, r]) => [x, z, r, 0.4]), ...PORCHES.map(([x, z, r]) => [x, z, r, 0.9]), ...DOORS.map(([x, z, r]) => [x, z, r, 0.9]), ...frames(G0 + 1, 8).map((f) => [f.x, f.z, 6, 0.8])];
  { const m = planMap({ N: N.map((n) => [n[0], n[1], n[2], n[3], n[4], n.style]), L: lights(), D: daylit, F: B.filter((b) => b[5] === 'first') }, matchMedia('(pointer: coarse)').matches ? 1 : 0.5); I.U.uP.value = m.P; I.U.uQ.value = m.Q; }

  // only what stands before the eye is drawn: a wide sector round the way it looks (or everything, looking steeply up or
  // down), chosen again when it turns; the camera is read as the floor is drawn, a frame late
  const last = { x: 1e9, z: 1e9, s: -1, hx: 0, hz: 1, c: -2 }, look = new Vector3(0, 0, -1), view = { hx: 0, hz: 1, c: -2 };
  G.getObjectByName('floor-g').frustumCulled = false; G.getObjectByName('floor-g').onBeforeRender = (rr, sc, cam) => { if (!cam.isPerspectiveCamera) return; look.set(0, 0, -1).transformDirection(cam.matrixWorld).transformDirection(inv.copy(G.matrixWorld).invert()); const l = Math.hypot(look.x, look.z); if (l < 0.75) { view.c = -2; return; } view.hx = look.x / l; view.hz = look.z / l; view.c = Math.cos(Math.min(3.1, Math.atan(Math.tan(cam.fov / 114.59) * Math.max(1, cam.aspect)) / l + 0.42)); };
  for (const list of [N, E, L, B]) for (const n of list) n.up = inUpper(n[0], n[1]);
  function gather(x, z, s, turned) {
    const { hx, hz, c: cone } = view, gap = through(x, z), seen = (a, b, d) => (!gap || gap(a, b)) && (d < 13 || (a - x) * hx + (b - z) * hz > d * cone - 7);
    for (const k in pools) if (!turned || k !== 'carpet') pools[k].begin();
    const o = pools, wells = Math.hypot(Math.max(0, Math.abs(x + 171) - 9), Math.max(0, Math.abs(z + 4) - 30)) < 40 || z < -200;
    for (let t = 0; t < 3; t++) {
      if (t !== s && (!wells || (t === 2 && z > -190))) continue;
      const { y, s: k } = STOREYS[t], far = t === s ? 135 : Math.abs(t - s) === 1 ? 52 : 34, no = (n) => t === 2 && !n.up, nr = t === s ? 21 : 0;
      for (const n of N) {
        const d = Math.hypot(n[0] - x, n[1] - z); if (d > far || no(n) || !seen(n[0], n[1], d)) continue; const q = n.style, w = n[3], put = (p) => o[p].push(n[0], y, n[1], n[2], w, k, w);
        if (n[4]) { put('pier_' + q); if (q !== 'north') put((d < nr ? 'pcapN_' : 'pcapF_') + q); if (t === s && d < 50) onPier(n, y, k); }
        else { put((d < nr ? 'shaftN_' : 'shaftF_') + q); put((d < nr ? 'capN_' : 'capF_') + q); if (q === 'north') { if (d < 90) put('colGlow'); if (d < 45) put('colCaps'); } else if (t === s && d < 45 && h2(Math.round(n[0] * 3), Math.round(n[1] * 3) + 7) < 0.3) { const a = n[2] + Math.floor(h2(n[0], n[1]) * 4) * Math.PI / 2, r = 0.53 * w; o.wfan.push(n[0] + Math.sin(a) * r, y + 3.5 * k, n[1] + Math.cos(a) * r, a); } }
      }
      for (const e of E) { const d = Math.hypot(e[0] - x, e[1] - z); if (d > far || no(e) || !seen(e[0], e[1], d)) continue; if (e[4]) o[d < nr + 8 ? 'beamN' : 'beamF'].push(e[0], y, e[1], e[2], e[3] / LINTEL, k, 1); else o[(d < nr + 4 ? 'archN_' : 'archF_') + e.style].push(e[0], y, e[1], e[2], e[3] / STYLE[e.style].bay, k, e.style === 'first' ? 0.8 : 1); }
      const top = [12.25, 22.45, CEIL - 0.03][t];
      for (const b of B) { const d = Math.hypot(b[0] - x, b[1] - z); if (d < (t === s ? 40 : 14) && !no(b) && seen(b[0], b[1], d)) o['cof_' + b[5]].push(b[0], top, b[1], b[2], b[3], k, b[4]); }
      for (const c of CK) if (Math.hypot(c[0] - x, c[1] - z) < 60) { o.ckF.push(c[0], top, c[1], c[2], 1, k, 1); o.ckB.push(c[0], top, c[1], c[2], 1, k, 1); }
      for (const l of L) { const [lx, lz, kind, c] = l; if (no(l)) continue; const d = Math.hypot(lx - x, lz - z); if (d > (kind === 'fan' ? 50 : far) || !seen(lx, lz, d)) continue; if (kind === 'fan') { o.fan.push(lx, top, lz, h2(lx, lz) * 6, 1, 1, 1); continue; } const v = kind === 'ch' ? Math.max(0.7, k * 0.95) : kind === 'oc' ? k * 1.1 : c * k; const f = d > 34 ? 'f' : ''; o[kind + 'B' + f].push(lx, top, lz, 0, c, v, c); o[kind + 'G' + f].push(lx, top, lz, 0, c, v, c); if (d < 110) o.halo.push(lx, top - (kind === 'ch' ? 4.1 : kind === 'oc' ? 3.8 : 4.5) * v, lz, 0, (kind === 'la' ? 1.1 : 2.6) * c, 1, (kind === 'la' ? 1.1 : 2.6) * c * (kind === 'ch' ? 0.02 : 0.8)); }
      if (!turned) eachSlot(x, z, t === s ? 62 : 34, t, near, ([cx, cz, ry]) => (!gap || gap(cx, cz, 3)) && o.carpet.push(cx, y + 0.035, cz, ry));
    }
    for (const [lx, ly, lz, c] of BIG) if (Math.hypot(lx - x, lz - z) < 150) { const q = lz < -150 ? 'oc' : 'ch'; o[q + 'B'].push(lx, ly, lz, 0, c, 2, c); o[q + 'G'].push(lx, ly, lz, 0, c, 2, c); o.halo.push(lx, ly - 8.2, lz, 0, 2.6 * c, 1, 2.6 * c * (q === 'oc' ? 0.8 : 0.02)); }
    const y = STOREYS[s].y;
    // barrels and railings along the King Fahd halls' middle aisle, toward the gate, and by the older halls' passages
    for (const e of E) {
      const [ex, ez, er, el] = e, d = Math.hypot(ex - x, ez - z); if (d > 60 || !seen(ex, ez, d) || !floorFree(ex, ez, s)) continue;
      const h = h2(Math.round(ex * 3), Math.round(ez * 3));
      if (e.style === 'fahd' && Math.abs(er) < 0.1 && Math.abs(Math.abs(ez + 4) - 3.33) < 0.3 && ex < FAHD_X) { if (h < 0.25) barrel(ex, y, ez, ez > -4 ? Math.PI : 0); else if (h < 0.6) for (const q of [-1, 1]) shelfAt(ex + q * el * 0.18, y, ez, 0); else if (h < 0.92) for (const q of [-1, 1]) o.rail.push(ex + q * el * 0.21, y, ez, 0); }
      else if (e.style === 'north' && Math.abs(Math.abs(ex - FAN.x) - Math.abs(ez - FAN.z) * Math.tan(NORTH_GRID.da / 2)) < 0.8) { const a = ex > FAN.x ? -Math.PI / 2 : Math.PI / 2; if (h < 0.3) barrel(ex, y, ez, a); else if (h < 0.65) { o.mcW.push(ex, y, ez, a); o.mcK.push(ex, y, ez, a); } else o.rail.push(ex, y, ez, Math.PI / 2, 1.4, 1, 1); }
      else if (e.style === 'first' && h < 0.05) barrel(ex, y, ez, er);
    }
    for (const k in pools) if (!turned || k !== 'carpet') pools[k].end();
    function barrel(a, b, c, r) { o.barB.push(a, b, c, r); o.barD.push(a, b, c, r); }
    function shelfAt(a, b, c, r) { o.shB.push(a, b, c, r); o.shK.push(a, b, c, r); }
    // round a pier: a bookcase on the sides away from the prayer rows, a lantern above, now and then a direction plate
    function onPier(n, y0, k) {
      const north = n.style === 'north', side = Math.round(Math.atan2(-n[0], -n[1]) / (Math.PI / 2)) * Math.PI / 2 + n[2] + Math.PI / 2, r = (north ? 0.92 : 0.75) * n[3], h = h2(Math.round(n[0]), Math.round(n[1])), at = (a, d) => [n[0] + Math.sin(a) * d, n[1] + Math.cos(a) * d];
      for (const f of [0, Math.PI]) { const a = side + f; if (!north || h < 0.5) { const [px, pz] = at(a, r + (north ? 0.4 : 0.42)); if (north) { o.mcW.push(px, y0, pz, a, 0.8, 1, 1); o.mcK.push(px, y0, pz, a, 0.8, 1, 1); } else shelfAt(px, y0, pz, a); } const [lx, lz] = at(a, r), v = north ? 1.35 : 1; o.wlG.push(lx, y0 + (north ? 5.2 : 7.6) * k, lz, a, v, v, v); o.wlB.push(lx, y0 + (north ? 5.2 : 7.6) * k, lz, a, v, v, v); }
      if (!north && h < 0.3) { const [px, pz] = at(side + Math.PI / 2, r); o.sign.push(px, y0 + 3.2, pz, side + Math.PI / 2); }
    }
  }
  return { group: G, I, upper: UPPER, archM, near, N, E,
    update(eye, s) {
      I.U.uEye.value.copy(eye); const moved = Math.hypot(eye.x - last.x, eye.z - last.z) > 5 || s !== last.s, turned = Math.abs(view.c - last.c) > 0.08 || (view.c > -2 && view.hx * last.hx + view.hz * last.hz < 0.978);
      if (moved || turned) { last.s = s; last.hx = view.hx; last.hz = view.hz; last.c = view.c; if (moved) { last.x = eye.x; last.z = eye.z; } gather(last.x, last.z, s, !moved); }
    } };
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
