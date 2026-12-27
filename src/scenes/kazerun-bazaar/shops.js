// The shops themselves, one per bay: the wall over the lane with its opening, sill and lintel; a closed one behind its roller
// shutter (or, in the 1920s, wooden leaves), an open one with its room lit inside; blank sign boards (the real ones carry
// names of people and firms); the coolers over the doors (ava-1). Floors of the lanes. What the shops sell: goods/.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { LANES, front, fronts, DEPTH, bays } from './layout.js';
import { WALL } from './shed.js';
import { cooler } from './cooler.js';
import { wear } from './wear.js';
import { stoneFloor } from './hamzeh/lane.js';
import { STYLE, dim } from './vault.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kazerun-bazaar/shop', name: { fa: 'مغازهٔ راسته', en: 'Shop of a lane' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 3, d: 4.4, h: 4.5 }, sources: ['places/kazerun-bazaar/NOTES.md#vaulted-lanes', 'places/kazerun-bazaar/NOTES.md#sheds'], budget: { tris: 300 },
};
const SHUT = ['#c9ccc6', '#8f9b9f', '#b9b7a6', '#7f8d92', '#d8d6cc', '#a9b3ab'].map(hex), SIGN = ['#1f4e8c', '#b3282d', '#e9b52c', '#f0eee6', '#1d7a4a', '#2a2a2e'].map(hex), PLAS = ['#f3efe4', '#e8e2d2', '#dcd6c6', '#efe9dc', '#cfd8d6'].map(hex), SOIL = ['#ddd2c8', '#d2c5ba', '#dccbc3', '#e4dbd0', '#c6b9b0'].map(hex);

// the inside of today's shops, no two neighbours alike (ava-1, com-kazerunhistoricalbazaar: whitewash, white boards, veneer; the tints are free)
const ROOMS = [{ col: '#ece6d8', kind: 'plain', line: 1, dim: 1 }, { col: '#b9cdbd', kind: 'dado', line: 0.62, dim: 0.92 }, { col: '#e9ebea', kind: 'slat', line: 0.55, dim: 1.12 }, { col: '#b08a5c', kind: 'panel', line: 0.45, dim: 0.95 }, { col: '#e3e6e4', kind: 'tile', line: 0.7, dim: 1.05 }, { col: '#c4d3dc', kind: 'dado', line: 0.55, dim: 0.85 }, { col: '#cbb795', kind: 'plain', line: 1, dim: 0.68 }];
export const isOpen = (f) => f.depth > 0 && ((f.seed * 7919) % 100) / 100 < (f.lane === 'square' ? 0.72 : f.lane === 'main-2' ? 0.8 : f.lane.startsWith('east') ? 0.55 : 0.72);

