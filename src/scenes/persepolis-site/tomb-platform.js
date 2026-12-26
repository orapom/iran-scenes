// Before the tombs (part 9). North: the platform of four rough stone steps, 12.6 m high in all, on it a building of mud brick, thought to have served the rites of the dead; it keeps the terrace's own directions, not
// the tomb's. South: a like building with a way through it to the court. Today their footings, half a metre high under rounded caps of earth, lime and straw, among them the raised square of the
// northern one. As built: plastered walls 4.2 m high, flat roofs over the rooms, the ways open to the sky (heights and roofs A, low). Satellite (±1 m), photographs, the survey.
import { Mesh, MathUtils, Group } from 'three';
import { PLAT, BUILD, WAY } from './tomb-plan.js';
import { terraceGroup } from './frame.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { cells, shell, capped } from './treasury-mass.js';
import { ROCK } from './tomb-stone.js';
import { mudCap, plasterWhole } from './treasury-stone.js';
import { groundAt } from './tomb-land.js';
import { baseY } from './treasury-ground.js';
import { whole } from './slices.js';

const mix = MathUtils.lerp;
export const tombPlatform = whole(function* tombPlatform(era = 'today') {
  const C = era === 'complete', site = terraceGroup('tomb-platform'), b = new SB(), fl = new SB(), r = rnd(5.7), W = PLAT.walls, X = (x, z) => x + PLAT.lean * (z - PLAT.z);
  // ---- the four walls: courses of undressed blocks fitted one to the next; each turns back into the slope at its ends
  const wall = (P, foot, top) => { const seg = []; for (let i = 1; i < P.length; i++) seg.push([P[i - 1], P[i]]); for (const [[x0, z0], [x1, z1]] of seg) { const L = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / L, ez = (z1 - z0) / L, nx = -ez, nz = ex; b.at((s, y, d) => [x0 + ex * s + nx * d, y, z0 + ez * s + nz * d]);
      const lowest = (s) => Math.max(foot, groundAt(x0 + ex * s + nx * 0.7, z0 + ez * s + nz * 0.7, C) - 0.35); for (let y = foot, k = 0; y < top - 0.05; k++) { const h0 = Math.min(top - y, 0.55 + 0.35 * r()), h = top - y - h0 < 0.3 ? top - y : h0; for (let s = -0.15 * (k % 2); s < L;) { const l = Math.min(L - s + 0.1, 0.4 + r() * r() * (C ? 1.9 : 1.25)), h9 = h * (C ? 1 : 0.86 + 0.26 * r()), y1 = Math.min(top, y + h9), two = !C && l > 0.5 && r() < 0.22; if (y1 > lowest(s + l / 2)) { for (const [p0, p1] of two ? [[y - 0.03, y + h9 * 0.52], [y + h9 * 0.53, y1]] : [[y - (C ? -0.004 : 0.05 * r()), y1]]) if (C || y1 < top - 0.02 || r() > 0.05) b.rock(s + 0.008, s + l - 0.008, p0, p1, -0.75, 0.02 + 0.16 * r() * (C ? 0.2 : 1), { id: r(), fin: C ? 0.85 : 1.05, amp: C ? 0.035 : 0.12, wear: C ? 0.02 : 0.06, step: C ? 0.45 : 0.36, seed: s * 1.7 + y * 3, skip: '-y -d' }); } s += l; } y += h; } } b.at((s, y, d) => [s, y, d]); };
  for (const [i, [x, z0, z1, top]] of W.entries()) { yield; const foot = i ? W[i - 1][3] - 0.35 : PLAT.foot - 0.5, back = i < 3 ? W[i + 1][0] : x, e = 9 + (3 - i) * 4.5; void back; wall([[X(x, z0) + e, z0 - e * 0.02], [X(x, z0), z0], [X(x, z1), z1], [X(x, z1) + e + 6, z1 - e * 0.04]], foot, top + 0.02); }
  // ---- the treads between them and the top: earth and chips
  W.forEach(([x, z0, z1, top], i) => { const xe = i < 3 ? W[i + 1][0] + 0.5 : PLAT.east, za = i < 3 ? z0 : z0, zb = z1; fl.grid((s, t) => { const z = mix(za + 0.2, zb - 0.2, t), px = mix(X(x, z) + 0.3, i < 3 ? X(xe, z) : xe, s); return [px, top - 0.03 + (C ? 0 : 0.09 * (vn(px * 0.6, z * 0.6, i) - 0.5)), z]; }, i < 3 ? 4 : 22, 40, [0, 1, 0], 0.5, 1); if (i < 3) for (const q of [0, 1]) fl.grid((s, t) => { const p0 = q ? z1 : z0, z = mix(q ? W[i + 1][2] : z0 + 0.1, q ? z1 - 0.1 : W[i + 1][1], t), px = mix(X(x, z) + 0.3, X(x, p0) + 9 + (3 - i) * 4.5, s); return [px, top - 0.02, z]; }, 14, 2, [0, 1, 0], 0.5, 1); });
  yield;
  const N = ROCK.N, st = new Mesh(b.build(), N.stone({ fresh: C, seed: 7.7, look: { kind: 'quarry', rubble: true, runs: 0.25, dark: 0.6, joints: 0, veins: 0, tone: 0 }, tint: C ? undefined : [1, 1, 1] })), f = new Mesh(fl.build(), C ? N.ground('plaster', { foot: -50, top: 90, color: 0xcdbb9c }) : N.ground('mud')); if (C) st.material.color.multiplyScalar(0.62); st.name = 'tomb-platform-walls'; f.name = 'tomb-platform-floor'; N.casts(st); N.hook(st); N.hook(f); site.add(st, f);
  // ---- the two buildings
  const floors = [f], solids = [st];
  yield;
  for (const id of ['N', 'S']) { const B = BUILD[id], g = new Group(), w = new SB(), pv = new SB(), [x0, x1, z0, z1] = B.box, R = ROCK[id], Hh = 4.2; g.position.set(B.at[0], B.y, B.at[1]); g.rotation.y = B.turn; site.add(g);
    const open = [...B.rooms, ...B.doors], k = cells([{ r: [x0, x1, z0, z1], y0: 0, y1: 1 }], open.map((q) => ({ r: q, y0: -1, y1: 2 })), { tol: 0.04 });
    if (C) { const roofed = (q) => Math.min(q[1] - q[0], q[3] - q[2]) > 2.4 && (q[1] - q[0]) * (q[3] - q[2]) < 62 && !(id === 'S' && q[0] === 0), q = cells([{ r: [x0, x1, z0, z1], y0: -0.3, y1: Hh }], [...B.rooms.map((v) => (roofed(v) ? { r: v, y0: -1, y1: 3.3 } : { r: v, y0: -1, y1: 9 })), ...B.doors.map((v) => ({ r: v, y0: -1, y1: 2.35 }))], { tol: 0.04 }); shell(w, q); }
    else { capped(w, k, { h: 0.42, rise: 0.3, half: 0.5, seed: B.at[0], step: 0.8 }); if (B.podium) { const [a, c, d, e] = B.podium; w.box(a, c, -0.1, 0.62, d, e, { fin: 0 }); } }
    if (C && B.podium) { const [a, c, d, e] = B.podium; w.box(a, c, -0.1, 0.62, d, e, { fin: 0 }); }
    pv.grid((s, t) => { const x = mix(x0 - 1.2, x1 + 1.2, s), z = mix(z0 - 1.2, z1 + 1.2, t); return [x, 0.0 + (C ? 0 : 0.05 * (vn(x * 0.8, z * 0.8, 3) - 0.5)), z]; }, 14, 26, [0, 1, 0], 0.5, 0);
    const m = new Mesh(w.build(), C ? plasterWhole() : mudCap()), p = new Mesh(pv.build(), C ? R.ground('plaster', { foot: -50, top: 90, color: 0xc9b79a }) : R.ground('mud')); m.name = `tomb-${id}-building`; p.name = `tomb-${id}-building-floor`; R.casts(m); R.hook(m); R.hook(p); g.add(m, p); floors.push(p); solids.push(m); }
  // ---- the steps up from the street
  { const w = new SB(), [ax, az] = WAY.a, [bx, bz] = WAY.b, L = Math.hypot(bx - ax, bz - az), y0 = baseY(ax, az), y1 = baseY(265.6, 204) + 0.12, T = L / WAY.n; w.at((s, y, d) => [ax + (bx - ax) * s / L, y, az + (bz - az) * s / L + d]); for (let i = 0; i < WAY.n; i++) { const e = C ? 0 : 0.02 * (r() - 0.5); w.box(i * T, i === WAY.n - 1 ? (i + 4) * T : (i + 1) * T + 0.02, y0 - 0.5, y0 + (y1 - y0) * (i + 1) / WAY.n + e, -WAY.w / 2 + e, WAY.w / 2 - e, { id: r(), fin: C ? 0.3 : 0.9, skip: '-y' }); }
    const o = new Mesh(w.build(), N.stone({ fresh: C, seed: 3.3, runs: 0.1, joints: 0, tint: C ? undefined : [1.02, 0.97, 0.86] })); o.name = 'tomb-way'; site.add(o); site.userData.way = o; }
  yield;
  site.userData.floor = floors; site.userData.solid = solids; site.userData.tris = b.tris; return site;
});
export const meta = {
  id: 'persepolis-site/tomb-platform', name: { fa: 'سکوی پله‌پله و بناهای خشتی', en: 'The stepped platform and the mud-brick buildings' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 60, d: 390, h: 17 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 180000 },
};
export function build(ctx = {}) { return tombPlatform(ctx.era); }
