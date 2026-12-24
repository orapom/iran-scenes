// The masonry of the arch as it stands, three kinds of face for the shared wall library (src/lib/walls.js), read off the article's figures 8 to 12: old rubble sunk in grey gypsum
// mortar and washed flush; the courses of squared blocks set up in 1975, laid nearly dry, dark in the joints; the old coat of gypsum, broken at its edges, stained, cracked.
// Each side of a pier says which it is (plan.js); a kind of its own for the tops (stones packed close, air photo) and for the half-round columns.
import { KINDS, wall } from '../../../lib/walls.js';
import { block, cl, courses, hash, hex, mix, palette, pickCol, rng, scatter, set, sm, wave } from '../../../lib/walls/layout.js';
import { inside } from '../../../lib/walls/traces.js';
export const meta = {
  id: 'bishapur/arch-masonry', name: { fa: 'سنگ‌چین و اندود کهنهٔ طاق', en: 'Old masonry and plaster of the arch' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 4, d: 0.3, h: 2.6 }, sources: ['Shahmohammadpour 2021, figs. 8-12', 'u-map-60', 'places/bishapur/NOTES.md#the-triumphal-arch'], budget: { tris: 90000 },
};
export const LOOK = { dirt: '#7d6c56', lichen: '#a59b8a', smear: '#a3937d', damp: 0.5, grey: 0.94 };
const NEW = palette([['#c8b48e', 5], ['#bfab86', 5], ['#ccb88f', 4], ['#b9a684', 4], ['#cdbd9e', 3], ['#c3a87c', 2.4], ['#bfa288', 1], ['#a99a80', 1.6]]), OLD = palette([['#c2b193', 5], ['#b8a88d', 5], ['#c9b99c', 3], ['#c3ab86', 2.4], ['#bd9f86', 1], ['#aa9d88', 3]]), PALE = palette([['#cbbfa8', 5], ['#c2b49b', 5], ['#d3c8b2', 3], ['#b8ab94', 4], ['#c9b48f', 1.6]]);
const MORTAR = [hex('#b3a798'), hex('#9d9284')], COAT = [hex('#b6aa9b'), hex('#a09486')], rot = (n) => rng(Math.floor(n * 1e9));
// the ragged outline of a stone: eight points near a rounded box
function rough(w, h, r, jag = 0.3) { const C = [], a0 = (r() - 0.5) * 0.9; for (let i = 0; i < 8; i++) { const t = a0 + (i - 3) * Math.PI / 4 + (r() - 0.5) * 0.4, ux = Math.cos(t) * w / 2, uy = Math.sin(t) * h / 2, R = 1 / (Math.abs(ux * 2 / w) ** 3.4 + Math.abs(uy * 2 / h) ** 3.4) ** (1 / 3.4) * (1.1 - jag * r()); C.push(ux * R, uy * R); } return C; }