// sizes of one front by the roof over its lane
export function dims(roof) {
  if (roof === 'vault') return { H: 3.95, top: 2.6, sill: 0.22, out: 0.3, pw: 0.24, wall: 'white' };
  if (roof === 'vaultOld' || roof === 'vaultHz') return { H: 3.75, top: 2.2, sill: 0.16, out: 0.28, pw: 0.27, wall: 'old' };
  if (roof === 'square') return { H: 4.9, top: 2.75, sill: 0.14, out: 0.12, pw: 0.34, wall: 'old' };
  if (roof === 'mats') return { H: WALL.mats, top: 2.35, sill: 0.34, out: 0.35, pw: 0.24, wall: 'old' };
  return { H: WALL[roof], top: 2.7, sill: 0.14, out: 0.16, pw: 0.16, wall: 'limed' };
}
export function shop(B, f, roof, { old = false, sky = 0.5, C } = {}) {
  const d = f.cream || f.indoor ? { ...dims(roof), wall: 'white' } : dims(roof), W = B.of(d.wall), r = rng(f.seed + 7), hw = f.w / 2, D = f.depth || 0.4, open = isOpen(f), S = sky, plain = roof === 'square' || d.wall === 'old';
  const P = (a, y, b = 0) => [f.x + f.R[0] * a - f.out[0] * b, y, f.z + f.R[1] * a - f.out[1] * b], col = f.cream ? [0.84, 0.77, 0.62] : f.indoor ? [0.86, 0.82, 0.74] : plain ? [1, 1, 1] : (d.wall === 'limed' ? SOIL : PLAS)[Math.floor(r() * PLAS.length)];
  const uneven = roof === 'shed' && !old && !f.cream && !f.indoor; if (uneven) d.H += (((f.seed * 29) % 7) - 3) * 0.07;   // the walls were cut down shop by shop when the vaults went (negah-4)
  const q = (b, a0, y0, a1, y1, z, o) => b.quad(P(a0, y0, z), P(a1, y0, z), P(a1, y1, z), P(a0, y1, z), o);                    // facing the lane
  const U = f.x * f.R[0] + f.z * f.R[1], lit = (y) => 0.5 - 0.05 * y, face = (a0, y0, a1, y1, k = 1) => q(W, a0, y0, a1, y1, 0, { col, uv: [[U + a0, y0], [U + a1, y0], [U + a1, y1], [U + a0, y1]], sky: [S * (0.55 + 0.1 * y0), S * (0.55 + 0.1 * y0), S * (0.55 + 0.1 * y1), S * (0.55 + 0.1 * y1)].map((v) => Math.min(1, v * k)), lamp: [lit(y0), lit(y0), lit(y1), lit(y1)] });
  if (f.open) { if (roof !== 'square') { face(-hw, 3.3, hw, d.H); W.quad(P(-hw, 3.3, 0.3), P(hw, 3.3, 0.3), P(hw, 3.3), P(-hw, 3.3), { col, sky: S * 0.6, lamp: 0.3 }); } return null; }
  if (!f.depth) { face(-hw, 0, hw, d.H); roofOf(0.4); return null; }
  const w = hw - d.pw, T = d.top + (roof === 'shed' && !old && !f.cream && !f.indoor ? ((f.seed * 13) % 5) * 0.06 : 0), s = d.sill;   // no two doors in the metal-roofed lanes are of one height
  face(-hw, 0, -w, d.H); face(w, 0, hw, d.H); face(-w, T, w, d.H);
  if (uneven) for (const e of [-1, 1]) { const x = e * (hw + 0.003), k = [P(x, 0, 0), P(x, 0, 0.2), P(x, d.H, 0.2), P(x, d.H, 0)]; if (e < 0) k.reverse(); W.quad(...k, { col, sky: S * 0.7, lamp: 0.42 }); }   // the cheeks of a front that stands before its neighbour's
  // sill, jambs, lintel
  const stone = B.of(old || d.wall === 'old' ? 'stone' : roof === 'vault' ? 'white' : 'terrazzo'), so = { col: d.wall === 'old' || old ? [0.95, 0.93, 0.9] : roof === 'vault' ? [0.86, 0.78, 0.6] : [1.12, 1.06, 0.95], sky: S * 0.6, lamp: 0.45 };
  stone.quad(P(-w, 0, -d.out), P(w, 0, -d.out), P(w, s, -d.out), P(-w, s, -d.out), so); (old || d.wall === 'old' ? B.of('sill') : stone).quad(P(-w, s, -d.out), P(w, s, -d.out), P(w, s, 0.32), P(-w, s, 0.32), so);
  for (const e of [-1, 1]) { const k = [P(e * w, 0, -d.out), P(e * w, 0, 0), P(e * w, s, 0), P(e * w, s, -d.out)]; if (e > 0) k.reverse(); k.reverse(); stone.quad(...k, so); }
  const jo = { col, sky: S * 0.45, lamp: 0.5 };
  W.quad(P(-w, s, 0), P(-w, s, 0.32), P(-w, T, 0.32), P(-w, T, 0), jo); W.quad(P(w, s, 0.32), P(w, s, 0), P(w, T, 0), P(w, T, 0.32), jo); W.quad(P(-w, T, 0.32), P(w, T, 0.32), P(w, T, 0), P(-w, T, 0), jo);
  const yaw = Math.atan2(f.out[0], f.out[1]);
  if (!open) {
    if (old) { const b = B.of('wood'), n = 4; q(b, -w, s, w, T, 0.2, { col: [0.1, 0.08, 0.06], sky: 0.2, lamp: 0.1 }); for (let i = 0; i < n; i++) q(b, -w + i * 2 * w / n + 0.015, s, -w + (i + 1) * 2 * w / n - 0.015, T, 0.14 + (i % 2) * 0.03, { col: [0.85, 0.75, 0.66], sky: S * 0.55, lamp: 0.45 }); for (const y of [s + 0.35, T - 0.4]) { const c = P(0, y, 0.12); b.box(c[0], y, c[2], w * 1.9, 0.09, 0.04, { yaw, col: [0.6, 0.5, 0.42], sky: S * 0.5, lamp: 0.4 }); } } else {
      q(B.of('shutter'), -w, s, w, T, 0.12, { col: SHUT[Math.floor(r() * SHUT.length)], sky: S * 0.6, lamp: 0.45 }); const c = P(0, 0, 0.11); B.of('paint').box(c[0], s, c[2], w * 1.98, 0.07, 0.05, { yaw, col: [0.09, 0.08, 0.075], sky: S * 0.5, lamp: 0.3 }); }
  } else {
    if (!old) { const c = P(0, 0, 0.17); B.of('shutter').box(c[0], T - 0.26, c[2], w * 1.98, 0.25, 0.24, { yaw, col: SHUT[f.seed % SHUT.length], sky: S * 0.6, lamp: 0.5, skip: 't' }); }
    // the room, its light: shops keep their lamps on by day (lamp >= 1 is the mark, see mats.js)
    const dusk = roof === 'square', R = B.of(old || dusk ? 'old' : 'white'), room = old || dusk ? null : ROOMS[(f.seed * 31 + 7) % ROOMS.length], CE = room ? { col: [0.8, 0.79, 0.75].map((x) => x * room.dim) } : {}, rc = old || dusk ? [0.85, 0.82, 0.76] : hex(room.col).map((x) => x * 0.66 * room.dim), hr = hw - 0.09, top = old ? 2.6 : 3.05, k0 = old ? 1 : 1.25, o = (a, b) => ({ col: rc, sky: 0.22, lamp: [a, a, b, b].map((x) => (dusk ? 0.92 : Math.max(1, x * k0))) });
    R.quad(P(-hr, s, 0.32), P(-hr, s, D), P(-hr, top, D), P(-hr, top, 0.32), o(1, 1.2)); R.quad(P(hr, s, D), P(hr, s, 0.32), P(hr, top, 0.32), P(hr, top, D), o(1, 1.2)); q(R, -hr, s, hr, top, D, o(1, 1.2));
    R.quad(P(-hr, top, D), P(hr, top, D), P(hr, top, 0.32), P(-hr, top, 0.32), { ...o(1.1, 1), ...CE }); if (top > T) { R.quad(P(hr, T, 0.32), P(-hr, T, 0.32), P(-hr, top, 0.32), P(hr, top, 0.32), o(1, 1)); }
    for (const e of [-1, 1]) { const a = [e < 0 ? -w : hr, e < 0 ? -hr : w]; R.quad(P(a[0], s, 0.32), P(a[1], s, 0.32), P(a[1], T, 0.32), P(a[0], T, 0.32), o(1, 1)); }
    B.of(old ? 'earth' : 'paver').quad(P(-hr, s, 0.32), P(hr, s, 0.32), P(hr, s, D), P(-hr, s, D), { ...o(1, 1), col: old ? [1, 1, 1] : [1.3, 1.27, 1.2] });
    if (room && D > 2) {   // what the keeper has made of his walls: a painted dado, tiles, boards with slats, panels of veneer
      const K = B.of('paint'), ln = { col: rc.map((x) => x * room.line), sky: 0.2, lamp: 1.05 }, H = (y, h) => { for (const e of [-1, 1]) { const a = hr - 0.006, k = [P(e * a, y, 0.34), P(e * a, y, D), P(e * a, y + h, D), P(e * a, y + h, 0.34)]; if (e > 0) k.reverse(); K.quad(...k, ln); } q(K, -hr, y, hr, y + h, D - 0.006, ln); }, V = (b, w1) => { for (const e of [-1, 1]) { const a = hr - 0.006, k = [P(e * a, s, b), P(e * a, s, b + w1), P(e * a, top, b + w1), P(e * a, top, b)]; if (e > 0) k.reverse(); K.quad(...k, ln); } }, VB = (a, w1) => q(K, a, s, a + w1, top, D - 0.006, ln);
      if (room.kind === 'dado') { H(s, 1.05); H(s + 1.09, 0.02); } else if (room.kind === 'tile') { for (let y = s + 0.3; y < top; y += 0.3) H(y, 0.008); for (let b = 0.6; b < D; b += 0.3) V(b, 0.008); for (let a = -hr + 0.3; a < hr; a += 0.3) VB(a, 0.008); } else if (room.kind === 'slat') for (let y = s + 0.4; y < top - 0.1; y += 0.12) H(y, 0.016); else if (room.kind === 'panel') { for (let b = 0.9; b < D; b += 0.8) V(b, 0.012); for (let a = -hr + 0.6; a < hr; a += 0.6) VB(a, 0.012); H(top - 0.16, 0.05); }
    }
    const g = B.of(old || dusk ? 'glow' : 'tube'); if (!old) for (const b of [1.2, 3]) if (b < D) g.bar(P(-0.6, top - 0.06, b), P(0.6, top - 0.06, b), 0.05, { col: [1, 1, 1] });
  }
  if (open && D > 2) { const z = d.out + 0.02, u = w * 1.5; B.of('spill').quad(P(-u, 0.016, -z), P(-u, 0.016, -z - 2.3), P(u, 0.016, -z - 2.3), P(u, 0.016, -z), { uv: [[0, 0], [0, 1], [1, 1], [1, 0]] }); }
  // over the door: a blank board, a cooler (today only)
  if (!old && !f.cream && roof !== 'vault' && roof !== 'vaultOld' && roof !== 'square') {
    const p = B.of('paint');
    if (r() < 0.55) { const small = r() < 0.4, h = small ? 0.34 + r() * 0.2 : 0.5 + r() * 0.42, c = P(0, 0, -0.07); const bw = w * (small ? 0.7 + r() * 0.5 : 1.35 + r() * 0.55), k = Math.floor(r() * SIGN.length), o = { yaw, sky: S * 0.75, lamp: 0.55 }, y = T + 0.12, G = [0.3, 0.3, 0.29]; B.of('sign').box(c[0], y, c[2], bw, h, 0.1, { ...o, col: SIGN[k] }); q(B.of('sign'), -bw / 2 + 0.06, y + h * 0.1, bw / 2 - 0.06, y + h * (0.24 + r() * 0.12), -0.123, { ...o, col: SIGN[(k + 2) % SIGN.length] });
      for (const e of [0, h - 0.04]) p.box(c[0], y + e, c[2], bw + 0.05, 0.04, 0.14, { ...o, col: G, skip: '' }); for (const e of [-1, 1]) { const u = P(e * bw / 2, 0, -0.07); p.box(u[0], y, u[2], 0.04, h, 0.14, { ...o, col: G }); } if (r() < 0.5) for (const e of [-0.3, 0.3]) { const a = P(e * bw, y + h, -0.1), b = P(e * bw, y + h + 0.16, -0.42); p.bar(a, b, 0.022, { ...o, col: G }); p.box(b[0], b[1] - 0.05, b[2], 0.2, 0.06, 0.1, { ...o, col: [0.1, 0.1, 0.1] }); } }   // no lettering: framed, faded, some with lamps
    const a0 = roof === 'shed' && r() < 0.42 && !f.indoor ? (r() - 0.5) * 0.9 : null; if (a0 !== null) cooler(B, P, yaw, a0, 3.72 + r() * 0.2, Math.floor(r() * 12), S * 0.8);
    if (roof === 'shed' && !f.indoor && f.lane !== 'street') wear(B, P, { hw, w, T, H: d.H, yaw, col, sky: S, r, cool: a0 });
  }
  if (roof === 'shed') { const h = 0.1 + r() ** 2 * 0.62, c = P(hw - 0.02, 0, 0.16); W.box(c[0], d.H - 0.02, c[2], 0.42 + r() * 0.2, h, 0.32, { yaw, col, sky: S * 0.8, lamp: 0.25 }); if (r() < 0.6) { const e = P((r() - 0.5) * hw, 0, 0.16); W.box(e[0], d.H - 0.02, e[2], 0.5 + r() * 0.9, 0.06 + r() * 0.14, 0.3, { yaw, col, sky: S * 0.8, lamp: 0.25 }); } }   // the stumps of the lost vaults stand on the walls (negah-4)
  roofOf(D);
  return open ? { f, yaw, sill: s, w: w * 2, D, top: T } : null;
  function roofOf(D1) {   // the flat roof behind, its back and flanks, the low parapet to the lane's roof
    const H = d.H, h = B.of('house'), c = [0.93 + r() * 0.07, 0.92, 0.86], o = { col: c, sky: 1 }, y = H - 0.25;
    h.quad(P(-hw, y, 0), P(hw, y, 0), P(hw, y, D1), P(-hw, y, D1), o); h.quad(P(hw, 0, D1), P(-hw, 0, D1), P(-hw, H, D1), P(hw, H, D1), { ...o, sky: 0.8 });
    if (f.depth) for (const e of [-1, 1]) { const k = [P(e * hw, 0, 0), P(e * hw, 0, D1), P(e * hw, H, D1), P(e * hw, H, 0)]; if (e < 0) k.reverse(); h.quad(...k, { ...o, sky: 0.7 }); }
    h.quad(P(hw, y, 0), P(-hw, y, 0), P(-hw, H, 0), P(hw, H, 0), o); void C;
  }
}

