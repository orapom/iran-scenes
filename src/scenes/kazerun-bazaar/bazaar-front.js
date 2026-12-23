// The long front of the bazaar on Shohada square (com-shohada-square-of-kazerun-1, -2): cream render over the shops, a strip of
// blue glass between two mouldings, boards on the roof, a wide ogee arch before each lane. The boards carry the names of
// firms in the photos, so they are blank here.
import { Group } from 'three';
import { Bufs, hex } from './geo.js';
import { mats } from './mats.js';
import { LANES, PLACES, distTo } from './layout.js';
import { cell, KINDS } from './posters.js';
import { stall } from './street-stall.js';
import { streetPosts } from './square-street.js';

export const meta = {
  id: 'kazerun-bazaar/bazaar-front', name: { fa: 'نمای بازار در میدان شهدا', en: 'Front of the bazaar on Shohada Square' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 60, d: 5, h: 10 }, sources: ['places/kazerun-bazaar/SOURCES.md'], budget: { tris: 6000 },
};
const CREAM = [0.84, 0.77, 0.62], GLASS = [0.03, 0.075, 0.17], RUST = ['#b5866f', '#a8735f', '#bd9580', '#a5a29b'].map(hex), BLUE = hex('#8fc0d2'), TOP = 7.2, EDGE = [0.62, 0.68, 0.72], GT = 6.7, MOULD = [[4.86, 0.07], [5.02, 0.12], [6.0, 0.12], [6.19, 0.07], [TOP - 0.3, 0.07], [TOP - 0.14, 0.12]];   // GT: top of the slab over the gate, 0.6 m above the point of its arch (com-shohada-square-of-kazerun-1)

