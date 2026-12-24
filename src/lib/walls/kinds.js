// The three kinds of wall, as read off their photos: sizes and spread, joints, colours, how they break. A kind is set up once a face and then lays bay after bay.
// kind(face) -> { lay(bay, out), bed: { z, col, skin }, coats: [{ inside, z, thick, col, step }], cracks(s0, s1), streaks, foot }
import { block, cl, courses, hash, hex, mix, palette, pickCol, rng, scatter, set, sm, wave } from './layout.js';
import { DOOR, LANE, along, apart, boxes, inside, toMetres } from './traces.js';
const near = (h) => hex(h), tint = (h, k) => hex(h).map((v) => v * k);

// RUBBLE IN GYPSUM MORTAR, Bishapur -----------------------------------------------------------------------------------------------------
const STONE = palette([['#c9b899', 5], ['#c0af92', 5], ['#cab894', 3], ['#bdae96', 4], ['#d2c4aa', 4], ['#c6b196', 2], ['#c8b09a', 1.0], ['#b6a68e', 2.5], ['#c8b28e', 1.4], ['#b0a28d', 1]]), TRACED = [null, '#6b645a', '#c8b09b', '#cab18c', '#b8ad9a'];
export function rubble(face, o = {}) {
  const T = o.trace && !face.nr, seed = face.seed, C = { h: 0.198, dh: 0.2, w: 0.285, dw: 0.42, gap: 0.013, sway: 0.03, jitter: 0.11, split: 0.03, pins: 0.1, ...o.course }, M = { w: 0.31, h: 0.215, loose: 0.8, fill: 1.06, spread: 0.7, gap: 0.018, jag: 1 }, H = { w: 0.31, h: 0.19, loose: 0.75, fill: 1.1, spread: 0.3, gap: 0.007, jag: 0.7 };
  const heap = (s) => (o.heap ?? 0.45) * (0.75 + 0.7 * wave(seed + 8, s / 2.3)), bare = o.bare ?? 0.24;                // the loose upper part; how much of the face has lost its facing (0 .. 1)
  const cut = 0.62 - bare * 1.5, zone = T ? (s, y) => (y > topOf(s) ? 0 : y > 2.62 - 0.1 * cl(s - 2) ? 3 : s > lost(y) ? 1 : 2) : (s, y) => { const t = face.top(s); return y > t - 0.05 ? 0 : y > t - heap(s) ? 3 : wave(seed + 9, s / 3.1, y / 1.7, 4) > cut ? 2 : 1; };
  const lost = ((y) => (y < 0.35 ? 2.62 : y < 0.8 ? 2.66 : y < 1.1 ? 2.3 : y < 1.4 ? 2.45 : y < 1.75 ? 2.15 : y < 2.1 ? 2.05 : 2.25)), topOf = (s) => face.top(s);
  const lean = (y, s) => { const t = face.top(s) - y; return t < heap(s) + 0.2 ? -0.32 * (heap(s) + 0.2 - t) ** 2 : 0; }, belly = (s, y) => 0.045 * wave(seed + 12, s / 2.6, y / 1.9, 2);
  const zBed = (s, y) => { const k = zone(s, y); return belly(s, y) + lean(y, s) + (k === 1 ? -0.036 : k === 2 ? Math.min(-0.003, -0.018 + 0.05 * wave(seed + 14, s * 9, y * 9, 5)) : -0.085); };
  const stone = (s, y, c, r, i, k, col) => {
    const m = Math.min(i.w, i.h), out = k === 1 ? 0.012 * (r() - 0.35) : k === 2 ? 0.004 + 0.03 * r() : 0.05 * (r() - 0.45);
    set(face, face.out, s, y, belly(s, y) + lean(y, s) + out, c, { depth: i.edge || i.above ? 0.3 : 0.16, edge: mix(k === 1 ? 0.012 : 0.007, k === 2 ? 0.016 : 0.027, r()) * Math.min(1, m / 0.12), round: k === 1 ? 0.08 + 0.3 * r() : k === 2 ? 0.28 * r() : 0.06 + 0.35 * r(), bulge: m * (k === 3 ? 0.05 + 0.13 * r() : 0.02 + 0.06 * r()), rough: Math.min(0.03, m * 0.15) * (0.4 + r()), skin: 0, open: (i.edge || 0) + (i.above || 0) + (k === 3 ? 4 : 0), smear: k === 2 && r() < 0.4 ? 0.34 : 0, col: col || pickCol(STONE, r), seed: r() }, k === 3 ? [(r() - 0.65) * 0.42, (r() - 0.5) * 0.36, (r() - 0.5) * 0.14] : [(r() - 0.5) * 0.1, (r() - 0.5) * 0.12, (r() - 0.5) * 0.035]);
  };
  // k: 1 laid in courses, 2 set in mortar, 3 loose; what was read first keeps its place
  const all = T ? apart([...boxes(DOOR, DOOR.special.flat(), 5).map((b) => [...b, 1]), ...boxes(DOOR, DOOR.laid).map((b) => [...b, 1]), ...boxes(DOOR, DOOR.rough, 5).map((b) => [...b, 2])]).concat(boxes(DOOR, DOOR.loose).map((b) => [...b, 3])) : [];
  const traced = (k) => all.filter((b) => b[5] === k).forEach((b, i) => { const r = rng(900 + i * 7 + k * 1000), w = b[2] - b[0], h = b[3] - b[1], irregular = k > 1; const c = irregular ? rough(w, h, r, k) : block(w + 0.004, h + 0.004, r, C.jitter); const t = TRACED[b[4]]; stone((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, c, r, { w, h, above: 0 }, k, t ? tint(t, 0.94 + 0.12 * r()) : null); });
  // small chips pressed into the mortar where the traced stones leave room
  const chips = () => { const Q = [...all], r = rng(515); for (let i = 0; i < 420; i++) { const x = 0.3 + r() * 2.4, y = r() * 2.6, a = 0.018 + 0.034 * r() ** 2; if (zone(x, y) !== 2 || Q.some((b) => x > b[0] - a - 0.012 && x < b[2] + a + 0.012 && y > b[1] - a - 0.01 && y < b[3] + a + 0.01)) continue; Q.push([x - a, y - a, x + a, y + a]); stone(x, y, rough(a * 2, a * (1 + r()), r, 2), r, { w: a * 2, h: a * 1.6 }, 2); } };
  const rough = (w, h, r, k) => { const C = [], a0 = (r() - 0.5) * 0.9; for (let i = 0; i < 8; i++) { const t = a0 + (i - 3) * Math.PI / 4 + (r() - 0.5) * 0.4, ux = Math.cos(t) * w / 2, uy = Math.sin(t) * h / 2, p = 3.4, R = 1 / (Math.abs(ux * 2 / w) ** p + Math.abs(uy * 2 / h) ** p) ** (1 / p) * ((k === 2 ? 1.14 : 1.16) - (k === 2 ? 0.34 : 0.28) * r()); C.push(ux * R, uy * R); } for (let n = 0; n < 2; n++) { const i = Math.floor(r() * 8) * 2, q = 0.76 + 0.2 * r(); C[i] *= q; C[i + 1] *= q; } return C; };
  function lay(bay, out) {
    face.out = out; const s0 = bay * face.bay, s1 = s0 + face.bay;
    if (T) {
      if (bay === 0) { for (const b of boxes(DOOR, DOOR.slabs.flatMap((q) => [...q.slice(0, 4), q[4] || 0]), 5)) { const r = rng(77 + b[3] * 100 | 0), w = b[2] - b[0], h = b[3] - b[1]; set(face, out, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0.05, block(w, h, r, 0.03), { depth: 0.6, edge: 0.025, round: 0.12, bulge: 0.012, rough: 0.035, open: 15, col: hex(b[4] ? '#d2b698' : '#d6c5a8'), seed: r() }); }
        traced(1); traced(2); chips(); traced(3); scatter(seed + 33, 0, face.len, 2.55, face.high, { ...H, w: 0.2, h: 0.13 }, (s, y) => (zone(s, y) === 3 && y < face.top(s) - 0.08 ? 3 : 0), (s, y, c, r) => set(face, out, s, y, lean(y, s) - 0.05, c, { depth: 0.1, edge: 0.012, round: 0.3 * r(), bulge: 0.006, rough: 0.025, open: 0, col: pickCol(STONE, r).map((v) => v * 0.9), seed: r() }, [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5, 0])); }
      if (bay > 0) courses(face, bay, out, C, (s, y) => (zone(s, y) === 1 ? 1 : 0), (s, y, c, r, i) => stone(s, y, c, r, i, 1));
    } else {
      courses(face, bay, out, C, (s, y) => (zone(s, y) === 1 ? 1 : 0), (s, y, c, r, i) => stone(s, y, c, r, i, 1));
      scatter(seed + 20, s0, s1, face.low, face.high, M, (s, y) => (zone(s, y) === 2 && zone(s - 0.1, y) !== 1 && zone(s + 0.1, y) !== 1 && zone(s, y + 0.07) !== 1 && zone(s, y - 0.07) !== 1 ? 2 : 0), (s, y, c, r, i) => stone(s, y, c, r, i, 2));
      scatter(seed + 30, s0, s1, face.low, face.high, H, (s, y) => (zone(s, y) === 3 ? 3 : 0), (s, y, c, r, i) => stone(s, y, c, r, i, 3));
    }
    if (face.wide) scatter(seed + 40, s0, s1, 0.1, face.wide - 0.08, { ...H, w: 0.3, h: 0.24 }, () => 1, (s, d, c, r, i) => { const y = face.top(s) - 0.06 + 0.10 * wave(seed + 41, s * 1.7, d * 1.7) + (r() - 0.4) * 0.07; set(face, out, s, y, -d + lean(y, s) * 0.5, c, { depth: 0.2, edge: 0.03, round: 0.2 + 0.6 * r(), bulge: 0.02 + 0.03 * r(), rough: 0.035, open: 15, col: pickCol(STONE, r), seed: r() }, [(r() - 0.5) * 0.7, (r() - 0.5) * 0.7, (r() - 0.5) * 0.4], true); });
  }
  const B = [near('#8f8170'), near('#7b6d5d')]; return { lay, bed: { z: zBed, skin: 3, flush: (s, y) => (zone(s, y) === 2 ? 0.45 : 0), col: (s, y) => { const t = cl(0.5 + 0.8 * wave(seed + 15, s * 1.3, y * 1.3)), k = zone(s, y) === 2 ? mix(0.82, 1.1, sm(-0.3, 0.3, wave(seed + 14, s * 9, y * 9, 5))) : 0.8; return B[0].map((v, i) => mix(v, B[1][i], t) * k); } }, coats: [], cracks: () => [], topDrop: 0.12, fineBed: 0.036, plants: (bay, k) => { const l = []; for (let i = 0; i < 46 * k; i++) { const r = rng(Math.floor(hash(seed, bay, 300 + i) * 1e9)), s = (bay + r()) * face.bay, heapy = r() < 0.85, y = heapy ? face.top(s) - r() * (heap(s) + 0.3) : face.foot(s) + r() * 0.25; if (y > face.low) l.push([s, y, zBed(s, y) + 0.01, 0.07 + 0.2 * r() ** 2, 0.4, i + bay * 100]); } return l; }, streak: 0.5, foot: 0.35 };
}

// FIRED BRICK WITH WORN JOINTS, the foot of a tower of the Arg in Shiraz ------------------------------------------------------------------
const FIRED = palette([['#8a7258', 5], ['#80694f', 5], ['#917a5e', 4], ['#765f48', 4], ['#91694b', 2.4], ['#8a7a5e', 3], ['#6c5945', 1.2]]), LIMED = palette([['#94866c', 5], ['#8a7d65', 4], ['#9b8d74', 3], ['#8b7b62', 3], ['#7e7059', 2]]);
export function brick(face, o = {}) {
  const seed = face.seed, C = { h: 0.0745, dh: 0.035, w: 0.222, dw: 0.09, gap: 0.0165, sway: 0.006, jitter: 0.045, ...o.course }, HD = o.dentil ?? 0, low = (s) => (o.pointed ?? 1.85) + 0.16 * wave(seed + 5, s / 1.6, 0.5, 4);
  C.bond = (k, r) => { let i = 0; const l = C.w * 1.0, off = k % 2 ? 0.5 : 0; return () => { i++; const j = 1 + (r() - 0.5) * 0.14; if (i === 1 && off) return l * 0.5 * j; return (r() < 0.06 ? l * 0.52 : l) * j; }; };
  const newer = (s, y) => sm(-0.34, 0.30, low(s) - y + 0.30 * wave(seed + 6, s * 1.7, y * 2.4, 3)), wear = (s, y) => cl((1 - newer(s, y)) * 0.75 + 0.5 * cl(wave(seed + 7, s / 1.5, y / 1.1, 3) * 2)), belly = (s, y) => 0.012 * wave(seed + 12, s / 1.9, y / 1.3, 2);
  const dentilAt = (k) => HD && Math.abs(face.lines[k] - HD) < C.h * 0.5, pale = (s, y) => sm(0.12, 0.4, wave(seed + 16, s / 1.1, y / 0.55, 3) + 0.25 * newer(s, y) - 0.05);
  function put(s, y, c, r, i) {
    if (newer(s, y) < 0.5) for (let k = 0; k < 16; k += 2) { c[k] *= 1 + 0.007 / i.w; c[k + 1] *= 1 + 0.0075 / i.h; }   // above, the joints are thin
    const n = newer(s, y), W = wear(s, y), tone = wave(seed + 23, s / 1.3, y / 0.5, 3), gone = o.trace ? 0 : cl(wave(seed + 17, s / 0.9, y / 0.6, 2) * 2.4 - 1.62), l = pale(s, y), P = r() < l * 0.55 ? LIMED : FIRED, col = pickCol(P, r, 0.7).map((v, i) => v * (1 + 0.16 * tone) * (1 + (i - 1) * -0.05 * wave(seed + 24, s / 0.9, y / 0.7, 2))), rows = 1 + (hash(seed, i.k, 77) - 0.5) * 0.16, open = (i.edge || 0) + (i.above || 0);
    set(face, face.out, s, y, belly(s, y) + (r() - 0.5) * 0.006 - gone * (0.02 + 0.06 * r()) - W * 0.002 * r(), c, { depth: open ? 0.22 : 0.07, edge: mix(0.0035, 0.009, W * (0.4 + 0.7 * r())), round: mix(0.02, 0.22, W * r()), bulge: mix(0.001, 0.004, W), rough: mix(0.002, 0.008, W * (0.3 + r())), skin: 1, open, smear: n * (0.3 + 0.7 * l) > r() * 0.9 ? (r() < 0.4 ? 1 : 0.67) : n > 0.5 ? 0.34 : 0, col: col.map((v) => v * rows * (P === LIMED ? 1.0 : 0.72)), seed: r() }, [(r() - 0.5) * 0.04, (r() - 0.5) * 0.025, (r() - 0.5) * 0.018]);
  }
  function lay(bay, out) {
    face.out = out;
    courses(face, bay, out, C, (s, y, k) => (y < face.top(s) - 0.02 ? 1 : 0), (s, y, c, r, i) => {
      if (dentilAt(i.k)) { for (let q = -0.5; q < 1; q += 1) { const x = s + q * i.w * 0.5; set(face, out, x, y, 0.004, [-0.022, -0.036, 0, -0.036, 0.022, -0.036, 0.022, 0, 0.022, 0.036, 0, 0.036, -0.022, 0.036, -0.022, 0], { depth: 0.13, edge: 0.004, round: 0.05, bulge: 0.002, rough: 0.008, skin: 1, open: 3, col: pickCol(FIRED, r), seed: r() }); } return; }
      put(s, y, c, r, i);
      if (face.wide && y > face.top(s) - 3.2 * C.h) for (let d = 1; d * 0.225 < face.wide - 0.1; d++) if (r() < 0.93) set(face, out, s + (r() - 0.5) * 0.05, y - (r() < 0.2 ? 0.012 : 0), -d * 0.225 - 0.0, block(i.w - 0.015, i.h - 0.014, r, 0.06), { depth: 0.2, edge: 0.012, round: 0.3 * r(), bulge: 0.003, rough: 0.014, skin: 1, open: 15, col: pickCol(FIRED, r), seed: r() }, [(r() - 0.5) * 0.08, (r() - 0.5) * 0.08, 0]);
    });
  }
  const L = near('#afa28c'), E = near('#75614a'); return { lay, bed: { skin: 3, flush: (s, y) => 0.8 + 0.2 * newer(s, y), z: (s, y) => { const n = newer(s, y), k = HD && Math.abs(y - HD - C.h / 2) < C.h * 0.6; return belly(s, y) + (k ? -0.11 : mix(-0.009 - 0.007 * cl(wave(seed + 18, s * 1.8, y * 1.8)), -0.007, n)); }, col: (s, y) => { const n = newer(s, y), v = 1 + 0.16 * wave(seed + 19, s * 2, y * 3); return L.map((a, i) => mix(E[i], a, n) * v); } }, coats: [], cracks: () => [], topDrop: 0.1, streak: 0.55, foot: 0.4 };
}

// MUD BRICK UNDER STRAW PLASTER, a lane in Nishapur ------------------------------------------------------------------------------------------
const MUD = palette([['#8f7960', 5], ['#8a745b', 5], ['#947e65', 3], ['#846e56', 3]]), CAP = palette([['#988a6d', 5], ['#918368', 5], ['#9d9076', 3], ['#947e66', 1.6], ['#867b69', 1.6], ['#8f7461', 0.4]]);
export function mud(face, o = {}) {
  const seed = face.seed, T = o.trace && !face.nr, C = { h: 0.0765, dh: 0.05, w: 0.205, dw: 0.1, gap: 0.0085, sway: 0.008, jitter: 0.06, ...o.course }; C.bond = brickBond(C.w);
  const fr = (l) => toMetres(LANE, l), cop = T ? along(fr(LANE.coping)) : null, ft = T ? along(fr(LANE.foot)) : null, bt = T ? along(fr(LANE.brickTop)) : null, holes = T ? LANE.holes.map((h) => inside(fr(h))) : [], pales = T ? LANE.pale.map((h) => inside(fr(h))) : [];
  const fray = (s, y) => 0.022 * wave(seed + 1, s * 5.5, y * 5.5, 3) + 0.03 * wave(seed + 21, s * 15, y * 15, 4), rows = o.coping ?? 4, capY = (s) => face.top(s) - rows * 0.066;
  const under = T ? (s, y) => cop(s) - y + 0.022 + 1.3 * fray(s, y) : (s, y) => capY(s) - 0.05 - 0.11 * cl(wave(seed + 2, s / 1.3) + 0.35) - y + fray(s, y);
  const over = T ? (s, y) => y - ft(s) + fray(s, y) : (s, y) => y - (o.bare ?? 0.55) * cl(0.62 + 0.95 * wave(seed + 3, s / 2.4, 0.5, 4)) + fray(s, y);
  const fell = T ? (s, y) => Math.max(...holes.map((h) => h(s, y))) : (s, y) => (wave(seed + 4, s / 1.5, y / 1.2, 4) - 0.50) * 0.8, thin = T ? (s, y) => Math.max(...pales.map((h) => h(s, y))) : (s, y) => (wave(seed + 5, s / 1.7, y / 1.35, 4) - 0.36) * 0.8;
  let gaps = []; const gap = (s, y) => { let m = 1; for (const [x, v, w] of gaps) { const dx = s - x, dy = y - v; if (dx > 0.08 || dx < -0.08 || dy > 0.08 || dy < -0.08) continue; m = Math.min(m, Math.hypot(dx, dy) - w); } return m === 1 ? 1 : m + 0.35 * fray(s, y); };   // the wide places of the cracks: there the coat is gone
  let ls = NaN, ly = NaN, lv = 0; const low = (s, y) => { if (s !== ls || y !== ly) { ls = s; ly = y; lv = lowAt(s, y); } return lv; };   // (asked twice in a row by the two coats)
  const lowAt = (s, y) => Math.min(under(s, y), over(s, y), -fell(s, y) + fray(s, y) * 0.6, gap(s, y));
  const topCoat = (s, y) => Math.min(low(s, y) - 0.006 - 0.02 * cl(wave(seed + 25, s * 3, y * 3) + 0.3), -thin(s, y) + 1.3 * fray(s, y));
  const wavy = (s, y) => 0.03 * wave(seed + 6, s / 1.4, y / 1.2, 3) + 0.012 * wave(seed + 7, s * 2.6, y * 3.2, 4), hollow = (s, y) => 0.115 * sm(0.02, 0.22, -over(s, y)) * (T ? sm(1.05, 1.25, s) * (1 - 0.7 * sm(4.4, 5, s)) : cl(0.75 + wave(seed + 8, s / 2))), zMud = (s, y) => wavy(s, y) - 0.034 - hollow(s, y);
  const capAt = (s, y) => y > (T ? cop(s) - 0.06 : capY(s) - 0.15), brickAt = (s, y) => (T ? (s > 1.15 ? y < bt(s) : fell(s, y) > -0.1) : y < (o.bare ?? 0.55) * cl(0.62 + 0.95 * wave(seed + 3, s / 2.4, 0.5, 4)) - 0.08 + 0.07 * wave(seed + 9, s * 1.4)) || fell(s, y) > -0.1;
  function lay(bay, out) {
    face.out = out;
    courses(face, bay, out, C, (s, y) => (y < face.top(s) - 0.01 && (capAt(s, y) || brickAt(s, y)) ? 1 : 0), (s, y, c, r, i) => {
      const cap = capAt(s, y), open = (i.edge || 0) + (y > face.top(s) - 0.09 ? 4 : 0), stretcher = cap && (T ? (s > 1 && y > cop(s) + 0.09 && y < cop(s) + 0.2) : hash(seed, i.k, 5) < 0.4);
      const one = (x, w, C2) => set(face, out, x, y, (cap ? wavy(x, y) * 0.5 + 0.002 : zMud(x, y) + 0.012) + (r() - 0.5) * (cap ? 0.01 : 0.02), C2, cap ? { depth: open ? 0.2 : 0.1, edge: 0.004 + 0.005 * r(), round: 0.04 + 0.2 * r(), bulge: 0.003, rough: 0.012, skin: 1, open, col: pickCol(CAP, r, 0.6), seed: r(), smear: r() < 0.3 ? 1 : 0.67 } : { depth: 0.09, edge: 0.005 + 0.006 * r(), round: 0.04 + 0.22 * r(), bulge: 0.004, rough: 0.022, skin: 2, open, col: pickCol(MUD, r, 0.55), seed: r() }, [(r() - 0.5) * 0.06, (r() - 0.5) * 0.05, (r() - 0.5) * 0.03]);
      if (stretcher && i.w > 0.15) { one(s - i.w / 4, i.w / 2, block(i.w / 2 - 0.012, i.h - 0.012, r, 0.09)); one(s + i.w / 4, i.w / 2, block(i.w / 2 - 0.012, i.h - 0.012, r, 0.09)); } else one(s, i.w, c);
      if (face.wide && y > face.top(s) - 0.11) for (let d = 1; d * 0.21 < face.wide; d++) set(face, out, s, y, -d * 0.21, block(i.w - 0.012, i.h - 0.012, r, 0.08), { depth: 0.2, edge: 0.01, round: 0.2, bulge: 0.003, rough: 0.012, skin: 1, open: 15, col: pickCol(CAP, r, 0.6), seed: r() });
    });
  }
  const PALE = near('#b9a58b'), COAT = near('#a88f76'), COAT2 = near('#9c846c'), EARTH = near('#917a61'), shade = (s, y) => 1 + 0.12 * wave(seed + 10, s / 0.9, y / 1.3, 3) - 0.06 * cl(wave(seed + 11, s * 3.1, y / 2.6, 3) * 2), lit = (a, k) => a.map((v) => v * k);
  const cr = T ? LANE.cracks.map(([w, p]) => ({ w, p: fr(p) })) : null;
  const cracks = (s0, s1) => { const L = cracked(s0, s1); gaps = []; for (const c of L) if (c.w > 0.004) for (let i = 0; i < c.v.length; i++) if (c.v[i] > 0.009) gaps.push([c.p[i * 2], c.p[i * 2 + 1], c.v[i] * 0.62]); return L; };
  const cracked = (s0, s1) => { const l = []; if (T) l.push(...cr); else for (let i = Math.floor(s0 / 1.3) - 1; i <= s1 / 1.3 + 1; i++) { const r = rng(Math.floor(hash(seed, i, 91) * 1e9)); let s = (i + r()) * 1.3, y = face.top(s) - 0.35 - r() * 0.7, a = -1.57 + (r() - 0.5) * 0.7; const p = [s, y], n = 5 + r() * 16; for (let k = 0; k < n; k++) { a += (r() - 0.5) * 0.9 + (-1.57 - a) * 0.2; s += Math.cos(a) * 0.09; y += Math.sin(a) * 0.09; p.push(s, y); } l.push({ w: 0.002 + 0.009 * r() ** 3, p }); }
    return l.map((c, j) => { const q = [], r = rng(j + 5 + seed); for (let k = 0; k + 3 < c.p.length; k += 2) { const n = Math.max(1, Math.round(Math.hypot(c.p[k + 2] - c.p[k], c.p[k + 3] - c.p[k + 1]) / 0.035)); for (let i = 0; i < n; i++) q.push(mix(c.p[k], c.p[k + 2], i / n) + (r() - 0.5) * 0.017, mix(c.p[k + 1], c.p[k + 3], i / n) + (r() - 0.5) * 0.012); } const v = []; for (let i = 0; i < q.length / 2; i++) v.push(c.w * (0.3 + 2.6 * cl(0.42 + 1.2 * wave(seed + 28 + j, i * 0.13)) ** 2)); return { w: c.w, v, p: q }; }).flatMap((c, j) => { const l = [c], r = rng(j + 77 + seed); if (c.w > 0.004) for (let i = 4; i < c.p.length / 2 - 2; i++) if (r() < 0.06) { let s = c.p[i * 2], y = c.p[i * 2 + 1], a = r() * 6.28; const p = [s, y], v = [c.w * 0.4]; for (let k = 0; k < 2 + r() * 5; k++) { a += (r() - 0.5) * 1.1; s += Math.cos(a) * 0.03; y += Math.sin(a) * 0.03; p.push(s, y); v.push(c.w * 0.25); } l.push({ w: c.w * 0.4, v, p }); } return l; }); };
  return { lay, topDrop: 0.05, streak: 0.4, foot: 0.3, cracks, bed: { skin: 2, flush: (s, y) => (capAt(s, y) ? 0.6 : 0.6), z: (s, y) => (capAt(s, y) ? wavy(s, y) * 0.5 - 0.009 : zMud(s, y) + (over(s, y) > 0.03 ? -0.012 : brickAt(s, y) ? 0.001 : 0.012 + 0.085 * wave(seed + 23, s * 4.5, y * 7, 5))), col: (s, y) => { const d = low(s, y + 0.02); return lit(EARTH, 0.95 * shade(s, y) * (capAt(s, y) ? 0.9 : 1) * mix(0.45, 1, sm(-0.01, -0.09, d + 0.05 * wave(seed + 31, s * 9, y * 9, 3)))); } },
    coats: [{ inside: low, z: (s, y) => wavy(s, y) - 0.014, thick: 0.055, step: 0.03, skin: 2, col: (s, y) => { const d = topCoat(s, y + 0.012), k = mix(0.72, 1, sm(0.004, -0.010, d)) * (1 + 0.07 * wave(seed + 22, s * 13, y * 1.1, 3) + 0.13 * wave(seed + 27, s * 3, y * 3, 3) + 0.22 * cl(wave(seed + 29, s * 7, y * 5, 4) * 2.4 - 0.7)); return PALE.map((v) => v * shade(s, y) * k); } }, { inside: topCoat, z: wavy, thick: 0.02, step: 0.024, skin: 2, col: (s, y) => { const t = cl(0.5 + wave(seed + 13, s / 0.8, y / 0.8)); return COAT.map((v, i) => mix(v, COAT2[i], t) * shade(s, y)); } }] };
}
const brickBond = (l) => (k, r) => { let i = 0; const off = k % 2; return () => { i++; const j = 1 + (r() - 0.5) * 0.18; return (i === 1 && off ? 0.5 : r() < 0.15 ? 0.5 : 1) * l * j; }; };
export const KINDS = { rubble, brick, mud };
