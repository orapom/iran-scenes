// The dome's glazed bricks, brick by brick. The net's plan (which cell has which colour) from photo c2015-dome unrolled through its solved camera, the bricks themselves counted on c2018 at 6000 px, where a single
// brick is 18 pixels long (NOTES.md#dome): 672 heads (half bricks, 5.7 cm) round, courses of 5.4 cm. Tall double lozenges and small white ones between them, 96 columns of seven heads round and nine rows of sixteen
// courses up the curve, sixteen repeats round. Mustard, turquoise and ivory cells climb in tiers: ivory clusters at 2.5,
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
export const DOME_LEN = 15.05, BRICKS = [672, 279];   // heads round, courses up the curve
// glazes measured on court2007 in sun, part against part (NOTES.md P29-16), taken two thirds of the way to those of os1801, the sharpest daylight photo: the dark one is navy, no brown (P29-74); low on the bulb green and mustard are duller
const T = [102, 168, 166], O = [216, 165, 78], W = [240, 236, 222], N = [62, 62, 116], T2 = [98, 137, 130], O2 = [172, 126, 60], N2 = [52, 52, 86], X = [0, 0, 0], REP = 42, COL = 7, ROW = 16, Y0 = 47;
// the cells' colours by row, for the columns 0, 1, 2, 3 away from the repeat's middle
const TIER = { '-2': [T, T, W, T], '-1': [T, W, T, X], 0: [W, T, O, T], 1: [T, O, T, T], 2: [O, T, T, T], 3: [T, T, T, W], 4: [O, T, T, T], 5: [T, O, T, T], 6: [W, T, O, T], 7: [T, W, T, X], 8: [T, T, W, T] };

// counted head by head on c2018: every cluster is a stepped cross, 1, 3, 5, 3, 1 heads, with a dark eye (two steps from the eye); in a double lozenge a ring round each cluster and the cell's own colour as far as six
// steps, its two clusters eight courses apart; all that is left between is dark, a brick thick along the slants. x, y: whole heads and courses from the repeat's middle and from the net's middle row
const net = (x, y) => {
  const i0 = Math.floor(x / COL), j0 = Math.floor(y / ROW);
  for (let i = i0; i <= i0 + 1; i++) for (let j = j0; j <= j0 + 1; j++) { const du = Math.abs(x - i * COL), dv = y - j * ROW;
    if ((i + j) & 1) { const q = du + Math.abs(dv); if (q <= 2) return q ? W : N; continue; }
    const q = du + Math.abs(Math.abs(dv) - 4); if (q > 6) continue; const a = ((i % 6) + 6) % 6, c = (TIER[j] || TIER[0])[a > 3 ? 6 - a : a];
    if (c === X) return q < 1 ? N : q === 2 ? (du & 1 ? O : W) : q < 3 ? T : q < 5 ? O : T;                    // the few with a chequered heart (c2018, bottom left)
    if (c === W) return q < 1 ? (i & 1 ? O : N) : q < 3 ? W : q < 5 ? T : W;
    return q < 1 ? N : q < 3 ? W : c === O ? (q < (j < 1 ? 5 : 4) ? T : O) : q < 4 ? O : T; }
  return N;
};
const check = (x, y) => ((((x + ((y & 1) ? 1.4 : 0)) * 8 / REP) % 1) + 1) % 1 < 0.5 ? W : N;   // three courses, the middle one half a brick to the side
// the band under the net: a long stepped lozenge of mustard with arms, a small one between, white and dark chevrons round both (c2018)
const hooked = (x, v) => { const d = Math.abs(x), e = 21 - d, f = Math.min(d + v - 6, Math.max(v - 2, 0) + Math.max(d - 11, 0)), h = e + v - 5, t = Math.abs(d - 13.5) + (7 - v) * 1.3;
  if (f <= 0) { const q = d + v; return q <= 1 ? W : v === 0 && d === 9 ? W : v === 0 && d < 9 || q <= 3 ? T2 : O2; }
  if (h <= 0) { const q = e + v; return q === 0 ? N2 : q < 3 ? O2 : T2; } if (t <= 2.6) return O2; if (t <= 3.7) return N2; return h < f ? ((h >> 1) & 1 ? N2 : W) : f % 3 === 1 ? N2 : W; };   // (c2015-dome near: about the small one white and dark by turns, over the long one two courses of white in dark, mustard points between them at both edges)