// o.sides: [{ a: [x, z], b, f, slots }] in the wall's own metres; o.zero: where the drawing's zero lies in them (0)
function pier(face, o) {
  const p0 = face.at(0), p1 = face.at(face.len), m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; let E = o.sides[0], b = 1e9; for (const e of o.sides) { const d = Math.hypot((e.a[0] + e.b[0]) / 2 - m[0], (e.a[1] + e.b[1]) / 2 - m[1]); if (d < b) { b = d; E = e; } }
  const seed = face.seed, L = face.len, f = E.f, top = (s) => face.top(s), foot = (s) => face.foot(s), row = (y) => Math.floor((y - face.low) / 0.205), tooth = (y, k = 0.12) => (hash(seed, row(y), 5) - 0.5) * 2 * k;
  const slots = (E.slots || []).map((q) => { const dx = p1[0] - p0[0], dz = p1[1] - p0[1], s = ((q.at[0] - p0[0]) * dx + (q.at[1] - p0[1]) * dz) / L; return { ...q, s, y0: foot(s) + q.y, y1: Math.min(foot(s) + q.y + q.h, top(s) - 0.16) }; }), hole = (s, y, e = 0) => slots.find((q) => Math.abs(s - q.s) < q.w / 2 + e && y > q.y0 - e && y < q.y1 + e);
  // where the squared courses are: all of it, the last courses on top of the old work, one end of it
  const cap = { o: 0.18, m: 0.75, p: 0.46, P: 0.0, C: 0.66 }[f] ?? 0.2, capAt = (s) => cap * (0.75 + 0.9 * cl(0.5 + wave(seed + 5, s / 2.1, 0.5, 2))) * (f === 'm' ? 0.55 + 1.1 * cl(0.5 + wave(seed + 6, s / 1.6, 0.7, 2)) : 1);
  const isNew = (s, y) => {
    if (f === 'n') return true; const t = top(s);
    if (f === 'P') return s < 0.33 + 0.27 * cl((1.7 - y) / 1.7) + tooth(y, 0.08);                                        // the front of D: a strip of new work on the left, old on the right
    if (f === 'C') return s < 1.05 ? y > t - 0.75 - tooth(y, 0.1) - 0.25 * (1 - s) : s > 1.5 ? y > 1.05 - 0.9 * (s - 1.55) + tooth(y, 0.1) : y > t - 0.24;   // of C: old left of the column, new right of it above the coat
    if (f === 's' && s < 1.4 + tooth(y)) return true; if (f === 'N' && s > L * 0.42 + tooth(y)) return true;
    return y > t - capAt(s) - tooth(y, 0.04);
  };
  const fray = (s, y) => 0.03 * wave(seed + 1, s * 4.5, y * 4.5, 3) + 0.018 * wave(seed + 21, s * 14, y * 14, 3), h = (s) => top(s) - foot(s);
  // the coat: metres inside its edge
  const PATCH = { P: [inside([0.4, 2.4, 0.53, 2.66, 0.95, 2.87, 1.35, 2.96, 1.56, 2.66, 1.7, 1.55, 1.17, 1.53, 1.06, 1.76, 0.74, 1.82, 0.45, 1.8]), inside([0.63, -0.6, 0.6, 0.37, 0.74, 0.55, 1.27, 0.37, 1.45, 0.19, 1.47, -0.6])], C: [inside([0.1, -0.8, 0.16, -0.2, 0.42, 0.12, 0.96, 0.08, 1.0, -0.8]), inside([1.28, -0.8, 1.28, 0.95, 1.6, 1.0, 1.85, 0.65, 2.1, 0.32, 2.3, 0.1, 2.36, -0.8])] }[f];
  const cover = { p: -0.4, o: 0.16, m: 0.3, s: 0.2, N: 0.3 }[f], coat = f === 'n' ? () => -1 : PATCH ? (s, y) => Math.max(...PATCH.map((q) => q(s, y))) + fray(s, y) * 0.8 : (s, y) => {
    const low = y - foot(s), c = (wave(seed + 9, s / 2.3, y / 1.5, 4) - cover - 0.1 * sm(0.2, 1.3, low)) * 0.9; return Math.min(c, top(s) - capAt(s) - 0.05 - y, (f === 's' ? s - 1.5 : f === 'N' ? L * 0.42 - 0.15 - s : 9)) + fray(s, y); };
  const coatAt = (s, y) => { const q = slots.length ? Math.max(...slots.map((a) => Math.min(a.w / 2 + 0.05 - Math.abs(s - a.s), y - a.y0 + 0.05, a.y1 + 0.05 - y))) : -1; return Math.min(coat(s, y), -q); };
  const zone = (s, y) => (y > top(s) - 0.03 ? 0 : hole(s, y, 0.015) ? 0 : isNew(s, y) ? 1 : 2), fade = (s, w = 0.22) => sm(0, w, Math.min(s, L - s)), belly = (s, y) => 0.03 * wave(seed + 12, s / 2.6, y / 1.9, 2) * fade(s, 0.4);   // (at the corners both sides come back to the drawn line, so that they close)
  const grit = (s, y) => wave(seed + 14, s * 7, y * 7, 4), zBed = (s, y) => { const q = hole(s, y); if (q) return -q.d; return belly(s, y) + (isNew(s, y) ? -0.045 * (0.35 + 0.65 * fade(s, 0.12)) : 0.002 + 0.024 * grit(s, y) * fade(s)); };
  const C = { h: 0.205, dh: 0.13, w: 0.285, dw: 0.36, gap: 0.011, sway: 0.022, jitter: 0.09, split: 0.02, pins: 0.05 }, M = { w: 0.27, h: 0.19, loose: 0.9, fill: 1.13, spread: 0.62, gap: 0.024, jag: 0.7 };
  const stone = (s, y, c, r, i, k) => { const q = Math.min(i.w, i.h), out = k === 1 ? 0.012 * (r() - 0.35) : 0.006 + 0.022 * r();
    set(face, face.out, s, y, belly(s, y) + out, c, { depth: i.edge || i.above ? 0.24 : 0.15, edge: mix(k === 1 ? 0.012 : 0.02, k === 1 ? 0.024 : 0.034, r()) * Math.min(1, q / 0.13), round: k === 1 ? 0.06 + 0.22 * r() : 0.45 + 0.5 * r(), bulge: q * (k === 1 ? 0.02 + 0.06 * r() : 0.05 + 0.1 * r()), rough: Math.min(k === 1 ? 0.022 : 0.034, q * (k === 1 ? 0.12 : 0.2)) * (0.4 + r()), skin: 0, open: k === 2 ? 15 : (i.edge & 2 || zone(s - i.w * 0.8, y) !== 1 || s < i.w ? 2 : 0) + (i.edge & 1 || zone(s + i.w * 0.8, y) !== 1 || s > L - i.w ? 1 : 0) + (i.above || y + i.h > top(s) - 0.05 ? 4 : 0), smear: k === 2 && r() < 0.16 ? 0.34 : 0, col: pickCol(k === 1 ? NEW : OLD, r), seed: r() }, [(r() - 0.5) * 0.07, (r() - 0.5) * 0.08, (r() - 0.5) * (k === 1 ? 0.03 : 0.5)]); };
  function lay(bay, out) {
    face.out = out; const s0 = bay * face.bay, s1 = s0 + face.bay;
    courses(face, bay, out, C, (s, y) => (zone(s, y) === 1 && !hole(s, y, 0.06) ? 1 : 0), (s, y, c, r, i) => stone(s, y, c, r, i, 1));
    scatter(seed + 20, s0, s1, face.low, face.high, M, (s, y) => (zone(s, y) === 2 && !isNew(s - 0.1, y) && !isNew(s + 0.1, y) && !isNew(s, y + 0.09) && coatAt(s, y) < 0.03 && s > 0.1 && s < L - 0.1 && !hole(s, y, 0.13) ? 2 : 0), (s, y, c, r, i) => stone(s, y, c, r, i, 2));
    // quoins of the old work: longer stones at the corners, turn and turn about; the stones round a channel
    if (f !== 'n') for (let k = 0, y = face.low + 0.1; y < face.high; y += 0.235, k++) for (const e of [0, 1]) { const r = rot(hash(seed, k, 200 + e)), w = (k + e) % 2 ? 0.36 : 0.22, s = e ? L - w / 2 : w / 2; if (s < s0 || s >= s1 || L < 0.6 || zone(s, y) !== 2 || isNew(s, y + 0.1) || coatAt(s, y) > 0.03 || r() < 0.25) continue; stone(s, y, block(w - 0.02, 0.19, r, 0.16), r, { w, h: 0.19, edge: e ? 1 : 2 }, 2); }
    for (const q of slots) { const r = rot(hash(seed, 9, q.s * 100 | 0)); if (q.s < s0 || q.s >= s1) continue; stone(q.s, q.y1 + 0.075, block(q.w + 0.3, 0.13, r, 0.08), r, { w: q.w + 0.3, h: 0.13 }, 1); for (let y = q.y0 + 0.08; y < q.y1 - 0.05; y += 0.17) for (const e of [-1, 1]) if (r() < 0.8) stone(q.s + e * (q.w / 2 + 0.12), y, block(0.2, 0.13, r, 0.2), r, { w: 0.2, h: 0.13, edge: e < 0 ? 1 : 2 }, 2); }
  }
  const col = (P, s, y, k) => { const t = cl(0.5 + 0.8 * wave(seed + 15, s * 1.3, y * 1.3)); return P[0].map((v, i) => mix(v, P[1][i], t) * k); };
  // the coat's stains: black runs where water came over it, darker below, one or two level joints where a day's work ended (fig. 12)
  const day = foot(L / 2) + 0.95 + 0.3 * hash(seed, 3, 3), coatCol = (s, y) => { const blk = cl(wave(seed + 31, s / 0.8, y / 0.5, 4) * 2.2 - 0.35) * sm(0.2, 0.9, y - foot(s)), runs = cl(wave(seed + 32, s / 0.22, y / 2.6, 3) * 1.8 - 0.3), j = Math.abs(y - day - 0.02 * wave(seed + 33, s)) < 0.008 && f === 'p' && wave(seed + 34, s * 0.7) > -0.25 ? 0.8 : 1; return col(COAT, s, y, (1 - 0.42 * blk - 0.2 * runs) * j * mix(0.7, 1, sm(0, 0.05, coatAt(s, y)))); };
  const cracks = (s0, s1) => { const l = []; if (f === 'n') return l; for (let i = Math.floor(s0 / 0.9) - 1; i <= s1 / 0.9 + 1; i++) { if (hash(seed, i, 92) < 0.45) continue; const r = rot(hash(seed, i, 91)); let s = (i + r()) * 0.9, y = foot(s) + r() * h(s) * 0.9, a = r() < 0.6 ? -1.57 + (r() - 0.5) : (r() - 0.5); const p = [s, y], n = 8 + r() * 22; for (let k = 0; k < n; k++) { a += (r() - 0.5) * 1.5; s += Math.cos(a) * 0.05; y += Math.sin(a) * 0.05; p.push(s, y); } l.push({ w: 0.0012 + 0.003 * r() ** 3, p }); } return l; };
  return { lay, topDrop: 0.1, streak: 0.5, foot: 0.4, fineBed: 0.036, cracks, coats: f === 'n' ? [] : [{ inside: coatAt, z: (s, y) => belly(s, y) + 0.012 + (0.038 + 0.012 * wave(seed + 7, s * 2.1, y * 2.4, 3)) * fade(s, 0.09), thick: 0.07, step: 0.032, skin: 3, col: coatCol }],
    bed: { z: zBed, skin: 3, flush: (s, y) => (hole(s, y) ? 0.2 : isNew(s, y) ? 0 : 0.9), col: (s, y) => (hole(s, y) ? MORTAR[1].map((v) => v * 0.28) : col(MORTAR, s, y, isNew(s, y) ? 0.62 : mix(0.86, 1.1, sm(-0.3, 0.3, grit(s, y))))) },
    plants: (bay, k) => { const l = []; for (let i = 0; i < 9 * k; i++) { const r = rot(hash(seed, bay, 300 + i)), s = (bay + r()) * face.bay, y = r() < 0.15 ? top(s) - 0.1 - r() * 0.2 : foot(s) + r() * 0.12; if (y > face.low && s < L) l.push([s, y, zBed(s, y) + 0.01, 0.06 + 0.16 * r() ** 2, 0.4, i + bay * 100]); } return l; } };
}

