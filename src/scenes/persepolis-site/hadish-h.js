// Palace H (part 6), on the terrace's south-western corner. Today: a low mound of rubble; on it the round-topped slabs that carried its columns and a few lines of rough base stones; before it, facing
// the Tachara's court, a front pieced together in late antiquity from two older palaces: guards from palace G's, tribute-bearers from another; the court's western wall in reused blocks,
// an unfinished stair against the Hadish's platform. As built (the report's tentative plan): portico, hall of sixteen columns, an eastern room of four, small rooms, two guardrooms.
import { Mesh, InstancedMesh, CylinderGeometry, Object3D } from 'three';
import { PH, hadishGroup, yC } from './hadish-plan.js';
import { SB, rnd, vn } from './tachara-geo.js';
import { HadishPanel, hadishAtlas } from './hadish-atlas.js';
import { ReliefPanel, taAtlas } from './tachara-atlas.js';
import { stone, ground, soil, casts, hook } from './hadish-stone.js';
import { mudWall } from './hundred-walls.js';
import { ceiling, parapet } from './hadish-hall.js';
import { courses, wallBase } from './hadish-platform.js';
import { gFront } from './hadish-g.js';
import { seg, nearTo } from './hadish-stair.js';

const s01 = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mound = (u, v) => 1.62 * s01(-68, -63, u) * s01(-29.6, -31.6, u) * s01(-22.0, -21.2, v) * s01(16.2, 13, v) * (0.86 + 0.3 * vn(u * 0.13, v * 0.13, 4)) + 0.1 * (vn(u * 0.9, v * 0.9, 2) - 0.5);
const FX = (x, y, d) => [-28.25 - x, y, PH.n - d];   // along the front from its eastern end, seen from the north
export function palaceH(era = 'today') {
  const C = era === 'complete', { site, g } = hadishGroup('hadish-h'), b = new SB(), fl = new SB(), rh = new HadishPanel(), rt = new ReliefPanel(), r = rnd(4.4), id = (s, y, d) => [s, y, d], T = (q, m, name) => { const o = new Mesh(q.build(), m); o.name = name; casts(o); hook(o); g.add(o); return o; };
  const patch = (u0, u1, v0, v1, H, st) => fl.at(id).grid((p, q) => { const u = u0 + (u1 - u0) * p, v = v0 + (v1 - v0) * q; return [u, H(u, v), v]; }, Math.ceil((u1 - u0) / st), Math.ceil((v1 - v0) / st), [0, 1, 0], 0.5, 0);
  const mats = [hadishAtlas(era), taAtlas(era)];
  if (C) {
    const wall = new SB(), wood = new SB(), yb = 5.0, rt9 = 7.0; patch(-72, -31.3, -37, PH.edgeS - 0.1, () => yC + 0.02, 12); patch(-31.3, -28.05, -42, 14.2, () => yC + 0.02, 12); patch(-28.06, -25.9, -30.75, -27.4, () => yC + 0.02, 12);
    courses(b, (x, y, d) => [-28.1 - x, y, PH.n - 0.3 - d], 37.4, yC - 0.3, PH.y, r, { C, hs: [0.9, 1.1] }); courses(b, (x, y, d) => [-65.5 - d, y, PH.n + x - 0.3], 38, yC - 0.3, PH.y, r, { C }); courses(b, (x, y, d) => [-65.5 + x, y, 15.35 + d], 35.4, yC - 0.3, PH.y, r, { C }); courses(b, (x, y, d) => [-30.15 + d, y, 15.35 - x], 36.5, yC - 0.3, PH.y, r, { C });
    wall.box(-65.4, -30.2, PH.y - 0.2, PH.y, PH.n - 0.2, 15.3, {}); wall.box(-30.2, -28.08, PH.y - 0.2, PH.y, PH.n - 0.2, -21, {}); wall.box(-70.7, -65.4, yC, PH.y, -19.41, -10.51, {});
    PH.walls.forEach((w, i) => mudWall(wall, w, { h: rt9, y0: PH.y, low: false, seed: i * 3 })); mudWall(wall, { ...PH.courtW, n: 1 }, { h: 3.6, y0: yC, low: false });
    ceiling(wood, wall, [-63.6, -44.35, -7.3, 13.6], PH.y, yb, rt9, [9.45, 5.14, 0.87, -3.44]); ceiling(wood, wall, [-63.6, -37.35, -19.9, -9.0], PH.y, yb, rt9, [-13.66, -18.0]); ceiling(wood, wall, [-42.55, -31.75, 2.6, 13.55], PH.y, yb, rt9, [9.83, 6.26]); ceiling(wood, wall, [-42.55, -31.75, -7.25, 1.15], PH.y, 4.2, rt9, []); ceiling(wood, wall, [-35.45, -31.75, -17.55, -9.0], PH.y, 4.2, rt9, []); ceiling(wood, wall, [-68.95, -65.4, -17.55, -12.3], PH.y, 4.2, rt9, []);
    parapet(wall, [-65.47, -30.18, -19.41, 15.33], PH.y + rt9); parapet(wall, [-70.7, -65.47, -19.41, -10.51], PH.y + rt9, 0.45, 'nsw');
    // the stair at the north-western corner, up to the guardroom
    for (let i = 0; i < 12; i++) b.at(id).box(-67.6, -65.75, yC - 0.2, yC + (i + 1) * 1.9 / 12, -23.6 + i * 0.34, i === 11 ? -17.5 : -23.6 + (i + 1) * 0.34, { id: r(), skip: '-y' });
    T(wall, ground('plaster', { foot: PH.y, top: PH.y + rt9 }), 'hadish-h-walls'); T(wood, ground('beam', { color: 0xd8cfc6 }), 'hadish-h-ceiling');
    const geo = new CylinderGeometry(0.24, 0.27, yb - 0.3, 24).translate(0, (yb - 0.3) / 2 + 0.05, 0), sh = new InstancedMesh(geo, ground('door'), PH.cols.length), o = new Object3D(), bs = new SB(); PH.cols.forEach(([u, v], i) => { o.position.set(u, PH.y, v); o.updateMatrix(); sh.setMatrixAt(i, o.matrix); bs.box(u - 0.55, u + 0.55, PH.y + yb - 0.27, PH.y + yb, v - 0.22, v + 0.22, { id: i * 0.05 }); }); sh.name = 'hadish-h-shafts'; g.add(sh); T(bs, ground('beam'), 'hadish-h-brackets');
    for (const [u, v] of PH.cols) b.grid((s, t) => { const a = s * 6.2832; return [u + Math.cos(a) * 0.42 * Math.min(1, t * 2), PH.y + (t <= 0.5 ? 0.07 : 0.07 - (t - 0.5) * 0.14), v + Math.sin(a) * 0.42 * Math.min(1, t * 2)]; }, 24, 2, [0, 1, 0], 0.5, 0);
  } else {
    patch(PH.edgeW2 + 0.3, -31.3, -37, PH.n - 0.3, (u, v) => yC + 0.035 + 0.06 * (vn(u * 0.3, v * 0.3, 1) - 0.5), 1.2); patch(-31.3, -28.05, -42, 14.2, (u, v) => yC + 0.035 + (v > PH.n ? 0.5 * s01(-22, -19, v) * s01(-28, -31.3, u) : 0), 1.1); patch(-72, -31.3, PH.n - 0.31, PH.edgeS - 0.1, (u, v) => yC + 0.035 + mound(u, v), 0.95);
    patch(-28.06, -25.9, -30.75, -27.4, (u, v) => yC + 0.035 + 0.04 * (vn(u, v, 1) - 0.5), 1);
    // the pieced front: standing to 1.2-1.9 m, a gap where the court's wall met it, then the tribute-bearers' slab
    gFront(b, rh, rt, FX, yC, { keep: (x) => seg([[1.6, 0.9], [3.6, 1.25], [5.2, 1.0], [7.0, 0.55], [9.6, 1.0], [20.4, 1.86], [23.0, 1.45], [27.2, 0.95], [31, 0.5]])(x) + 0.12 * (vn(x * 2.3, 5, 1) - 0.5) }); b.at(id);
    { const m = (s, y, d) => [-61.1 - s, y, PH.n - 0.05 - d]; b.at(m).rock(0, 2.5, yC - 0.1, yC + 1.22, -0.45, 0, { id: 0.35, fin: { all: 1.2, '+d': 0.1 }, amp: 0.05, wear: 0.05, step: 0.3, seed: 9 }); rh.at(m).add('trib', { O: [0.05, yC + 0.05, 0.03], T: [1, 0, 0], N: [0, 0, 1], u1: 2.4, hi: 1.08, step: 0.05 }); }
    // the slab with the two rams, standing in the court; the stair against the Hadish's platform with its carved side
    { const a = 0.35, q = Math.cos(a), k = Math.sin(a), m = (s, y, d) => [-36.5 - s * q - d * k, y, -26.6 + s * k - d * q]; b.at(m).rock(0, 1.75, yC - 0.1, yC + 1.18, -0.4, 0, { id: 0.7, fin: { all: 1.3, '+d': 0.1 }, amp: 0.06, wear: 0.06, step: 0.3, seed: 14 }); rh.at(m).add('trib', { O: [-2.25, yC + 0.05, 0.035], T: [1, 0, 0], N: [0, 0, 1], u0: 2.3, u1: 4.0, hi: 1.05, step: 0.05 }); }
    b.at(id); for (let i = 0; i < 9; i++) b.box(-29.75, -28.3, yC - 0.2, yC + (i + 1) * 0.165, -26.2 + i * 0.345, -26.2 + (i + 1) * 0.345 + (i === 8 ? 0.5 : 0), { id: r(), fin: 0.6, skip: '-y' });
    b.rock(-30.2, -29.78, yC - 0.1, yC + 1.05, -26.2, -23.6, { id: 0.6, fin: { all: 1, '-s': 0.1 }, amp: 0.05, wear: 0.05, step: 0.3, seed: 3 }); rh.at((s, y, d) => [-30.2 - d, y, -26.15 + s]).add('trib', { O: [0, yC + 0.05, 0.04], T: [1, 0, 0], N: [0, 0, 1], u1: 2.5, hi: 0.95, step: 0.05 });
    // the columns' slabs with their round tops, the rough lines of the walls, loose stones
    b.at(id); for (const [u, v] of PH.cols) { if (PH.lost.has(u + ',' + v) || (u > -40 && r() < 0.4) || (v < -10 && u > -45 && r() < 0.5)) continue; const y = yC + 0.03 + mound(u, v), k = 0.55 + r() * 0.2; b.rock(u - k, u + k, y - 0.1, y + 0.12 + r() * 0.08, v - k * (0.8 + r() * 0.4), v + k * (0.8 + r() * 0.4), { id: r(), fin: 0.9, amp: 0.08, wear: 0.06, step: 0.3, seed: u + v }); b.grid((s, t) => { const a = s * 6.2832, q = 0.4 * Math.min(1, t * 1.5); return [u + Math.cos(a) * q, y + 0.27 - (t > 0.67 ? (t - 0.67) * 0.35 : 0), v + Math.sin(a) * q]; }, 22, 3, [0, 1, 0], r(), 0.5); }
    for (const w of PH.walls.slice(3, 8)) { const y = yC + 0.02 + mound((w.r[0] + w.r[1]) / 2, (w.r[2] + w.r[3]) / 2); wallBase(b, w, (w.o || []).map(([c, x]) => [c - x / 2, c + x / 2]), y, r, { h: 0.24, lost: 0.5 }); }
    wallBase(b, PH.courtW, [[-43.4, -41.4]], yC, r, { h: 0.45, lost: 0.45 });
    for (let i = 0; i < 60; i++) { const u = -66 + r() * 36, v = -30 + r() * 45, k = 0.12 + r() * r() * 0.4, y = yC + (v > PH.n && u < -31.3 ? mound(u, v) : 0); if (Math.abs(v - PH.n) < 1.2) continue; b.rock(u - k, u + k, y - 0.06, y + k * (0.6 + r() * 0.5), v - k * 0.7, v + k * 0.7, { id: r(), fin: 1.2, amp: k * 0.3, wear: 0.03, step: k * 0.8, seed: i * 1.7 }); }
  }
  const m = T(b, stone({ fresh: C, seed: 6.2 }), 'hadish-h-stone'); hook(m, (q, s, cam) => { if (nearTo(cam, m, 100)) mats.forEach((a) => a.start()); });
  if (rh.i.length) g.add(new Mesh(rh.build(), stone({ fresh: C, seed: 6.2, relief: mats[0] }))); if (rt.i.length) g.add(new Mesh(rt.build(), stone({ fresh: C, seed: 6.2, relief: mats[1] })));
  const f = new Mesh(fl.build(), C ? ground('plaster', { foot: -50, top: 90, color: 0xe8dfd0 }) : soil()); f.name = 'hadish-h-ground'; hook(f); casts(f); g.add(f); site.userData.tris = b.tris + fl.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hadish-h', name: { fa: 'کاخ H', en: 'Palace H' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 46.5, d: 54.4, h: 9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return palaceH(ctx.era); }