const at = (hx, hy) => {   // hx: heads from the repeat's middle, hy: courses from the foot
  if (hy < 8) return hy < 1 ? ((hx + 42) % 4 < 2 ? O : N2) : hy < 2 ? T2 : hy < 5 ? ((hx + 42 + (hy === 3 ? 1 : 0)) % 4 < 2 ? W : N) : hy < 6 ? T2 : hy < 7 ? (hx & 1 ? W : N) : T2;   // the ledge: yellow cord, chequer between turquoise, twisted cord, the great roll (dome.js)
  if (hy < 23) return hooked(hx, Math.abs(hy - 15)); if (hy < 24) return T2; if (hy < 27) return check(hx, hy); if (hy < 28) return T2; if (hy < 167) { const c = net(hx, hy - Y0); return hy > 62 ? c : c === T ? T2.map((v, i) => v + (T[i] - v) * Math.max(0, hy - 40) / 22) : c; }
  // above the net the older drawing, counted in bricks of two thirds
  const x = (hx + 0.5) * 12 / 7, y = (hy + 0.5) * 1.5, q = ((x + 36) % 72 + 72) % 72, d = Math.abs(q - 36);
  if (y < 251) return T; if (y < 255) return check(hx, hy);
  if (y < 281) { const h = Math.abs(((q % 36) + 36) % 36 - 18), v = Math.abs(y - 268), z = h * 0.72 + v; if (z < 1.2) return N; return z < 3.4 ? W : z < 6 ? O : z < 9 ? T : z < 10.6 ? N : v > 9 && h > 13 ? O : z < 14 ? T : z < 15.4 ? N : T; }
  if (y < 285) return check(hx, hy); if (y < 286) return T;
  const e = 36 - d, p = d * 0.62 + Math.abs(y - 312), w = e * 0.62 + Math.min(Math.abs(y - 303), Math.abs(y - 322));   // gold posts on the middle, pairs of white lozenges between
  if (y < 334) { if (p < 14) return p < 1.2 ? O : p < 5 ? W : p < 8.4 ? N : p < 13 ? O : T; if (w < 8) return w < 1.2 ? N : w < 3 ? O : w < 4 ? N : W; const z = Math.abs(y - 298 + d * 0.3); if (z < 2.2) return O; if (y < 296 - d * 0.3) return z < 5 ? N : W; if (y > 324 && d < 2.4) return O; return T; }
  // the crown (os1801 near): in each field between the posts a white kite, a stepped point below, broad shoulders, a sharp tip; over them a zigzag of navy between mustard, highest over the posts; then turquoise to the tip
  if (y < 385) { const f = (y - 335) / 47, hw = f < 0 ? 0 : f < 0.24 ? f / 0.24 * 24 : 24 * (1 - (f - 0.24) / 0.76) ** 0.9; return f > 0 && f < 1 && e < hw ? W : d < 2.6 + Math.max(0, f) ? O : T; }
  const z = Math.abs(y - 393 + d / 36 * 6); if (z < 4) return z < 1.5 ? N : O; if (y > 400 && (y - 400) % 8 < 1.4) return O; return T;
};
export function domeSheet(k = 1) {
  const [w, H] = BRICKS, s = k < 1 ? 3 : 5, [C, G] = canvas(w * s, H * s), [c, g] = canvas(w, H), im = g.createImageData(w, H), R = rng(9), rep = new Array(REP);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < REP; x++) rep[x] = at(x - 21, y);
    // glazes differ from brick to brick; here and there one has lost its glaze; the band over the net is worn and sooty
    const worn = y > 157 && y < 190 ? 0.5 : y > 147 && y < 200 ? 0.22 : 0.03; let v = 1, lost = false;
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
    vec2 bq = vMapUv * vec2(336.0, 279.0), bf = fwidth(bq); bq.x += 0.5 * mod(floor(bq.y), 2.0); vec3 bh = fract(sin(vec3(dot(floor(bq), vec2(12.99, 78.23)), dot(floor(bq), vec2(39.35, 11.14)), dot(floor(bq), vec2(73.16, 52.24)))) * 43758.55);
    float bn = 1.0 - smoothstep(0.35, 1.1, max(bf.x, bf.y)); roughnessFactor *= mix(1.0, 0.45 + 1.0 * bh.z, bn);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    normal = normalize(normal + (bh - 0.5) * vec3(0.16, 0.16, 0.0) * bn);`)
    .replace('#include <emissivemap_fragment>', `{ float eg = dot(texture2D(emissiveMap, vEmissiveMapUv).rgb, vec3(0.33)); vec3 et = texture2D(emissiveMap, vEmissiveMapUv).rgb; et = mix(et, eg * vec3(0.98, 0.78, 0.72), 0.75 * smoothstep(0.0, 0.12, et.g - et.r)); totalEmissiveRadiance *= et * et * 1.15 + et * 0.38 + vec3(0.075, 0.075, 0.075) + eg * eg * vec3(0.3, 0.3, 0.26); }   // white stays bright, turquoise and blue sink: the pattern is seen under the lamps`); };
  m.customProgramCacheKey = () => key + '-glaze'; return m;
}
