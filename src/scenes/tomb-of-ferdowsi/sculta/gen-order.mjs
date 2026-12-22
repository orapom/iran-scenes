// Writes order.sculta: the tomb's column (base, shaft, bell, scrolls, double-bull capital, abacus), the pier standing
// on it with its sunk panel, and the entablature that breaks forward over it, plus the entablature along the walls.
//   node gen-order.mjs && sculta eval --scene --smooth 40 -o /tmp/order.glb order.sculta
// Sizes: read on a frontal photo of one face (the two inner columns' axes, 5.30 m apart, are its ruler, ~103 px/m; good
// to ~2 cm), then heights x 0.975 so that the cornice's top is the cube's 10 m. Depths from a steep view from below.
// sculta's language has no powers and no indexing, so the fluted outlines are worked out here and written as numbers.
// Frame: z up, metres, z = 0 at the column's foot, the column's axis at x = y = 0, the front toward -y, the wall's
// face at y = WALL.
import { writeFileSync } from 'node:fs';

const K = 0.975, WALL = 0.6, CH = 5.9;
const f = (v) => (Math.abs(v) < 5e-5 ? 0 : +v.toFixed(4));
const P2 = (a) => '[' + a.map((p) => `(${p.map(f).join(',')})`).join(',') + ']';
const h = (z) => f(z * K);
const lerp = (T, z) => { for (let i = 1; i < T.length; i++) if (z <= T[i][0]) { const [a, u] = T[i - 1], [b, v] = T[i]; return u + (v - u) * (z - a) / (b - a); } return T.at(-1)[1]; };
const round = (r, n) => Array.from({ length: n }, (_, i) => [r(i / n) * Math.cos(2 * Math.PI * i / n), r(i / n) * Math.sin(2 * Math.PI * i / n)]);
const loft = (L) => `loft([${L.map(([z, p]) => `(${h(z)},${P2(p)})`).join(',')}])`;
const revolve = (pts, n) => `revolve(${P2(pts.map(([r, z]) => [r, z * K]))}, segs=${n})`;
const rect = (a, y0 = -a, y1 = a) => [[-a, y0], [a, y0], [a, y1], [-a, y1]];
const steps = (L, r) => loft(L.map(([o, z]) => [z, r(o)]));
const S = [];

