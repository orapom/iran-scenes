// The interiors' own painted atlas (44 x 24 m at 93 px/m) and light: white and pale blue stucco with small mirrors,
// mirror work, windows behind draped curtains, tiled dado, carpets and paintings (plain landscapes, not the real works).
// The rooms are lit by their chandeliers and by the south windows, in the shader: no sun reaches in through the roofs.
// (refs/x/f23, f31, f83; refs3/web/w1_066 to w1_082.)
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, MeshBasicMaterial, Float32BufferAttribute } from 'three';
import { painter, archPts } from '../paint.js';
import { sharedUniforms } from '../alone.js';

export const meta = {
  id: 'golestan-palace/interior-atlas', name: { fa: 'گچ‌بری و آینه‌کاری تالارها', en: 'Stucco and mirror work of the halls' }, kind: 'material', place: 'golestan-palace', made: 'code',
  size: { w: 44, d: 0, h: 24 }, sources: ['places/golestan-palace/NOTES.md'],
};
const AW = 44, AH = 24;
export const IN = { vault: [0.1, 0.1, 10.4, 10.4], west: [10.7, 0.1, 10.4, 10.4], north: [21.3, 0.1, 10.7, 10.4], south: [32.2, 0.1, 10.7, 10.4], arch: [0.1, 10.8, 10.4, 6.4], pier: [10.7, 10.8, 1.4, 5], floor: [12.3, 10.8, 4, 4], carpet: [16.6, 10.8, 7, 4.6], mirror: [23.8, 10.8, 6, 6], white: [30, 10.8, 3, 3], dado: [33.2, 10.8, 6, 1.1], gold: [33.2, 12.1, 1, 1], red: [34.4, 12.1, 1, 1], marble: [35.6, 12.1, 3, 1], wood: [38.8, 12.1, 1, 1], paint: [33.2, 13.4, 6, 1.7], drape: [39.6, 10.8, 3.2, 6.2], cream: [40, 17.4, 2, 2], ceil: [0.1, 17.4, 6, 6], green: [6.4, 17.4, 2, 1] };
// lay a geometry on a cell: u and v run 0..1 over the cell, taken from the position by f(x, y, z)
export function lay(g, cell, f) {
  const [ax, ay, w, h] = IN[cell], p = g.attributes.position, uv = new Float32Array(p.count * 2), e = 0.015;
  for (let i = 0; i < p.count; i++) { const [u, v] = f(p.getX(i), p.getY(i), p.getZ(i)); uv[i * 2] = (ax + e + u * (w - 2 * e)) / AW; uv[i * 2 + 1] = (ay + e + v * (h - 2 * e)) / AH; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
export const tint = (g, cell) => lay(g, cell, (x, y, z) => [Math.abs(Math.sin(x * 3.1 + z * 2.3)) * 0.8 + 0.1, Math.abs(Math.sin(y * 2.7)) * 0.8 + 0.1]);

function atlas() {
  const p = painter(4096, Math.round(4096 * AH / AW), AW, AH, 0, 6011), { fill, stroke, rectPts, clip, floral, medallion, a, r, R } = p;
  let ox = 0, oy = 0; const at = (n) => { [ox, oy] = IN[n]; }, Rc = (xa, xb, ya, yb) => rectPts(ox + xa, ox + xb, oy + ya, oy + yb), Ar = (xa, xb, ya, sp, sh = 0.06, n = 18) => archPts(ox + xa, ox + xb, oy + ya, oy + sp, n, sh);
  const disc = (x, y, q, n = 28) => Array.from({ length: n }, (_, k) => [ox + x + Math.cos(k / n * 6.2832) * q, oy + y + Math.sin(k / n * 6.2832) * q]);
  const W0 = '#d3d5e2', W1 = '#f3f0e6', W2 = '#b7bacd', MIR = '#aeb3b0';
  const spark = (x, y, s) => fill([[ox + x, oy + y - s], [ox + x + s, oy + y], [ox + x, oy + y + s], [ox + x - s, oy + y]], '#e8ebe6', 1, 0.2, 0.6);
  // raised white scrolls, paired about the line x = c: stems that curl into leaves, with a mirror set here and there
  // raised white arabesque, paired about the middle: a stem winding upwards that throws a spiral to each side in turn,
  // leaves along it, a small mirror in the eye of every other spiral
  const scrolls = (xa, xb, ya, yb, s0, lw0 = 0.05) => {
    const s = s0 * 0.62, lw = lw0 * 0.55, c = ox + (xa + xb) / 2, cols = Math.max(1, Math.round((xb - xa) / 2 / (s * 1.9))), cw = (xb - xa) / 2 / cols;
    const line = (L, w) => { stroke(L.map(([u, v]) => [u + 0.014, v - 0.014]), W2, w, 0.5, true); stroke(L, W1, w, 0.78, true); }, leaf = (x, y, an, l) => { const P = (u, v) => [x + Math.cos(an) * u - Math.sin(an) * v, y + Math.sin(an) * u + Math.cos(an) * v]; fill([P(0, 0), P(l * 0.4, l * 0.24), P(l, 0), P(l * 0.4, -l * 0.24)], W1, 0, 0.7, 0.8); };
    for (const m of [-1, 1]) for (let i = 0; i < cols; i++) { const cx = c + m * (i + 0.5) * cw, S = []; for (let y = ya + 0.03; y <= yb - 0.03; y += 0.05) S.push([cx + Math.sin((y - ya) / s * Math.PI) * cw * 0.2 * m, oy + y]); if (S.length > 1) line(S, lw);
      for (let y = ya + s * 0.5, k = 0; y < yb - s * 0.4; y += s, k++) { const d = k % 2 ? 1 : -1, q = Math.min(cw * 0.42, s * 0.5), ex = cx + m * d * cw * 0.24, ey = oy + y, L = []; for (let t = 0; t <= 1; t += 0.05) { const rr = q * (1 - t * 0.82), an = -1.9 + t * 8.2; L.push([ex + m * d * Math.cos(an) * rr, ey + Math.sin(an) * rr]); } line(L, lw); for (let t = 0.05; t < 0.6; t += 0.14) { const rr = q * (1 - t * 0.82), an = -1.9 + t * 8.2; leaf(ex + m * d * Math.cos(an) * rr, ey + Math.sin(an) * rr, m * d > 0 ? an + 0.5 : Math.PI - an - 0.5, s * 0.22); } if (k % 2) spark(ex - ox, y, 0.028); else fill(disc(ex - ox, y, s * 0.07, 8), W1, 0, 0.7, 0.85); } }
  };
  const beads = (pts, w = 0.14) => { stroke(pts, W2, w + 0.05, 0.6); stroke(pts, W1, w, 0.75); stroke(pts, '#cfd1dc', w * 0.3, 0.6); let d = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0); for (; d < l; d += 0.28) { const x = x0 + (x1 - x0) * d / l - ox, y = y0 + (y1 - y0) * d / l - oy; spark(x, y, w * 0.24); } d -= l; } };
  const mirrors = (pts, s) => { let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const [x, y] of pts) { xa = Math.min(xa, x); xb = Math.max(xb, x); ya = Math.min(ya, y); yb = Math.max(yb, y); } fill(pts, '#8f938e', 1, 0.2, 0.4); clip(pts, () => { for (let y = ya, j = 0; y < yb + s; y += s / 2, j++) for (let x = xa + (j % 2) * s / 2; x < xb + s; x += s) { const k = r(); fill([[x, y - s * 0.46], [x + s * 0.46, y], [x, y + s * 0.46], [x - s * 0.46, y]], k < 0.3 ? '#dfe3dc' : k < 0.55 ? '#a7aca6' : k < 0.68 ? '#c2a870' : '#7a807d', 1, 0.15, 0.5); } }); };
  const curtained = (c, w, y0, sp) => { const q = Ar(c - w / 2, c + w / 2, y0, sp, 0); beads(Ar(c - w / 2 - 0.12, c + w / 2 + 0.12, y0, sp, 0), 0.16); fill(q, '#f7f8f4', 0.35, 0.4, 0.4); clip(q, () => {
    for (const x of [c - w / 6, c + w / 6]) stroke([[ox + x, oy + y0], [ox + x, oy + sp + w / 2]], '#d9dad6', 0.05, 0.45, true); for (let y = y0 + 1.1; y < sp + w / 2; y += 1.1) stroke([[ox + c - w / 2, oy + y], [ox + c + w / 2, oy + y]], '#d9dad6', 0.05, 0.45, true);
    for (const m of [-1, 1]) for (let k = 0; k < 9; k++) { const u = k / 8, top = sp + w * 0.5, L = []; for (let i = 0; i <= 12; i++) { const t = i / 12; L.push([ox + c + m * (w / 2 - u * w * 0.5 * Math.pow(Math.abs(t - 0.32) / 0.68, 1.5) - 0.03), oy + top - t * (top - y0)]); } stroke(L, ['#a9a296', '#8d877c', '#beb7a9'][k % 3], 0.12, 0.6, true); }
    for (let k = 0; k < 5; k++) { const L = []; for (let i = 0; i <= 12; i++) { const t = i / 12; L.push([ox + c - w / 2 + t * w, oy + sp + w * 0.42 - k * 0.09 - Math.sin(t * Math.PI) * (0.35 + k * 0.05)]); } stroke(L, k % 2 ? '#8d877c' : '#b5aea0', 0.1, 0.65, true); } }); };
  { at('vault'); fill(Rc(0, 10.4, 0, 10.4), W0, 0, 0.8, 0.5); const c = 5.2;   // a rosette of mirrors with a net of pointed petals round it, a cartouche in each corner
    for (let j = 0; j < 7; j++) { const n = 24, q = 1.3 + j * 0.34; for (let k = 0; k < n; k++) { const t = (k + (j % 2) / 2) / n * 6.2832, d = 6.2832 / n / 2, P = (an, rr) => [ox + c + Math.cos(an) * rr, oy + c + Math.sin(an) * rr]; stroke([P(t - d, q), P(t, q + 0.36), P(t + d, q)], W1, 0.055, 0.7, true); if (j > 3) spark(c + Math.cos(t) * (q + 0.36), c + Math.sin(t) * (q + 0.36), 0.045); } }
    mirrors(disc(c, c, 1.25), 0.16); beads(disc(c, c, 1.25).concat(disc(c, c, 1.25).slice(0, 1)), 0.12); beads(disc(c, c, 3.75, 40).concat(disc(c, c, 3.75, 40).slice(0, 1)), 0.09);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = c + sx * 3.7, y = c + sy * 3.7, q = disc(x, y, 0.95, 8); beads(q.concat(q.slice(0, 1)), 0.12); mirrors(disc(x, y, 0.3), 0.1); } beads(Rc(0.1, 10.3, 0.1, 10.3), 0.16); }
  { at('west'); fill(Rc(0, 10.4, 0, 10.4), W0, 0, 0.8, 0.5); const q = Ar(0.5, 9.9, 1.1, 5.0, 0.06); mirrors(q, 0.17); clip(q, () => { for (const m of [-1, 1]) for (let y = 1.8; y < 9.5; y += 1.25) for (let x = 0.6; x < 4.6; x += 1.2) { const L = []; for (let k = 0; k <= 16; k++) { const t = k / 16; L.push([ox + 5.2 + m * (x + Math.cos(t * 5 + y) * 0.5 * (1 - t * 0.75)), oy + y + Math.sin(t * 5 + y) * 0.5 * (1 - t * 0.75)]); } stroke(L, '#efe9d4', 0.07, 0.8, true); } }); beads(q, 0.3); beads(Ar(1.2, 9.2, 1.1, 4.9, 0.06), 0.12); fill(Rc(0, 10.4, 0, 1.1), '#5d6a5c', 0, 0.3, 0.6); }
  { at('north'); fill(Rc(0, 10.7, 0, 10.4), W0, 0, 0.8, 0.5); scrolls(1, 9.7, 6.6, 9.6, 0.75, 0.05);   // three arched mirrors over a marble shelf
    for (const [c, w, sp] of [[1.9, 2.3, 3.6], [5.35, 2.9, 4.2], [8.8, 2.3, 3.6]]) { const q = Ar(c - w / 2, c + w / 2, 1.2, sp, 0); fill(q, W0, 0, 0.7, 0.45); const m = Rc(c - w / 2 + 0.25, c + w / 2 - 0.25, 1.3, sp - 0.1); fill(m, '#8d8f86', 0.1, 0.1, 0.4); clip(m, () => { for (let k = 0; k < 26; k++) fill(disc(c + R(-1, 1), R(1.6, sp - 0.3), R(0.02, 0.05), 6), '#ffe9b8', 1, 0.2, 0.4); for (let k = 0; k < 7; k++) fill(Rc(c + R(-1.2, 1), c + R(-1, 1.2), R(1.3, 2), R(2, sp)), 'rgba(200,196,182,.25)', 0, 0.2, 0.4); }); beads(m.concat(m.slice(0, 1)), 0.14); scrolls(c - w / 2 + 0.2, c + w / 2 - 0.2, sp + 0.05, sp + w / 2 - 0.1, 0.5, 0.045); beads(q, 0.16); }
    fill(Rc(0, 10.7, 0, 1.1), '#5d6a5c', 0, 0.3, 0.6); for (let k = 0; k < 90; k++) stroke([[ox + R(0, 10.6), oy + R(0, 1)], [ox + R(0, 10.6), oy + R(0, 1)]].map(([x, y], i, L) => (i ? [L[0][0] + R(-0.5, 0.5), y] : [x, y])), 'rgba(190,200,180,.35)', 0.015, 0.6, true); fill(Rc(0, 10.7, 1.05, 1.2), '#ece8dc', 0, 0.3, 0.8); }
  { at('south'); fill(Rc(0, 10.7, 0, 10.4), W0, 0, 0.8, 0.5); scrolls(0.4, 10.3, 6.9, 9.8, 0.75, 0.05); for (const c of [1.95, 5.35, 8.75]) curtained(c, 2.3, 0.25, 4.6); for (const x of [0.05, 3.3, 6.7, 9.98]) scrolls(x, x + 0.68, 0.6, 6.2, 0.5, 0.04); fill(Rc(0, 10.7, 0, 0.25), '#5d6a5c', 0, 0.3, 0.6); }
  { at('arch'); fill(Rc(0, 10.4, 0, 6.4), W0, 0, 0.8, 0.5); scrolls(0, 10.4, 0.1, 6.3, 0.62, 0.05); }
  { at('pier'); fill(Rc(0, 1.4, 0, 5), W0, 0, 0.8, 0.5); scrolls(0.12, 1.28, 2.9, 4.9, 0.52, 0.05); mirrors(Rc(0.12, 1.28, 0.95, 2.8), 0.11); fill(Rc(0.32, 1.08, 1.15, 2.6), '#a3a79f', 1, 0.1, 0.45); beads(Rc(0.12, 1.28, 0.95, 2.8), 0.1); fill(Rc(0, 1.4, 0, 0.9), '#5d6a5c', 0, 0.3, 0.6); stroke(Rc(0.03, 1.37, 0.03, 4.97), W1, 0.07, 0.8); }
  { at('floor'); fill(Rc(0, 4, 0, 4), '#c9a64a', 0, 0.35, 0.5); for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = i * 0.25, y = j * 0.25, k = r(); fill(Rc(x + 0.006, x + 0.244, y + 0.006, y + 0.244), k < 0.4 ? '#cfae5a' : k < 0.6 ? '#c9b98a' : k < 0.75 ? '#8e8f86' : k < 0.88 ? '#6f84a0' : '#c08a72', 0, 0.3, 0.5); for (let m = 0; m < 5; m++) fill(disc(x + R(0.04, 0.21), y + R(0.04, 0.21), R(0.012, 0.035), 6), ['#f0e4c0', '#4a5f90', '#a8506a', '#6a8a58'][(r() * 4) | 0], 0, 0.3, 0.52); } }
  { at('carpet'); fill(Rc(0, 7, 0, 4.6), '#6a1f24', 0, 0.95, 0.5); floral(Rc(0.1, 6.9, 0.1, 4.5), { bg: '#2a2f4c', scrolls: ['#b89a68', '#8a4a44', '#6a7a86'], line: '#1c2036', roses: [['#a8524c', '#d9b8a0'], ['#6f7f94', '#c9c4b0']], leaves: ['#5f6a4a', '#46587a'], buds: ['#d9c8a0', '#a8524c'], bw: 0.12, sp: 0.4, borderCol: '#c9b088' }); floral(Rc(0.8, 6.2, 0.8, 3.8), { bg: '#7a2428', scrolls: ['#c9a878', '#3f4a70', '#b07a5a'], line: '#4a1418', roses: [['#d9b89a', '#f0e0c4'], ['#3a4870', '#9aa6b8']], leaves: ['#6a7450', '#40507a'], buds: ['#e0cfa8', '#c08a4a'], bw: 0.1, sp: 0.36, borderCol: '#c9b088' }); }
  { at('mirror'); mirrors(Rc(0, 6, 0, 6), 0.2); for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) { const q = Rc(k * 2 + 0.1, k * 2 + 1.9, j * 3 + 0.1, j * 3 + 2.9); stroke(q.concat(q.slice(0, 1)), '#b89a5c', 0.09, 0.8, true); const m = Rc(k * 2 + 0.45, k * 2 + 1.55, j * 3 + 0.5, j * 3 + 2.5); fill(m, '#9aa09b', 1, 0.1, 0.45); stroke(m.concat(m.slice(0, 1)), '#d9d3bc', 0.05, 0.75, true); } }
  { at('ceil'); mirrors(Rc(0, 6, 0, 6), 0.16); for (let k = 0; k <= 5; k++) for (const v of [0, 1]) { const t = k * 1.2; stroke(v ? [[ox + t, oy], [ox + t, oy + 6]] : [[ox, oy + t], [ox + 6, oy + t]], '#8a6a34', 0.14, 0.75, true); stroke(v ? [[ox + t, oy], [ox + t, oy + 6]] : [[ox, oy + t], [ox + 6, oy + t]], '#d9b65a', 0.04, 0.8, true); } for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) medallion({ x: ox + i * 1.2 + 0.6, y: oy + j * 1.2 + 0.6, w: 0.5, h: 0.5, kind: 'rose' }); }
  { at('white'); fill(Rc(0, 3, 0, 3), W0, 0, 0.8, 0.5); at('cream'); fill(Rc(0, 2, 0, 2), '#efe8d6', 0.1, 0.8, 0.5); at('gold'); fill(Rc(0, 1, 0, 1), '#c39a42', 0, 0.35, 0.5); at('red'); fill(Rc(0, 1, 0, 1), '#8e1a22', 0, 0.9, 0.5); at('wood'); fill(Rc(0, 1, 0, 1), '#5a3520', 0, 0.6, 0.5); at('green'); fill(Rc(0, 2, 0, 1), '#5d6a5c', 0, 0.4, 0.5); }
  { at('marble'); fill(Rc(0, 3, 0, 1), '#e3ded2', 0, 0.4, 0.5); for (let k = 0; k < 26; k++) { let x = R(0, 3), y = R(0, 1); const L = [[ox + x, oy + y]]; for (let i = 0; i < 6; i++) { x = Math.min(3, Math.max(0, x + R(-0.2, 0.25))); y = Math.min(1, Math.max(0, y + R(-0.1, 0.1))); L.push([ox + x, oy + y]); } stroke(L, 'rgba(120,118,124,.4)', 0.012, 0.5, true); } }
  { at('dado'); fill(Rc(0, 6, 0, 1.1), '#d8c8a0', 0, 0.35, 0.5); floral(Rc(0, 6, 0.05, 1.05), { bg: '#d9b34a', scrolls: ['#3f6fae', '#5fa6b4', '#e9dcae'], line: '#7a6a3a', roses: [['#b45a86', '#e6bccc'], ['#4a6ab0', '#c9d4e4']], leaves: ['#3f7f5a', '#3a62a4'], buds: ['#f3eee0', '#22479a'], bw: 0.06, sp: 0.36 }); }
  { at('paint'); for (let k = 0; k < 3; k++) { const x = k * 2; fill(Rc(x, x + 1.96, 0, 1.7), '#b58f3e', 0, 0.4, 0.7); stroke(Rc(x + 0.12, x + 1.84, 0.12, 1.58), '#7a5a22', 0.05, 0.75); const q = Rc(x + 0.18, x + 1.78, 0.18, 1.52); fill(q, ['#8fa2ae', '#a8a48c', '#7f94a4'][k], 0, 0.5, 0.5); clip(q, () => { for (let j = 0; j < 4; j++) { const L = [[ox + x, oy + 0.1]]; for (let i = 0; i <= 10; i++) L.push([ox + x + i * 0.2, oy + 1.0 - j * 0.2 + Math.sin(i * 1.3 + j * 2 + k) * 0.12]); L.push([ox + x + 2, oy + 0.1]); fill(L, ['#6f8088', '#5f7058', '#4f5c3c', '#3f4630'][j], 0, 0.5, 0.5); } }); } }
  { at('drape'); fill(Rc(0, 3.2, 0, 6.2), '#c9882e', 0, 0.8, 0.5); for (let k = 0; k < 44; k++) stroke([[ox + k * 0.074, oy], [ox + k * 0.074 + 0.03, oy + 6.2]], k % 3 ? 'rgba(90,50,14,.35)' : 'rgba(250,210,130,.35)', 0.03, 0.5, true); }
  void a; return p;
}
export function interiorMaterial(U, lights) {   // lights: chandeliers [s, y, d] in the building's frame
  const P = atlas(), T = (c, srgb) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; }, data = T(P.cd, false);
  const m = new MeshBasicMaterial({ map: T(P.ca, true), fog: false });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tData: { value: data }, uNight: U.uNight });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL, vNo, vE;').replace('#include <project_vertex>', '#include <project_vertex>\nvL = position; vNo = normal; vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tData; uniform float uNight; varying vec3 vL, vNo, vE;
      const vec3 CH[${lights.length}] = vec3[${lights.length}](${lights.map((l) => `vec3(${l.map((x) => x.toFixed(2)).join(', ')})`).join(', ')});
      float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec4 dt = texture2D(tData, vMapUv); vec2 px = 1.0 / vec2(textureSize(tData, 0));
        vec3 n = normalize(gl_FrontFacing ? vNo : -vNo), V = normalize(vE - vL), ax = abs(n);
        vec3 tu = ax.y > 0.7 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(n.z, 0.0, -n.x)), tv = cross(n, tu);
        float bx = texture2D(tData, vMapUv + vec2(px.x, 0.0)).b - texture2D(tData, vMapUv - vec2(px.x, 0.0)).b, by = texture2D(tData, vMapUv + vec2(0.0, px.y)).b - texture2D(tData, vMapUv - vec2(0.0, px.y)).b;
        vec3 nb = normalize(n - (tu * bx + tv * by) * 1.4);
        vec3 L = vec3(0.38, 0.36, 0.345), gl = vec3(0.0); float mir = smoothstep(0.55, 0.8, dt.r);
        vec2 cell = floor(vec2(dot(vL, tu), dot(vL, tv)) * 19.0); vec3 nm = normalize(n + (vec3(h2(cell), h2(cell + 7.0), h2(cell + 19.0)) - 0.5) * 0.5), Rf = reflect(-V, nm);
        for (int i = 0; i < ${lights.length}; i++) { vec3 q = CH[i] - vL; float d2 = dot(q, q); q *= inversesqrt(d2); L += vec3(1.0, 0.88, 0.7) * (0.35 + 0.65 * max(dot(nb, q), 0.0)) * 6.5 / (9.0 + d2); gl += vec3(1.0, 0.85, 0.6) * pow(max(dot(Rf, q), 0.0), 60.0) * 14.0 / (6.0 + d2 * 0.25); }
        float win = exp(min(vL.z + 0.8, 0.0) / 6.0) * (1.0 - uNight);
        L += vec3(0.86, 0.93, 1.0) * win * (0.16 + 0.6 * max(nb.z, 0.0) + 0.2 * max(nb.y, 0.0));
        gl += vec3(0.85, 0.92, 1.0) * pow(max(Rf.z, 0.0), 14.0) * (1.0 - uNight) * 0.3;
        float glass = smoothstep(0.25, 0.32, dt.r) * (1.0 - smoothstep(0.38, 0.45, dt.r));   // the panes: daylight outside, dark at night
        diffuseColor.rgb = diffuseColor.rgb * mix(L, L * 1.05, mir) + gl * mir;
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.95, 1.0, 1.05), vec3(0.03, 0.04, 0.07), uNight), glass);`);
  };
  m.customProgramCacheKey = () => 'gp-interior-' + lights.length; return m;
}
export function build() { return interiorMaterial(sharedUniforms(), [[0, 4, 0]]); }
