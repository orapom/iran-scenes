// Palace D (part 6), east of the Hadish and 2.6 m under its floor: the least known of the palaces. Today: a broken stone sill, the foot of a mud wall in line with it, two bell bases of a
// western room, an L-shaped stone that may have carried a guardian bull, and south of them the restored footings of the long narrow rooms that made its substructure. As built,
// LOW confidence: the report can only suggest a plan like the Tachara's; here its few fixed lines (the sill and its wall, the western enclosure, the western room's
// columns, the southern edge) carry a plain building: a portico open to the north, a hall behind the sill, rooms on both sides.
import { Mesh, InstancedMesh, CylinderGeometry, Object3D, MathUtils } from 'three';
import { PD, hadishGroup, yC, toT } from './hadish-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { topH } from './frame.js';
import { stone, ground, soil, casts, hook } from './hadish-stone.js';
import { mudWall } from './hundred-walls.js';
import { ceiling, parapet } from './hadish-hall.js';
import { columnGeo } from './hadish-columns.js';

// level with the western court, rising a little to the terrace's own ground in the east
export const groundD = (u, v) => yC + 0.04 + 0.07 * (vn(u * 0.25, v * 0.25, 6) - 0.4) + Math.max(0, topH(...toT(u, v)) - yC) * MathUtils.smoothstep(u, 58, 73);
export function palaceD(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-d'), b = new SB(), fl = new SB(), r = rnd(7.1), T = (q, m, name) => { const o = new Mesh(q.build(), m); o.name = name; casts(o); hook(o); g.add(o); return o; }, y = yC + 0.06;
  fl.grid((p, q) => { const u = 28.02 + 46 * p, v = -50 + 67.3 * q; return [u, C ? y - 0.03 : groundD(u, v), v]; }, C ? 6 : 42, C ? 8 : 62, [0, 1, 0], 0.5, 0); fl.grid((p, q) => [25.85 + 2.2 * p, C ? y - 0.03 : yC + 0.02, -30.7 + 3.3 * q], 2, 3, [0, 1, 0], 0.5, 0); T(fl, C ? ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : soil(), 'hadish-d-ground');
  // the L-shaped stone: a pedestal south of the Hadish's stair
  { const [u0, u1, v0, v1] = PD.ped, o = { id: 0.5, fin: C ? 0.1 : 0.6, amp: C ? 0.003 : 0.04, wear: C ? 0.004 : 0.04, step: 0.35, seed: 3 }; b.rock(u0, u1, y - 0.2, y + 0.68, v0, v0 + 1.5, o); b.rock(u0, u0 + 0.75, y - 0.2, y + 0.66, v0 + 1.51, v1, { ...o, seed: 5 }); }
  if (!C) {
    const [a, e, c, d] = PD.sill; for (let u = a, i = 0; u < e; i++) { const L = 0.7 + r() * 0.6; b.rock(u + 0.02, Math.min(e, u + L) - 0.02, groundD(u, c) - 0.1, groundD(u, c) + 0.14 - i * 0.02, c, d, { id: r(), fin: 0.6, amp: 0.05, wear: 0.05, step: 0.25, seed: i }); u += L; } b.rock(51.6, 52.9, y - 0.1, y + 0.32, -13.9, -12.8, { id: 0.7, fin: 1.4, amp: 0.12, wear: 0.05, step: 0.25, seed: 8 });
    PD.bases.forEach(([u, v], i) => { const m = new Mesh(columnGeo({ h: 0.42 + i * 0.1, whole: false, seed: 5 + i * 3 }), stone({ seed: 4.4 })); m.position.set(u, groundD(u, v) - 0.06, v); casts(m); g.add(m); });
    const mud = new SB(), q = PD.line; mudWall(mud, { r: q, ax: 'u' }, { h: 0.24, y0: y, seed: 3 }); mudWall(mud, { r: [30.1, 31.0, -13, -10.4], ax: 'v' }, { h: 0.3, y0: y, seed: 5 }); PD.foot.forEach((w, i) => mudWall(mud, w, { h: 0.95 + 0.15 * vn(i, 3, 1), y0: y + 0.1, seed: i * 5 })); T(mud, ground('mud'), 'hadish-d-footings');
  } else {
    const wall = new SB(), wood = new SB(), R = 6.6, B = 4.9, U0 = 30.1, U1 = 74.9, w = (q, ax, o = []) => mudWall(wall, { r: q, ax, o }, { h: R, y0: y, low: false, seed: q[0] + q[2] }), hl = [42.4, 62.6];
    w([U0, U0 + 1.6, -20.6, 14.4], 'v'); w([U1 - 1.6, U1, -20.6, 14.4], 'v'); w([U0 + 1.6, U1 - 1.6, 12.8, 14.4], 'u'); w([hl[0], hl[1], -12.8, -11.2], 'u', [[52.5, 1.9]]); w([hl[0] - 1.5, hl[0], -20.6, 12.8], 'v', [[-16, 1.4], [1.0, 1.6]]); w([hl[1], hl[1] + 1.5, -20.6, 12.8], 'v', [[-16, 1.4], [1.0, 1.6]]);
    for (const [a, e] of [[U0 + 1.6, hl[0] - 1.5], [hl[1] + 1.5, U1 - 1.6]]) { w([a, e, -20.6, -19], 'u'); w([a, e, -12.8, -11.2], 'u', [[a + 1.6, 1.2]]); w([a, e, 5.4, 6.6], 'u', [[a + 1.6, 1.2]]); }
    const cols = []; for (let i = 0; i < 6; i++) for (const v of [-19.4, -16.0]) cols.push([hl[0] + 1.75 + i * 3.34, v]); for (let i = 0; i < 6; i++) for (const v of [-7.8, -4.0, -0.2, 3.6, 7.4]) cols.push([hl[0] + 1.75 + i * 3.34, v]); for (const u of [35.1, 38.7]) for (const v of [-5.85, -2.25, 1.35]) cols.push([u, v]); for (const u of [66.3, 69.9]) for (const v of [-5.85, -2.25, 1.35]) cols.push([u, v]);
    ceiling(wood, wall, [hl[0] - 0.05, hl[1] + 0.05, -11.3, 12.9], y, B, R, [-7.8, -4.0, -0.2, 3.6, 7.4]); ceiling(wood, wall, [hl[0] - 0.05, hl[1] + 0.05, -20.9, -12.7], y, B, R, [-19.4, -16.0]); for (const [a, e] of [[U0 + 1.55, hl[0] - 1.45], [hl[1] + 1.45, U1 - 1.55]]) { ceiling(wood, wall, [a, e, -11.3, 5.5], y, B, R, [-5.85, -2.25, 1.35]); ceiling(wood, wall, [a, e, 6.5, 12.9], y, B, R, []); ceiling(wood, wall, [a, e, -19.1, -12.7], y, B, R, []); }
    parapet(wall, [U0, U1, -20.95, 14.4], y + R); T(wall, ground('plaster', { foot: y, top: y + R }), 'hadish-d-walls'); T(wood, ground('beam', { color: 0xd8cfc6 }), 'hadish-d-ceiling');
    const bs = columnGeo({ h: 0.675, whole: true, fine: false }), nn = cols.length, base = new InstancedMesh(bs, stone({ fresh: true, seed: 4.4 }), nn), sh = new InstancedMesh(new CylinderGeometry(0.25, 0.28, B - 0.95, 24).translate(0, 0.65 + (B - 0.95) / 2, 0), ground('door'), nn), o = new Object3D(), br = new SB();
    cols.forEach(([u, v], i) => { o.position.set(u, y - 0.02, v); o.scale.set(0.88, 1, 0.88); o.updateMatrix(); base.setMatrixAt(i, o.matrix); o.scale.set(1, 1, 1); o.updateMatrix(); sh.setMatrixAt(i, o.matrix); br.box(u - 0.6, u + 0.6, y + B - 0.32, y + B, v - 0.22, v + 0.22, { id: i * 0.04 }); }); base.name = 'hadish-d-bases'; sh.name = 'hadish-d-shafts'; g.add(base, sh); T(br, ground('beam'), 'hadish-d-brackets');
    b.box(51.4, 53.6, y - 0.1, y + 0.05, -12.8, -11.2, { id: 0.4, skip: '-y' });
  }
  T(b, stone({ fresh: C, seed: 4.4 }), 'hadish-d-stone'); site.userData.tris = b.tris + fl.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-d', name: { fa: 'کاخ D', en: 'Palace D' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 46, d: 68, h: 8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 90000 },
};
export function build(ctx = {}) { return palaceD(ctx.era); }