// the upper storey over one shop front f, 4.24 m up
export const pavement = [];   // the shop fronts on the square: [x, z, outward x, outward z, width], for the crowd
export function upper(B, f, seed) {
  pavement.push([f.x, f.z, f.out[0], f.out[1], f.w]);
  const P = (u, y, d = 0) => [f.x + f.R[0] * u - f.out[0] * d, y, f.z + f.R[1] * u - f.out[1] * d], hw = f.w / 2, H = B.of('white'), K = B.of('paint'), w = { col: CREAM, lamp: 0.35 }, z = -0.3;
  const face = (b, y0, y1, d, o) => b.quad(P(-hw, y0, d), P(hw, y0, d), P(hw, y1, d), P(-hw, y1, d), o);
  face(H, 4.24, 5.15, z, w); face(H, 6.0, TOP, z, w); face(K, 5.15, 6.0, z + 0.1, { col: GLASS, lamp: 0.15 });
  for (const [y, h] of MOULD) { const c = P(0, 0, z - 0.05); K.box(c[0], y, c[2], f.w, h, 0.16, { yaw: Math.atan2(f.out[0], f.out[1]), col: BLUE, lamp: 0.3, skip: '' }); }
  for (let i = 0; i <= 3; i++) K.bar(P(-hw + i * f.w / 3, 5.15, z + 0.08), P(-hw + i * f.w / 3, 6.0, z + 0.08), 0.06, { col: EDGE, lamp: 0.3 });
  H.quad(P(-hw, 4.24, 0), P(hw, 4.24, 0), P(hw, 4.24, z), P(-hw, 4.24, z), { ...w, sky: 0.5 }); H.quad(P(-hw, TOP, z), P(hw, TOP, z), P(hw, TOP, 4.4), P(-hw, TOP, 4.4), w); H.quad(P(hw, 4, 4.4), P(-hw, 4, 4.4), P(-hw, TOP, 4.4), P(hw, TOP, 4.4), w);
  for (const e of [-1, 1]) { const q = [P(e * hw, 4, z), P(e * hw, 4, 4.4), P(e * hw, TOP, 4.4), P(e * hw, TOP, z)]; if (e < 0) q.reverse(); H.quad(...q, w); }
  // no two panes of one blue, one here and there gone (negah-2)
  for (let i = 0; i < 3; i++) { const h = Math.abs(Math.sin(seed * 7.7 + i * 31.3) * 219.3) % 1, a = -hw + i * f.w / 3, b = a + f.w / 3; K.quad(P(a, 5.15, z + 0.095), P(b, 5.15, z + 0.095), P(b, 6, z + 0.095), P(a, 6, z + 0.095), { col: h < 0.035 ? [0.06, 0.045, 0.035] : GLASS.map((v) => v * (0.65 + 0.8 * h)), lamp: 0.15 }); }
  awning(B, P, hw, seed);
  // stains of rust and rain below the mouldings and the boards' feet
  for (let i = 0; i < 18; i++) { const a = Math.abs(Math.sin(seed * 12.9 + i * 78.2) * 437.5) % 1, u = -hw + a * f.w, y1 = i % 2 ? TOP - 0.14 : 5.0, l = 0.25 + 0.55 * ((a * 7.3) % 1), t = 0.03 + 0.07 * ((a * 3.7) % 1); H.quad(P(u - t * 0.4, y1 - l, z - 0.004), P(u + t * 0.4, y1 - l, z - 0.004), P(u + t, y1, z - 0.004), P(u - t, y1, z - 0.004), { col: CREAM.map((v, j) => v * (i % 3 ? [0.8, 0.74, 0.66] : [0.68, 0.46, 0.3])[j]), lamp: 0.35 }); }
  if (seed % 8) { const c = P(0, 0, 0.5), h = 2.2 + ((seed * 11) % 7) * 0.2, y = TOP + 0.3 + (seed % 2) * 0.12, u = f.w * 0.5, k = (seed * 5) % KINDS, tw = ((seed * 7) % 5 - 2) * 0.03; K.box(c[0], y, c[2], f.w * 0.99, h, 0.12, { yaw: Math.atan2(f.out[0], f.out[1]) + tw, col: [0.24, 0.25, 0.25], lamp: 0.2, skip: '' }); const dq = -Math.sin(tw) * u; B.of('poster').quad(P(-u, y + 0.05, 0.42 + dq), P(u, y + 0.05, 0.42 - dq), P(u, y + h - 0.05, 0.42 - dq), P(-u, y + h - 0.05, 0.42 + dq), { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, 1), cell(k, 0, 1)], lamp: 0.55 }); for (const u of [-0.4, 0.4]) K.bar(P(u * f.w, TOP, 0.62), P(u * f.w, TOP + h, 0.62), 0.07, { col: [0.2, 0.2, 0.2] }); }
}
// the peaked blue moulding over a shop and the rust-red cloth that hangs out from under it (negah-2)
function awning(B, P, hw, seed) {
  const w = hw - 0.12, col = RUST[seed % 4], C = B.of('cloth'), K = B.of('paint'), n = 8, top = (u) => 2.95 + 0.8 * (1 - Math.abs(u) / w), sag = (u) => 0.05 * Math.sin((u / w + 1) * 4 * Math.PI), at = (u, v) => P(u, top(u) + (2.42 + sag(u) - top(u)) * v, -0.04 - v * (1.25 + 0.05 * Math.sin(v * 3.1)));
  for (const e of [-1, 1]) K.bar(P(e * w, 2.98, -0.05), P(0, 3.8, -0.05), 0.09, { col: BLUE, lamp: 0.35 });
  if (seed % 5 === 0) return;   // some have lost theirs
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = -w + i * 2 * w / n, b = a + 2 * w / n, v = [at(a, (j + 1) / 3), at(b, (j + 1) / 3), at(b, j / 3), at(a, j / 3)], c = col.map((q, h) => q * (0.97 + 0.05 * Math.sin(i * 2.4 + seed)) * (1 + (0.1 - 0.03 * h) * (j / 2 - 0.5)));   // one faded cloth, paler and dustier below
    C.quad(...v, { col: c, lamp: 0.4 }); C.quad(...v.reverse(), { col: c.map((q) => q * 0.8), sky: 0.4, lamp: 0.9 }); }
  for (let i = 0; i < n; i++) { const a = -w + i * 2 * w / n, b = a + 2 * w / n, dn = (p) => [p[0], p[1] - 0.16, p[2]], p = at(a, 1), q = at(b, 1); C.quad(dn(p), dn(q), q, p, { col, lamp: 0.4 }); C.quad(dn(q), dn(p), p, q, { col, sky: 0.5, lamp: 0.7 }); }
  for (const e of [-1, 1]) K.bar(P(e * w, 2.75, -0.02), at(e * w, 1), 0.035, { col: [0.12, 0.1, 0.09], lamp: 0.3 });
  // what hangs under it: a wire with bare bulbs, baskets, bunches and plastic things on strings
  K.bar(P(-w, 2.62, -0.75), P(w, 2.58, -0.75), 0.012, { col: [0.05, 0.05, 0.05] });
  for (let i = 0, m = 5 + seed % 4; i < m; i++) { const a = Math.abs(Math.sin(seed * 3.7 + i * 41.3) * 913.7) % 1, u = -w * 0.86 + (i + 0.3 + a * 0.4) / m * w * 1.72, l = 0.12 + 0.28 * ((a * 5.1) % 1), q = P(u, 2.58 - l, -0.75 + (a - 0.5) * 0.2), kind = Math.floor(a * 17) % 5; K.bar([q[0], q[1], q[2]], [q[0], 2.6, q[2]], 0.008, { col: [0.08, 0.08, 0.08] });
    if (kind === 0) B.of('glow').lathe(q[0], q[1] - 0.12, q[2], [[0, 0], [0.04, 0.02], [0.05, 0.06], [0.02, 0.12]], 8, { col: [1, 0.86, 0.62] });
    else if (kind === 1) K.lathe(q[0], q[1] - 0.26, q[2], [[0, 0], [0.1, 0.04], [0.13, 0.13], [0.09, 0.23], [0, 0.26]], 10, { col: [[0.05, 0.42, 0.1], [0.6, 0.1, 0.08], [0.7, 0.5, 0.05]][seed % 3], lamp: 0.6 });
    else if (kind === 2) for (const e of [0, 1, 2]) K.lathe(q[0], q[1] - 0.14 - e * 0.13, q[2], [[0.05, 0], [0.13, 0.06], [0.14, 0.12]], 10, { col: [0.42, 0.29, 0.15], lamp: 0.6 });
    else if (kind === 3) for (let e = 0; e < 7; e++) K.lathe(q[0] + Math.cos(e * 2.4) * 0.035, q[1] - 0.08 - e * 0.05, q[2] + Math.sin(e * 2.4) * 0.035, [[0, 0], [0.032, 0.025], [0, 0.055]], 6, { col: [[0.62, 0.5, 0.36], [0.4, 0.05, 0.03]][seed % 2], lamp: 0.6 });   // strings of garlic, of dried peppers
    else K.lathe(q[0], q[1] - 0.2, q[2], [[0.15, 0], [0.16, 0.015], [0.03, 0.14], [0.015, 0.2]], 12, { col: [0.62, 0.63, 0.62], lamp: 0.7 }); }
  if (seed % 2) { const q = P(0.3, 2.35, -0.9); B.of('glow').lathe(q[0], q[1], q[2], [[0, 0], [0.05, 0.03], [0.055, 0.08], [0.02, 0.14]], 8, { col: [1, 0.86, 0.62] }); K.bar([q[0], q[1] + 0.14, q[2]], P(0.3, 3.2, -0.3), 0.012, { col: [0.05, 0.05, 0.05] }); }
}
// a wide ogee gate before the mouth of every lane that opens on the square
export const mouths = [];   // the gates: [x, z, outward x, outward z, half width]
export const stalls = [];   // where people gather: [x, z, yaw of the side the buyers stand on]
export function gates(B) {
  stalls.length = 0; mouths.length = 0;
  const poly = PLACES.find((q) => q.id === 'shohada').poly, ring = [...poly, poly[0]];
  for (const l of LANES) for (const s of [0, l.path.len]) {
    const p = l.path.at(s, 0); if (distTo(ring, p[0], p[1]) > 5) continue; const d = l.path.dir(s), e = s ? 1 : -1, O = [d[0] * e, d[1] * e], R = [O[1], -O[0]], hw = l.w / 2 + 0.9, hi = l.w / 2 - 0.1, H = B.of('white'), w = { col: CREAM, lamp: 0.4 }; mouths.push([p[0], p[1], O[0], O[1], hw, l.id]);
    const P = (u, y, q = 0) => [p[0] + R[0] * u + O[0] * (0.35 - q), y, p[1] + R[1] * u + O[1] * (0.35 - q)], ogee = (x) => { const a = Math.abs(x); const f = (q) => 1.75 * Math.sqrt(Math.max(0, 1 - ((q - 0.2) / 0.8) ** 2)); return 3 + (a > 0.5 ? f(a) : f(0.5) + 0.886 * (0.5 - a) + 5.75 * (0.5 - a) ** 2.6); };
    H.quad(P(-hw, 0), P(-hi, 0), P(-hi, GT), P(-hw, GT), w); H.quad(P(hi, 0), P(hw, 0), P(hw, GT), P(hi, GT), w);
    const n = 44; for (let i = 0; i < n; i++) { const a = -1 + 2 * i / n, b = a + 2 / n, y0 = ogee(a), y1 = ogee(b); H.quad(P(a * hi, y0), P(b * hi, y1), P(b * hi, GT), P(a * hi, GT), w); H.quad(P(a * hi, y0, 0.6), P(b * hi, y1, 0.6), P(b * hi, y1), P(a * hi, y0), { ...w, sky: 0.5 }); H.quad(P(b * hi, y1, 0.6), P(a * hi, y0, 0.6), P(a * hi, GT, 0.6), P(b * hi, GT, 0.6), { ...w, sky: 0.7 }); const nor = (x) => { const e = 0.004, dx = 2 * e * hi, dy = ogee(Math.min(1, x + e)) - ogee(Math.max(-1, x - e)), l = Math.hypot(dx, dy); return Math.abs(x) < 0.01 ? [0, 1.6] : [-dy / l, dx / l]; }, na = nor(a), nb = nor(b);   // the moulding round the arch: a brown line and a blue one
      for (const [t0, t1, c] of [[0, 0.07, [0.24, 0.13, 0.07]], [0.07, 0.15, BLUE]]) B.of('paint').quad(P(a * hi + na[0] * t0, y0 + na[1] * t0, -0.015), P(b * hi + nb[0] * t0, y1 + nb[1] * t0, -0.015), P(b * hi + nb[0] * t1, y1 + nb[1] * t1, -0.015), P(a * hi + na[0] * t1, y0 + na[1] * t1, -0.015), { col: c, lamp: 0.35 }); }
    for (const e2 of [-1, 1]) { const q = [P(e2 * hi, 0, 0.6), P(e2 * hi, 0), P(e2 * hi, ogee(1)), P(e2 * hi, ogee(1), 0.6)]; if (e2 < 0) q.reverse(); H.quad(...q, { ...w, sky: 0.6 }); const o = [P(e2 * hw, 0), P(e2 * hw, 0, 0.6), P(e2 * hw, GT, 0.6), P(e2 * hw, GT)]; if (e2 < 0) o.reverse(); H.quad(...o, w); }
    { const S = { col: [0.2, 0.13, 0.09], lamp: 0.25 }, K = B.of('paint');   // the unfinished steel frame over the gate, and its blue moulding
      for (const y of [GT + 0.15, GT + 1.5, GT + 2.7]) for (const q of [0.3, 3.2]) K.bar(P(-hw, y, q), P(hw, y, q), 0.16, S); for (let i = 0; i <= 3; i++) { const u = -hw + i * 2 * hw / 3; for (const q of [0.3, 3.2]) K.bar(P(u, GT, q), P(u, GT + 2.8, q), 0.14, S); K.bar(P(u, GT + 2.7, 0.3), P(u, GT + 2.7, 3.2), 0.12, S); K.bar(P(u, GT + 1.5, 0.3), P(u, GT + 1.5, 3.2), 0.12, S); } K.bar(P(-hw, GT - 0.3, -0.05), P(hw, GT - 0.3, -0.05), 0.12, { col: BLUE, lamp: 0.35 });
      // the picture board that hides the upper frame, a dark gap under it (com-shohada-square-of-kazerun-1); its lettering is left out
      const y0 = GT + 0.95, y1 = GT + 3.5, k = [1, 3, 6][Math.round(Math.abs(p[0])) % 3], bw = hw + 0.25, F = (u, y, q) => P(u, y, q - 0.25); B.of('poster').quad(F(-bw, y0, 0), F(bw, y0, 0), F(bw, y1, 0), F(-bw, y1, 0), { uv: [cell(k, 0, 0), cell(k, 1, 0), cell(k, 1, 1), cell(k, 0, 1)], lamp: 0.55 }); K.quad(F(bw, y0, 0.12), F(-bw, y0, 0.12), F(-bw, y1, 0.12), F(bw, y1, 0.12), { col: [0.2, 0.2, 0.2], lamp: 0.2 }); for (const [a, b] of [[[-bw, y0], [bw, y0]], [[-bw, y1], [bw, y1]], [[-bw, y0], [-bw, y1]], [[bw, y0], [bw, y1]]]) K.bar(F(a[0], a[1], 0.06), F(b[0], b[1], 0.06), 0.12, { col: [0.24, 0.25, 0.25], lamp: 0.2 }); }
    for (const [u, q] of [[-hw - 1.9, 3], [hw + 1.9, 3.2], [-hw - 5.4, 3.4]]) { const a = P(u, 0, -q); if (a[0] < ring[0][0] - 400 || streetPosts.some((t) => Math.hypot(t[0] - a[0], t[1] - a[2]) < 1.7)) continue; stall(B, a[0], a[2], Math.atan2(O[0], O[1]) + Math.PI, Math.round(Math.abs(a[0] + a[2] * 3))); streetPosts.push([a[0], a[2], 1.3]); stalls.push([a[0], a[2], Math.atan2(O[0], O[1]) + Math.PI]); }
    H.quad(P(-hw, GT), P(hw, GT), P(hw, GT, 0.6), P(-hw, GT, 0.6), w);
    // the wall between the gate and the nearest shop on either side: the front turns a corner here, the blue glass going round with it (negah-2)
    for (const e2 of [-1, 1]) { const g = P(e2 * hw, 0, 0.05); let best = null, bd = 7; for (const [x, z, a, b, fw] of pavement) { for (const s of [-1, 1]) { const c = [x + b * s * fw / 2 + a * 0.3, z - a * s * fw / 2 + b * 0.3], t = Math.hypot(c[0] - g[0], c[1] - g[2]), side = (c[0] - p[0]) * R[0] + (c[1] - p[1]) * R[1]; if (side * e2 > 0 && t < bd) { bd = t; best = c; } } }
      if (!best || bd < 0.12) continue; const A = e2 < 0 ? best : [g[0], g[2]], C = e2 < 0 ? [g[0], g[2]] : best, W = (y0, y1, m, o, d = 0) => { const L = Math.hypot(C[0] - A[0], C[1] - A[1]), n = [-(C[1] - A[1]) / L * d, (C[0] - A[0]) / L * d]; B.of(m).quad([A[0] + n[0], y0, A[1] + n[1]], [C[0] + n[0], y0, C[1] + n[1]], [C[0] + n[0], y1, C[1] + n[1]], [A[0] + n[0], y1, A[1] + n[1]], o); };
      { const L = Math.hypot(C[0] - A[0], C[1] - A[1]); if (L > 1.6) { const r2 = [(C[0] - A[0]) / L, (C[1] - A[1]) / L], S = (u, y, d = 0) => [(A[0] + C[0]) / 2 + r2[0] * u + r2[1] * d, y, (A[1] + C[1]) / 2 + r2[1] * u - r2[0] * d], h = L / 2 - 0.22, seed = 1 + Math.round(Math.abs(p[0]) + e2);   // a shop comes right up to the gate, its shutter down (negah-2)
        B.of('shutter').quad(S(-h, 0.12, -0.02), S(h, 0.12, -0.02), S(h, 2.62, -0.02), S(-h, 2.62, -0.02), { col: [0.7, 0.72, 0.7], lamp: 0.4 }); for (const e of [-1, 1]) B.of('paint').bar(S(e * h, 0, -0.03), S(e * h, 2.7, -0.03), 0.07, { col: [0.3, 0.31, 0.3], lamp: 0.35 }); B.of('paint').bar(S(-h, 2.7, -0.05), S(h, 2.7, -0.05), 0.2, { col: [0.36, 0.37, 0.35], lamp: 0.35 }); awning(B, S, L / 2, seed % 5 ? seed : seed + 1); } }
      W(0, 5.15, 'white', w); W(5.15, 6, 'paint', { col: GLASS, lamp: 0.15 }); W(6, TOP, 'white', w); for (const [y, h] of MOULD) B.of('paint').bar([A[0], y + h / 2, A[1]], [C[0], y + h / 2, C[1]], h + 0.02, { col: BLUE, lamp: 0.3 }); }
  }
}
export function build(ctx) { const B = new Bufs(); for (let i = 0; i < 4; i++) upper(B, { x: i * 3.6 - 5.4, z: 0, w: 3.6, R: [1, 0], out: [0, 1] }, i + 1); return B.meshes(mats(ctx), new Group()); }
