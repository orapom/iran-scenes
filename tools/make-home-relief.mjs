// Paints the main page's relief (site/home/*.webp): the land and the seas around Iran in quiet stone, and Iran itself in the
// light, by day (a low sun from the north-east, across the Zagros) and by night (the moon from the north-west), from
// ETOPO 2022 (NOAA, public domain) and our own ground cover (site/terrain/cover-iran.bin). No photograph.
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
const C = JSON.parse(readFileSync('site/terrain/cover.json', 'utf8')), CG = C.grids.iran, planes = (() => {
  const b = inflateRawSync(readFileSync('site/terrain/cover-iran.bin')), n = CG.nx * CG.ny, nx = CG.nx;
  return Array.from({ length: CG.planes }, (_, p) => { const Q = new Uint8Array(n); for (let k = 0; k < n; k++) { const i = k % nx, j = (k - i) / nx, a = i ? Q[k - 1] : j ? Q[k - nx] : 0, bb = j ? Q[k - nx] : a, c = i && j ? Q[k - nx - 1] : bb; const pr = c >= Math.max(a, bb) ? Math.min(a, bb) : c <= Math.min(a, bb) ? Math.max(a, bb) : a + bb - c; Q[k] = (pr + b[p * n + k]) & 255; } return Q; });
})();
const cls = (n) => C.classes.indexOf(n), SALT = new Set(['playa', 'kavir', 'salt-dome'].map(cls)), SAND = new Set(['sand-pale', 'sand-orange', 'lut'].map(cls)), WOOD = new Set(['forest-broad', 'forest-needle', 'woodland', 'mangrove'].map(cls));
function cover(g, box) {   // vegetation, wood, salt and sand, softened a little
  const n = g.W * g.H, veg = new Float32Array(n), wood = new Float32Array(n), salt = new Float32Array(n), sand = new Float32Array(n);
  for (let j = 0; j < g.H; j++) for (let i = 0; i < g.W; i++) { const [lon, lat] = unproject(box[0] + (i + 0.5) * g.s, box[1] + (j + 0.5) * g.s), [X, Y] = fwd(lon, lat), a = Math.round((X - CG.x0) / CG.step), b = Math.round((Y - CG.y0) / CG.step), k = j * g.W + i;
    if (a < 0 || b < 0 || a >= CG.nx || b >= CG.ny) continue; const q = b * CG.nx + a, c = planes[0][q]; veg[k] = planes[1][q] / 255; wood[k] = WOOD.has(c) ? 1 : 0; salt[k] = SALT.has(c) ? 1 : 0; sand[k] = SAND.has(c) ? 1 : 0; }
  const r = 1.2 / g.s; return [veg, wood, salt, sand].map((v) => blur(v, g.W, g.H, r));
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
  const g = heights(ALL, 720), z = blur(g.z.map((v) => Math.min(0, v)), g.W, g.H, 2.2);
  const day = [[0, '#74a7b1'], [25, '#6097a5'], [90, '#4c8699'], [400, '#3c768e'], [1500, '#336a85'], [3500, '#275672']], night = [[0, '#1d3a55'], [25, '#173049'], [90, '#11263d'], [400, '#0c1c31'], [1500, '#081427'], [3500, '#050d1c']];
  for (const [n, s] of [['day', day], ['night', night]]) { const S = s.map(([d, c]) => [Math.log(1 + d), hex(c)]); save(`sea-${n}`, g.W, g.H, (k) => ramp(S, Math.log(1 + Math.max(0, -z[k]))), 70); }
}
if (on('land')) {
  const g = heights(ALL, 1500), iran = shape(ALL, g.W, g.H, g.s), soft = blur(iran, g.W, g.H, 7 / g.s), wide = blur(iran, g.W, g.H, 26 / g.s);
  // Iran stands a little above the plate: a soft shadow on the side away from the light
  const cast = (k, az) => { const d = 9 / g.s, i = k % g.W + Math.round(Math.sin(az * Math.PI / 180) * d), j = Math.floor(k / g.W) - Math.round(Math.cos(az * Math.PI / 180) * d); return i < 0 || j < 0 || i >= g.W || j >= g.H ? 0 : Math.min(1, soft[j * g.W + i] * 0.8 + wide[k] * 0.35); };
  for (const [n, az, base, hi, lit, dark] of [['day', 42, '#afbdc5', '#c2cdd3', '#e3e9eb', '#748998'], ['night', 305, '#111b2c', '#17243a', '#2c3e59', '#070d19']]) {
    const l = light(g, az, 34, 9), B = hex(base), Hi = hex(hi), Lt = hex(lit), D = hex(dark);
    save(`land-${n}`, g.W, g.H, (k) => { const c = mix(B, Hi, smooth(200, 3500, g.z[k])), v = l.o[k] * 0.85 + l.deep[k] * 0.3; const o = v > 0 ? mix(c, Lt, Math.min(1, v)) : mix(c, D, Math.min(1, -v)); return mix(o, D, cast(k, az) * 0.62); }, 46);
  }
}
for (const [part, px, q] of [['iran', 1300, 52], ['iran2', 2800, 50]]) {
  if (!on(part)) continue;
  const g = heights(IRAN, px, true), [veg, wood, salt, sand] = cover(g, IRAN), suf = part === 'iran2' ? '@2' : '', edge = blur(shape(IRAN, g.W, g.H, g.s), g.W, g.H, 2 / g.s), out = (k) => edge[k] < 0.002;
  { // day: the ground's own colours, warm where the sun strikes, blue-violet in the shade
    const l = light(g, 42, 26, 7), low = hex('#d8cea9'), mid = hex('#cbbf98'), high = hex('#d3c4ab'), top = hex('#efe9e2'), green = hex('#8fae6c'), forest = hex('#47794f'), white = hex('#efe8da'), dune = hex('#deb87c'), sun = hex('#fff5d6'), shade = hex('#3d4a78');
    save('iran-day' + suf, g.W, g.H, (k) => { if (out(k)) return mid; const z = g.z[k]; let c = ramp([[0, low], [900, mid], [2200, high], [3900, top]], z);
      c = mix(c, white, salt[k] * 0.75); c = mix(c, dune, sand[k] * 0.55); c = mix(c, green, smooth(0.13, 0.42, veg[k]) * 0.9); c = mix(c, forest, Math.min(1, wood[k] * smooth(0.25, 0.6, veg[k]) * 1.1));
      const v = l.o[k] + l.deep[k] * 0.35; return v > 0 ? mix(c, sun, Math.min(0.85, v * 0.8)) : mix(c, shade, Math.min(0.8, -v * 0.78)); }, q);
  }
  { // night: moonlight, silver on the slopes that face it
    const l = light(g, 300, 28, 6.5), low = hex('#2c4263'), mid = hex('#3a5276'), top = hex('#8ea6c8'), wd = hex('#1f3a4c'), pale = hex('#56709a'), moon = hex('#dbe8fb'), shade = hex('#070e20');
    save('iran-night' + suf, g.W, g.H, (k) => { if (out(k)) return mid; let c = ramp([[0, low], [1400, mid], [4000, top]], g.z[k]); c = mix(c, pale, salt[k] * 0.6 + sand[k] * 0.25); c = mix(c, wd, smooth(0.2, 0.6, veg[k]) * 0.6);
      const v = l.o[k] + l.deep[k] * 0.4; return v > 0 ? mix(c, moon, Math.min(0.9, v * 0.56)) : mix(c, shade, Math.min(0.92, -v * 0.95)); }, q);
  }
}
writeFileSync(new URL('../src/map/home-relief.json', import.meta.url), JSON.stringify({ all: ALL, iran: IRAN }));
