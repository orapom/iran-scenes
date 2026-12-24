// Where the drains leave the terrace, in the south-east. Known (dug 2005: Iranian Journal of Archaeology and History 21/1, pp. 68-72; dug again 2012; the satellite; the base's photograph): under the last stone of the southern wall a grating of three
// upright slits, each 17 cm wide, 0.80 m across and 0.70 m high, 7 m under today's yard; behind it living rock left standing; the wall ends in a corner that juts out 32 m from the Treasury's side (the 1953 plan, fig. 21). Today: a stepped pit with
// mud-plastered sides, a fence of tubes, a manhole. As built: the jutting corner whole, stone below, mud brick above (its height that of the southern fortification: ours), the water running out into the first canal.
import { Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { SOUTH } from './edge-light.js';
import { merlons } from './treasury-timber.js';
import { courses } from './hadish-platform.js';
import { put } from './mudworks.js';
import { pierce } from './pierce.js';
import { taPlain } from './tachara-ground.js';
import { landY, kitMaterial } from './kit.js';
import { landC } from './plain-plan.js';
import { Pipes } from './pipework.js';
import { PIT, MOUTH, CORNER } from './drain-plan.js';
import { waterMat } from './plain-ditches.js';
import { TOP } from './south-fort.js';

// the grating in a wall whose face looks south at z; its foot at y
function grating(b, dark, x, z, y, id) { for (const [a, c] of [[-0.4, -0.315], [-0.145, -0.085], [0.085, 0.145], [0.315, 0.4]]) b.box(x + a, x + c, y, y + 0.7, z - 0.3, z + 0.01, { id, fin: 0.4 }); dark.box(x - 0.4, x + 0.4, y, y + 0.7, z - 0.3, z - 0.06, { id: 0.1 }); }
export function drainMouth(era = 'today') {
  const C = era === 'complete', site = terraceGroup('court-drain-mouth'), b = new SB(), dk = new SB(), r = rnd(9.9), mx = MOUTH[0], mz = MOUTH[1] - 0.55, stone = SOUTH.stone({ fresh: true, seed: 3.8, tint: [1.08, 1.04, 0.98] });
  if (C) { // the corner: its stone faces, the wall on it
    const yT = -3.1, w = new SB(), P = [[218.6, 353.6], ...CORNER.slice(1, 4).map(([x, z]) => [x, z]), [257.5, 385.6], [262, 353.6]], foot = (x, z) => landC(x, z) - 1.2;
    for (let i = 1; i < CORNER.length; i++) { const [a, c] = CORNER[i - 1], [d, e] = CORNER[i], L = Math.hypot(d - a, e - c), tx = (d - a) / L, tz = (e - c) / L; courses(b, (s, y, q) => [a + tx * s - tz * q, y, c + tz * s + tx * q], L, Math.min(foot(a, c + 2), foot(d, e + 2)), yT, r, { C, hs: [0.8, 1.25], ls: [1.8, 3.6], fin: 0.3, back: 1.0 }); }
    const T = [[0, 1, 2], [0, 2, 5], [2, 3, 4], [2, 4, 5]]; for (const [i, j, k] of T) w.q([P[i][0], TOP.wall, P[i][1]], [P[j][0], TOP.wall, P[j][1]], [P[k][0], TOP.wall, P[k][1]], [P[k][0], TOP.wall, P[k][1]], [0, 1, 0]);
    for (let i = 0; i < 5; i++) { const [a, c] = P[i], [d, e] = P[i + 1], L = Math.hypot(d - a, e - c), nx = (e - c) / L * -1, nz = (d - a) / L, o = i === 4 ? [-(e - c) / L, 0, (d - a) / L] : [nx, 0, nz]; w.q([a, yT - 0.1, c], [d, yT - 0.1, e], [d, TOP.wall, e], [a, TOP.wall, c], o); if (i < 4) merlons(w, a, c, d, e, TOP.wall, [o[0], o[2]], { p: 1.15, h: 0.85, cope: 0.2, th: 0.5 }); }
    put(site, SOUTH, w, SOUTH.ground('plaster', { foot: -11, top: 6 }), 'court-drain-corner-wall'); const y = landC(mx, mz + 1.2) + 0.05, H = 0.8; b.at((s, q, d) => [s, q, d]); b.box(mx - 1.0, mx - 0.4, y - 0.3, y + H + 0.35, mz - 0.3, mz + 0.14, { id: 0.3 }); b.box(mx + 0.4, mx + 1.0, y - 0.3, y + H + 0.35, mz - 0.3, mz + 0.14, { id: 0.5 }); b.box(mx - 0.4, mx + 0.4, y + 0.7, y + H + 0.35, mz - 0.3, mz + 0.14, { id: 0.4 }); dk.box(mx - 0.4, mx + 0.4, y, y + 0.7, mz - 0.1, mz + 0.03, { id: 0.1 }); for (const [a, c] of [[-0.145, -0.085], [0.085, 0.145]]) b.box(mx + a, mx + c, y, y + 0.7, mz, mz + 0.13, { id: 0.45 });
    // the apron and the first run of the water
    b.box(mx - 0.8, mx + 0.8, y - 0.5, y + 0.02, mz, mz + 1.6, { id: 0.6 }); const q = new SB(); q.q([mx - 0.33, y + 0.05, mz + 0.05], [mx + 0.33, y + 0.05, mz + 0.05], [mx + 0.33, y + 0.05, mz + 2.2], [mx - 0.33, y + 0.05, mz + 2.2], [0, 1, 0]); const m = new Mesh(q.build(), waterMat()); m.name = 'court-drain-water'; m.userData.noCollide = true; site.add(m);
    put(site, SOUTH, b, stone, 'court-drain-corner'); put(site, SOUTH, dk, darkStone(), 'court-drain-dark', { noCollide: true }); return site; }
  // (what stands on the yard's edge is made once the yard is there: seat(), persepolis-site.js)
  site.userData.seat = (f) => todayPit(site, (x, z) => f(x, z) ?? landY(x, z)); return site;
}
function todayPit(site, Y) {
  const b = new SB(), dk = new SB(), r = rnd(9.9), [mx, mz] = MOUTH, stone = SOUTH.stone({ seed: 3.8, tint: [1.2, 1.16, 1.08] }), plast = () => SOUTH.lit(kitMaterial(0xb8a488));
  // today's pit: its sides from the rim down, a floor, two deeper slots cut into it
  const mud = new SB(), fl = new SB(), side = (R, top, bot) => /* plane faces: the plaster's grain is laid by the face's own direction */ { let A = 0; R.forEach(([x, z], i) => { const [u, v] = R[(i + 1) % R.length]; A += x * v - u * z; }); const S = A > 0 ? 1 : -1; for (let i = 0; i < R.length; i++) { const [a, c] = R[i], [d, e] = R[(i + 1) % R.length], L = Math.hypot(d - a, e - c), nx = -(e - c) / L * S, nz = (d - a) / L * S; mud.grid((s, t) => { const x = a + (d - a) * s, z = c + (e - c) * s, y = bot + (top(x, z) - bot) * t, k = 0.12 * (1 - t) - 0.02; return [x + nx * k, y, z + nz * k]; }, Math.max(1, Math.ceil(L / 0.6)), 7, [nx, 0, nz], 0.5, 0); } };
  side(PIT.rim, (x, z) => Y(x, z) + 0.05, PIT.floor); for (const q of PIT.quads) fl.grid((s, t) => { const p = [0, 1].map((k) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t); return [p[0], PIT.floor + 0.14 * (vn(p[0] * 0.7, p[1] * 0.7, 2) - 0.5), p[1]]; }, 10, 10, [0, 1, 0], 0.5, 0);
  { const [A, B] = PIT.slots, R = [A[0], A[1], B[1], B[2], B[3], B[0]]; side(R, () => PIT.floor + 0.02, PIT.deep); for (const q of PIT.slots) fl.grid((s, t) => { const p = [0, 1].map((k) => (q[0][k] * (1 - s) + q[1][k] * s) * (1 - t) + (q[3][k] * (1 - s) + q[2][k] * s) * t); return [p[0], PIT.deep + 0.02 + 0.12 * vn(p[0], p[1], 4), p[1]]; }, 4, 14, [0, 1, 0], 0.5, 0); }
  put(site, SOUTH, mud, plast(), 'court-drain-pit-sides'); const fm = put(site, SOUTH, fl, plast(), 'court-drain-pit-floor', { casts: false }); pierce([fm], PIT.slots, PIT.floor - 1, PIT.floor + 1);
  // the kerb of mud plaster round the rim
  { const k = new SB(), R = PIT.rim; for (let i = 0; i < R.length; i++) { const [a, c] = R[i], [d, e] = R[(i + 1) % R.length], L = Math.hypot(d - a, e - c), n = Math.ceil(L / 1.5), tx = (d - a) / L, tz = (e - c) / L; for (let q = 0; q < n; q++) { const s0 = L * q / n, s1 = L * (q + 1) / n, m = Y(a + tx * (s0 + s1) / 2, c + tz * (s0 + s1) / 2); k.at((s, y, o) => [a + tx * s - tz * o, y, c + tz * s + tx * o]).box(s0 - 0.03, s1 + 0.03, m - 0.4, m + 0.16, -0.12, 0.3, { id: 0.5, skip: '-y' }); } } put(site, SOUTH, k, plast(), 'court-drain-pit-rim'); }
  // the terrace's last stones: the corner's two faces in their courses, the grating at the foot
  b.at((s, y, d) => [s, y, d]); for (let y = PIT.deep, j = 0; y < -5.0; j++) { const h = Math.min(0.75 + 0.35 * r(), -4.7 - y); for (let x = 240.7; x < 244.4;) { const w = Math.min(244.45 - x, 0.8 + 0.9 * r()), low = j === 0 && x < mx + 0.4 && x + w > mx - 0.4; if (low) { x = mx + 0.4; continue; } b.rock(x + 0.01, x + w - 0.01, y, y + h - 0.01, mz - 0.7, mz + 0.02 * r(), { id: r(), fin: 0.5, amp: 0.03, wear: 0.04, step: 0.35, seed: x + y, skip: '' }); x += w; } if (j === 0) { b.rock(240.7, mx - 0.41, y, y + h - 0.01, mz - 0.7, mz, { id: 0.3, fin: 0.5, amp: 0.03, wear: 0.04, step: 0.35, seed: 4, skip: '' }); b.box(mx - 0.42, mx + 0.42, y + 0.7, y + h, mz - 0.6, mz, { id: 0.4, fin: 0.4 }); grating(b, dk, mx, mz, y, 0.45); }
    if (y > -8.2) for (let z = 374.5; z < 386.6;) { const w = Math.min(387 - z, 1.1 + 1.2 * r()), x = 238.3 + (z - 370) * 0.135; b.rock(x - 0.02 * r(), x + 0.7, y, y + h - 0.01, z + 0.01, z + w - 0.01, { id: r(), fin: 0.6, amp: 0.04, wear: 0.05, step: 0.4, seed: z + y, skip: '' }); z += w; } y += h; }
  for (let i = 0; i < 16; i++) { const x = 226 + r() * 11, z = 367 + r() * 6, k = 0.15 + 0.4 * r() * r(); b.rock(x - k, x + k, PIT.floor - 0.1, PIT.floor + k, z - k, z + k, { id: r(), fin: 1.1, amp: k * 0.3, wear: 0.04, step: 0.2, seed: i }); }
  put(site, SOUTH, b, stone, 'court-drain-stones'); put(site, SOUTH, dk, darkStone(), 'court-drain-dark', { noCollide: true });
  // the fence of tubes, the manhole with its lid
  const p = new Pipes(), O = PIT.rim.map(([x, z]) => { const dx = x - 236, dz = z - 388, l = Math.hypot(dx, dz * 0.4) || 1; return [x + dx / l * 0.5, 0, z + dz * 0.4 / l * 0.6]; }).map(([x, , z]) => [x, Y(x, z), z]); p.rail([...O, O[0]], { h: 1.05, every: 2.4, bars: [1, 0.5], r: 0.026 }); p.box(240.2, Y(240.2, 413) + 0.12, 413, 1.3, 0.3, 1.0, 0.4); p.box(240.6, Y(240.2, 413) + 0.42, 412.6, 1.1, 0.05, 0.8, 0.5); const m = p.mesh(SOUTH.lit(pale()), 'court-drain-fence'); SOUTH.casts(m); SOUTH.hook(m); site.add(m);
}
const pale = () => taPlain(0xb9bcb6, 0.5), darkStone = () => { const m = SOUTH.lit(taPlain(0x0e0c0a, 1)); return m; };
export const meta = {
  id: 'persepolis-site/drain-mouth', name: { fa: 'دهانهٔ خروجی آبراهه‌ها', en: 'The drains\' mouth' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 40, d: 45, h: 17 }, sources: ['places/persepolis-site/NOTES.md#the-drains'], budget: { tris: 50000 },
};
export function build(ctx = {}) { const g = drainMouth(ctx.era); g.userData.seat?.(() => -4.6); return g; }