// the tops: field stones packed close, seen from above; o.keep(x, z): on this pier
function top(face, o) {
  const seed = face.seed, W = face.wide || 1;
  // from afar the library looks the top up in the picture of the wall below it (0.3 m down, 0.6 a metre inwards): the stones' pattern is laid there
  const far = (s, y) => { const d = (face.top(s) - 0.32 - y) / 0.6, x = s / 0.27, z = d / 0.24, i = Math.floor(x), j = Math.floor(z); let b = 9, b2 = 9, h = 0; for (let e = -1; e < 2; e++) for (let g = -1; g < 2; g++) { const q = Math.hypot(i + e + 0.5 + (hash(seed, i + e, j + g) - 0.5) * 0.8 - x, j + g + 0.5 + (hash(seed + 1, i + e, j + g) - 0.5) * 0.8 - z); if (q < b) { b2 = b; b = q; h = hash(seed + 2, i + e, j + g); } else if (q < b2) b2 = q; } const c = PALE.list[Math.floor(h * 5) % 5][2], k = mix(0.42, 1.0, sm(0.04, 0.26, b2 - b)) * (0.86 + 0.2 * h); return c.map((v) => v * k); };
  return { lay(bay, out) {
    face.out = out; if (face.nr) return; const s0 = bay * face.bay, s1 = s0 + face.bay;
    scatter(seed + 40, s0, s1, -0.18, W + 0.18, { w: 0.25, h: 0.21, loose: 1, fill: 1.1, spread: 0.85, gap: 0.004, jag: 1 }, (s, d) => { const [x, z, a, b] = face.at(s); return o.keep(x - a * d, z - b * d) ? 1 : 0; }, (s, d, c, r) => { const e = Math.min(d, W - d), y = face.top(s) - 0.05 + 0.13 * wave(seed + 41, s * 1.7, d * 1.7) * cl(e / 0.3) + (r() - 0.35) * 0.08 + 0.1 * cl(e / 0.6); set(face, out, s, y, -d, c, { depth: 0.13, edge: 0.014 + 0.02 * r(), round: 0.22 * r(), bulge: 0.004 + 0.016 * r(), rough: 0.034, open: 15, col: pickCol(PALE, r), seed: r() }, [(r() - 0.5) * 0.55, (r() - 0.5) * 0.55, (r() - 0.5) * 0.6], true); });
    // smaller broken pieces lying on them, more towards the middle
    scatter(seed + 60, s0, s1, 0, W, { w: 0.2, h: 0.18, loose: 1, fill: 0.95, spread: 0.9, gap: 0.01, jag: 1 }, (s, d) => { const [x, z, a, b] = face.at(s); return o.keep(x - a * d, z - b * d) && hash(seed, Math.round(s * 60), Math.round(d * 60)) < 0.12 + 0.55 * cl(Math.min(d, W - d) / 0.5) * cl(0.5 + 1.4 * wave(seed + 43, s / 1.1, d / 0.8)) ? 1 : 0; }, (s, d, c, r) => set(face, out, s, face.top(s) + 0.06 + 0.13 * wave(seed + 41, s * 1.7, d * 1.7) + 0.1 * cl(Math.min(d, W - d) / 0.6) + r() * 0.05, -d, c, { depth: 0.11, edge: 0.01 + 0.016 * r(), round: 0.2 * r(), bulge: 0.012 * r(), rough: 0.026, open: 15, col: pickCol(PALE, r), seed: r() }, [(r() - 0.5) * 1.1, (r() - 0.5) * 1.1, (r() - 0.5) * 2], true));
  }, coats: [], cracks: () => [], topDrop: 0.17, streak: 0, foot: 0, fineBed: 0.12, bed: { z: () => -0.06, skin: 3, flush: (s, y) => (y < face.top(s) - 0.27 ? 0.92 : 0), col: (s, y) => (y < face.top(s) - 0.27 ? far(s, y) : MORTAR[1].map((v) => v * 0.6)) }, plants: (bay, k) => { const l = []; if (face.nr) return l; for (let i = 0; i < 5 * k; i++) { const r = rot(hash(seed, bay, 700 + i)), s = (bay + r()) * face.bay; if (s < face.len) l.push([s, face.top(s) - 0.1, -(0.2 + 0.6 * r()) * W, 0.05 + 0.16 * r() ** 2, 0.5, i + bay * 100]); } return l; } };
}

