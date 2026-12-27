// The Tripylon's stone columns (part 7): four in the hall, two in each portico, four smaller in the courtyard's porches. A bell base on a low round plinth, a full torus, a fluted shaft,
// a capital of drooping and rising leaves and scrolls under double man-bulls (the report's 1:50 drawing; the total height is not given there: 10 m to the beams is this model's choice).
// The man-bulls: the 1953 report, p. 111 (the hall's four and the great porticoes' four "were alike"); the courtyard porches' small columns keep plain bulls, for no source names theirs. Today only the bases, broken, a capital's lump and a drum.
import { capitalBands, columnPaint } from './column-paint.js';
import { CylinderGeometry, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, Float32BufferAttribute, LOD, Group, Vector3 } from 'three';
import { COLS, PORCH, TP, tripylonGroup, yF } from './tripylon-plan.js';
import { underRoof } from './roofs.js';
import { SB } from './tachara-geo.js';
import { stone, casts, hook } from './tripylon-stone.js';
import { COL as HCOL, columnGeo as hundredColumn } from './hundred-column.js';
import { sculpt } from './gate-sculpt.js';
import { bullUnit, UNIT_BOUNDS, SADDLE } from './apadana-capital.js';
import { manBullUnit, MAN_BOUNDS } from './manbull-capital.js';

const DRUMS = [[-9.9, 24.3, 0.33, 0.82], [4.6, 15.0, 0.5, 1.7, 0.5], [-3.9, 12.7, 0.48, 1.2, -0.7], [6.2, 11.9, 0.46, 0.9, 1.3], [-6.4, 16.3, 0.33, 1.3, 0.15], [-6.0, -4.2, 0.45, 0.85, undefined, 0.98], [-6.9, 2.6, 0.45, 1.0, 1.3], [-6.6, -7.9, 0.42, 0.8, 0.3]];   // today; photographs, in kind
const PL = 0.135, S = 0.95, UNIT = 0.74 / SADDLE;   // the plinth; the shared column's girth here; the bulls' scale (0.74 m from their foot to the beams' bed)
export const COL = (() => { const c = { bell: 0.76, base: 1.02, r0: 0.55, r1: 0.485, droop: 0.7, risen: 0.8, vol: 1.59, flutes: 36, unit: UNIT }; c.foot = TP.beam - 0.74 - PL; c.head = c.foot - c.vol - c.risen - c.droop; c.shaft = c.head - c.base; c.saddle = TP.beam - PL; return c; })();
// the shared column in this building's measures, lent for the length of the call; the plinth and the wide torus are its own
export function columnGeo(lv, o) {
  const own = { ...HCOL }; let geo; Object.assign(HCOL, COL); try { geo = hundredColumn(lv, o); } finally { Object.assign(HCOL, own); } geo.scale(S, 1, S); geo.translate(0, PL, 0);
  const b = new SB(), n = lv === 'far' ? 14 : 48, T = Math.PI * 2, ring = (y0, y1, R, m, id) => b.grid((s, t) => { const a = -s * T, y = y0 + (y1 - y0) * t, r = R(t); return [Math.cos(a) * r, y, Math.sin(a) * r]; }, n, m, [0, 0, 0], id, 0);
  ring(0, PL, () => 0.75, 1, 0.4); ring(PL, PL, (t) => 0.75 - 0.15 * t, 1, 0.4); if ((o?.h ?? 99) > 1.0) ring(PL + COL.bell - 0.01, PL + COL.base, (t) => (t < 0.02 || t > 0.98 ? 0.5 : 0.55 + 0.1 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2))), lv === 'far' ? 2 : 8, 0.52);
  return merge(geo, b.build());
}
function merge(a, b) { const g = a.clone(); for (const k of ['position', 'normal', 'aS']) { const p = a.attributes[k], q = b.attributes[k], f = new Float32Array(p.array.length + q.array.length); f.set(p.array); f.set(q.array, p.array.length); g.setAttribute(k, new Float32BufferAttribute(f, p.itemSize)); } g.computeBoundingSphere(); g.computeBoundingBox(); return g; }

