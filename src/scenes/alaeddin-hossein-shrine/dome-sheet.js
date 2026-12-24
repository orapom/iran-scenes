// The dome's glazed bricks, brick by brick, laid out from photo c2015-dome unrolled through its solved camera (counts in
// NOTES.md#dome): a net of tall double lozenges and small white ones between them, 96 columns round and nine rows up the
// curve (0.86 m a row), sixteen repeats round. Mustard, turquoise and ivory cells climb in tiers: ivory clusters at 2.5,
// 5.1 and 7.8 m, mustard zigzags round them, every cell edged in deep blue. Under the net a band of hooked mustard
// lozenges between chequered lines, over it a worn turquoise band, then gold posts and white kites up to the tip.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/dome-sheet', name: { fa: 'کاشی معقلی گنبد', en: "The dome's glazed brickwork" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 38.5, d: 0, h: 15.05 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#dome', 'reference photo c2015-dome (SOURCES.md)'],
  budget: { tris: 0, textures: 1 },
};
export const DOME_LEN = 15.05, BRICKS = [1152, 418];   // half bricks round, courses up the curve
const T = [112, 160, 154], O = [220, 168, 84], W = [240, 234, 214], N = [80, 74, 92], X = [0, 0, 0], REP = 72, COL = 12, ROW = 24, Y0 = 70.5;
// the cells' colours by row, for the columns 0, 1, 2, 3 away from the repeat's middle
const TIER = { '-2': [T, T, W, T], '-1': [T, W, T, X], 0: [W, T, O, T], 1: [T, O, T, T], 2: [O, T, T, T], 3: [T, T, T, W], 4: [O, T, T, T], 5: [T, O, T, T], 6: [W, T, O, T], 7: [T, W, T, X], 8: [T, T, W, T] };