// a half-round column: small stones round it, two coats of gypsum over them, a round base; o.kind: coat, worn, bare, new
function column(face, o) {
  const seed = face.seed, k = o.kind, foot = face.foot(0), base = (y) => { const q = y - foot; return (o.plinth || k === 'coat') && k !== 'new' ? 0.1 * sm(0.52, 0.4, q) + 0.03 * sm(0.36, 0.3, q) * sm(0.2, 0.3, q) : 0; }, fray = (s, y) => 0.03 * wave(seed + 1, s * 5, y * 5, 3);
  const cover = { coat: -0.75, worn: -0.34, bare: 0.42, new: 9 }[k], coat = (s, y) => Math.min((wave(seed + 9, s / 0.7, y / 0.8, 4) - cover) * 0.6, face.top(s) - 0.02 - y + 2 * fray(s, y)) + fray(s, y);
  const worn = k === 'worn' ? 1 : 0, lump = (s, y) => (0.008 + 0.03 * worn) * wave(seed + 7, s * 3, y * 3, 3), seam = (s, y) => worn * sm(0.075, 0.03, Math.abs(y - foot - 0.72 + 0.75 * (s - 0.35) + 0.05 * wave(seed + 8, s * 4, 1)));   // (the pale band of a repair runs slanting down the shaft of G: fig. 11)
  const C = { h: k === 'new' ? 0.19 : 0.2, dh: 0.12, w: 0.2, dw: 0.25, gap: 0.014, sway: 0.01, jitter: 0.09 };
  return { lay(bay, out) { face.out = out; courses(face, bay, out, C, (s, y) => (y < face.top(s) - 0.05 && coat(s, y) < 0.04 ? 1 : 0), (s, y, c, r, i) => set(face, out, s, y, base(y) + 0.004 * r() - 0.012, c, { depth: 0.14, edge: 0.014, round: 0.15 + 0.3 * r(), bulge: 0.02, rough: 0.012, open: i.above || 0, smear: k === 'new' ? 0 : 1, col: pickCol(k === 'new' ? NEW : OLD, r), seed: r() }, [(r() - 0.5) * 0.05, 0, (r() - 0.5) * (worn ? 0.3 : 0.04)])); },
    coats: k === 'new' ? [] : [{ inside: coat, z: (s, y) => base(y) * sm(0, 0.12, Math.min(s, face.len - s)) + 0.034 + lump(s, y) + 0.012 * seam(s, y) - 0.014 * cl(1 - Math.abs((y - foot) % 0.42 - 0.2) / 0.02) * (0.5 + wave(seed + 8, s * 2, y)), thick: 0.05, step: 0.028, skin: 3, col: (s, y) => { const t = cl(0.5 + 0.8 * wave(seed + 15, s * 2, y * 1.6)), blk = cl(wave(seed + 31, s / 0.5, y / 0.6, 4) * 2 - 0.5); return COAT[0].map((v, i) => mix(mix(v * 1.05, COAT[1][i], t) * (1 - 0.3 * blk), 0.76 - i * 0.03, 0.7 * seam(s, y))); } }],
    cracks: () => [], topDrop: 0.03, streak: 0.3, foot: 0.3, fineBed: 0.03, bed: { z: (s, y) => base(y) - (k === 'new' ? 0.04 : 0.02) + 0.01 * wave(seed + 14, s * 8, y * 8, 3), skin: 3, flush: () => (k === 'new' ? 0 : 0.6), col: (s, y) => MORTAR[0].map((v) => v * (k === 'new' ? 0.6 : 0.95 + 0.12 * wave(seed + 16, s * 4, y * 4))) } };
}
Object.assign(KINDS, { 'bishapur-arch': pier, 'bishapur-arch-top': top, 'bishapur-arch-column': column });
// alone, in the part viewer: a piece with its coat, old rubble and new courses on top
export function build() { const w = wall({}, 'bishapur-arch', { line: [[-2.5, 0], [2.5, 0]], height: (s) => 2.3 + 0.2 * Math.sin(s), thick: 0, back: false, ends: false, look: LOOK, seed: 5, plants: 0, still: true, sides: [{ a: [-2.5, 0], b: [2.5, 0], f: 'm' }] }); w.userData.update(0, 0, { position: { x: 0, y: 1.6, z: 3 } }); return w; }
