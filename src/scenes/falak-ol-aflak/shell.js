// The castle's outside: the eight battered round towers and the walls between them, at their true plan (plan.js), the
// faces rubble stone below and brick above, crowned without any overhang by round-headed merlons that stand straight on
// the edge of the roof. The great corner tower (8) stands on a wide stepped skirt and has a flat battered return on the
// side of the yard. Openings are pictures from an atlas, but the gate itself is a real opening (gate.js dresses it).
import { Vector3 } from 'three';
import { Geo } from './geo.js';
import { CELL } from './textures.js';
import { frame, panel, reveal } from './panel.js';
import { TOWERS, WALLS, OUTLINE, G0, H, S, polyDist } from './plan.js';

import { show, random } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/shell', name: { fa: 'برج‌ها و باروها', en: 'Towers and outer walls' },
  kind: 'building', place: 'falak-ol-aflak', made: 'code', size: { w: 98, d: 66, h: 19 },
  sources: ['NOTES.md#the-plan', 'NOTES.md#heights'], budget: { tris: 60000 },
};
const T = 4, TS = 2.2, TAU = Math.PI * 2, UP = new Vector3(0, 1, 0);
// the part of each tower's round that stands outside the walls (angles on the plan, degrees), how high its rubble goes,
// and its windows: [a point of the plan the window looks toward, height of its middle, width, height, atlas cell]
const FACE = {
  1: { a: [58, 244], stone: -8.0, win: [[[58, 287], 2.85, 1.15, 2.1, CELL.arch], [[45, 316], 2.6, 1.0, 1.9, CELL.arch], [[42, 342], -0.4, 1.0, 1.9, CELL.arch], [[107, 392], 2.4, 1.1, 2.0, CELL.arch]] },
  2: { a: [14, 206], stone: -7.6, win: [[[216, 500], 2.4, 1.1, 2.0, CELL.arch], [[276, 490], 2.4, 1.0, 1.8, CELL.arch], [[168, 412], 2.4, 1.1, 2.0, CELL.arch]] },
  3: { a: [-22, 200], stone: -5.2, win: [[[474, 545], 4.2, 0.9, 1.7, CELL.arch], [[497, 545], 4.2, 0.9, 1.7, CELL.arch]] },
  4: { a: [-68, 128], stone: -5.0, win: [[[745, 420], 4.0, 0.5, 1.3, CELL.slit]] },
  5: { a: [-118, 122], stone: -4.4, win: [[[722, 190], 4.2, 0.8, 1.5, CELL.arch], [[720, 282], 4.2, 0.8, 1.5, CELL.arch]] },
  6: { a: [166, 372], stone: -3.6, win: [[[588, 110], 3.4, 0.5, 1.3, CELL.slit]] },
  7: { a: [146, 372], stone: -2.6, win: [[[234, 5], 2.1, 0.42, 1.1, CELL.slit], [[252, 4], 2.1, 0.42, 1.1, CELL.slit], [[216, 12], 2.0, 0.42, 1.1, CELL.slit]] },
  8: { a: [66, 352], stone: -8.3, win: [] },
};
// the windows of the walls: [drawing point, height of the middle, width, height, cell]
const WALLWIN = {
  '7-6': [[338, 95, 3.9, 0.95, 2.0, CELL.arch], [364, 103, 3.9, 0.95, 2.0, CELL.arch], [406, 107, 4.0, 1.0, 2.6, CELL.arch], [425, 113, 4.0, 1.0, 2.6, CELL.arch], [476, 128, 4.0, 1.0, 2.0, CELL.arch], [494, 131, 4.0, 1.0, 2.0, CELL.arch], [540, 137, 4.0, 0.7, 1.7, CELL.arch], [548, 138, 4.0, 0.7, 1.7, CELL.arch], [557, 140, 4.0, 0.7, 1.7, CELL.arch]],
  '6-5': [[630, 163, 4.0, 0.9, 1.7, CELL.arch], [658, 175, 4.0, 0.9, 1.7, CELL.arch], [674, 183, 4.0, 0.7, 1.5, CELL.arch]],
  '4-3': [[656, 448, 4.0, 1, 1.9, CELL.arch], [629, 455, 4.0, 1, 1.9, CELL.arch], [598, 463, 4.0, 1, 1.9, CELL.arch], [549, 476, 4.0, 0.9, 1.7, CELL.arch]],
  '3-2': [[409, 493, 4.0, 1, 1.9, CELL.arch], [352, 475, 4.0, 0.9, 1.7, CELL.arch], [330, 468, 4.0, 0.9, 1.7, CELL.arch]],
  gate: [[71, 277, 1.6, 0.95, 2.0, CELL.arch]],
};
const STONE = { '8-7': -4.4, '7-6': -3.2, '6-5': -4, '5-4': -4.4, '4-3': -5, '3-2': -5.2, '2-1': -6.6, gate: -4.35, curtain: -4.2, '8-in': -4.3 };
export const GATE_HOLE = { w: 2.3, y: G0 + H.gate, h: 2.75, rise: 0.95 };
export const RETURN = [[5.05, 8.6], [5.35, 5.6], [2.95, -2.6], [2.4, -3.7]];   // the great tower's flat side, seen from the yard

