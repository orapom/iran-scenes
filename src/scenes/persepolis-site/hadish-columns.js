// The Hadish's columns (part 6). The base from the report's 1:20 drawing (room 9): a low plinth, a bell carved in long leaves under a row of short ones, a torus with its fillet;
// fluted stone shaft (its fragments lay in the harem below, with pieces of double-bull capitals). Today only broken bases: the apartments', one in the portico. As built: the hall's
// thirty-six, the portico's twelve, the apartments' eight and, shorter, the eastern gate's four, under double bulls that carry the beams at 7.66 m.
import { BLUE, RED, columnPaint } from './column-paint.js';
import { InstancedMesh, Mesh, Object3D, Float32BufferAttribute, LOD, Group } from 'three';
import { COLS, HD, hadishGroup, yF } from './hadish-plan.js';
import { SB, vn } from './tachara-geo.js';
import { stone, casts, hook } from './hadish-stone.js';
import { sculpt } from './gate-sculpt.js';
import { bullUnit, UNIT_BOUNDS, SADDLE } from './apadana-capital.js';

export const COL = { bell: 0.5175, base: 0.675, r: 0.36, unit: 0.6, flutes: 32 }; COL.foot = HD.beam - SADDLE * COL.unit;
// h: the height standing; whole: to the bulls' foot
export function columnGeo({ h = 99, whole = true, seed = 1, fine = true } = {}) {
  const b = new SB(), T = Math.PI * 2, S = fine ? 144 : 36, am = Math.min(0.2, h * 0.28), rag = (a) => (whole ? 0 : am * vn(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4, 2)), H = Math.min(h, COL.foot), turn = (y0, y1, R, seg, n, id) => b.grid((s, t) => { const a = -s * T, y = y0 + (Math.min(y1, H - rag(a)) - y0) * t, r = R(y, a); return [Math.cos(a) * r, y, Math.sin(a) * r]; }, seg, n, [0, 0, 0], id, 0);
  const bell = (y, a) => { const t = Math.max(0, (y - 0.035) / (COL.bell - 0.035)), core = 0.5 - 0.075 * t - 0.035 * Math.max(0, (t - 0.72) / 0.28) ** 2, q = a / T * 18, w = 2 * (q - Math.floor(q)) - 1, aw = Math.abs(w), foot = 0.05 + 0.12 * (1 - Math.sqrt(Math.max(0, 1 - aw * aw))); if (!fine) return core; if (t < 0.02) return 0.51; if (t > 0.8) { const q2 = a / T * 26, w2 = 2 * (q2 - Math.floor(q2)) - 1; return core + (t > 0.82 + 0.09 * (1 - Math.sqrt(1 - w2 * w2)) ? 0.012 : -0.006); } return core + (t < foot ? -0.01 : -0.014 * (1 - aw * aw) + 0.018 * Math.exp(-(((aw - 0.84) / 0.09) ** 2)) - 0.012 * Math.exp(-(((aw - 1) / 0.05) ** 2))) + (t > 0.8 - 0.28 * Math.max(0, 1 - Math.abs(aw - 0.42) * 6) ? 0.008 : 0); };
  turn(0, COL.bell, bell, S, fine ? 17 : 4, 0.4);
  if (H > COL.bell + 0.02) turn(COL.bell - 0.03, COL.base, (y) => { const t = (y - COL.bell + 0.03) / (COL.base - COL.bell + 0.03); return t < 0.02 || t > 0.98 ? 0.3 : t < 0.78 ? 0.385 + 0.05 * Math.sin(Math.min(1, t / 0.78) * Math.PI) ** 0.7 : 0.385; }, fine ? 40 : 24, 7, 0.55);
  if (H > COL.base + 0.05) { const fl = (y, a) => { const r = COL.r - 0.035 * (y - COL.base) / (COL.foot - COL.base), q = 2 * ((((a / T * COL.flutes) % 1) + 1) % 1) - 1; return fine ? r - 0.024 * Math.sqrt(Math.max(0, 1 - q * q)) * Math.max(0, Math.min(1, (y - COL.base) * 9)) * Math.min(1, (COL.foot - y) * 9 + 0.05) : r - 0.01; }; let y = COL.base - 0.04, k = 0; while (y < H - 0.01) { const y1 = Math.min(H, k === 0 ? y + 0.16 : k === 1 ? COL.foot - 0.12 : COL.foot); turn(y, Math.max(y + 0.01, y1), fl, fine ? COL.flutes * 4 : 32, k === 1 ? 2 : 1, 0.45); y = y1; k++; } }
  if (!whole) for (let i = 0; i < 24; i++) { const a = -i / 24 * T, c = -(i + 1) / 24 * T, r = (x) => (H > COL.base ? COL.r - 0.01 : bell(H - rag(x), 0.17)); b.q([0, H - am * 0.4, 0], [Math.cos(a) * r(a), H - rag(a), Math.sin(a) * r(a)], [Math.cos(c) * r(c), H - rag(c), Math.sin(c) * r(c)], [0, H - am * 0.4, 0], [0, 1, 0], 0.5, 1.6); }
  return b.build();
}
export function hadishColumns(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-columns'), mat = C ? columnPaint(stone({ fresh: C, coat: true, seed: 4.1 }), { cx: HD.cx, cz: HD.cz, y: yF, centre: '', bands: [{ y0: COL.foot - 0.12, y1: COL.foot, a: RED, k: 0.6 }, { y0: COL.foot, y1: HD.beam + 0.3, a: BLUE, k: 0.36 }], tag: 'hd' }) : stone({ fresh: C, coat: true, seed: 4.1 }), o = new Object3D();
  if (!C) {   // the plan of the remains: room 9's four, room 10's two, the portico's one
    const L = [[18.98, -1.9, 0.5], [22.74, -1.9, 0.44], [18.98, 1.9, 0.3], [22.74, 1.9, 0.36], [-18.98, -1.9, 0.3], [-22.74, -1.9, 0.24], [5.68, -19.72, 0.4]], gs = [];
    L.forEach(([u, v, h], i) => { const m = new Mesh(columnGeo({ h, whole: false, seed: i * 2.3 + 1 }), mat); m.position.set(u, yF - 0.05, v); m.rotation.y = i * 1.7; gs.push(m); casts(m); g.add(m); }); hook(gs[0]); return site;
  }
  // the beams run east-west: the bulls look north and south, the beam between their necks
  const put = (geo, P, dy, s, name) => { const m = new InstancedMesh(geo, mat, P.length); o.rotation.set(0, Math.PI / 2, 0); P.forEach(([u, v, w], i) => { o.position.set(u, yF - 0.01 + (w === 'gate' ? dy * GS : dy), v); o.scale.set(s, w === 'gate' ? s * GS : s, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.computeBoundingSphere(); g.add(m); return m; }, GS = 6.3 / HD.beam;
  // two levels, by the distance from the hall's middle
  const lod = new LOD(), A = new Group(), B = new Group(), near = put(columnGeo({ fine: true }), COLS, 0, 1, 'hadish-shafts'), fa = put(columnGeo({ fine: false }), COLS, 0, 1, 'hadish-shafts-far'); A.add(near); B.add(fa); lod.addLevel(A, 0); lod.addLevel(B, 48); fa.userData.noCollide = true; g.add(lod); hook(near); hook(fa);
  { const c = new SB(); for (const [u, v, w] of COLS) { const k = w === 'gate' ? GS : 1; for (const [a, d] of [[0.35, 0.22], [0.22, 0.35]]) c.box(u - a, u + a, yF, yF + COL.foot * k, v - d, v + d, { skip: '-y' }); c.box(u - 0.28, u + 0.28, yF + COL.foot * k, yF + HD.beam * k, v - 0.9, v + 0.9, {}); } const q = new Mesh(c.build(), mat); q.visible = false; q.userData.noCollide = true; casts(q); g.add(q); }   // unseen: for the palaces' own sun shadow
  site.userData.ready = sculpt({ prims: bullUnit(), cell: 0.07, bounds: UNIT_BOUNDS, noise: 0 }).then((geo) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) s[i * 2] = 0.4; geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); const m = put(geo, COLS, COL.foot, COL.unit, 'hadish-bulls'); m.userData.noCollide = true; });
  return site;
}
export const meta = {
  id: 'persepolis-site/hadish-columns', name: { fa: 'ستون‌های هدیش', en: 'The Hadish\'s columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 47, d: 51, h: 8.3 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 700000 },
};
export function build(ctx = {}) { return hadishColumns(ctx.era); }
