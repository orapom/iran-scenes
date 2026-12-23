// The columns of the Treasury and of the harem's plain rooms (part 8). Treasury: more than three hundred stone bases, a flat torus with one moulding, on a square plinth or on the floor
// (the report's 1:20 drawings, room by room), nearly all in their places again today; as built, wooden posts wound with reeds in a thick shell of plaster, in the two
// great halls painted with interlocking lozenges and scrolls in blue, red and white (found in pieces beside the bases). Harem: bell bases with wooden shafts; of these a few bases today.
// The harem's main hall and portico: treasury-museum.js.
import { CanvasTexture, CylinderGeometry, Group, LOD, Mesh, MeshBasicMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T_COLS, H_COLS, HT, HM, floorY, treasuryGroup, yT, yW } from './treasury-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { columnGeo } from './hadish-columns.js';
import { bracket, CAP } from './treasury-timber.js';
import { taPlain } from './tachara-ground.js';
import { stone, ground, lit, casts, hook } from './treasury-stone.js';
import { BELL, turned } from './harem-column.js';

export const BASE = { plinth: 0.3675, ph: 0.16, R: 0.357, th: 0.16, fil: 0.29, fh: 0.024, shaft: 0.285 };
export const baseTop = (k) => (k === 'p' ? BASE.ph : 0) + (k === 'p' ? BASE.th : 0.17) + BASE.fh;
// one base into the builder: k 'p' | 't'; tilt, dy: how it lies today; far: coarse
function base(b, x, y, z, k, { far = false, id = 0.5, turn = 0, lean = 0, ruin = false, seed = 0 } = {}) {
  const n = far ? 10 : 28, B = BASE, R = k === 'p' ? B.R : 0.32, y0 = k === 'p' ? B.ph : 0, th = k === 'p' ? B.th : 0.17, c = Math.cos(turn), s = Math.sin(turn);
  b.at((u, h, v) => [x + u * c - v * s, y + h + u * lean, z + u * s + v * c]);
  if (k === 'p') { if (ruin && !far) b.rock(-B.plinth, B.plinth, -0.15, B.ph, -B.plinth, B.plinth, { id, fin: 0.7, amp: 0.018, wear: 0.02, step: 0.3, seed }); else b.box(-B.plinth, B.plinth, -0.1, B.ph, -B.plinth, B.plinth, { id, fin: ruin ? 0.6 : 0.1, skip: '-y' }); }
  const chip = (a, h) => (ruin && !far ? -0.05 * Math.max(0, vn(Math.cos(a) * 2.2 + seed, h * 5, Math.sin(a) * 2.2) - 0.62) * 2.6 : 0), rx = (t) => { const w = 2 * t - 1; return R - 0.035 + 0.035 * Math.sqrt(Math.max(0, 1 - w * w)) - (Math.abs(w) > 0.8 ? 0.02 * (Math.abs(w) - 0.8) * 5 : 0); };
  b.grid((u, t) => { const a = -u * Math.PI * 2, r = rx(t) + chip(a, t); return [Math.cos(a) * r, y0 + th * t, Math.sin(a) * r]; }, n, far ? 2 : 6, [0, 0, 0], id + 0.07, ruin ? 0.35 : 0);
  b.grid((u, t) => { const a = -u * Math.PI * 2, r = t < 0.34 ? B.fil + 0.03 : t < 0.67 ? B.fil : 0.001; return [Math.cos(a) * r, y0 + th + (t < 0.34 ? 0 : B.fh), Math.sin(a) * r]; }, n, 3, [0, 1, 0], id + 0.07, ruin ? 0.5 : 0);
  b.at((u, h, v) => [u, h, v]);
}
// the painted shell: twenty lozenges round, each with paired scrolls (the report's 1:20 reconstruction): red and blue on greyish white
function lozenges() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'), r = rnd(4.2); g.fillStyle = '#d9d6c8'; g.fillRect(0, 0, 256, 512);
  for (let i = -1; i < 5; i++) for (let j = -1; j < 3; j++) { const x = i * 64, y = j * 256 + (i & 1 ? 128 : 0), col = (i & 1) ? '#31557f' : '#93352a';
    g.fillStyle = col; g.beginPath(); g.moveTo(x + 6, y + 4); g.lineTo(x + 34, y + 44); g.lineTo(x + 60, y + 236); g.lineTo(x + 30, y + 200); g.closePath(); g.fill();
    g.strokeStyle = (i & 1) ? '#93352a' : '#31557f'; g.lineWidth = 5; for (const [cx, cy, d] of [[x + 46, y + 28, 1], [x + 18, y + 222, -1]]) { g.beginPath(); for (let a = 0; a < 9; a += 0.4) g.lineTo(cx + d * Math.cos(a) * (12 - a * 1.1), cy + Math.sin(a) * (14 - a * 1.2)); g.stroke(); } }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '230,225,210' : '90,80,65'},${0.05 + r() * 0.1})`; g.fillRect(r() * 256, r() * 512, 1 + r() * 7, 1 + r() * 12); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
const HALLS = new Set(['38', '41', '62', '73']);
export function treasuryColumns(era = 'today') {
  const C = era === 'complete', { site, g } = treasuryGroup('treasury-columns'), mat = stone({ fresh: C, seed: 6.2, tint: [1.08, 1.02, 0.95] }), r = rnd(8.8), solid = [], paint = [], shell = [], wood = new SB(), posts = new SB();
  for (const [k, L] of Object.entries(T_COLS)) {
    const near = new SB(), far = new SB();
    L.forEach(([x, z, t], i) => {
      if (!C && ((k === '29' && z > 322) || (k === '62' && i % 7 === 3) || (k === '38' && [17, 34, 53, 71].includes(i)))) return;   // a few never came back
      const o = C ? { id: r() } : { id: r(), turn: (r() - 0.5) * 0.09 + (t === 't' ? r() * 6 : 0), lean: (r() - 0.5) * 0.045, ruin: true, seed: i * 1.7 + (+k) }, y = yT + (C ? 0 : 0.01 + 0.05 * r()); base(near, x, y, z, t, o); base(far, x, y, z, t, { ...o, far: true });
      if (!C) { solid.push([x, z, yT, 0.4, 0.34]); return; }
      const top = (HALLS.has(k) ? HT.beam : HT.beamLow) - CAP.h, y0 = yT + baseTop(t); solid.push([x, z, yT, top, 0.34]); bracket(wood, x, yT + top, z, 'u', { far: L.length > 40, id: r() });
      const c = new CylinderGeometry(BASE.shaft * 0.94, BASE.shaft, yT + top - y0, 20, 1, true); { const u = c.attributes.uv; for (let q = 0; q < u.count; q++) u.setXY(q, u.getX(q) * 5, u.getY(q) * (top - 0.4) / 1.4); } c.translate(x, (yT + top + y0) / 2, z); (k === '38' || k === '41' ? paint : shell).push(c); });
    const cx = L.reduce((a, q) => a + q[0], 0) / L.length, cz = L.reduce((a, q) => a + q[1], 0) / L.length, lod = new LOD(); lod.position.set(cx, yT, cz);
    [[near, 0], [far, 58]].forEach(([b, d]) => { const m = new Mesh(b.build(), mat), h = new Group(); m.userData.noCollide = true; m.position.set(-cx, -yT, -cz); m.name = 'treasury-bases-' + k; h.add(m); lod.addLevel(h, d); hook(m); if (!d) casts(m); }); g.add(lod);
  }
  // the harem: what the report found in place today; as built the service rooms, the apartments, the west wing
  const bell = [], put = (x, z, y, h, i, whole) => { const q = columnGeo({ h, whole, seed: i * 1.9, fine: !C || i < 0 }); q.scale(BELL.k, BELL.k, BELL.k); q.rotateY(i * 1.3); q.translate(x, y - 0.02, z); bell.push(q); };
  if (!C) [[96.2, 322.9, 0.68], [93.1, 306.2, 0.6], [59.9, 304.1, 0.66], [119.4, 339.4, 0.55], [122.3, 342.2, 0.68], [165.3, 208.4, 0.6], ...H_COLS.north.slice(0, 4).map(([x, z], i) => [x, z, i === 2 ? 0.45 : 0.62])].forEach(([x, z, h], i) => { put(x, z, floorY(x, z), h, i + 1, h > 0.65); solid.push([x, z, floorY(x, z), 0.5, 0.42]); });
  else for (const [L, H, y, ax] of [[H_COLS.west, HM.wBeam, yW, 'u'], [H_COLS.south, HM.wBeam, yT, 'u'], [H_COLS.north, HM.porch, yT, 'u']]) L.forEach(([x, z], i) => { const y0 = Math.max(y, floorY(x, z)); put(x, z, y0, 0.68, i, true); turned(posts, x, y0 + BELL.top - 0.03, y + H - CAP.h, z, r(), 16); bracket(wood, x, y + H - CAP.h, z, ax, { far: true, id: r() }); solid.push([x, z, y0, H, 0.42]); });
  { const m = new Mesh(mergeGeometries(bell), stone({ fresh: C, seed: 3.3 })); m.name = 'harem-bases'; m.userData.noCollide = true; casts(m); hook(m); g.add(m); }
  if (C) {
    const pm = taPlain(0xffffff, 0.85); pm.map = lozenges(); const T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; o.userData.noCollide = true; casts(o); hook(o); g.add(o); };
    T(mergeGeometries(paint), lit(pm, { roof: true }, era), 'treasury-shafts-painted'); T(mergeGeometries(shell), lit(taPlain(0xc9c6b4, 0.9), { roof: true }, era), 'treasury-shafts'); T(wood.build(), ground('beam', { color: 0xd8cfc6 }), 'treasury-brackets'); T(posts.build(), ground('door', { color: 0xe6dcd2 }), 'harem-shafts');
  }
  { const S = solid.map(([x, z, y, h, q]) => new CylinderGeometry(q, q, h, 8).translate(x, y + h / 2, z)), m = new Mesh(mergeGeometries(S), new MeshBasicMaterial({ visible: false })); m.name = 'treasury-columns-solid'; g.add(m); }   // the walk's own copy, whatever level is drawn
  return site;
}
export const meta = {
  id: 'persepolis-site/treasury-columns', name: { fa: 'ستون‌های خزانه و حرم‌سرا', en: 'The columns of the Treasury and the harem' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 217, d: 128, h: 9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 260000 },
};
export function build(ctx = {}) { return treasuryColumns(ctx.era); }
