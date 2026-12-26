// The rock-cut face of a finished tomb (part 9): the palace front below, its four engaged columns under double bulls, the entablature with its lions, the deep ledge; the upper register with the throne
// and the king before the fire, framed and set back between two great masses of rock; and the walls of the cut in the mountain. Measured from the survey's drawings (figs 32, 36, 38). One geometry for
// both states: today's lacks what is lost (columns broken off on the southern tomb, corners, blocks set in by restorers), as built it is whole and smooth.
import { whole } from './slices.js';
import { Mesh, Float32BufferAttribute, MathUtils } from 'three';
import { TOMB, COLS, ENT, Y1, REG, DOOR, tombGroup, fromTomb, cut } from './tomb-plan.js';
import { SB, vn, rnd } from './tachara-geo.js';
import { groundAt } from './tomb-land.js';
import { tombAtlas, TombPanel } from './tomb-atlas.js';
import { ROCK, nearTomb } from './tomb-stone.js';
import { sculpt } from './gate-sculpt.js';
import { bullUnit, UNIT_BOUNDS } from './apadana-capital.js';

const ss = MathUtils.smoothstep, mix = MathUtils.lerp, PI = Math.PI;
// what still stands of each column today: spans of height
const STAND = { N: [[[0, 9]], [[0, 9]], [[0, 9]], [[0, 9]]], S: [[[0, 2.15], [4.85, 9]], [[0, 9]], [[0, 9]], [[0, 0.75], [3.5, 9]]] };
// the rock's top at (u, w), over the portico's floor
export const topAt = (id, u, w, C) => { const [x, , z] = fromTomb(id, u, 0, w); return groundAt(x, z, C) - TOMB[id].y0; };
export const tombFace = whole(function* tombFace(id = 'N', era = 'today') {
  const C = era === 'complete', T = TOMB[id], R = ROCK[id], { site, g } = tombGroup(id, `tomb-face-${id}`), atlas = tombAtlas(id, era), b = new SB(), k = new SB(), rp = new TombPanel(), r = rnd(id === 'N' ? 3.1 : 6.7), hw = T.W / 2 - T.anta, D = T.depth, F = REG.face, fin = C ? 0 : 0.12;
  // a dressed face that swells and dips a little: today more
  const wv = (a, c, e = 0) => (C ? 0.004 : 0.018) * (vn(a * 0.9 + e, c * 0.9, 3) - 0.5) + (C ? 0 : 0.01 * (vn(a * 3.1, c * 3.1 + e, 6) - 0.5));
  const face = (u0, u1, y0, y1, w, q = 0.6, f = fin, e = 0) => b.grid((s, t) => { const u = mix(u0, u1, s), y = mix(y0, y1, t), ed = Math.min(1, Math.min(s, 1 - s, t, 1 - t) * 40); return [u, y, w + wv(u, y, e) * ed]; }, Math.max(1, Math.ceil((u1 - u0) / q)), Math.max(1, Math.ceil((y1 - y0) / q)), [0, 0, 1], 0.42, f);
  yield;
  // ---------------------------------------------------------------- the portico: back wall round the doorway, ceiling, side walls and their guards, the antae
  const dw = DOOR.frameW / 2, dh = DOOR.frameH + DOOR.cornice; face(-hw, -dw + 0.02, 0, ENT.y + 0.05, 0); face(dw - 0.02, hw, 0, ENT.y + 0.05, 0); face(-dw + 0.02, dw - 0.02, dh - 0.05, ENT.y + 0.05, 0);
  b.q([-hw, ENT.y, -0.02], [hw, ENT.y, -0.02], [hw, ENT.y, ENT.out[0]], [-hw, ENT.y, ENT.out[0]], [0, -1, 0], 0.4, fin);
  for (const s of [-1, 1]) {
    // each side wall: the carved sheet in the middle, plain margins
    const m0 = 0.2, pw = 0.98; rp.add('slo', { O: [s * hw, 0.04, m0 + pw], T: [0, 0, -1], N: [-s, 0, 0], step: 0.05, id: 0.4 });
    b.q([s * hw, 0, 0], [s * hw, 0, m0], [s * hw, 7.7, m0], [s * hw, 7.7, 0], [-s, 0, 0], 0.4, fin); b.q([s * hw, 0, m0 + pw], [s * hw, 0, D], [s * hw, 7.7, D], [s * hw, 7.7, m0 + pw], [-s, 0, 0], 0.4, fin); b.q([s * hw, 6.08, m0], [s * hw, 6.08, m0 + pw], [s * hw, 7.7, m0 + pw], [s * hw, 7.7, m0], [-s, 0, 0], 0.4, fin); b.q([s * hw, -0.05, m0], [s * hw, -0.05, m0 + pw], [s * hw, 0.05, m0 + pw], [s * hw, 0.05, m0], [-s, 0, 0], 0.4, fin);
    // the anta's front; today its edges bitten, the northern tomb's left one and the southern's foot mended with smooth new slabs
    const a0 = hw, a1 = hw + T.anta + 0.5, bite = (y) => (C ? 0 : 0.16 * Math.max(0, vn(y * 0.8, s * 3 + T.cx, 2) - 0.5) + 0.05 * vn(y * 2.6, s, 4)); b.grid((p, t) => { const y = Y1 * t, u = mix(a0 + bite(y), a1, p); return [s * u, y, D - (p === 0 && !C ? 0.05 : 0) + wv(u, y, s)]; }, 5, 26, [0, 0, 1], 0.45, C ? 0 : 0.2);
    b.q([s * (hw - 0.01), -0.05, D - 0.07], [s * (hw + 0.6), -0.05, D - 0.07], [s * (hw + 0.6), Y1 + 0.3, D - 0.07], [s * (hw - 0.01), Y1 + 0.3, D - 0.07], [0, 0, 1], 0.45, C ? 0 : 0.8); b.q([s * (hw - 0.01), ENT.y + 0.8, D - 0.02], [s * (a1 + 0.3), ENT.y + 0.8, D - 0.02], [s * (a1 + 0.3), Y1 + 0.35, D - 0.02], [s * (hw - 0.01), Y1 + 0.35, D - 0.02], [0, 0, 1], 0.45, C ? 0 : 0.5);
    if (!C) { const L = id === 'N' ? (s < 0 ? [[0.02, 1.62], [1.64, 2.5], [2.52, 3.55], [3.57, 4.5]] : [[0.02, 2.2], [2.22, 3.6]]) : s < 0 ? [[0.02, 1.5], [1.52, 3.4]] : [[0.02, 2.4]]; for (const [y0, y1] of L) b.box(s > 0 ? a0 - 0.01 : -a0 - T.anta * (0.8 + 0.2 * r()), s > 0 ? a0 + T.anta * (0.75 + 0.25 * r()) : -a0 + 0.01, y0, y1, D - 0.15, D + 0.02 + 0.012 * r(), { id: r(), fin: 0 }); }
  }
  yield;
  // ---------------------------------------------------------------- the entablature: three beams, the dentils, a band, the lions' band, the fillet; each a little farther out
  { let y = ENT.y; const L = hw + 0.004; ENT.h.forEach((h, i) => { const o = ENT.out[i], dent = i === 3, back = dent ? ENT.out[2] + 0.002 : o;
      if (i === 5) { b.q([-L, y, o - 0.004], [L, y, o - 0.004], [L, y + h, o - 0.004], [-L, y + h, o - 0.004], [0, 0, 1], 0.5, fin); } else b.grid((s, t) => { const u = mix(-L, L, s), chip = C || dent || t > 0.01 ? 0 : 0.03 * Math.max(0, vn(u * 1.3, i * 3 + T.cz, 5) - 0.55) + 0.02 * Math.max(0, vn(u * 5, i, 2) - 0.6); return [u, y + (t === 0 ? chip : h * t), back - (t === 0 ? chip : 0)]; }, C ? 24 : 120, 1, [0, 0, 1], 0.36 + i * 0.05, fin);
      if (i) b.q([-L, y, ENT.out[i === 4 ? 2 : i - 1] - 0.03], [L, y, ENT.out[i === 4 ? 2 : i - 1] - 0.03], [L, y, back], [-L, y, back], [0, -1, 0], 0.4, fin);
      if (dent) { const p = ENT.dent[0] + ENT.dent[1], n = Math.floor(2 * L / p); for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) * p, lost = !C && vn(j * 1.7, T.cx, 3) > (id === 'S' ? 0.83 : 0.94), e = C ? 0 : 0.02 * r(); if (!lost) b.box(u - ENT.dent[0] / 2, u + ENT.dent[0] / 2, y + e, y + h, back - 0.01, o - (C ? 0 : 0.012 * r()), { id: r(), fin, skip: '-d +y' }); } }
      y += h; });
    b.grid((s, t) => { const u = mix(-hw - 0.004, hw + 0.004, s), chip = C ? 0 : 0.05 * Math.max(0, vn(u * 1.1, 4, T.cx) - 0.5); return [u, Y1 - (t === 1 ? chip : 0), mix(F - 0.05, ENT.out[6] - (t === 1 ? chip : 0), t)]; }, C ? 20 : 90, 3, [0, 1, 0], 0.55, C ? 0 : 0.35); b.q([-hw, Y1 - 0.06, ENT.out[6] - 0.001], [hw, Y1 - 0.06, ENT.out[6] - 0.001], [hw, Y1 - 0.02, ENT.out[6] - 0.001], [-hw, Y1 - 0.02, ENT.out[6] - 0.001], [0, 0, 1], 0.5, fin);
    // two files of nine lions, facing the middle; between them on the northern tomb the palmette
    const yl = ENT.y + ENT.h.slice(0, 5).reduce((a, c) => a + c, 0) + 0.002, wl = ENT.out[5], c0 = T.palmette ? 0.2 : 0.06, p = (hw - c0 - 0.02) / 9; for (let i = 0; i < 9; i++) { const u = c0 + p * i; const d = (0.96 - p) / 2; rp.add('lion', { O: [-u - p, yl, wl], T: [1, 0, 0], N: [0, 0, 1], u1: p, uOff: d, step: 0.05, id: 0.5 }); rp.add('lion', { O: [u + p, yl, wl], T: [-1, 0, 0], N: [0, 0, 1], u1: p, uOff: d, step: 0.05, id: 0.5 }); }
    if (T.palmette) rp.add('pal', { O: [-0.21, yl, wl], T: [1, 0, 0], N: [0, 0, 1], step: 0.05, id: 0.5 }); }
  yield;
  // ---------------------------------------------------------------- the columns
  COLS.forEach((u, i) => { const sp = C ? [[0, 9]] : STAND[id][i], on = (y) => sp.some(([a, c]) => y >= a && y < c), wc = T.colOut, H = T.colH - 0.95, n = 20, sm = id === 'N' ? 1.1 : 1.0, P = [[0.0, 0.2, 0.405 * sm], [0.2, 0.36, 0.33 * sm]];
    if (on(0.1)) { for (const [y0, y1, q] of P) b.box(u - q, u + q, y0 - 0.02, y1, -0.02, wc + q * 0.98, { id: 0.3 + i * 0.1, fin: C ? 0 : 0.3, skip: '-y -d' }); b.grid((s, t) => { const a = PI * s, e = PI * t, q = (0.255 + 0.085 * Math.sin(e)) * sm; return [u + Math.cos(a) * q, 0.36 + 0.145 * (1 - Math.cos(e)) / 2, wc + Math.sin(a) * q]; }, n, 6, [0, 0, 1], 0.4, C ? 0 : 0.2); b.grid((s, t) => { const a = PI * s, q = (0.268 - 0.008 * t) * sm; return [u + Math.cos(a) * q, 0.5 + 0.035 * t, wc + Math.sin(a) * q]; }, n, 1, [0, 0, 1], 0.4, 0); }
    const rad = (y) => mix(0.243, 0.192, (y - 0.53) / (H - 0.53)) * sm + 0.03 * ss(y, 0.66, 0.53) + 0.012 * ss(y, H - 0.1, H);
    for (const [a, c] of sp) { const y0 = Math.max(0.53, a), y1 = Math.min(H, c); if (y1 - y0 < 0.1) continue; const rag = (e, s) => (e > 0.53 && e < H ? 0.22 * (vn(s * 4, e * 3, i) - 0.5) : 0), m = Math.ceil((y1 - y0) / 0.6); b.grid((s, t) => { const an = PI * s, y = mix(y0 + rag(y0, s), y1 + rag(y1, s), t), q = rad(y) - (C ? 0 : 0.012 * Math.max(0, vn(s * 5 + i, y * 2.2, 3) - 0.6)); return [u + Math.cos(an) * q, y, wc + Math.sin(an) * q]; }, n, m, [0, 0, 1], 0.35 + i * 0.12, C ? 0 : 0.06);
      for (const e of [y0, y1]) if (e > 0.54 && e < H - 0.01) b.grid((s, t) => { const an = PI * s, q = rad(e) * (0.02 + 0.98 * t); return [u + Math.cos(an) * q, e + rag(e, s) * t, wc + Math.sin(an) * q]; }, n, 2, [0, e === y1 ? 1 : -1, 0], 0.5, 1.6); }
    // the beam's end on the bulls' saddle, in two steps
    b.box(u - 0.225, u + 0.225, ENT.y - 0.5, ENT.y - 0.23, 0, ENT.out[0] - 0.06, { id: 0.6, fin, skip: '-d' }); b.box(u - 0.26, u + 0.26, ENT.y - 0.23, ENT.y + 0.01, 0, ENT.out[0] - 0.02, { id: 0.55, fin, skip: '-d' });
  });
  yield;
  // ---------------------------------------------------------------- the upper register, sheet by sheet: the wall, the rails standing before it, the frame
  { const Y = Y1, B = REG.w / 2, st = REG.strip, i0 = -B + st, i1 = B - st, [a0, a1] = REG.rail1, [b0, b1] = REG.rail2, E = 3.985, sheet = (u0, u1, y0, y1, out, step = 0.05) => rp.add('top', { O: [-B, Y, F + out], T: [1, 0, 0], N: [0, 0, 1], u0: u0 + B, u1: u1 + B, lo: y0, hi: y1, step, id: 0.45 });
    sheet(i0, i1, 0, b0, 0, 0.042); sheet(i0, i1, b1, a0, 0, 0.042); sheet(i0, i1, a1, REG.h - 0.52, 0, 0.06); for (const [y0, y1] of [[b0, b1], [a0, a1]]) { sheet(i0, -E, y0, y1, 0); sheet(E, i1, y0, y1, 0); }
    b.q([-B - 0.2, Y - 0.05, F - 0.03], [B + 0.2, Y - 0.05, F - 0.03], [B + 0.2, Y + REG.h + 0.1, F - 0.03], [-B - 0.2, Y + REG.h + 0.1, F - 0.03], [0, 0, 1], 0.45, 0.6); for (const s of [-1, 1]) b.q([s * (B + 0.015), Y, F - 0.03], [s * (B + 0.015), Y, REG.out], [s * (B + 0.015), Y + 6.2, REG.out], [s * (B + 0.015), Y + 6.2, F - 0.03], [-s, 0, 0], 0.45, 0.6);   // behind the carved sheets, where they do not quite meet
    const lip = (y0, y1, o) => { sheet(-E, E, y0, y1, o, 0.04); for (const [y, n] of [[y0, -1], [y1, 1]]) b.q([-E, Y + y, F - 0.02], [E, Y + y, F - 0.02], [E, Y + y, F + o + 0.005], [-E, Y + y, F + o + 0.005], [0, n, 0], 0.5, C ? 0 : 0.5); for (const s of [-1, 1]) b.q([s * E, Y + y0, F - 0.02], [s * E, Y + y1, F - 0.02], [s * E, Y + y1, F + o], [s * E, Y + y0, F + o], [s, 0, 0], 0.5, fin); }; lip(b0, b1, 0.075); lip(a0, a1, 0.2);
    const f = REG.frame; sheet(-B, i0, 0, REG.h, f); sheet(i1, B, 0, REG.h, f); sheet(i0, i1, REG.h - 0.52, REG.h, f); for (const s of [-1, 1]) b.q([s * i1, Y, F - 0.02], [s * i1, Y + REG.h - 0.52, F - 0.02], [s * i1, Y + REG.h - 0.52, F + f], [s * i1, Y, F + f], [-s, 0, 0], 0.5, fin); b.q([i0, Y + REG.h - 0.52, F - 0.02], [i1, Y + REG.h - 0.52, F - 0.02], [i1, Y + REG.h - 0.52, F + f], [i0, Y + REG.h - 0.52, F + f], [0, -1, 0], 0.5, fin);
    // the recess' ceiling and side walls: the guards on the left, the mourners on the right
    k.grid((s, t) => { const u = mix(-B - 0.1, B + 0.1, s), w = mix(F, REG.out + 0.1, t); return [u, Y + REG.h + (C ? 0 : 0.05 * vn(u * 0.7, w, 2)), w]; }, 14, 3, [0, -1, 0], 0.5, 1);
    for (const s of [-1, 1]) { const w0 = REG.out + 0.02, wK = w0 - (C ? 0.012 : 0.06); k.q([s * (B - 0.13), Y, wK], [s * (B + 0.15), Y, wK], [s * (B + 0.15), Y + REG.h + 0.1, wK], [s * (B - 0.13), Y + REG.h + 0.1, wK], [0, 0, 1], 0.45, C ? 0.55 : 1); rp.add(s < 0 ? 'sgu' : 'smu', { O: [s * B, Y, w0], T: [0, 0, -1], N: [-s, 0, 0], step: 0.05, id: 0.45 }); k.grid((p, t) => [s * (B + 0.004), Y + mix(5.98, REG.h + 0.1, t), mix(F, w0, p)], 3, 5, [-s, 0, 0], 0.4, C ? 0.2 : 0.7); }
    legs(b, C, r); }
  yield;
  // ---------------------------------------------------------------- the two great masses beside the register, the slab over it: dressed with the pick, their feet and tops broken
  // the rock's top edge, laid back over the slope a little way, so that no gap shows between the wall's fine line and the slope's coarser mesh
  const skirt = (E, du, dw, n) => k.grid((p, t) => { const [u, w] = E(p), a = u + du * t * (C ? 0.8 : 1.3), c = w + dw * t * (C ? 0.8 : 1.3); return [a, topAt(id, a, c, C) + (C ? 0.02 : 0.035) - 0.14 * t * t, c]; }, n, 4, [0, 1, 0], 0.5, 1);
  { const w0 = REG.out, B = REG.w / 2, rock = (u, y, s) => (C ? 0.03 : 0.42) * (vn(u * 0.35 + s, y * 0.3, 4) - 0.5) + (C ? 0.008 : 0.12) * (vn(u * 1.1, y * 1.0 + s, 7) - 0.5) + (C ? 0 : 0.05 * (vn(u * 2.9, y * 3.4, s) - 0.5));
    if (C) for (const s of [-1, 1]) { const e = Math.abs(cut(id, w0)[s < 0 ? 0 : 1]) + 0.25, foot = () => Y1 + 0.02;
      k.grid((p, t) => { const u = mix(B, e, p), top = topAt(id, s * u, w0 + 0.05, C) + 0.03, y = mix(foot(u), top, t); return [s * u, y, w0 + rock(u, y, s * 5) * Math.min(1, p * 14 + 0.25)]; }, 11, 20, [0, 0, 1], 0.5, 0.55);
      k.grid((p, t) => { const u = mix(B - 0.05, e, p), w = mix(ENT.out[6] - 0.3, w0 + rock(u, foot(u), s * 5), t); return [s * u, foot(u) + 0.12 * (1 - t), w]; }, 11, 3, [0, -1, 0], 0.45, 1); }
    else for (const s of [-1, 1]) mass(k, id, s, rock);
    k.grid((p, t) => { const u = mix(-B - 0.12, B + 0.12, p), lip = C ? 0 : 0.16 * Math.max(0, vn(u * 0.9, 4, 2) - 0.45) + 0.05 * vn(u * 3.1, 2, 2), y0 = Y1 + REG.h - 0.02 + (C ? 0 : lip), top = topAt(id, u, w0 + 0.05, C) + 0.03; return [u, mix(y0, Math.max(top, y0 + 0.1), t), w0 + 0.04 + rock(u, 16 + t, 2) * (C ? 1.2 : 0.45) + (C ? 0 : 0.06 - lip * (1 - t) * 0.8)]; }, C ? 20 : 48, C ? 4 : 6, [0, 0, 1], 0.55, C ? 0.55 : 1);
    { const e = cut(id, w0); skirt((p) => [mix(e[0] - 0.3, e[1] + 0.3, p), w0 + 0.05], 0, -1, 60); }
    // ---------------------------------------------------------------- the cut's side walls, their tops in the slope. Today the rock breaks in great rounded blocks, on the southern tomb much more
    const end = T.trench, bot = Math.min(T.court, 0) - 2.2; for (const s of [-1, 1]) { const q = s < 0 ? 0 : 1, wild = C ? 0 : id === 'S' ? 1.15 : 0.32, wr = (w, y) => wild * ss(w, 3, 9) * facets(w * 0.3 + s * 7, y * 0.38 + T.cx) + (C ? 0.05 : 0.34) * (vn(w * 0.22 + s * 9, y * 0.2, T.cx) - 0.5) + (C ? 0.02 : 0.15) * (vn(w * 0.8, y * 0.9 + s, 3) - 0.5) + (C ? 0 : 0.06 * (vn(w * 2.2, y * 2.6, s) - 0.5)), n = Math.ceil((end - D) / (C ? 0.75 : 0.4));
      k.grid((p, t) => { const w = mix(D - 0.1, end, p), u = cut(id, w)[q], top = topAt(id, u, Math.max(w, w0 + 0.05), C) + 0.02, y = mix(bot, Math.max(bot + 0.3, top), t), h = Math.min(1, (1 - t) * 6); return [u + s * (wr(w, y) * h * Math.min(1, (w - D + 0.15) * 2) - 0.0 + 0.015 * Math.max(0, y) * h), y, w]; }, n, C ? 24 : 52, [-s, 0, 0], 0.5, C ? 0.6 : 1); skirt((p) => { const w = mix(w0, end + 0.3, p); return [cut(id, w)[q], w]; }, s, 0, n); }
  }
  yield;
  // ---------------------------------------------------------------- meshes
  const cutStone = C ? null : R.stone({ seed: 2.3 + T.cx * 0.01, look: id === 'S' ? { kind: 'cut', runs: 0.8, dark: 0.75, joints: 0.27, veins: 0.13, cells: [0.24, 0.34], tone: 0.25 } : { kind: 'cut', runs: 1, dark: 1, joints: 0.16, veins: 0.06, cells: [0.15, 0.2], tone: 0.1 } }), M = (geo, m, name) => { const o = new Mesh(geo, m); o.name = name; R.casts(o); R.hook(o); g.add(o); return o; }, stone = R.stone({ fresh: C, seed: 2.3 + T.cx * 0.01, look: 'front' });
  yield; const m1 = M(b.build(), stone, `tomb-${id}-front`), m2 = M(k.build(), cutStone || stone, `tomb-${id}-cut`), rel = M(rp.build(), R.stone({ fresh: C, seed: 2.3 + T.cx * 0.01, relief: atlas }), `tomb-${id}-carving`); R.hook(rel, (q, s, cam) => { if (!atlas.started && nearTomb(cam, id, 120)) atlas.start(); });
  R.hook(m1, (q, s, cam) => { if (!atlas.started && nearTomb(cam, id, 120)) atlas.start(); }); void m2;
  site.userData.atlas = atlas; site.userData.tris = b.tris + k.tris;
  site.userData.ready = sculpt({ prims: bullUnit(), cell: 0.07, bounds: UNIT_BOUNDS, noise: 0 }).then((geo) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { s[i * 2] = 0.45; s[i * 2 + 1] = C ? 0 : 0.15; } geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); const kx = 0.52, ky = 0.44; for (const u of COLS) { const o = M(geo, stone, 'tomb-bulls'); o.position.set(u, T.colH - 0.95 - 0.01, T.colOut); o.scale.set(kx, ky, kx); o.userData.noCollide = true; } });
  return site;
});
// rounded blocks: great cells, each with its own set-back and lean, running into one another over a hand's breadth or two; about -0.6..0.6
function facets(x, y) { const i = Math.floor(x), j = Math.floor(y); let S = 0, W = 0; for (let b = -1; b <= 2; b++) for (let a = -1; a <= 2; a++) { const I = i + a, J = j + b, h = (n) => vn(I * 7.13 + n * 3.7 + 0.5, J * 5.31 + n * 9.1 + 0.5, n + 0.5), dx = x - I - h(1), dy = y - J - h(2), k = Math.exp(-14 * (dx * dx + dy * dy)) + 1e-9; S += k * (1.3 * (h(3) - 0.5) + 0.9 * (h(4) - 0.5) * dx + 1.1 * (h(5) - 0.5) * dy); W += k; } return S / W; }
// one of the two great masses over the front as it is today (photographs of both tombs): swelling faces, the inner corner chipped, the foot broken off unevenly higher than the fillet, bitten back in bays, the raw
// rock showing in the bites and on the underside; hollows where slabs have flaked away; loose slabs along the top. The rock behind the broken foot is a wall of its own, so no light comes through
const HOLLOW = { 'N-1': [[8.9, 14.6, 1.1, 1.5, 0.34], [6.4, 15.3, 0.9, 0.8, 0.42], [7.4, 9.3, 0.9, 0.6, 0.2]], N1: [[9.4, 13.2, 0.9, 1.9, 0.3], [6.5, 9.6, 0.8, 0.9, 0.22], [8.2, 16.0, 1.2, 0.6, 0.3]], 'S-1': [[8.8, 10.4, 1.3, 1.0, 0.4], [6.6, 14.2, 0.9, 1.4, 0.3]], S1: [[7.6, 12.4, 1.4, 1.2, 0.3], [9.6, 9.2, 0.9, 0.9, 0.42], [6.2, 15.4, 0.7, 0.9, 0.3]] };
const FOOT = { 'N-1': (u) => 0.34 + 0.16 * (1 - ss(u, 7.0, 8.2)) + 0.12 * ss(u, 9.0, 10.2), N1: (u) => 0.18 + 0.62 * ss(u, 8.0, 10.3), 'S-1': (u) => 0.3 + 0.3 * ss(u, 7.2, 8.6), S1: (u) => 0.42 - 0.2 * ss(u, 8.4, 9.8) };
function mass(k, id, s, rock) {
  const w0 = REG.out, B = REG.w / 2, e = Math.abs(cut(id, w0)[s < 0 ? 0 : 1]) + 0.75, K = id + s, z = s * 5 + TOMB[id].cx, y9 = Y1 + 0.02, foot = (u) => y9 + ss(u, B + 0.15, B + 1.3) * (FOOT[K](u) + 0.26 * (vn(u * 1.3, z, 1) - 0.5) + 0.16 * (vn(u * 3.7, z, 2) - 0.5));
  const bite = (u, y) => { const h = 0.35 + 0.9 * vn(u * 0.8, z, 6), q = Math.max(0, 1 - (y - foot(u)) / h); return ss(u, B + 0.1, B + 0.8) * (0.1 + 0.62 * ss(vn(u * 0.95, z, 5), 0.42, 0.75) + 0.12 * vn(u * 4.1, y * 3, 3)) * q * q; };
  const hole = (u, y) => HOLLOW[K].reduce((a, [cu, cy, ru, ry, d]) => { const q = 1 - Math.hypot((u - cu) / ru, (y - cy) / ry) - 0.5 * (vn(u * 1.9, y * 1.9, 3) - 0.5); return Math.max(a, q > 0 ? d * ss(q, 0, 0.35) * (0.75 + 0.5 * (y - cy) / ry * -0.5) : 0); }, 0);
  const inner = (y) => 0.1 * Math.max(0, vn(y * 1.1, z, 3) - 0.45) + 0.025 * vn(y * 4.2, z, 8), face = (u, y) => { const c = Math.max(0, Math.min(1, (u - B) * 2.2 + 0.12)); return w0 + rock(u, y, z) * c + 0.1 * c - bite(u, y) - hole(u, y) * c - inner(y) * Math.max(0, Math.min(1, 1 - (u - B) / 0.22)); };
  const P = (p) => B - 0.11 + (e - B + 0.11) * p, nu = 34, nv = 58; k.grid((p, t) => { const u = P(p), top = topAt(id, s * u, w0 + 0.05) + 0.03, y = mix(foot(u), top, t * (0.55 + 0.45 * t)); return [s * (u + (p === 0 ? inner(y) * 0.5 : 0)), y, face(u, y)]; }, nu, nv, [0, 0, 1], 0.5, (p, t) => { const u = P(p), y = mix(foot(u), Y1 + 8.8, t * (0.55 + 0.45 * t)); return Math.max(bite(u, y) > 0.13 ? 1.7 : 1, hole(u, y) > 0.05 ? 1.45 : 1); });
  // the underside, rough, rising a little inward; the wall behind it down to the fillet
  k.grid((p, t) => { const u = P(p) - 0.04 * (1 - p), f = foot(u), w = mix(0.95, face(u, f), t); return [s * u, f + (1 - t) * 0.1 * ss(u, B + 0.2, B + 1) + 0.12 * (vn(u * 1.7, w * 1.9, z) - 0.5) * Math.min(1, (1 - t) * 4) * ss(u, B + 0.2, B + 1), w]; }, nu, 7, [0, -1, 0], 0.45, 1.5);
  k.grid((p, t) => { const u = P(p) - 0.06; return [s * u, mix(Y1 - 0.12, foot(u) + 0.3, t), 1.02 + 0.06 * (vn(u * 1.3, t * 2, z) - 0.5)]; }, 20, 2, [0, 0, 1], 0.45, 1.2);
  // loose slabs along the top edge, lying as they broke
  const r = rnd(3.3 + z); for (let u = B + 0.6; u < e + 1;) { const l = 0.7 + 1.5 * r(), h = 0.22 + 0.4 * r(), y = topAt(id, s * (u + l / 2), w0 - 0.5) - 0.28; if (r() < 0.62) { const a = Math.min(s * u, s * (u + l)), d = w0 - 0.12 - 0.35 * r(); k.rock(a, a + l, y, y + h, d - 0.7 - 0.8 * r(), d, { id: r(), fin: r() < 0.3 ? 1.35 : 1, amp: 0.13, wear: 0.09, step: 0.26, seed: u * 3 + z }); } u += l * (0.9 + 0.5 * r()); }
}
// the throne's two legs, half round before the wall: a drum, a fluted bell, a lion's paw and shin under a reeded abacus, five full rings, a flaring post, the plate the monster's paw rests on
function legs(b, C, r) { for (const s of [-1, 1]) { const u0 = s * REG.leg, w0 = REG.face, Y = Y1, n = 24, turn = (y0, y1, f, m, fin = 0.05) => b.grid((p, t) => { const a = PI * p, y = mix(y0, y1, t), q = f(t, a); return [u0 + Math.cos(a) * q, Y + y, w0 + Math.sin(a) * q * 0.92]; }, n, m, [0, 0, 1], 0.45, C ? 0 : fin);
    turn(0.1, 0.4, (t) => 0.19 + 0.015 * Math.sin(t * PI), 3); turn(0.4, 0.5, (t) => 0.2 + 0.045 * Math.sin(t * PI), 4); turn(0.5, 0.92, (t, a) => mix(0.19, 0.265, t) - 0.028 * Math.abs(Math.sin(a * 8)), 2); turn(0.92, 1.1, (t) => 0.2 + 0.075 * Math.sin(t * PI), 6);
    // the paw thrust outward, the shin rising from it
    const E = (cu, cy, ru, ry, rw) => b.grid((p, t) => { const a = -2 * PI * p, e = PI * (t - 0.5); return [u0 + s * cu + Math.cos(a) * Math.cos(e) * ru, Y + cy + Math.sin(e) * ry, w0 + 0.05 + Math.sin(a) * Math.cos(e) * rw]; }, 16, 8, [0, 0, 0], 0.45, 0); E(0.09, 1.2, 0.17, 0.13, 0.2); E(0.2, 1.16, 0.1, 0.085, 0.17); E(-0.03, 1.3, 0.13, 0.16, 0.18);
    b.grid((p, t) => { const a = PI * p, y = mix(1.28, 1.86, t), q = 0.1 + 0.05 * ss(t, 0.55, 1) + 0.02 * ss(t, 0.3, 0), c = -0.05 + 0.03 * Math.sin(t * PI); return [u0 + s * c + Math.cos(a) * q, Y + y, w0 + 0.02 + Math.sin(a) * q * 1.15]; }, n, 6, [0, 0, 1], 0.45, 0);
    for (let i = 0; i < 9; i++) b.box(u0 + s * 0.03 - 0.2 + i * 0.0445, u0 + s * 0.03 - 0.2 + i * 0.0445 + 0.034, Y + 1.86, Y + 1.96, w0 - 0.01, w0 + 0.21, { id: 0.45, skip: '-d' });
    for (let i = 0; i < 5; i++) turn(1.97 + i * 0.158, 1.97 + (i + 1) * 0.158, (t) => 0.165 + (0.1 + (i === 0 || i === 4 ? -0.015 : 0)) * Math.sqrt(Math.max(0, Math.sin(t * PI))), 7); turn(2.76, 3.42, (t) => mix(0.175, 0.225, t * t), 4);
    b.box(u0 - 0.24, u0 + 0.24, Y + 3.42, Y + 3.5, w0 - 0.01, w0 + 0.24, { id: 0.5, skip: '-d' }); } void r; }
export const meta = {
  id: 'persepolis-site/tomb-face', name: { fa: 'نمای صخره‌ای آرامگاه', en: 'The rock-cut face of a tomb' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 21, d: 38, h: 18 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-9-the-tombs-on-the-mountain'], budget: { tris: 190000 },
};
export function build(ctx = {}) { const s = tombFace(ctx.tomb || 'N', ctx.era); s.userData.atlas.start(); return s; }