// the floor of a lane, its tiles laid along it, a drain cover here and there
const FLOOR = { vault: 'terrazzo', vaultOld: 'octa', shed: 'paver', boards: 'petal', poles: 'walk', flat: 'terrazzo' };
export function laneFloor(B, lane, roof, old, light) {
  if (!old && (lane.id === 'hamzeh-2' || lane.id === 'hamzeh-3')) return stoneFloor(B, lane, light);
  const q = lane.path, L = q.len, hw = lane.w / 2 + 0.05, n = Math.ceil(L / 1.5), k = B.of(old ? 'earth' : lane.id === 'main-2' ? 'ogee' : lane.id === 'main-1' || lane.id === 'south' ? 'petal' : FLOOR[roof]);
  for (let i = 0; i < n; i++) { const a = i * L / n, b = (i + 1) * L / n, A = q.at(a, -hw), C = q.at(a, hw), D = q.at(b, hw), E = q.at(b, -hw), la = light(a), lb = light(b); k.quad([A[0], 0, A[1]], [C[0], 0, C[1]], [D[0], 0, D[1]], [E[0], 0, E[1]], { uv: [[0, a], [hw * 2, a], [hw * 2, b], [0, b]], sky: [la, la, lb, lb], lamp: 0.55, col: !old && roof === 'vault' && lane.id !== 'main-2' ? [1.32, 1.24, 1.06] : [1, 1, 1] }); }
  if (!old) for (let s = 4; s < L - 1; s += 9) { const c = q.at(s, 0.1), d = q.dir(s); B.of('paint').box(c[0], 0.001, c[1], 0.62, 0.008, 0.62, { yaw: Math.atan2(d[0], d[1]), col: [0.12, 0.13, 0.13], sky: light(s), lamp: 0.4 }); if (roof === 'vault' || roof === 'vaultOld') { const w = 0.84 + (s % 7) * 0.05; B.of('paint').box(c[0] + 0.04, -0.004, c[1], w, 0.007, w + 0.16, { yaw: Math.atan2(d[0], d[1]) + 0.05 * Math.sin(s * 3), col: [0.4, 0.38, 0.33], sky: light(s), lamp: 0.4 }); } }
}
// where one lane runs on into the next at an angle: the wall and the floor between their ends
export function joints(B, roofOf, old) {
  for (let i = 0; i < LANES.length; i++) for (let j = 0; j < LANES.length; j++) {
    const a = LANES[i], b = LANES[j], e = a.pts[a.pts.length - 1], s = b.pts[0]; if (i === j || Math.hypot(e[0] - s[0], e[1] - s[1]) > 0.3) continue;
    const A = [-1, 1].map((k) => a.path.at(a.path.len, k * a.w / 2)), C = [-1, 1].map((k) => b.path.at(0, k * b.w / 2)), H = Math.max(dims(roofOf(a)).H, dims(roofOf(b)).H), f = B.of(old ? 'earth' : 'terrazzo'), o = { sky: 0.5, lamp: 0.45 };
    f.quad([A[1][0], -0.004, A[1][1]], [C[1][0], -0.004, C[1][1]], [C[0][0], -0.004, C[0][1]], [A[0][0], -0.004, A[0][1]], o); f.quad([A[0][0], -0.004, A[0][1]], [C[0][0], -0.004, C[0][1]], [C[1][0], -0.004, C[1][1]], [A[1][0], -0.004, A[1][1]], o);
    for (const k of [0, 1]) { const p = A[k], q = C[k]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.05) continue; const W = B.of('old'); W.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], H, q[1]], [p[0], H, p[1]], o); W.quad([q[0], 0, q[1]], [p[0], 0, p[1]], [p[0], H, p[1]], [q[0], H, q[1]], o); }
  }
}
export const laneLight = (roof, len) => (STYLE[roof] ? (s) => dim(STYLE[roof], s, len) : roof === 'mats' ? () => 0.55 : roof === 'boards' ? () => 0.46 : roof === 'poles' ? () => 0.62 : roof === 'flat' ? () => 0.42 : (s) => 0.36 + 0.46 * Math.exp(-Math.min(s, len - s) / 3))   // dim, so that the lit shops glare as in ava-1
;

export function build(ctx) {
  const g = new Group(), B = new Bufs(), f = front([-1.5, 0], [1.5, 0], { lane: 'square', side: 1, depth: DEPTH, trade: 'pots', seed: 10 }); void fronts; void bays; void LANES;
  shop(B, f, 'shed', { sky: 0.9 }); return B.meshes(mats(ctx), g);
}