export function tripylonColumns(era = 'today') {
  const C = era === 'complete', { site, g } = tripylonGroup('tripylon-columns'), paint = (unit, tag) => columnPaint(stone({ fresh: C, coat: true, seed: 4.4 }), { cx: TP.cx, cz: TP.cz, y: yF, centre: `cc = vec2(sign(q.x) * ${TP.c.toFixed(3)}, abs(q.y) < 9.0 ? sign(q.y) * ${TP.cv.toFixed(3)} : q.y < 0.0 ? -15.5 : 15.8);`, bands: capitalBands({ ...COL, unit }), tag }), mat = C ? paint(0.9, 'tp') : stone({ fresh: C, coat: true, seed: 4.4 }), o = new Object3D();
  if (!C) {
    const L = [[-2.6, -2.63, 0.98, 1, 0], [2.6, -2.63, 0.62, 1, 0], [-2.6, 2.63, 0.9, 1, 0], [2.6, 2.63, 0.78, 1, 1], [2.6, -15.5, 0.5, 1, 1], [-9.45, 21.3, 0.42, 0.62, 0], [-6.0, -4.2, 0.98, 0.95, 0], [-5.9, 0.2, 0.9, 0.9, 0]], list = [];
    L.forEach(([u, v, h, k, bite], i) => { const m = new Mesh(columnGeo('near', { h: h / k - PL, seed: i * 2.3 + 1, bite }), mat); m.position.set(u, yF - 0.04, v); m.rotation.y = i * 1.7; m.scale.setScalar(k); m.name = 'tripylon-base'; list.push(m); casts(m); g.add(m); });
    const b = new SB(); b.rock(-4.0, -2.9, yF - 0.05, yF + 0.6, -16.32, -15.5, { id: 0.7, fin: 1.4, amp: 0.16, wear: 0.09, step: 0.18, seed: 4 });   // the capital's lump
    // fluted drums, one standing, the others where they rolled: [u, v, radius, length, heading; no heading: upright]
    for (const [u, v, R0, l, w, on = 0] of DRUMS) { const up = w === undefined, c = Math.cos(w || 0), q = Math.sin(w || 0), M = (x, y, z) => (up ? [u + x, yF - 0.04 + on + y, v + z] : [u + (y - l / 2) * c - z * q, yF + R0 - 0.1 + x, v + (y - l / 2) * q + z * c]), br = (a) => 0.07 * Math.cos(a - 1) + 0.05 * Math.cos(3 * a + u);
      b.at((x, y, z) => M(x, y, z)); b.grid((s, t) => { const a = s * Math.PI * 2, f = 2 * ((s * 32) % 1) - 1, r = R0 - 0.022 * Math.sqrt(Math.max(0, 1 - f * f)); return [Math.cos(a) * r, l * t + (t === 1 ? br(a) : 0), Math.sin(a) * r]; }, 128, 2, [0, 0, 0], 0.6, 0);
      for (const [e, o] of [[0, -1], [1, 1]]) if (!up || e) b.grid((s, q) => { const a = s * Math.PI * 2, t = 0.004 + 0.996 * q; return [Math.cos(a) * (R0 - 0.01) * t, l * e + e * br(a) * t, Math.sin(a) * (R0 - 0.01) * t]; }, 32, 3, [0, o, 0], 0.6, 1.6); } b.at((x, y, z) => [x, y, z]);
    const m = new Mesh(b.build(), mat); casts(m); g.add(m); hook(list[0]); return site;
  }
  const C4 = COLS.filter((c) => c[2] !== 'hall').concat(COLS.filter((c) => c[2] === 'hall')).map(([u, v]) => [u, v, 1, 1]), PO = PORCH.map(([u, v]) => [u, v, 0.6, 5.1 / TP.beam]), P = [...PO, ...C4];   // (the hall's own four last: from over the roof they are not drawn, roofs.js)
  const eye = new Vector3(), H = { ix: 7.73, iz: 7.77, top: yF + 6.72, roof: yF + TP.roof }, roofed = (m, foot) => { const hall = C4.slice(-4); m.userData.roof = (e) => { eye.copy(e); g.worldToLocal(eye); return hall.every(([u, v]) => underRoof(H, eye, u, v, foot)) ? m.instanceMatrix.count - 4 : m.instanceMatrix.count; }; return m; };
  // the beams run east-west, so the beasts look north and south, the beam between their necks
  const put = (geo, dy, s, name, Q = P, mt = mat) => { const m = new InstancedMesh(geo, mt, Q.length); o.rotation.set(0, Math.PI / 2, 0); Q.forEach(([u, v, kx, ky], i) => { o.position.set(u, yF - 0.01 + dy * ky, v); o.scale.set(s * kx, s * ky, s * kx); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.computeBoundingSphere(); g.add(m); return m; };
  const lod = new LOD(), A = new Group(), M = new Group(), B = new Group(), near = put(columnGeo('near', { whole: true }), 0, 1, 'tripylon-shafts'), mid = put(columnGeo('mid', { whole: true }), 0, 1, 'tripylon-shafts-mid'), fa = put(columnGeo('far', { whole: true }), 0, 1, 'tripylon-shafts-far');
  A.add(near); M.add(mid); B.add(fa); lod.addLevel(A, 0); lod.addLevel(M, 32); lod.addLevel(B, 85); for (const q of [near, mid, fa]) q.userData.noCollide = true; g.add(lod); for (const q of [near, mid, fa]) { hook(q); roofed(q, yF); }
  { const q = put(new CylinderGeometry(0.62, 0.75, 3, 16).translate(0, 1.5, 0), 0, 1, 'tripylon-columns-solid'); q.material = new MeshBasicMaterial({ visible: false }); }   // the walk's own copy, whatever level is drawn
  { const c = new SB(); for (const [u, v, kx, ky] of P) { const f = (COL.foot + PL) * ky; for (const [a, d] of [[0.48, 0.3], [0.3, 0.48]]) c.box(u - a * kx, u + a * kx, yF, yF + f, v - d * kx, v + d * kx, { skip: '-y' }); c.box(u - 0.34 * kx, u + 0.34 * kx, yF + f, yF + TP.beam * ky, v - 1.05 * kx, v + 1.05 * kx, {}); } const q = new Mesh(c.build(), mat); q.visible = false; q.userData.noCollide = true; casts(q); g.add(q); }   // unseen: for the sun shadow
  const beasts = (prims, bounds, cell, name, Q, mt) => sculpt({ prims, cell, bounds, noise: 0 }).then((geo) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = 0.4; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); const m = put(geo, COL.foot + PL, UNIT, name, Q, mt); m.userData.noCollide = true; if (Q.length === C4.length) roofed(m, yF + COL.foot + PL); });
  site.userData.ready = Promise.all([beasts(manBullUnit(), MAN_BOUNDS, 0.04, 'tripylon-manbulls', C4, paint(0.33, 'tm')), beasts(bullUnit(), UNIT_BOUNDS, 0.07, 'tripylon-bulls', PO)]);
  return site;
}
export const meta = {
  id: 'persepolis-site/tripylon-columns', name: { fa: 'ستون‌های کاخ سه‌دروازه', en: 'The Tripylon\'s columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 20, d: 42, h: 10.7 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'], budget: { tris: 610000 },
};
export function build(ctx = {}) { return tripylonColumns(ctx.era); }