export function make({ noise, rnd }) {
  const brick = new Geo(), stone = new Geo(), open = new Geo(), dark = new Geo(), solids = [];
  const tint = (k, y, foot, top) => { const a = 0.74 + 0.26 * Math.min(1, Math.max(0, (y - foot) / 2.2)), w = 0.92 + 0.16 * noise(k * 0.37 + 11, y * 0.13); return [a * w, a * w * 0.995, a * w * 0.985]; };
  const pad = 2 / 512, atlas = (c) => { const u = (c % 4) / 4 + pad, v = 1 - (Math.floor(c / 4) + 1) / 2 + pad, W = 0.25 - 2 * pad, Hh = 0.5 - 2 * pad; return [[u, v], [u + W, v], [u + W, v + Hh], [u, v + Hh]]; };
  function decal(x, z, nx, nz, y, w, h, cell) {
    open.setFrame(new Vector3(x + nx * 0.05, y, z + nz * 0.05), new Vector3(nz, 0, -nx), UP, new Vector3(nx, 0, nz));
    open.quad([-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], [0, 0, 1], atlas(cell), [1, 1, 1]);
  }
  // a merlon: a slab with a half-round head, its foot sunk in the wall
  function merlon(x, y, z, nx, nz, col) {
    const q = rnd(); if (q < 0.012) return;
    const w = 0.74 * (0.94 + rnd() * 0.12), d = 0.5, h = (q < 0.03 ? 0.7 : 1.15) * (0.97 + rnd() * 0.06), hw = w / 2, hb = h - hw, s = 0.86 + rnd() * 0.2;
    brick.setFrame(new Vector3(x, y, z), new Vector3(nz, 0, -nx), UP, new Vector3(nx, 0, nz));
    const uq = (a) => a.map((p) => [(p[0] + (Math.abs(p[2]) > 0.01 ? 0.3 : 0)) / T + x * 0.13, (y + p[1]) / T]), c = (k) => col.map((v) => v * k * s);
    const F = (a, b, e, f, n, k) => brick.quad(a, b, e, f, n, uq([a, b, e, f]), c(k));
    F([-hw, -0.05, 0], [hw, -0.05, 0], [hw, hb, 0], [-hw, hb, 0], [0, 0, 1], 1); F([hw, -0.05, -d], [-hw, -0.05, -d], [-hw, hb, -d], [hw, hb, -d], [0, 0, -1], 0.86);
    F([hw, -0.05, 0], [hw, -0.05, -d], [hw, hb, -d], [hw, hb, 0], [1, 0, 0], 0.8); F([-hw, -0.05, -d], [-hw, -0.05, 0], [-hw, hb, 0], [-hw, hb, -d], [-1, 0, 0], 0.8);
    const N = 6; for (let i = 0; i < N; i++) {
      const a0 = Math.PI * i / N, a1 = Math.PI * (i + 1) / N, p = [Math.cos(a0) * hw, hb + Math.sin(a0) * hw], r = [Math.cos(a1) * hw, hb + Math.sin(a1) * hw], m = (a0 + a1) / 2;
      F([p[0], p[1], 0], [p[0], p[1], -d], [r[0], r[1], -d], [r[0], r[1], 0], [Math.cos(m), Math.sin(m), 0], 1.05);
      F([0, hb, 0], [p[0], p[1], 0], [r[0], r[1], 0], [r[0], r[1], 0], [0, 0, 1], 1); F([0, hb, -d], [r[0], r[1], -d], [p[0], p[1], -d], [p[0], p[1], -d], [0, 0, -1], 0.86);
    }
  }
  function bracket(x, y, z, fx, fz, L = 1.5) {   // a steel arm out from the crown with a small lamp
    dark.setFrame(new Vector3(x, y, z), new Vector3(fz, 0, -fx), UP, new Vector3(fx, 0, fz)); const u = () => [0, 0], k = () => [0.1, 0.1, 0.1];
    dark.box(-0.03, 0.03, -0.03, 0.03, -0.3, L, 'flrbtd', u, k); dark.box(-0.13, 0.13, -0.1, 0.05, L - 0.02, L + 0.3, 'flrbtd', u, k);
  }

  // ------------------------------------------------------------ towers
  for (const t of TOWERS) {
    const [cx, cz] = S(...t.c), f = FACE[t.id], D = Math.PI / 180, N = Math.max(28, Math.round((f.a[1] - f.a[0]) * D * t.r0 / 0.55));
    // plan angle -> direction in the scene
    const dir = (a) => { const [x, z] = S(t.c[0] + Math.cos(a) * 70, t.c[1] + Math.sin(a) * 70), l = Math.hypot(x - cx, z - cz); return [(x - cx) / l, (z - cz) / l]; };
    const a0 = f.a[0] * D, a1 = f.a[1] * D, yT = G0 + t.top - 1.15, yF = G0 + t.foot;
    // the profile from the ground up: [height, radius]; the great tower steps in 8 m over its foot
    const prof = t.id === 8 ? [[yF - 4, 9.6], [G0 - 6.35, 8.95], [G0 - 6.3, 8.7], [G0 - 5.98, 8.66], [G0 - 5.95, 8.92], [G0 - 1.1, 8.3], [G0 - 0.98, 8.22], [G0 - 0.98, 6.25], [yT, t.r1]]
      : [[yF - 4, t.r0 + (t.r0 - t.r1) * 4 / (yT - yF)], [yT, t.r1]];
    const cuts = [...prof]; const rOf = (y) => { for (let i = 0; i < prof.length - 1; i++) if (y >= prof[i][0] && y <= prof[i + 1][0] && prof[i + 1][0] > prof[i][0]) return prof[i][1] + (prof[i + 1][1] - prof[i][1]) * (y - prof[i][0]) / (prof[i + 1][0] - prof[i][0]); return t.r1; };
    const ys = G0 + f.stone; cuts.push([ys, rOf(ys)]); cuts.sort((p, q) => p[0] - q[0] || q[1] - p[1]);
    const rough = (a, y) => 1 + 0.007 * (noise(a * t.r0 * 0.35 + t.id * 7, y * 0.32) - 0.5) * 2 + 0.003 * (noise(a * t.r0 * 1.3 + 3, y * 1.1) - 0.5) * 2;
    for (let i = 0; i < cuts.length - 1; i++) {
      const [y0, r0] = cuts[i], [y1, r1] = cuts[i + 1]; if (y1 - y0 < 1e-5 && Math.abs(r1 - r0) < 1e-5) continue;
      const flat = y1 - y0 < 0.02, G = (y0 + y1) / 2 < ys ? stone : brick, nv = flat ? 1 : Math.max(1, Math.ceil((y1 - y0) / 0.8)), ny = (r0 - r1), nl = Math.hypot(y1 - y0, r0 - r1), dk = r1 < r0 - 0.15 && y1 - y0 < 0.1 && !flat ? 0.5 : (y0 > G0 - 6.32 && y1 < G0 - 5.9 && t.id === 8) ? 0.38 : 1;
      G.grid(N, nv, (u, v) => {
        const a = a1 + (a0 - a1) * u, [dx, dz] = dir(a), y = y0 + (y1 - y0) * v, r = (r0 + (r1 - r0) * v) * rough(a, y), c = tint(t.id * 50 + a * 8, y, yF, yT).map((q) => q * dk);
        return { p: [cx + dx * r, y, cz + dz * r], n: [dx * (y1 - y0) / nl, ny / nl, dz * (y1 - y0) / nl], uv: flat ? [(cx + dx * r) / T, (cz + dz * r) / T] : [-a * (r0 + r1) / 2 / (G === stone ? TS : T), y / (G === stone ? TS : T)], c };
      });
    }
    solids.push({ kind: 'cyl', x: cx, z: cz, prof });
    const nM = Math.round((a1 - a0) * t.r1 / 1.14);
    for (let m = 0; m < nM; m++) { const a = a0 + (a1 - a0) * (m + 0.5) / nM, [dx, dz] = dir(a), x = cx + dx * t.r1, z = cz + dz * t.r1; if (polyDist(OUTLINE, x + dx * 1.2, z + dz * 1.2) < 1.2 - (t.r0 - t.r1) / 2 - 0.9) continue; merlon(x, yT, z, dx, dz, tint(t.id * 50 + a * 8, yT, yF, yT)); }
    for (const [p, h, w, hh, cell] of f.win) { const [wx, wz] = S(...p), l = Math.hypot(wx - cx, wz - cz), dx = (wx - cx) / l, dz = (wz - cz) / l, r = rOf(G0 + h - hh / 2) + 0.03; decal(cx + dx * r, cz + dz * r, dx, dz, G0 + h, w, hh, cell); }
    if (t.id === 7 || t.id === 5 || t.id === 3) { const [dx, dz] = dir(200 * D); bracket(cx + dx * t.r1, yT - 1.4, cz + dz * t.r1, dx, dz); }
  }
  // ------------------------------------------------------------ walls
  // the long line of a wall as samples with a smooth outward normal
  const line = (P) => {
    const n = P.length, seg = []; for (let i = 0; i < n - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seg.push([(P[i + 1][0] - P[i][0]) / l, (P[i + 1][1] - P[i][1]) / l, l]); }
    const mx = (P[0][0] + P[1][0]) / 2, mz = (P[0][1] + P[1][1]) / 2, sg = polyDist(OUTLINE, mx - seg[0][1] * 1.5, mz + seg[0][0] * 1.5) > 0 ? 1 : -1;
    return { seg, sg };
  };
  const walls = {};
  function wall(id, P, top, foot, stoneTo, { batter = 0, hole = null, merlons = true, skip = null } = {}) {
    const { seg, sg } = line(P), yT = G0 + top - 1.15, y0 = G0 + foot - 4, ys = G0 + stoneTo; let acc = 0; walls[id] = [];
    for (let i = 0; i < seg.length; i++) {
      const [rx, rz, L] = seg[i], a = P[i], b = P[i + 1], F = frame(a[0], a[1], b[0], b[1], sg); walls[id].push(F);
      const col = (u, y) => tint(id.length * 37 + acc + u * 0.9, y, G0 + foot, yT);
      if (batter) {   // a leaning face: a grid
        const nu = Math.ceil(L / 1), lean = Math.hypot(yT - y0, batter);
        for (const [G, ya, yb] of [[stone, y0, ys], [brick, ys, yT]]) { const nv = Math.ceil((yb - ya) / 0.8); G.grid(nu, nv, (u, v) => { const uu = sg > 0 ? u : 1 - u, y = ya + (yb - ya) * v, o = batter * (yT - y) / (yT - G0 - foot), x = a[0] + rx * L * uu + F.n[0] * o, z = a[1] + rz * L * uu + F.n[1] * o; return { p: [x, y, z], n: [F.n[0] * (yT - y0) / lean, batter / lean, F.n[1] * (yT - y0) / lean], uv: [(acc + L * uu) / (G === stone ? TS : T), y / (G === stone ? TS : T)], c: col(L * uu, y) }; }); }
      } else {
        const hs = hole && hole.seg === i ? [hole] : [];
        panel(stone, F, 0, L, y0, ys, hs.map((h) => ({ ...h })), col, TS, 0, 1.2, acc);
        panel(brick, F, 0, L, ys, yT, hs.map((h) => ({ ...h })), col, T, 0, 1.2, acc);
      }
      solids.push({ kind: 'box', F, L, y0, y1: yT, d: 2.6 });
      if (merlons) { const nM = Math.max(1, Math.round(L / 1.14)); for (let m = 0; m < nM; m++) { const s = (m + 0.5) * L / nM; merlon(a[0] + rx * s, yT, a[1] + rz * s, F.n[0], F.n[1], tint(id.length * 37 + s, yT, G0, yT)); } }
      acc += L;
    }
    for (const [qx, qy, h, w, hh, cell] of WALLWIN[id] || []) {
      const [x, z] = S(qx, qy); let best = null;
      for (let i = 0; i < seg.length; i++) { const F = walls[id][i], u = Math.max(0.4, Math.min(F.len - 0.4, (x - F.o[0]) * F.r[0] + (z - F.o[1]) * F.r[1])), px = F.o[0] + F.r[0] * u, pz = F.o[1] + F.r[1] * u, d = Math.hypot(px - x, pz - z); if (!best || d < best.d) best = { d, px, pz, F }; }
      decal(best.px, best.pz, best.F.n[0], best.F.n[1], G0 + h, w, hh, cell);
    }
  }
  for (const w of WALLS) {
    let P = w.p.map((q) => S(...q)); let o = {};
    if (w.id === 'gate') { P = [P[0], P[2]]; const L = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), g = S(103, 262.3), c = ((g[0] - P[0][0]) * (P[1][0] - P[0][0]) + (g[1] - P[0][1]) * (P[1][1] - P[0][1])) / L; o = { hole: { ...GATE_HOLE, c, seg: 0 } }; }
    if (w.id === '8-in') { P = [[2.4, -3.7], [5.05, 5.4], [5.0, 8.0]]; o = { batter: 1.5 }; }
    if (w.id === 'curtain') { P = [P[0], P[1], [2.4, -3.7]]; }
    wall(w.id, P, w.id === '8-in' ? 7.6 : w.top, w.foot, STONE[w.id], o);
  }
  bracket(5.2, G0 + 5.9, 5.8, 1, 0.2, 1.3);
  // the gate's reveal, through the thickness of the wall
  const gF = walls.gate[0], gc = (() => { const g = S(103, 262.3); return (g[0] - gF.o[0]) * gF.r[0] + (g[1] - gF.o[1]) * gF.r[1]; })();
  reveal(brick, gF, { ...GATE_HOLE, c: gc }, 1.2, [0.72, 0.7, 0.67]);

  // is a point inside the walls' mass? (for the baked shadows)
  function inside(x, y, z) {
    if (y > G0 + 7.8) return false;
    for (const s of solids) {
      if (s.kind === 'cyl') {
        const dx = x - s.x, dz = z - s.z, d2 = dx * dx + dz * dz; if (d2 > 100) continue; const p = s.prof; if (y > p[p.length - 1][0] + 0.5) continue;
        for (let i = 0; i < p.length - 1; i++) if (y >= p[i][0] && y <= p[i + 1][0] + (i === p.length - 2 ? 0.5 : 0)) { const r = p[i][1] + (p[i + 1][1] - p[i][1]) * Math.min(1, (y - p[i][0]) / (p[i + 1][0] - p[i][0] || 1)) - 0.12; if (d2 < r * r) return true; break; }
      } else { const dx = x - s.F.o[0], dz = z - s.F.o[1], f = dx * s.F.n[0] + dz * s.F.n[1]; if (f > -0.1 || f < -s.d || y > s.y1 + 0.5) continue; const u = dx * s.F.r[0] + dz * s.F.r[1]; if (u >= 0 && u <= s.L) return true; }
    }
    return false;
  }
  return { brick, stone, open, dark, inside, walls, gate: { F: gF, c: gc } };
}
// alone, for the part viewer
export function build() { return show(make({ noise: () => 0.5, rnd: random() })); }
