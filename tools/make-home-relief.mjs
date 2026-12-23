// Paints the main page's relief (site/home/*.webp): the seas by depth and the ground in its own colours, Iran strongest,
// by day (a low sun from the north-east, across the Zagros) and by night (the moon from the north-west, the towns lit), from
// ETOPO 2022 (NOAA, public domain) and our own ground cover (site/terrain/cover-*.bin). No photograph.
//   node tools/make-home-relief.mjs [sea|land|iran|iran2 ...]     needs cwebp; TERRAIN_CACHE as in tools/terrain-fetch.mjs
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
const G60 = await etopo([8, -2, 94, 58], 60), G15 = await etopo(IRAN_BOX, 15);
const hex = (h) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const out8 = (v) => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ramp = (stops, v) => { if (v <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; };
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// heights on a picture's pixels (each the mean of ss x ss points)
function heights([x, y, w, h], px, fine) {
  const W = px, HH = Math.round((px * h) / w), z = new Float32Array(W * HH), s = w / px, ss = fine ? Math.max(1, Math.round(s * 4)) : Math.max(1, Math.round(s));
  for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) {
    let t = 0; for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) { const [lon, lat] = unproject(x + (i + (a + 0.5) / ss) * s, y + (j + (b + 0.5) / ss) * s); t += sample(fine ? G15 : G60, lon, lat); }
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
const GROUND = { 'forest-broad': '#2f8a3e', 'forest-needle': '#2b7a4a', woodland: '#5f9c48', shrub: '#c9a865', grass: '#b9b562', wetland: '#5fae7c', mangrove: '#2f8f62', crop: '#9cc255', mosaic: '#a9bb5b', urban: '#c9a685', ice: '#ffffff', lake: '#48b4c4', playa: '#f3dfb4', kavir: '#e6bd8a', 'salt-dome': '#f0d3c4', 'sand-pale': '#f4cc7e', 'sand-orange': '#f0a552', limestone: '#d9b478', 'marl-red': '#d98a5c', 'marl-grey': '#cdb184', 'volcanic-old': '#b98a68', 'volcanic-young': '#a4705c', basement: '#c99468', ophiolite: '#a89a66', intrusive: '#d3a088', alluvium: '#e9c98a', lut: '#ec9c4e', rock: '#cf9f66', plateau: '#e3bd78', reed: '#74b36a', palm: '#7fb552' };
const URBAN = C.classes.indexOf('urban'), LAKE = C.classes.indexOf('lake');
function ground(g, box, name) {   // the ground's colour (linear, softened), how green it is, and where towns stand
  const { G, planes } = unpack(name), n = g.W * g.H, ch = [0, 1, 2].map(() => new Float32Array(n)), town = new Float32Array(n), has = new Float32Array(n), pal = C.classes.map((c) => (GROUND[c] ? hex(GROUND[c]) : null)), green = hex('#6fae45');
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) {
    const [lon, lat] = unproject(box[0] + (i + 0.5) * g.s, box[1] + (j + 0.5) * g.s), [X, Y] = fwd(lon, lat), a = Math.round((X - G.x0) / G.step), b = Math.round((Y - G.y0) / G.step), k = j * g.W + i;
    if (a < 0 || b < 0 || a >= G.nx || b >= G.ny) continue; const q = b * G.nx + a; let c = pal[planes[0][q]]; if (!c || planes[0][q] === LAKE) continue;   // (the page draws the lakes)
    c = mix(c, green, smooth(0.2, 0.7, planes[1][q] / 255) * 0.6); has[k] = 1; ch[0][k] = c[0]; ch[1][k] = c[1]; ch[2][k] = c[2]; if (planes[0][q] === URBAN) town[k] = 1;
  }
  const r = (name === 'iran' ? 1.3 : 3) / g.s, H1 = blur(has, g.W, g.H, r), R1 = ch.map((v) => blur(v, g.W, g.H, r)), wide = (name === 'iran' ? 14 : 70) / g.s, H2 = blur(has, g.W, g.H, wide), R2 = ch.map((v) => blur(v, g.W, g.H, wide)), plain = hex('#e0bd80');
  const far2 = (k) => (H2[k] > 1e-3 ? mix(plain, [R2[0][k] / H2[k], R2[1][k] / H2[k], R2[2][k] / H2[k]], name === 'iran' ? 1 : smooth(0.02, 0.45, H2[k])) : plain);
  const at = (k) => (H1[k] > 0.02 ? mix(far2(k), [R1[0][k] / H1[k], R1[1][k] / H1[k], R1[2][k] / H1[k]], name === 'iran' ? 1 : smooth(0.55, 1, H2[k])) : far2(k));   // the data's edge melts into the plain ground
  // towns by night: a small bright heart and a wide glow
  const near = blur(town, g.W, g.H, 0.8 / g.s), mid = blur(town, g.W, g.H, 2.6 / g.s), far = blur(town, g.W, g.H, 9 / g.s);
  return { at, lamp: (k) => Math.min(1.4, near[k] * 1.1 + mid[k] * 0.9 + far[k] * 1.3) };
}
const gray = (c) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722, sat = (c, f) => { const y = gray(c); return c.map((v) => Math.max(0, y + (v - y) * f)); };
const NIGHT0 = hex('#0b1a5c'), NIGHT1 = hex('#2352a8'), SUN = hex('#fff0c2'), SHADE = hex('#3a2a6e'), SNOW = hex('#ffffff'), MOON = hex('#a9ccff'), DARK = hex('#050a22'), LAMP = hex('#ffb64a'), HEART = hex('#fff0c0');
// by day: the ground in a low warm sun, violet shade, snow on the high ridges
function byDay(c, z, v, snow) { c = mix(c, SNOW, smooth(snow, snow + 900, z) * 0.85); return v > 0 ? mix(c, SUN, Math.min(0.62, v * 0.6)) : mix(c.map((q) => q * (1 + v * 0.35)), SHADE, Math.min(0.72, -v * 0.62)); }
// by night: the same ground in blue moonlight, and the towns' lamps
function byNight(c, z, v, lamp, k = 1) {
  const y = gray(c); let o = mix(mix(NIGHT0, NIGHT1, Math.min(1, y * 1.4)), [c[0] * 0.1, c[1] * 0.2, c[2] * 0.5], 0.35); o = mix(o, MOON, smooth(2200, 4200, z) * 0.35);
  o = v > 0 ? mix(o, MOON, Math.min(0.62, v * 0.36)) : mix(o, DARK, Math.min(0.9, -v * 0.85)); o = o.map((q) => q * k); const l = lamp * lamp * 0.9 + lamp * 0.35; return o.map((q, i) => q + LAMP[i] * l + HEART[i] * smooth(0.55, 1.2, lamp) * 0.6);
}
function save(name, W, H, paint, q) {
  const b = Buffer.alloc(W * H * 3); for (let k = 0; k < W * H; k++) { const c = paint(k); b[k * 3] = out8(c[0]); b[k * 3 + 1] = out8(c[1]); b[k * 3 + 2] = out8(c[2]); }
  const t = join(CACHE, name + '.ppm'); writeFileSync(t, Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), b]));
  execFileSync('cwebp', ['-quiet', '-q', String(q), '-m', '6', '-sharp_yuv', t, '-o', OUT + name + '.webp']); rmSync(t);
  console.log(name, `${W}x${H}`, (statSync(OUT + name + '.webp').size / 1024).toFixed(1), 'KB');
}
// Iran's shape on a picture's pixels, 1 inside: outside it nothing of the Iran pictures is seen, so they are left plain there
const ARCS = readLines(H.arcs, H.q), ringPts = (r) => r.flatMap((n) => (n < 0 ? ARCS[~n].slice().reverse() : ARCS[n]).slice(0, -1));
function shape([x, y], W, HH, s) {
  const m = new Float32Array(W * HH), rows = Array.from({ length: HH }, () => []);
  for (const ring of H.iran) { const r = ringPts(ring); for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xa, ya] = [(r[j][0] - x) / s, (r[j][1] - y) / s], [xb, yb] = [(r[i][0] - x) / s, (r[i][1] - y) / s]; if (ya === yb) continue; for (let k = Math.max(0, Math.ceil(Math.min(ya, yb))); k <= Math.min(HH - 1, Math.ceil(Math.max(ya, yb)) - 1); k++) rows[k].push(xa + ((k - ya) * (xb - xa)) / (yb - ya)); } }
  rows.forEach((l, k) => { l.sort((a, b) => a - b); for (let i = 0; i + 1 < l.length; i += 2) for (let a = Math.max(0, Math.ceil(l[i])); a <= Math.min(W - 1, l[i + 1]); a++) m[k * W + a] = 1; });
  return m;
}
const on = (n) => !want.length || want.includes(n);

