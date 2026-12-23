// Paints the main page's relief (site/home/*.webp): the seas by depth and the ground in its own colours, Iran strongest,
// by day (a low sun from the north-east, across the Zagros) and by night (the moon from the north-west, the towns lit), from
// ETOPO 2022 (NOAA, public domain) and our own ground cover (site/terrain/cover-*.bin). No photograph.
//   node tools/make-home-relief.mjs [sea|land|land2|iran|iran2|tiles|t0..t15|regions|r0..r155 ...]     needs cwebp; TERRAIN_CACHE as in tools/terrain-fetch.mjs
// The pictures lie in the flat map's units (src/map/project.js): their corners are written to src/map/home-relief.json.
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { join } from 'node:path';
import { unproject } from '../src/map/project.js';
import { fwd } from '../src/map/albers.js';
import { readLines } from '../src/map/home-read.js';
import { etopo, sample, IRAN_BOX, CACHE } from './terrain-fetch.mjs';

const OUT = new URL('../site/home/', import.meta.url).pathname; mkdirSync(OUT, { recursive: true });
const want = process.argv.slice(2), H = JSON.parse(readFileSync(new URL('../src/map/home.json', import.meta.url), 'utf8'));
const ALL = H.box.map((v) => v / H.q), IRAN = [-8, -8, 1016, 916];
const G60 = await etopo([8, -2, 94, 58], 60), G15 = !want.length || want.some((w) => !/^r\d|^sea|^land|^regions/.test(w)) ? await etopo(IRAN_BOX, 15) : null;
const hex = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const out8 = (v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ramp = (stops, v) => { if (v <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; };
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// heights on a picture's pixels (each the mean of ss x ss points)
function heights([x, y, w, h], px, fine) {
  const W = px, HH = Math.round((px * h) / w), z = new Float32Array(W * HH), s = w / px, ss = fine ? Math.max(1, Math.round(s * 4)) : Math.max(1, Math.round(s));
  for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) {
    let t = 0; for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) { const [lon, lat] = unproject(x + (i + (a + 0.5) / ss) * s, y + (j + (b + 0.5) / ss) * s); t += sample(fine === true ? G15 : fine || G60, lon, lat); }
    z[j * W + i] = t / ss / ss;
  }
  return { z, W, H: HH, s };
}
function blur(z, W, H, r) {   // three box passes: close to a Gaussian
  let a = z, n = Math.max(1, Math.round(r));
  for (let k = 0; k < 3; k++) for (const [L, M, sx, sy] of [[W, H, 1, W], [H, W, W, 1]]) { const b = new Float32Array(a.length);
    for (let m = 0; m < M; m++) { const o = m * sy; let t = 0; for (let i = -n; i <= n; i++) t += a[o + Math.min(L - 1, Math.max(0, i)) * sx]; for (let i = 0; i < L; i++) { b[o + i * sx] = t / (2 * n + 1); t += a[o + Math.min(L - 1, i + n + 1) * sx] - a[o + Math.max(0, i - n) * sx]; } } a = b; }
  return a;
}
// light on the slopes, -1 (away from the lamp) to 1 (facing it), 0 on flat ground; the great forms and the fine ones apart
function light(g, az, forms, fine) {
  const { z, W, H, s } = g, m = s * 1853, L = [Math.sin(az * Math.PI / 180), -Math.cos(az * Math.PI / 180)], big = blur(z, W, H, 5 / s), o = new Float32Array(W * H);
  const d = (a, i, j) => { const x0 = a[j * W + Math.max(0, i - 1)], x1 = a[j * W + Math.min(W - 1, i + 1)], y0 = a[Math.max(0, j - 1) * W + i], y1 = a[Math.min(H - 1, j + 1) * W + i]; return -((x1 - x0) * L[0] + (y1 - y0) * L[1]) / (2 * m); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) o[j * W + i] = Math.tanh(d(big, i, j) * forms + d(z, i, j) * fine);
  const deep = new Float32Array(W * H); for (let k = 0; k < o.length; k++) deep[k] = Math.tanh((z[k] - big[k]) / 420);   // ridges stand up, valleys sink
  return { o, deep, big };
}
// the ground cover's planes (class, vegetation, snow, water), as src/map/terrain3d.js reads them
// Two grids: Iran's own (1 km) and the region's (4 km).
const C = JSON.parse(readFileSync('site/terrain/cover.json', 'utf8'));
function unpack(name) {
  const G = C.grids[name], b = inflateRawSync(readFileSync(`site/terrain/cover-${name}.bin`)), n = G.nx * G.ny, nx = G.nx;
  const planes = Array.from({ length: G.planes }, (_, p) => { const Q = new Uint8Array(n); for (let k = 0; k < n; k++) { const i = k % nx, j = (k - i) / nx, a = i ? Q[k - 1] : j ? Q[k - nx] : 0, bb = j ? Q[k - nx] : a, c = i && j ? Q[k - nx - 1] : bb; const pr = c >= Math.max(a, bb) ? Math.min(a, bb) : c <= Math.min(a, bb) ? Math.max(a, bb) : a + bb - c; Q[k] = (pr + b[p * n + k]) & 255; } return Q; });
  return { G, planes };
}
// each kind of ground in its own clear colour (nature's hue, an atlas's strength)
const GROUND = { 'forest-broad': '#1f7a30', 'forest-needle': '#1d6b3c', woodland: '#4f8f3a', shrub: '#c9a865', grass: '#b9b562', wetland: '#5fae7c', mangrove: '#2f8f62', crop: '#8fb254', mosaic: '#a3b45c', urban: '#c9a685', ice: '#ffffff', lake: '#48b4c4', playa: '#f3dfb4', kavir: '#e6bd8a', 'salt-dome': '#f0d3c4', 'sand-pale': '#f4cc7e', 'sand-orange': '#f0a552', limestone: '#d9b478', 'marl-red': '#d98a5c', 'marl-grey': '#cdb184', 'volcanic-old': '#b98a68', 'volcanic-young': '#a4705c', basement: '#c99468', ophiolite: '#a89a66', intrusive: '#d3a088', alluvium: '#e9c98a', lut: '#ec9c4e', rock: '#cf9f66', plateau: '#e3bd78', reed: '#74b36a', palm: '#7fb552' };
const ROCK = hex('#a5805c'), URBAN = C.classes.indexOf('urban'), LAKE = C.classes.indexOf('lake');
// value noise in map units, so that neighbouring pictures meet
const rnd = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (rnd(i, j) * (1 - u) + rnd(i + 1, j) * u) * (1 - v) + (rnd(i, j + 1) * (1 - u) + rnd(i + 1, j + 1) * u) * v; };
const FOREST = new Set(['forest-broad', 'forest-needle', 'mangrove', 'woodland', 'palm'].map((c) => C.classes.indexOf(c))), DUNE = new Set(['sand-pale', 'sand-orange', 'lut'].map((c) => C.classes.indexOf(c))), SALT = new Set(['playa', 'kavir', 'salt-dome'].map((c) => C.classes.indexOf(c)));
// the region's colour far and wide, from the whole map, so that neighbouring tiles agree on it to the edge
let FAR = null;
function farField(g, box) {
  if (!FAR) { const s = 6, W = Math.ceil(ALL[2] / s), H = Math.ceil(ALL[3] / s), { G, planes } = unpack('region'), P = [0, 1, 2, 3].map(() => new Float32Array(W * H)), pal = C.classes.map((c) => (GROUND[c] ? hex(GROUND[c]) : null)), green = hex('#4f9440');
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let n = 0; for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) { const [X, Y] = fwd(...unproject(ALL[0] + (i + (u + 0.5) / 3) * s, ALL[1] + (j + (v + 0.5) / 3) * s)), a = Math.round((X - G.x0) / G.step), b = Math.round((Y - G.y0) / G.step); if (a < 0 || b < 0 || a >= G.nx || b >= G.ny) continue; const q = b * G.nx + a, t = planes[0][q]; if (!pal[t] || t === LAKE) continue; const c = mix(pal[t], green, smooth(0.2, 0.7, planes[1][q] / 255) * 0.6); n++; for (let e = 0; e < 3; e++) P[e + 1][j * W + i] += c[e] / 9; } P[0][j * W + i] = n / 9; }
    FAR = { s, W, H, P: P.map((v) => blur(v, W, H, 70 / s)) }; }
  const { s, W, H, P } = FAR, out = P.map(() => new Float32Array(g.W * g.H));
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) { const x = Math.min(W - 1.001, Math.max(0, (box[0] + (i + 0.5) * g.s - ALL[0]) / s - 0.5)), y = Math.min(H - 1.001, Math.max(0, (box[1] + (j + 0.5) * g.s - ALL[1]) / s - 0.5)), a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, k = b * W + a; P.forEach((p, e) => { out[e][j * g.W + i] = (p[k] * (1 - u) + p[k + 1] * u) * (1 - v) + (p[k + W] * (1 - u) + p[k + W + 1] * u) * v; }); }
  return out;
}
function ground(g, box, name) {   // the ground's colour (linear, softened) with its own grain, its snow, and where towns stand
  const { G, planes } = unpack(name), n = g.W * g.H, ch = [0, 1, 2].map(() => new Float32Array(n)), town = new Float32Array(n), kind = [0, 1, 2, 3].map(() => new Float32Array(n)), has = new Float32Array(n), pal = C.classes.map((c) => (GROUND[c] ? hex(GROUND[c]) : null)), green = hex('#4f9440');
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) {
    const [lon, lat] = unproject(box[0] + (i + 0.5) * g.s, box[1] + (j + 0.5) * g.s), [X, Y] = fwd(lon, lat), a = Math.round((X - G.x0) / G.step), b = Math.round((Y - G.y0) / G.step), k = j * g.W + i;
    if (a < 0 || b < 0 || a >= G.nx || b >= G.ny) continue; const q = b * G.nx + a; let c = pal[planes[0][q]]; if (!c || planes[0][q] === LAKE) continue;   // (the page draws the lakes)
    c = mix(c, green, smooth(0.2, 0.7, planes[1][q] / 255) * 0.6); has[k] = 1; ch[0][k] = c[0]; ch[1][k] = c[1]; ch[2][k] = c[2]; const t = planes[0][q]; if (t === URBAN) town[k] = 0.55 + 0.75 * rnd(a, b); if (FOREST.has(t)) kind[0][k] = 1; if (DUNE.has(t)) kind[1][k] = 1; if (SALT.has(t)) kind[2][k] = 1; if (name === 'iran') kind[3][k] = planes[2][q] / 255;
  }
  const r = (name === 'iran' ? 1.3 : 3) / g.s, H1 = blur(has, g.W, g.H, r), R1 = ch.map((v) => blur(v, g.W, g.H, r)), wide = (name === 'iran' ? 14 : 70) / g.s, [H2, ...R2] = name === 'region' && 1 / g.s > 2 ? farField(g, box) : [blur(has, g.W, g.H, wide), ...ch.map((v) => blur(v, g.W, g.H, wide))], plain = hex('#e0bd80');
  const far2 = (k) => (H2[k] > 1e-3 ? mix(plain, [R2[0][k] / H2[k], R2[1][k] / H2[k], R2[2][k] / H2[k]], name === 'iran' ? 1 : smooth(0.02, 0.45, H2[k])) : plain);
  const plainAt = (k) => (H1[k] > 0.02 ? mix(far2(k), [R1[0][k] / H1[k], R1[1][k] / H1[k], R1[2][k] / H1[k]], name === 'iran' ? 1 : smooth(0.55, 1, H2[k])) : far2(k));   // the data's edge melts into the plain ground
  const [fo, du, sa, sn] = kind.map((v) => blur(v, g.W, g.H, r)), fineness = 1 / g.s;   // pixels a unit: the finest grain only where it can be seen
  const at = (k) => {
    let c = plainAt(k); const x = box[0] + ((k % g.W) + 0.5) * g.s, y = box[1] + (Math.floor(k / g.W) + 0.5) * g.s;
    if (name === 'region' && fineness > 2) { const i = Math.min(g.W - 2, Math.max(1, k % g.W)), j = Math.min(g.H - 2, Math.max(1, Math.floor(k / g.W))), q = j * g.W + i, st = Math.hypot(g.z[q + 1] - g.z[q - 1], g.z[q + g.W] - g.z[q - g.W]) / (2 * g.s * 1853);   // steep ground is bare rock, flat ground takes a fine grain
      c = mix(c, ROCK, smooth(0.05, 0.3, st) * 0.4 * (1 - fo[k])); const t = noise(x * 1.7, y * 1.7) * 0.55 + noise(x * 0.42, y * 0.42) * 0.45; c = c.map((v) => v * (1 + (t - 0.5) * 0.16)); }
    if (fo[k] > 0.05 && fineness > 1) { const t = noise(x * 2.6, y * 2.6) * 0.6 + noise(x * 0.9, y * 0.9) * 0.4; c = c.map((v) => v * (1 + (t - 0.55) * 1.1 * fo[k])); }   // crowns of trees
    if (du[k] > 0.05 && fineness > 1) { const w = Math.sin((x * 0.8 + y * 0.45) * 5 + noise(x * 0.5, y * 0.5) * 9) * 0.5 + (noise(x * 0.25, y * 0.25) - 0.5); c = c.map((v) => v * (1 + w * 0.2 * du[k])); }   // rows of dunes
    if (sa[k] > 0.05) { const w = noise(x * 0.16 + noise(x * 0.09, y * 0.09) * 4, y * 0.3 + noise(y * 0.07, x * 0.07) * 4); c = mix(c, [0.93, 0.85, 0.74], smooth(0.52, 0.8, w) * 0.6 * sa[k]); }   // pale salt drawn out in bands
    return c;
  };
  // towns by night: a small bright heart and a wide glow
  const near = blur(town, g.W, g.H, 0.45 / g.s), mid = blur(town, g.W, g.H, 1.8 / g.s), far = blur(town, g.W, g.H, 8 / g.s);
  return { at, snow: (k) => sn[k], lamp: (k) => { const l = near[k] * 1.25 + mid[k] * 0.75; if (l < 0.02 || fineness < 2) return Math.min(1.5, l + far[k] * 1.3); const x = box[0] + (k % g.W) * g.s, y = box[1] + Math.floor(k / g.W) * g.s; return Math.min(1.5, l * (0.45 + 1.1 * noise(x * 3.1, y * 3.1)) + far[k] * 1.3); } };   // (from near a town is many lamps)
}
const gray = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722, sat = (c, f) => { const y = gray(c); return c.map((v) => Math.max(0, y + (v - y) * f)); };
const NIGHT0 = hex('#0b1a5c'), NIGHT1 = hex('#2352a8'), SUN = hex('#fff0c2'), SHADE = hex('#3a2a6e'), SNOW = hex('#ffffff'), MOON = hex('#a9ccff'), DARK = hex('#050a22'), LAMP = hex('#ffb64a'), HEART = hex('#fff0c0');
// by day: the ground in a low warm sun, violet shade, snow on the high ridges
function byDay(c, z, v, snow) { c = mix(c, SNOW, smooth(snow, snow + 900, z) * 0.85); return v > 0 ? mix(c.map((q) => q * (1 + v * 0.38)), SUN, Math.min(0.32, v * 0.3)) : mix(c.map((q) => q * (1 + v * 0.35)), SHADE, Math.min(0.72, -v * 0.62)); }
// by night: the same ground in blue moonlight, and the towns' lamps
function byNight(c, z, v, lamp, k = 1) {
  const y = gray(c); let o = mix(mix(NIGHT0, NIGHT1, Math.min(1, y * 1.4)), [c[0] * 0.1, c[1] * 0.25, c[2] * 0.62], 0.42); o = sat(o, 1.35); o = mix(o, MOON, smooth(2200, 4200, z) * 0.35);
  o = v > 0 ? mix(o, MOON, Math.min(0.62, v * 0.36)) : mix(o, DARK, Math.min(0.9, -v * 0.85)); o = o.map((q) => q * k); const l = lamp * lamp * 0.9 + lamp * 0.35; return o.map((q, i) => q + LAMP[i] * l + HEART[i] * smooth(0.55, 1.2, lamp) * 0.6);
}
function save(name, W, H, paint, q) {
  if (process.env.THEME && !name.includes(process.env.THEME)) return;   // THEME=night: only those
  const b = Buffer.alloc(W * H * 3); for (let k = 0; k < W * H; k++) { const c = paint(k); b[k * 3] = out8(c[0]); b[k * 3 + 1] = out8(c[1]); b[k * 3 + 2] = out8(c[2]); }
  const t = join(CACHE, name + '.ppm'); writeFileSync(t, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), b]));
  execFileSync('cwebp', ['-quiet', '-q', String(q), '-m', '6', '-sharp_yuv', t, '-o', OUT + name + '.webp']); rmSync(t);
  console.log(name, `${W}x${H}`, (statSync(OUT + name + '.webp').size / 1024).toFixed(1), 'KB');
}
// Iran's shape on a picture's pixels, 1 inside: outside it nothing of the Iran pictures is seen, so they are left plain there
const ARCS = readLines(H.arcs, H.q), ringPts = (r) => r.flatMap((n) => (n < 0 ? ARCS[~n].slice().reverse() : ARCS[n]).slice(0, -1));
function shape([x, y], W, HH, s, rings = H.iran) {
  const m = new Float32Array(W * HH), rows = Array.from({ length: HH }, () => []);
  for (const ring of rings) { const r = ringPts(ring); for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xa, ya] = [(r[j][0] - x) / s, (r[j][1] - y) / s], [xb, yb] = [(r[i][0] - x) / s, (r[i][1] - y) / s]; if (ya === yb) continue; for (let k = Math.max(0, Math.ceil(Math.min(ya, yb))); k <= Math.min(HH - 1, Math.ceil(Math.max(ya, yb)) - 1); k++) rows[k].push(xa + ((k - ya) * (xb - xa)) / (yb - ya)); } }
  rows.forEach((l, k) => { l.sort((a, b) => a - b); for (let i = 0; i + 1 < l.length; i += 2) for (let a = Math.max(0, Math.ceil(l[i])); a <= Math.min(W - 1, l[i + 1]); a++) m[k * W + a] = 1; });
  return m;
}
const on = (n) => !want.length || want.includes(n);