// ---- the foot: two square slabs, an upturned bell with round-ended gadroons, a torus
{
  const prof = [[0.5, 0.435], [0.56, 0.437], [0.64, 0.425], [0.74, 0.385], [0.84, 0.335], [0.94, 0.298], [1.04, 0.28]], N = 30, M = 6;
  const L = prof.map(([z, r]) => { const d = 0.02 * Math.min(1, Math.max(0, Math.min((z - 0.5) / 0.07, (1.04 - z) / 0.06))); return [z, round((t) => r - d * (1 - Math.abs(Math.sin(Math.PI * t * N))), N * M)]; });
  S.push(`base = box(1.3, 1.3, ${h(0.15)}, at=(0,0,${h(0.075)})) | add(box(1.02, 1.02, ${h(0.37)}, at=(0,0,${h(0.325)}))) | add(${loft(L)}) | add(${revolve([[0, 1.03], [0.262, 1.03], [0.288, 1.06], [0.293, 1.1], [0.284, 1.145], [0.25, 1.17], [0.25, 1.19], [0, 1.19]], 40)})`);
}
// ---- the shaft: plain, a moulded ring at 2.5 m, then 20 flutes with rounded ends
{
  const N = 20, M = 6, z0 = 2.58, z1 = 5.06;
  const R = (z) => 0.243 - 0.016 * (z - 1.15) / 3.9;
  const zs = [2.5, z0, z0 + 0.02, z0 + 0.05, z0 + 0.09, 3.4, 4.3, z1 - 0.09, z1 - 0.05, z1 - 0.02, z1, 5.12];
  const fl = zs.map((z) => { const e = Math.min(1, Math.max(0, Math.min(z - z0, z1 - z) / 0.09)), d = 0.03 * Math.sqrt(1 - (1 - e) * (1 - e));
    return [z, round((t) => { const u = (t * N) % 1, w = Math.min(1, Math.max(0, (0.5 - Math.abs(u - 0.5)) / 0.42 - 0.12)); return R(z) - d * Math.sqrt(Math.max(0, 1 - (1 - w) * (1 - w))); }, N * M)]; });
  S.push(`shaft = ${revolve([[0, 1.15], [R(1.15), 1.15], [R(1.21), 1.21], [R(1.35), 1.35], [R(2.2), 2.2], [R(2.33), 2.33], [R(2.36), 2.36], [0.258, 2.38], [0.266, 2.41], [0.258, 2.44], [0.25, 2.45], [0.25, 2.5], [0.262, 2.52], [0.262, 2.55], [0.24, 2.57], [0, 2.57]], 40)} | add(${loft(fl)})`);
}
// ---- the bell: a hanging cup, a row of beads, 16 ribbed leaves flaring to a lip
{
  const N = 16, M = 12, prof = [[5.24, 0.325], [5.3, 0.33], [5.4, 0.337], [5.48, 0.35], [5.54, 0.372], [5.575, 0.388]];
  const leaf = prof.map(([z, r], i) => [z, round((t) => { const u = (t * N) % 1, e = Math.abs(u - 0.5) * 2, gap = e > 0.8 ? 0.03 * (1 - i / 5.5) : 0; return r - gap - 0.005 * (Math.round(u * M) % 2); }, N * M)]);
  const beads = Array.from({ length: 32 }, (_, i) => { const a = 2 * Math.PI * i / 32; return `(${f(0.326 * Math.cos(a))},${f(0.326 * Math.sin(a))},${h(5.225)})`; });
  S.push(`bell = ${revolve([[0, 5.04], [0.232, 5.04], [0.262, 5.05], [0.305, 5.08], [0.332, 5.125], [0.336, 5.16], [0.322, 5.19], [0.3, 5.2], [0.3, 5.25], [0, 5.25]], 40)} | add(${loft(leaf)}) | add(${revolve([[0, 5.57], [0.385, 5.57], [0.396, 5.58], [0.396, 5.6], [0.38, 5.612], [0, 5.612]], 48)}) | add(icosphere(0.02, subdiv=1, at=[${beads.join(',')}]))`);
}
// ---- the scrolls: a reeded square core, and on each of its four sides two scrolls low and two high. A scroll is one
// turned roll: ridges along it, and at each end a ring and a boss
{
  const roll = (R, W) => { const e = W / 2, p = [[0, -e - 0.012], [0.018, -e - 0.01], [0.026, -e + 0.006], [R * 0.62, -e + 0.006], [R * 0.7, -e - 0.004], [R * 0.95, -e], [R, -e + 0.02]];
    for (const t of [-0.55, -0.2, 0.2, 0.55]) p.push([R, e * (t - 0.08)], [R - 0.012, e * t], [R, e * (t + 0.08)]);
    return [...p, ...p.slice(0, 7).reverse().map(([r, z]) => [r, -z])]; };
  const q = []; const a = 0.165, n = 4;
  for (const [cx, cy, ux, uy] of [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]]) for (let i = 0; i < n * 4; i++) { const t = i / (n * 4), b = 0.02 * Math.abs(Math.sin(Math.PI * t * n)); q.push([a * (cx + 2 * ux * t) + uy * b, a * (cy + 2 * uy * t) - ux * b]); }
  const rolls = [[5.695, 0.275, 0.084], [5.87, 0.25, 0.08], [6.33, 0.285, 0.094], [6.515, 0.26, 0.085]];
  const side = rolls.map(([z, d, R]) => `(revolve(${P2(roll(R, 0.33))}, segs=18) | rot(0, 90, 0) | move(0, ${f(-d)}, ${h(z)}))`);
  // the bands that carry each pair out from the core
  for (const [z0, z1, d] of [[5.63, 5.92, 0.26], [6.26, 6.57, 0.27]]) side.push(`box(0.29, ${f(d - 0.1)}, ${h(z1 - z0)}, at=(0, ${f(-(d + 0.1) / 2)}, ${h((z0 + z1) / 2)}))`);
  S.push(`_side = union([${side.join(', ')}])`);
  S.push(`scrolls = extrude2d(${P2(q)}, ${h(5.6)}, ${h(6.66)}) | add(union([_side, _side | rot(0,0,90), _side | rot(0,0,180), _side | rot(0,0,270)]))`);
}
// ---- the two kneeling bulls, back to back along the wall, a saddle block between them, and the abacus on their backs
{
  const ell = (rx, ry, rz, x, y, z, ry2 = 0, seg = 18) => `(sphere(1, segs=${seg}, rings=${Math.round(seg * 0.6)}) | scale(${rx}, ${ry}, ${rz}) | rot(0, ${ry2}, 0) | move(${x}, ${y}, ${h(z)}))`;
  const oct = (r, k = 1) => P2(Array.from({ length: 10 }, (_, i) => [r * Math.cos(i * Math.PI / 5), r * k * Math.sin(i * Math.PI / 5)]));
  const sw = (r, pts, e = 0.8, k = 1) => `sweep(${oct(r, k)}, bezier([${pts.map(([x, y, z]) => `(${f(x)},${f(y)},${h(z)})`).join(',')}], segs=9), scale_end=${e})`;
  const half = [
    ell(0.29, 0.275, 0.27, 0.19, 0, 6.97), ell(0.2, 0.25, 0.25, 0.31, 0, 6.99),
    ell(0.16, 0.17, 0.2, 0.41, 0, 7.05, 20),                        // the neck, chin drawn in
    ell(0.105, 0.115, 0.135, 0.485, 0, 7.075, 8),                    // the brow
    ell(0.07, 0.08, 0.14, 0.51, 0, 6.965, -8), ell(0.062, 0.078, 0.06, 0.515, 0, 6.87),   // the face, the muzzle
  ];
  for (const s of [-1, 1]) {
    half.push(ell(0.022, 0.02, 0.026, 0.545, s * 0.088, 7.075, 0, 10));   // the eye
    half.push(sw(0.06, [[0.47, s * 0.09, 7.09], [0.43, s * 0.24, 7.1], [0.38, s * 0.3, 7.19], [0.29, s * 0.29, 7.25]], 0.4, 0.55));   // the ear, laid back
    half.push(sw(0.028, [[0.5, s * 0.07, 7.16], [0.54, s * 0.12, 7.2], [0.56, s * 0.13, 7.23], [0.56, s * 0.1, 7.28]], 0.5));        // the horn
    half.push(sw(0.095, [[0.08, s * 0.2, 6.85], [0.24, s * 0.24, 6.83], [0.4, s * 0.23, 6.79], [0.53, s * 0.2, 6.755]], 0.68));       // the foreleg to the knee
    half.push(sw(0.06, [[0.53, s * 0.2, 6.74], [0.46, s * 0.21, 6.7], [0.32, s * 0.2, 6.7], [0.14, s * 0.17, 6.71]], 0.9));     // and folded back under it
    half.push(ell(0.21, 0.075, 0.075, 0.32, s * 0.2, 6.765, 6));                                                               // thigh and shank pressed together
    half.push(sw(0.014, [[0.12, s * 0.285, 7.0], [0.2, s * 0.295, 6.92], [0.3, s * 0.28, 6.9], [0.42, s * 0.16, 6.86]], 1));        // the harness's straps
    half.push(sw(0.014, [[0.2, s * 0.2, 7.18], [0.29, s * 0.27, 7.08], [0.34, s * 0.27, 6.97], [0.36, s * 0.24, 6.86]], 1));
  }
  S.push(`_half = union([${half.join(', ')}])`);
  const fr = (s) => [`box(0.2, 0.03, ${h(0.17)}, at=(0, ${f(s * 0.3)}, ${h(7.085)})) | cut(box(0.15, 0.03, ${h(0.12)}, at=(0, ${f(s * 0.313)}, ${h(7.085)}))) | add(cyl(0.045, 0.03, segs=12, axis="y", at=(0, ${f(s * 0.3)}, ${h(7.085)}))) | add(sphere(0.02, segs=8, at=(0, ${f(s * 0.315)}, ${h(7.085)})))`,
    ...Array.from({ length: 9 }, (_, i) => { const t = -1 + i / 4; return `icosphere(0.017, subdiv=1, at=(${f(t * 0.16)}, ${f(s * (0.25 + 0.012 * (1 - t * t)))}, ${h(6.95 + 0.07 * t * t)}))`; })];
  S.push(`bulls = _half | add(_half | rot(0,0,180)) | add(box(0.2, 0.58, ${h(0.3)}, at=(0,0,${h(7.12)}))) | add(box(0.23, 0.64, ${h(0.045)}, at=(0,0,${h(7.215)}))) | add(box(0.5, 0.3, ${h(0.12)}, at=(0,0,${h(6.68)}))) | add(union([${[...fr(-1), ...fr(1)].join(', ')}]))`);
  S.push(`abacus = ${steps([[0.16, 7.17], [0.42, 7.235], [0.54, 7.25], [0.555, 7.26], [0.6, 7.275], [0.625, 7.3], [0.63, 7.315], [0.64, 7.32], [0.64, 7.385]], rect)}`);
}
// ---- the pier on it, its front a panel sunk in four steps
{
  const y0 = -0.58, y1 = WALL + 0.05;
  const cuts = [[0.475, 7.52, 8.86, 0.035], [0.44, 7.52, 8.82, 0.07], [0.4, 7.52, 8.78, 0.105], [0.35, 7.53, 8.73, 0.17]].map(([w, a, b, d]) => `box(${2 * w}, ${2 * d}, ${h(b - a)}, at=(0, ${y0}, ${h((a + b) / 2)}))`);
  S.push(`pier = box(1.18, ${f(y1 - y0)}, ${h(9.06 - 7.38)}, at=(0, ${f((y0 + y1) / 2)}, ${h((9.06 + 7.38) / 2)})) | cut(union([${cuts.join(', ')}])) | flat()`);
}
// ---- the entablature: a fillet, a hollow for the dentils, a band, a cyma flaring out, a fascia (heights are final)
const ENT = [[0, 8.76], [0.03, 8.8], [0.03, 8.86], [0.05, 8.88], [0.075, 8.91], [0.085, 8.96], [0.085, 9.0], [0.03, 9.0], [0.03, 9.25], [0.15, 9.25], [0.15, 9.38], [0.17, 9.39], [0.18, 9.46], [0.195, 9.54], [0.225, 9.62], [0.27, 9.68], [0.285, 9.7], [0.285, 9.74], [0.305, 9.75], [0.305, 9.93], [0.25, 10]];
const dent = (x, y, ax) => (ax ? `(${f(y)},${f(x)},9.14)` : `(${f(x)},${f(y)},9.14)`);
{
  const raw = (r) => `loft([${ENT.map(([o, z], i) => `(${f(z + i * 1e-4)},${P2(r(o))})`).join(',')}])`;
  const D = [];
  for (let i = 0; i < 8; i++) D.push(dent(-0.56 + i * 0.16, -0.58 - 0.06, 0));
  for (const s of [-1, 1]) for (let i = 1; i < 6; i++) D.push(dent(-0.58 - 0.06 + i * 0.16, s * 0.65, 1));
  S.push(`breakout = ${raw((o) => rect(0.59 + o, -0.58 - o, WALL + 0.08))} | add(box(0.1, 0.1, 0.19, at=[${D.join(',')}])) | flat()`);
  // along the walls: a ring round the whole cube (its own origin: the cube's axis), 3 cm lower in the dentils
  S.push(`cornice = ${raw((o) => rect(CH + o))} | flat()`);
}
const src = `# GENERATED by gen-order.mjs: edit that, not this.\n${S.join('\n')}\n`;
writeFileSync(new URL('./order.sculta', import.meta.url), src);
console.log(`order.sculta ${src.length} bytes`);