if (on('sea')) {
  const g = heights(ALL, 1500), z = blur(g.z.map((v) => Math.min(0, v)), g.W, g.H, 1.6), l = light({ ...g, z }, 42, 16, 4);
  const day = [[0, '#8fe6d6'], [12, '#5fd3cf'], [40, '#32b7c6'], [90, '#1b99bb'], [400, '#127aab'], [1500, '#0f5f98'], [3500, '#0c4580']], night = [[0, '#1f6f8e'], [12, '#175a80'], [40, '#114570'], [90, '#0d355f'], [400, '#0a274e'], [1500, '#081b3e'], [3500, '#06122e']];
  for (const [n, s, lt, dk] of [['day', day, '#c9fbf0', '#0a3a78'], ['night', night, '#5f9fd0', '#030820']]) { const S = s.map(([d, c]) => [Math.log(1 + d), hex(c)]), Lt = hex(lt), D = hex(dk); save(`sea-${n}`, g.W, g.H, (k) => { const c = ramp(S, Math.log(1 + Math.max(0, -z[k]))), v = l.o[k]; return v > 0 ? mix(c, Lt, v * 0.2) : mix(c, D, -v * 0.35); }, 66); }
}
if (on('land')) {
  const g = heights(ALL, 2200), T = ground(g, ALL, 'region'), iran = shape(ALL, g.W, g.H, g.s), soft = blur(iran, g.W, g.H, 7 / g.s), wide = blur(iran, g.W, g.H, 26 / g.s);
  // Iran stands a little above the plate: a soft shadow on the side away from the light
  const cast = (k, az) => { const d = 9 / g.s, i = k % g.W + Math.round(Math.sin(az * Math.PI / 180) * d), j = Math.floor(k / g.W) - Math.round(Math.cos(az * Math.PI / 180) * d); return i < 0 || j < 0 || i >= g.W || j >= g.H ? 0 : Math.min(1, soft[j * g.W + i] * 0.8 + wide[k] * 0.35); };
  const ld = light(g, 42, 40, 10), ln = light(g, 305, 40, 10), haze = hex('#e9dcc4');
  // the lands around: the same ground, a little paler, so that Iran stays the first thing seen
  save('land-day', g.W, g.H, (k) => { const c = mix(sat(T.at(k), 0.88), haze, 0.2); return mix(byDay(c, g.z[k], (ld.o[k] + ld.deep[k] * 0.3) * 0.7, 3600), SHADE, cast(k, 42) * 0.5); }, 50);
  save('land-night', g.W, g.H, (k) => mix(byNight(T.at(k), g.z[k], (ln.o[k] + ln.deep[k] * 0.35) * 0.8, T.lamp(k) * 0.8, 0.4), DARK, cast(k, 305) * 0.5), 50);
}
for (const [part, px, q] of [['iran', 1300, 58], ['iran2', 2800, 52]]) {
  if (!on(part)) continue;
  const g = heights(IRAN, px, true), T = ground(g, IRAN, 'iran'), suf = part === 'iran2' ? '@2' : '', edge = blur(shape(IRAN, g.W, g.H, g.s), g.W, g.H, 2 / g.s), out = (k) => edge[k] < 0.002, md = hex('#e0bd80'), mn = hex('#1f3f78');
  const ld = light(g, 42, 30, 8), ln = light(g, 300, 30, 7.5);
  save('iran-day' + suf, g.W, g.H, (k) => (out(k) ? md : byDay(sat(T.at(k), 1.12), g.z[k], ld.o[k] + ld.deep[k] * 0.4, 3300)), q);
  save('iran-night' + suf, g.W, g.H, (k) => (out(k) ? mn : byNight(T.at(k), g.z[k], ln.o[k] + ln.deep[k] * 0.4, T.lamp(k))), q);
}
writeFileSync(new URL('../src/map/home-relief.json', import.meta.url), JSON.stringify({ all: ALL, iran: IRAN }));