if (on('sea')) {
  const g = heights(ALL, 2400), z = blur(g.z.map((v) => Math.min(0, v)), g.W, g.H, 2), l = light({ ...g, z }, 42, 16, 4);
  const day = [[0, '#8fe6d6'], [12, '#5fd3cf'], [40, '#32b7c6'], [90, '#1b99bb'], [400, '#127aab'], [1500, '#0f5f98'], [3500, '#0c4580']], night = [[0, '#1f6f8e'], [12, '#175a80'], [40, '#114570'], [90, '#0d355f'], [400, '#0a274e'], [1500, '#081b3e'], [3500, '#06122e']];
  for (const [n, s, lt, dk] of [['day', day, '#c9fbf0', '#0a3a78'], ['night', night, '#5f9fd0', '#030820']]) { const S = s.map(([d, c]) => [Math.log(1 + d), hex(c)]), Lt = hex(lt), D = hex(dk); save(`sea-${n}`, g.W, g.H, (k) => { const c = ramp(S, Math.log(1 + Math.max(0, -z[k]))), v = l.o[k]; return v > 0 ? mix(c, Lt, v * 0.2) : mix(c, D, -v * 0.35); }, 66); }
}
// the lands around, whole, or a tile of them for a near view (m: painted that much wider and cut, G: its own finer heights)
function paintLand(inner, px0, name, suf, q, m = 0, G = null) {
  const u = inner[2] / px0, M = Math.round(m / u), box = [inner[0] - M * u, inner[1] - M * u, inner[2] + 2 * M * u, inner[3] + 2 * M * u], px = px0 + 2 * M;
  const g = heights(box, px, G || false), T = ground(g, box, 'region'), iran = shape(box, g.W, g.H, g.s), cw = px0, ch = g.H - 2 * M, cut = (f) => (k) => f((Math.floor(k / cw) + M) * g.W + (k % cw) + M), soft = blur(iran, g.W, g.H, 7 / g.s), wide = blur(iran, g.W, g.H, 26 / g.s);
  // Iran stands a little above the plate: a soft shadow on the side away from the light
  const cast = (k, az) => { const d = 9 / g.s, i = k % g.W + Math.round(Math.sin(az * Math.PI / 180) * d), j = Math.floor(k / g.W) - Math.round(Math.cos(az * Math.PI / 180) * d); return i < 0 || j < 0 || i >= g.W || j >= g.H ? 0 : Math.min(1, soft[j * g.W + i] * 0.8 + wide[k] * 0.35); };
  const inside = (k) => soft[k] > 0.999, haze = hex('#e9dcc4'), md = hex('#8a7a78'), mn = hex('#0c1430');   // under Iran nothing is seen
  // the lands around: the same ground, a little paler, so that Iran stays the first thing seen
  { const l = light(g, 42, G ? 32 : 40, 12); save(name + '-day' + suf, cw, ch, cut((k) => { if (inside(k)) return md; const c = mix(sat(T.at(k), G ? 1.02 : 0.95), haze, 0.14); return mix(byDay(c, g.z[k], (l.o[k] + l.deep[k] * 0.35) * 0.85, 3600), SHADE, cast(k, 42) * 0.5); }), q); }
  { const l = light(g, 305, G ? 32 : 40, 12); save(name + '-night' + suf, cw, ch, cut((k) => (inside(k) ? mn : mix(byNight(T.at(k), g.z[k], (l.o[k] + l.deep[k] * 0.35) * 0.85, T.lamp(k) * 0.85, 0.45), DARK, cast(k, 305) * 0.5))), q); }
}
if (on('land')) paintLand(ALL, 2200, 'land', '', 50);
if (on('land2')) paintLand(ALL, 4600, 'land', '@2', 44);
// Iran: a small picture, a finer one, and for a near view tiles of all the heights hold
function paintIran(inner, px0, name, suf, q, m = 0) {   // m: painted this much wider and cut, so that softened light and colour meet at the edges
  const u = inner[2] / px0, M = Math.round(m / u), box = [inner[0] - M * u, inner[1] - M * u, inner[2] + 2 * M * u, inner[3] + 2 * M * u], px = px0 + 2 * M;
  const g = heights(box, px, true), inn = shape(box, g.W, g.H, g.s); const cw = px0, ch = g.H - 2 * M, cut = (f) => (k) => f((Math.floor(k / cw) + M) * g.W + (k % cw) + M);
  const T = ground(g, box, 'iran'), edge = blur(inn, g.W, g.H, 2 / g.s), out = (k) => edge[k] < 0.002, md = hex('#e0bd80'), mn = hex('#1f3f78');
  const cap = (k, c) => mix(c, SNOW, Math.max(smooth(0.3, 0.75, T.snow(k)) * smooth(1700, 2600, g.z[k]), smooth(3000, 3800, g.z[k])) * 0.88);
  { const l = light(g, 42, 30, 11); save(`${name}-day${suf}`, cw, ch, cut((k) => (out(k) ? md : byDay(cap(k, sat(T.at(k), 1.18)), g.z[k], l.o[k] + l.deep[k] * 0.45, 9000))), q); }
  { const l = light(g, 300, 30, 10.5); save(`${name}-night${suf}`, cw, ch, cut((k) => (out(k) ? mn : byNight(cap(k, T.at(k)), g.z[k], l.o[k] + l.deep[k] * 0.45, T.lamp(k)))), q); }
}
if (on('iran')) paintIran(IRAN, 1300, 'iran', '', 58);
if (on('iran2')) paintIran(IRAN, 2800, 'iran', '@2', 52);
const N = 4, TW = 1024 / N, TH = 920 / N, over = 1, tile = (n) => [-12 + (n % N) * TW - over, -10 + Math.floor(n / N) * TH - over, TW + 2 * over, TH + 2 * over];   // (they lap over each other a little)
const RJ = new URL('../src/map/home-relief.json', import.meta.url), tiles = [];
for (let n = 0; n < N * N; n++) {
  const b = tile(n), s = shape(b, 64, Math.ceil(64 * TH / TW), b[2] / 64); if (!s.some((v) => v)) continue; tiles.push([n, ...b]);
  if (on('tiles') || on('t' + n)) paintIran(b, 1500, `t${n}`, '', 50, 26);
}
// the lands around, on the same grid carried on to the edges of the map
const lands = [], C0 = -5, R0 = -3, NC = 13, NR = 12;
for (let n = 0; n < NC * NR; n++) {
  const b = [-12 + (C0 + (n % NC)) * TW - over, -10 + (R0 + Math.floor(n / NC)) * TH - over, TW + 2 * over, TH + 2 * over];
  if (b[0] > ALL[0] + ALL[2] || b[1] > ALL[1] + ALL[3] || b[0] + b[2] < ALL[0] || b[1] + b[3] < ALL[1]) continue;
  const hh = Math.ceil(64 * TH / TW), dry = shape(b, 64, hh, b[2] / 64, H.land), ours = shape(b, 64, hh, b[2] / 64); if (!dry.some((v, k) => v && !ours[k])) continue; lands.push([n, ...b]);
  if (!on('regions') && !want.includes('r' + n)) continue;
  const e = [180, 90, -180, -90], m = 34; for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const [lo, la] = unproject(b[0] - m - 1 + (b[2] + 2 * m + 2) * i / 12, b[1] - m - 1 + (b[3] + 2 * m + 2) * j / 12); e[0] = Math.min(e[0], lo); e[1] = Math.min(e[1], la); e[2] = Math.max(e[2], lo); e[3] = Math.max(e[3], la); }
  paintLand(b, 1500, `r${n}`, '', 46, m, await etopo([Math.floor(e[0] * 4) / 4, Math.floor(e[1] * 4) / 4, Math.ceil(e[2] * 4) / 4, Math.ceil(e[3] * 4) / 4], 15));
}
if (process.env.LIST) console.log(lands.map((t) => 'r' + t[0]).join(' '));
writeFileSync(RJ, JSON.stringify({ all: ALL, iran: IRAN, tiles, lands }));
