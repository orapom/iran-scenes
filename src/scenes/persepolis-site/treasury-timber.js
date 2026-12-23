// The timber of the harem and the Treasury (part 8): wooden shafts of sixteen sides under schematic double-bull brackets, the main beams through their saddles, joists, planks, the earth
// roof, the stepped eaves of an open front, stepped merlons. The excavators carved the brackets plain, two fans leaning out from a block, when they rebuilt the harem's hall and portico in the
// 1930s (the report's plates; photographs); both states use them (A: no wooden capital was ever found). Each builder adds to a stone builder (SB): wood into one, earth into another.
import { SB } from './tachara-geo.js';

export const CAP = { h: 0.68, saddle: 0.34 };        // a bracket's height to the beams' underside; the cross-beam's bed under that
// a shaft from y0 to y1 (its bracket's foot), r at the foot
export function shaft(b, x, y0, y1, z, r = 0.285, n = 16, id = 0.5) {
  const R = (t) => r * (1 - 0.12 * t), P = (i, t) => { const a = (i + 0.5) / n * Math.PI * 2; return [x + Math.cos(a) * R(t), y0 + (y1 - y0) * t, z + Math.sin(a) * R(t)]; };
  for (let i = 0; i < n; i++) { const m = (i + 1) / n * Math.PI * 2; b.q(P(i, 0), P(i + 1, 0), P(i + 1, 1), P(i, 1), [Math.cos(m), 0, Math.sin(m)], id, 9); }   // 9: the grain runs upright (gate-ground.js)
}
// the bracket on it, its fans along 'u' (x) or 'v' (z); far: plain blocks
export function bracket(b, x, y, z, ax = 'u', { far = false, k = 1, id = 0.4 } = {}) {
  const M = ax === 'u' ? (s, h, d) => [x + s * k, y + h * k, z + d * k] : (s, h, d) => [x + d * k, y + h * k, z - s * k], trap = (s0, s1, t0, t1, h0, h1, d, i = id) => {   // a block, its foot s0..s1, its head t0..t1
    for (const q of [-1, 1]) b.q([s0, h0, q * d], [s1, h0, q * d], [t1, h1, q * d], [t0, h1, q * d], [0, 0, q], i, 0);
    b.q([s1, h0, -d], [s1, h0, d], [t1, h1, d], [t1, h1, -d], [1, 0, 0], i, 0); b.q([s0, h0, -d], [s0, h0, d], [t0, h1, d], [t0, h1, -d], [-1, 0, 0], i, 0); b.q([t0, h1, -d], [t1, h1, -d], [t1, h1, d], [t0, h1, d], [0, 1, 0], i, 0); b.q([s0, h0, -d], [s1, h0, -d], [s1, h0, d], [s0, h0, d], [0, -1, 0], i, 0); };
  b.at(M); trap(-0.3, 0.3, -0.3, 0.3, -0.02, 0.05, 0.27); trap(-0.31, 0.31, -0.58, 0.58, 0.05, 0.17, 0.215); trap(-0.6, 0.6, -0.6, 0.6, 0.17, 0.25, 0.215);
  for (const s of [-1, 1]) { const q = (a, c) => (s > 0 ? [a, c] : [-c, -a]); if (far) trap(...q(0.17, 0.44), ...q(0.24, 0.7), 0.25, 0.68, 0.17); else for (let i = 0; i < 5; i++) { const e = 0.054, u = 0.092, a = 0.17 + i * e, c = 0.24 + i * u, d = i % 2 ? 0.15 : 0.175; trap(...q(a, a + e), ...q(c, c + u), 0.25, 0.68, d, id + 0.02 * (i % 2)); } }
  b.at((s, h, d) => [s, h, d]);
}
const BX = (b, ax, s0, s1, y0, y1, d0, d1, o) => (ax === 'u' ? b.box(s0, s1, y0, y1, d0, d1, o) : b.box(d0, d1, y0, y1, s0, s1, o));
// a ceiling over the rect r, its joists' underside at y: joists across the shorter side, planks, the earth over them up to `top`; beams: [across] places of main beams under the joists along ax
export function lid(wood, earth, r, y, top, { p = 0.6, over = 0.35, beams = null, ax = null, beam = [0.34, 0.42], joist = [0.14, 0.18], slab = true } = {}) {
  const [a, b, c, d] = r, al = ax ? (ax === 'u' ? 'v' : 'u') : b - a > d - c ? 'v' : 'u', yj = y + joist[1];   // al: the joists' own run
  const [s0, s1, t0, t1] = al === 'u' ? [a, b, c, d] : [c, d, a, b]; for (let t = t0 + p * 0.5; t < t1; t += p) BX(wood, al, s0 - 0.12, s1 + 0.12, y, yj, t - joist[0] / 2, t + joist[0] / 2, { id: (t * 0.37 + 9) % 1, skip: al === 'u' ? '+y -s +s' : '+y -d +d' });
  if (beams) for (const t of beams) BX(wood, ax, (ax === 'u' ? a : c) - 0.12, (ax === 'u' ? b : d) + 0.12, y - beam[1], y, t - beam[0] / 2, t + beam[0] / 2, { id: (t * 0.21 + 9) % 1, skip: '+y' });
  wood.q([a - 0.1, yj, c - 0.1], [b + 0.1, yj, c - 0.1], [b + 0.1, yj, d + 0.1], [a - 0.1, yj, d + 0.1], [0, -1, 0], 0.5, 0);
  if (slab) earth.box(a - over, b + over, yj + 0.04, top, c - over, d + over, { skip: '-y' });
}
// stepped merlons on a coping along a wall's edge: from (x0, z0) to (x1, z1), the coping's inner side toward n = [nx, nz]
export function merlons(b, x0, z0, x1, z1, y, n, { th = 0.42, p = 0.78, h = 0.62, cope = 0.12, tiers = 4 } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, k = Math.max(1, Math.round(L / p)), q = L / k, turn = ex * n[1] - ez * n[0] > 0;
  b.at((s, yy, d) => (turn ? [x0 + ex * s + n[0] * d, yy, z0 + ez * s + n[1] * d] : [x1 - ex * s + n[0] * d, yy, z1 - ez * s + n[1] * d]));
  b.box(0, L, y, y + cope, -0.05, th, {}); for (let i = 0; i < k; i++) { const c = (i + 0.5) * q; for (let t = 0; t < tiers; t++) { const w = q * (0.47 - t * 0.36 / (tiers - 1)); b.box(c - w, c + w, y + cope + t * h / tiers, y + cope + (t + 1) * h / tiers, 0, th - 0.08, { skip: '-y' }); } }
  b.at((s, yy, d) => [s, yy, d]);
}
// the eaves over an open front looking north, z its line: the architrave, a row of dentils (the joists' ends), boards stepping out over them, up to `top`
export function eaves(b, x0, x1, y, top, z, back = 0.6) {
  const H = top - y, L = [[0, 0.27, 0.0], [0.27, 0.36, 0.05]]; for (const [a, c, o] of L) b.box(x0, x1, y + H * a, y + H * c, z - o, z + back, { id: a + 0.3 });
  b.box(x0, x1, y + H * 0.36, y + H * 0.47, z + 0.05, z + back, { id: 0.2 }); for (let x = x0 + 0.12; x < x1 - 0.05; x += 0.24) b.box(x - 0.07, x + 0.07, y + H * 0.375, y + H * 0.462, z - 0.1, z + 0.06, { id: 0.42, skip: '+d' });
  for (let i = 0; i < 5; i++) b.box(x0, x1, y + H * (0.47 + i * 0.106), y + H * (0.47 + (i + 1) * 0.106), z - 0.15 - i * 0.06, z + back, { id: 0.35 + i * 0.07 });
}
export const meta = {
  id: 'persepolis-site/treasury-timber', name: { fa: 'ستون و سقف چوبی', en: 'Wooden columns and ceilings' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 1.4, d: 0.6, h: 7 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-8-the-treasury-and-the-harem'], budget: { tris: 400 },
};
// one column with its bracket and a piece of the beams, for the part viewer
export async function build(ctx = {}) {
  const [{ Mesh }, { painted, ground }] = await Promise.all([import('three'), import('./treasury-stone.js')]), b = new SB(), C = ctx.era === 'complete';
  shaft(b, 0, 0.6, 6.32, 0); bracket(b, 0, 6.32, 0); b.box(-0.17, 0.17, 6.66, 7.0, -1.2, 1.2, {}); b.box(-1.8, 1.8, 7.0, 7.42, -0.17, 0.17, {}); return new Mesh(b.build(), C ? ground('beam', { color: 0xd8cfc6 }) : painted([0.42, 0.075, 0.07]));
}
