// One column of the Hall of a Hundred Columns (part 5), 12.96 m with its impost beasts: a bell base carved in tall leaves under a row of short rounded ones, a
// torus, a fluted shaft, and the composite capital: drooping leaves, a reeded neck with a ring of round pods, the tall block with paired
// scrolls above and below. The order and the total height from the report (hall and portico alike), the parts' shares scaled from the
// Apadana's measured northern portico, the carving drawn from photographs. The beasts: apadana-capital.js at 0.66 (hundred-columns.js).
// Every piece carries aS (its number, its finish), for the stone of tachara-stone.js.
import { BufferGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SB, vn } from './tachara-geo.js';

export const COL = { bell: 1.0, base: 1.22, r0: 0.47, r1: 0.42, shaft: 6.45, droop: 0.8, risen: 0.98, vol: 2.12, flutes: 36, unit: 0.66 };
COL.head = COL.base + COL.shaft; COL.foot = COL.head + COL.droop + COL.risen + COL.vol; COL.saddle = COL.foot + 1.04 * COL.unit;   // the shaft's head, the beasts' foot, the beams' bed
const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// a turned body: R(y, a) -> radius; rows: the heights; top(a): a ragged top (broken: its cap finish 2)
function turn(rows, segs, R, { top = null, id = 0.5, cap = true } = {}) {
  const p = [], s = [], idx = [], W = segs + 1, n = rows.length;
  for (let i = 0; i < n; i++) for (let k = 0; k <= segs; k++) { const a = k / segs * Math.PI * 2, y = top ? Math.min(rows[i], top(a)) : rows[i], r = R(y, a); p.push(Math.cos(a) * r, y, Math.sin(a) * r); s.push(id, 0); }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < segs; k++) { const a = i * W + k, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
  if (cap) { const c0 = p.length / 3, b0 = (n - 1) * W; let ym = 0; for (let k = 0; k < segs; k++) ym += p[(b0 + k) * 3 + 1] / segs; p.push(0, ym + (top ? 0.03 : 0), 0); s.push(id, top ? 2 : 0.4);
    for (let k = 0; k <= segs; k++) { const q = (b0 + k) * 3; p.push(p[q], p[q + 1], p[q + 2]); s.push(id, top ? 2 : 0.4); } for (let k = 0; k < segs; k++) idx.push(c0, c0 + k + 2, c0 + k + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aS', new Float32BufferAttribute(s, 2)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed();
}
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const ph = (a, n) => { const f = a / (Math.PI * 2) * n; return f - Math.floor(f); };

// the bell: twenty tall leaves, each edged by a double bead and rounded at its foot, sharp tips between their heads, a row of short tongues over them
function bell(y, a, fine) {
  const t = y / COL.bell, core = 0.78 - 0.115 * t - 0.05 * sst(0.75, 1.0, t) ** 2 + 0.03 * sst(0.12, 0.0, t); if (!fine) return core - 0.01;
  const w = 2 * ph(a, 20) - 1, aw = Math.abs(w), foot = 0.05 + 0.11 * (1 - Math.sqrt(Math.max(0, 1 - aw * aw)));
  let r = core;
  if (t < 0.045) return core + 0.012;
  if (t < 0.83) {
    if (t < foot) r -= 0.012;                                                        // under the leaves' round feet
    else { r += -0.022 * (1 - aw * aw) + 0.032 * Math.exp(-(((aw - 0.84) / 0.08) ** 2)) + 0.024 * Math.exp(-(((t - foot - 0.02) / 0.016) ** 2)) * sst(0.95, 0.7, aw); r -= 0.022 * Math.exp(-(((aw - 1) / 0.05) ** 2)); }
    const tip = 0.83 - 0.3 * Math.max(0, 1 - Math.abs(aw - 0.42) * 6); if (t > tip) r += 0.014;   // the points hanging between the leaves' heads
  } else { const w2 = 2 * ph(a, 26) - 1, lip = 0.83 + 0.06 * (1 - Math.sqrt(Math.max(0, 1 - w2 * w2))); r += t > lip ? 0.028 - 0.014 * w2 * w2 : -0.004; }
  return r;
}
// lv: 'near' | 'mid' | 'far'. h: the height standing (whole: to the top of the scroll block); base only below 1.05, with the torus below 1.4
export function columnGeo(lv, { h = 99, whole = false, seed = 1, bite = 0 } = {}) {
  const fine = lv === 'near', far = lv === 'far', S = { near: COL.flutes * 4, mid: 40, far: 14 }[lv], gs = [], cutF = fine || (whole && lv === 'mid'), SF = cutF ? COL.flutes * 4 : S   /* as built the flutes stay in the middle level */, id = (seed * 0.37) % 1;
  const rag = (H, amp, r) => (a) => H - amp * (0.5 + 0.5 * Math.cos(a - seed)) * (0.6 + 0.4 * vn(Math.cos(a) * 1.5 + seed, Math.sin(a) * 1.5, 1)) - amp * 0.4 * vn(Math.cos(a) * 2.2, Math.sin(a) * 2.2 + seed, r);
  const bitten = (f) => (bite ? (y, a) => { const r = f(y, a), c = Math.cos(a - seed * 2.1), q = (0.62 - bite * 0.12 + Math.abs(y - 0.6) * 0.5) / Math.max(0.05, c); return c > 0.05 && r > q ? q + 0.02 * vn(a * 5, y * 6, seed) : r; } : f);
  const nb = h < COL.bell - 0.02, HB = Math.min(h, COL.bell);
  gs.push(turn(steps(0, HB, fine ? 30 : cutF ? 14 : far ? 2 : 5), fine ? 200 : cutF ? 100 : S, bitten((y, a) => bell(y, a, cutF)), { id, top: nb ? rag(h, 0.35, 0.7) : null, cap: true }));
  if (h > 1.05) gs.push(turn(steps(COL.bell, COL.base, far ? 2 : 6), far ? S : 48, (y) => { const t = (y - COL.bell) / (COL.base - COL.bell); return 0.5 + 0.075 * Math.max(0, Math.sin(Math.min(1, t * 1.15) * Math.PI)) ** 0.7; }, { id, cap: h < 1.5 }));
  if (h > 1.5) {
    const top = Math.min(COL.head, h), broken = h < COL.head - 0.02, N = COL.flutes, rad = (y) => COL.r0 + (COL.r1 - COL.r0) * (y - COL.base) / COL.shaft + 0.05 * sst(COL.base + 0.16, COL.base, y);
    const fl = (y, a) => { const r = rad(y); if (!cutF) return r - 0.012; const q = 2 * ph(a, N) - 1; return r - 0.03 * Math.sqrt(Math.max(0, 1 - q * q)) * sst(COL.base + 0.05, COL.base + 0.14, y); };
    // the drums: a hairline between them
    const rows = [COL.base, COL.base + 0.05, COL.base + 0.14]; for (let y = COL.base + 0.14, k = 0; y < top - 0.1; k++) { const y1 = Math.min(top, y + 1.35 + 0.5 * vn(k, seed, 1)); rows.push(...(fine ? [y + 0.004, (y + y1) / 2, y1 - 0.004] : [y1])); y = y1; } rows.push(top);
    gs.push(turn(rows, SF, bitten(fl), { id: (id + 0.31) % 1, top: broken ? rag(h, 0.45, 0.45) : null, cap: broken }));
  }
  if (h > COL.head) gs.push(...capital(lv, seed, whole));
  return mergeGeometries(gs);
}
function capital(lv, seed, whole) {
  const fine = lv === 'near', far = lv === 'far', y0 = COL.head, y1 = y0 + COL.droop, y2 = y1 + COL.risen, S = { near: 128, mid: 48, far: 14 }[lv], r1 = COL.r1, w = whole ? 0 : 1, id = 0.44;
  const R = (y, a) => {
    const c = y - y0; let r;
    if (c < 0.07) r = r1 + 0.04 * Math.sin(c / 0.07 * Math.PI);
    else if (c < COL.droop) { const t = (c - 0.07) / (COL.droop - 0.07), q = 2 * ph(a, 16) - 1, tip = 0.3 * Math.abs(q); r = r1 * (0.98 - 0.12 * t) + (t > tip ? 0.1 * Math.max(0, 1 - t) ** 0.6 * (0.75 + 0.25 * (1 - q * q)) : 0.0) + 0.012 * (1 - q * q); }
    else { const t = (c - COL.droop) / COL.risen, q = 2 * ph(a, 12) - 1, b = Math.sqrt(Math.max(0, 1 - q * q)); r = r1 * (0.86 + 0.2 * t) + 0.018 * Math.abs(Math.sin(a * 18)); if (t > 0.56) { const v = (t - 0.78) / 0.2; r = Math.max(r, r1 * 0.98 + 0.17 * b * Math.sqrt(Math.max(0, 1 - v * v))); } if (t > 0.94) r = r1 * 1.05; }
    return r - w * 0.12 * Math.max(0, vn(Math.cos(a) * 1.6 + seed, y * 1.3, Math.sin(a) * 1.6) - 0.62);
  };
  const out = [turn(steps(y0, y2, fine ? 44 : far ? 6 : 18), S, R, { id, cap: true })];
  // the scroll block: a square core reeded upright, on its two sides pairs of rolls below and above, rosettes on their ends
  const b = new SB(), hw = 0.36, hz = 0.4, Y = (v) => y2 + v, H = COL.vol, n = fine ? 14 : far ? 5 : 8;
  b.box(-hw, hw, Y(0), Y(H), -hz, hz, { id, skip: '-y' });
  if (!far) for (let i = 0; i < 5; i++) for (const q of [-1, 1]) { const z = -hz + 0.08 + i * 0.16; b.box(q > 0 ? hw : -hw - 0.035, q > 0 ? hw + 0.035 : -hw, Y(0.86), Y(1.28), z - 0.05, z + 0.05, { id }); }
  for (const q of [-1, 1]) for (const [v, x] of [[0.23, 0.36], [0.62, 0.36], [H - 0.62, 0.36], [H - 0.22, 0.36]]) {
    const lost = w && vn(q * 7 + v * 3, seed, 2) > 0.72, rr = lost ? 0.1 : 0.205, cx = q * x, rib = (z) => rr * (fine ? 1 - 0.05 * Math.abs(Math.sin((z + hz) * 19)) : 0.97);
    b.grid((s, t) => { const a = s * Math.PI * 2, z = (-hz - 0.03) + (2 * hz + 0.06) * t; return [cx + Math.cos(a) * rib(z), Y(v) + Math.sin(a) * rib(z), z]; }, n, fine ? 24 : 1, [0, 0, 0], id, 0);
    for (const e of [-1, 1]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = (i + 1) / n * Math.PI * 2, z = e * (hz + 0.03); b.q([cx, Y(v), z + e * 0.02], [cx + Math.cos(a) * rr * 0.96, Y(v) + Math.sin(a) * rr * 0.96, z], [cx + Math.cos(c) * rr * 0.96, Y(v) + Math.sin(c) * rr * 0.96, z], [cx, Y(v), z + e * 0.02], [0, 0, e], id, 0); }
  }
  if (w) b.rock(-0.75, 0.6, Y(H - 0.02), Y(H + 0.55), -0.4, 0.42, { id: 0.7, fin: 1.4, amp: 0.2, wear: 0.09, step: 0.2, seed });   // what is left of the beasts
  out.push(b.build()); return out;
}
export const meta = {
  id: 'persepolis-site/hundred-column', name: { fa: 'ستون تالار صدستون', en: 'A column of the Hall of a Hundred Columns' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 1.56, d: 1.56, h: 11.6 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 40000 },
};
export async function build(ctx = {}) { const [{ Mesh }, { HALL }] = await Promise.all([import('three'), import('./hundred-stone.js')]), C = ctx.era === 'complete'; return new Mesh(columnGeo('near', { whole: C }), HALL.stone({ fresh: C })); }