const net = (x, y) => {
  const u = x / COL, v = (y - Y0) / ROW, i0 = Math.floor(u), j0 = Math.floor(v); let s = 9, cell = null, m = 99;
  for (let i = i0; i <= i0 + 1; i++) for (let j = j0; j <= j0 + 1; j++) { const du = Math.abs(u - i), dv = v - j;
    if ((i + j) & 1) s = Math.min(s, 12 * (du + Math.abs(dv) * 2)); else { const q = 12 * (du + Math.abs(Math.abs(dv) - 0.25) * 2); if (q < m) { m = q; const c = ((i % 6) + 6) % 6; cell = [(TIER[j] || TIER[0])[c > 3 ? 6 - c : c]]; } } }
  if (s < 7.4) return s < 1 ? N : s < 5 ? W : N;   // the small white lozenge with its dark eye, in a broad stepped edge (sizes counted on c2015-dome: 8 pixels to half a brick)
  if (m > 10.9) return N; const c = cell[0];
  if (c === X) return m < 1 ? N : m < 4.2 ? W : m < 7 ? O : T;
  if (c === W) return m < 1 ? N : m < 4.4 ? W : m < 7.2 ? T : W;
  return m < 1 ? N : m < 4.6 ? W : m < 6.3 ? (c === O ? T : O) : c;   // a white cluster round a dark eye, a ring of the other colour, the cell's own field (c2015-dome)
};
const check = (x, y) => (Math.floor(x / 4 + (Math.floor(y / 2) % 2) * 0.5) % 2 ? N : W);
const at = (x, y) => {
  const q = ((x % REP) + REP) % REP, d = Math.abs(q - 36);
  if (y < 3) return T; if (y < 7) return check(x * 1.5, y); if (y < 9) return T; if (y < 11) return Math.floor(x / 3) % 2 ? W : N; if (y < 13) return T;
  if (y < 34) { const v = Math.abs(y - 23.5), e = 36 - d, a = Math.max(d - 12, 0) * 0.62 + v * 1.35 + (d < 6 ? 0 : 1.6), b = e + v * 1.05;   // the hooked lozenge, the small one between
    if (a < 9.5) return d < 1.6 && v < 3 ? W : v < 1.1 && d < 17 ? (d > 13 ? W : T) : d + v * 1.6 < 6.5 ? T : a > 8 ? N : O; if (b < 10.5) return b < 3 ? O : b < 7 ? T : b < 8.6 ? O : N; const e2 = (v * 1.35 + Math.min(d, 30) * 0.62) % 5.4; return e2 < 1.7 ? N : W; }
  if (y < 36) return T; if (y < 40) return check(x, y); if (y < 41) return T;
  if (y < 250) return net(x, y);
  if (y < 251) return T; if (y < 255) return check(x, y);
  if (y < 281) { const h = Math.abs(((q % 36) + 36) % 36 - 18), v = Math.abs(y - 268), z = h * 0.72 + v; if (z < 1.2) return N; return z < 3.4 ? W : z < 6 ? O : z < 9 ? T : z < 10.6 ? N : v > 9 && h > 13 ? O : z < 14 ? T : z < 15.4 ? N : T; }
  if (y < 285) return check(x, y); if (y < 286) return T;
  const e = 36 - d, p = d * 0.62 + Math.abs(y - 312), w = e * 0.62 + Math.min(Math.abs(y - 303), Math.abs(y - 322));   // gold posts on the middle, pairs of white lozenges between
  if (y < 334) { if (p < 14) return p < 1.2 ? O : p < 5 ? W : p < 8.4 ? N : p < 13 ? O : T; if (w < 8) return w < 1.2 ? N : w < 3 ? O : w < 4 ? N : W; const z = Math.abs(y - 298 + d * 0.3); if (z < 2.2) return O; if (y < 296 - d * 0.3) return z < 5 ? N : W; if (y > 324 && d < 2.4) return O; return T; }
  if (y < 386) { const f = (y - 336) / 48, hw = f < 0 ? 0 : f < 0.16 ? f / 0.16 * 17 : 17 - (f - 0.16) * 11; return f > 0 && f < 0.98 && e < hw ? W : d < 2.4 + f * 2 ? O : T; }
  if (y < 394) return Math.abs(d - 18 - (y - 390) * 4) < 9 ? O : T; return T;
};
export function domeSheet(k = 1) {
  const [w, H] = BRICKS, s = k < 1 ? 2 : 3, [C, G] = canvas(w * s, H * s), [c, g] = canvas(w, H), im = g.createImageData(w, H), R = rng(9), rep = new Array(REP);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < REP; x++) rep[x] = at(x + 0.5 - 36, y + 0.5);
    // glazes differ from brick to brick; here and there one has lost its glaze; the band over the net is worn and sooty
    const worn = y > 236 && y < 284 ? 0.5 : y > 220 && y < 300 ? 0.22 : 0.03; let v = 1, lost = false;
    for (let x = 0; x < w; x++) { if (!((x + y) & 1)) { v = 0.8 + R() * 0.3; lost = R() < worn * 0.35; } const p = rep[x % REP]; if (p === W) v = 0.93 + (v - 0.8) * 0.23; const i = ((H - 1 - y) * w + x) * 4, f = lost ? 0.55 : 0; im.data[i] = (p[0] + (138 - p[0]) * f) * v; im.data[i + 1] = (p[1] + (130 - p[1]) * f) * v; im.data[i + 2] = (p[2] + (102 - p[2]) * f) * v; im.data[i + 3] = 255; } }
  g.putImageData(im, 0, 0); G.imageSmoothingEnabled = false; G.drawImage(c, 0, 0, w * s, H * s);
  G.fillStyle = 'rgba(40,34,40,0.26)'; for (let y = 0; y < H; y++) G.fillRect(0, y * s, w * s, 1);
  const J = canvas(2 * s, 2 * s); J[1].fillStyle = 'rgba(40,34,40,0.22)'; J[1].fillRect(0, 0, 1, s); J[1].fillRect(s, s, 1, s); G.fillStyle = G.createPattern(J[0], 'repeat'); G.fillRect(0, 0, w * s, H * s);
  return tex(C);
}
// each brick's own tilt and polish, so that the sun breaks up over the bulb; by night the floodlit glaze glows amber and
// the blue lines take some of that light (photo nd15, c2018)
export function glaze(m) {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || '';
  m.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.fragmentShader = sh.fragmentShader
    .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
    vec2 bq = vMapUv * vec2(576.0, 418.0), bf = fwidth(bq); bq.x += 0.5 * mod(floor(bq.y), 2.0); vec3 bh = fract(sin(vec3(dot(floor(bq), vec2(12.99, 78.23)), dot(floor(bq), vec2(39.35, 11.14)), dot(floor(bq), vec2(73.16, 52.24)))) * 43758.55);
    float bn = 1.0 - smoothstep(0.35, 1.1, max(bf.x, bf.y)); roughnessFactor *= mix(1.0, 0.45 + 1.0 * bh.z, bn);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    normal = normalize(normal + (bh - 0.5) * vec3(0.16, 0.16, 0.0) * bn);`)
    .replace('#include <emissivemap_fragment>', `{ float eg = dot(texture2D(emissiveMap, vEmissiveMapUv).rgb, vec3(0.33)); vec3 et = texture2D(emissiveMap, vEmissiveMapUv).rgb; totalEmissiveRadiance *= et * et * 1.15 + et * 0.25 + vec3(0.03, 0.03, 0.03) + eg * eg * vec3(0.3, 0.3, 0.26); }   // white stays bright, turquoise and blue sink: the pattern is seen under the lamps`); };
  m.customProgramCacheKey = () => key + '-glaze'; return m;
}
