// The reliefs of Shahnameh scenes on the walls of the hall (r070, r011, r072, r003, s194-s216) and on the stair walls
// (s186-s190, s217, s227): white stone in high relief behind glass, lit from below. Modelled as height fields built from
// overlapping rounded forms: heads with brows, beards and headgear, shoulders, sleeves, folded robes, a horse, a lion,
// a dragon's coils, rocks and clouds. They follow the photos' subjects and arrangement, not each carving line for line.
import { BufferGeometry, BufferAttribute, Group, Mesh } from 'three';
import { rng, noise2, fbm } from '../../tex.js';
import { lit } from './glow.js';

export const meta = {
  id: 'tomb-of-ferdowsi/relief', name: { fa: 'نقش برجستهٔ داستان‌های شاهنامه', en: 'Shahnameh relief' },
  kind: 'relief', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 3, d: 0.3, h: 1.25 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#the-hall-under-the-terrace'], budget: { tris: 60000 },
};
// a carving w x h metres, cells of `cell` metres; the painter's calls take metres from the left foot
class Field {
  constructor(w, h, cell) { this.w = w; this.h = h; this.nx = Math.round(w / cell) + 1; this.ny = Math.round(h / cell) + 1; this.cell = w / (this.nx - 1); this.z = new Float32Array(this.nx * this.ny); }
  each(x0, x1, y0, y1, fn) { const c = this.cell, cy = this.h / (this.ny - 1); for (let j = Math.max(0, Math.floor(y0 / cy)); j <= Math.min(this.ny - 1, Math.ceil(y1 / cy)); j++) for (let i = Math.max(0, Math.floor(x0 / c)); i <= Math.min(this.nx - 1, Math.ceil(x1 / c)); i++) { const k = j * this.nx + i, v = fn(i * c, j * cy, this.z[k]); if (v > this.z[k]) this.z[k] = v; } }
  // a rounded lump at (x, y), radii a, b, turned by t, standing h out from base b0; tex(u, v) carves its surface
  lump(x, y, a, b, h, t = 0, b0 = 0, tex = null) { const c = Math.cos(t), s = Math.sin(t), R = Math.max(a, b); this.each(x - R, x + R, y - R, y + R, (px, py) => { const dx = px - x, dy = py - y, u = (dx * c + dy * s) / a, v = (-dx * s + dy * c) / b, q = u * u + v * v; return q >= 1 ? -1 : b0 + h * Math.pow(1 - q, 0.5) + (tex ? tex(u, v) : 0); }); }
  // a limb from (x0, y0) to (x1, y1), radius r0 to r1
  limb(x0, y0, x1, y1, r0, r1, h, b0 = 0, tex = null) { const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6; this.each(Math.min(x0, x1) - R, Math.max(x0, x1) + R, Math.min(y0, y1) - R, Math.max(y0, y1) + R, (px, py) => { const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)), r = r0 + (r1 - r0) * t, ex = px - x0 - dx * t, ey = py - y0 - dy * t, q = (ex * ex + ey * ey) / (r * r); return q >= 1 ? -1 : b0 + h * Math.sqrt(1 - q) * (r / R) + (tex ? tex(t, Math.sign(ex * dy - ey * dx) * Math.sqrt(q)) : 0); }); }
  cut(x, y, a, b, d) { this.each(x - a, x + a, y - b, y + b, () => -1); const c = this.cell, cy = this.h / (this.ny - 1); for (let j = Math.max(0, Math.floor((y - b) / cy)); j <= Math.min(this.ny - 1, (y + b) / cy); j++) for (let i = Math.max(0, Math.floor((x - a) / c)); i <= Math.min(this.nx - 1, (x + a) / c); i++) { const q = ((i * c - x) / a) ** 2 + ((j * cy - y) / b) ** 2; if (q < 1) this.z[j * this.nx + i] -= d * (1 - q); } }
}
const folds = (n, d, ph = 0) => (t, v) => d * Math.sin(v * n + t * 2.2 + ph);
// a man's head: the face turned by `to` (-1 left .. 1 right), beard, and a crown, turban or helmet
function head(F, x, y, k, b0, to = 0, gear = 'turban', beard = 1) {
  const h = 0.085 * k, d = to * 0.016 * k;
  F.lump(x, y, 0.062 * k, 0.082 * k, h, 0, b0);                                                     // skull and face
  F.lump(x + d, y + 0.012 * k, 0.05 * k, 0.012 * k, 0.03 * k, 0, b0 + h * 0.72);                     // brow
  F.lump(x + d * 1.6, y - 0.012 * k, 0.012 * k, 0.03 * k, 0.05 * k, 0, b0 + h * 0.7);                // nose
  for (const s of [-1, 1]) { F.cut(x + d + s * 0.024 * k, y - 0.002 * k, 0.015 * k, 0.01 * k, 0.022 * k); F.lump(x + d + s * 0.024 * k, y - 0.004 * k, 0.009 * k, 0.006 * k, 0.01 * k, 0, b0 + h * 0.72); F.lump(x + d + s * 0.034 * k, y - 0.022 * k, 0.018 * k, 0.016 * k, 0.02 * k, 0, b0 + h * 0.62); }
  if (beard) { const L = (0.075 + 0.05 * beard) * k; F.lump(x + d, y - 0.05 * k - L * 0.35, 0.055 * k, L, 0.075 * k, 0, b0 + h * 0.35, (u, v) => 0.007 * k * Math.sin(u * 16 + Math.sin(v * 5) * 2.2)); F.lump(x + d, y - 0.043 * k, 0.034 * k, 0.012 * k, 0.03 * k, 0, b0 + h * 0.75); F.cut(x + d, y - 0.056 * k, 0.018 * k, 0.005 * k, 0.012 * k); }
  if (gear === 'crown') { F.lump(x, y + 0.075 * k, 0.07 * k, 0.03 * k, h * 1.1, 0, b0); for (let q = -2; q <= 2; q++) F.lump(x + q * 0.028 * k, y + 0.118 * k + (q % 2 ? 0 : 0.014 * k), 0.013 * k, 0.034 * k, h * 0.7, 0, b0 + 0.01); }
  else if (gear === 'helmet') { F.lump(x, y + 0.06 * k, 0.072 * k, 0.07 * k, h * 1.1, 0, b0); F.limb(x, y + 0.11 * k, x, y + 0.18 * k, 0.012 * k, 0.004 * k, 0.03, b0 + 0.02); for (const s of [-1, 1]) F.limb(x + s * 0.03 * k, y + 0.1 * k, x + s * 0.09 * k, y + 0.16 * k, 0.016 * k, 0.006 * k, 0.03, b0 + 0.02); }
  else F.lump(x, y + 0.07 * k, 0.07 * k, 0.052 * k, h * 1.02, 0.12, b0, (u, v) => 0.008 * k * Math.sin((v + u * 0.5) * 11));
}
// a seated man in a wide robe, hands before him
function sitter(F, x, y, k, b0, to, gear, beard, r) {
  const p = r() * 6;
  for (const s of [-1, 1]) F.limb(x + s * 0.03 * k, y + 0.02 * k, x + s * 0.23 * k, y + 0.05 * k, 0.1 * k, 0.075 * k, 0.12 * k, b0, folds(9, 0.008 * k, p));
  F.lump(x, y + 0.24 * k, 0.15 * k, 0.25 * k, 0.13 * k, 0, b0, (u, v) => 0.008 * k * Math.sin(u * 13 + v * 5 + p));
  F.lump(x, y + 0.38 * k, 0.19 * k, 0.085 * k, 0.12 * k, 0, b0);
  const hy = y + (0.14 + r() * 0.1) * k, hx = (r() - 0.5) * 0.14 * k;
  for (const s of [-1, 1]) { const ex = x + s * 0.2 * k, ey = y + 0.2 * k; F.limb(x + s * 0.16 * k, y + 0.37 * k, ex, ey, 0.062 * k, 0.055 * k, 0.1 * k, b0 + 0.05 * k, folds(7, 0.007 * k, p + s)); F.limb(ex, ey, x + hx + s * 0.05 * k, hy, 0.055 * k, 0.034 * k, 0.09 * k, b0 + 0.08 * k, folds(7, 0.006 * k, p)); F.lump(x + hx + s * 0.03 * k, hy, 0.032 * k, 0.026 * k, 0.05 * k, s * 0.4, b0 + 0.14 * k); }
  F.limb(x - 0.05 * k, y + 0.42 * k, x + 0.0, y + 0.18 * k, 0.018 * k, 0.012 * k, 0.03 * k, b0 + 0.12 * k); F.limb(x + 0.05 * k, y + 0.42 * k, x + 0.0, y + 0.18 * k, 0.018 * k, 0.012 * k, 0.03 * k, b0 + 0.12 * k);
  head(F, x + to * 0.03 * k, y + 0.54 * k, k * 1.08, b0 + 0.07 * k, to, gear, beard);
}
// a fighter lunging toward `to`, the near arm raised or thrust
function fighter(F, x, y, k, b0, to, gear, r) {
  const p = r() * 6, f = folds(8, 0.007 * k, p);
  F.limb(x - to * 0.02 * k, y + 0.36 * k, x - to * 0.26 * k, y + 0.08 * k, 0.085 * k, 0.05 * k, 0.1 * k, b0, f); F.limb(x - to * 0.26 * k, y + 0.08 * k, x - to * 0.36 * k, y, 0.05 * k, 0.03 * k, 0.07 * k, b0);
  F.limb(x, y + 0.36 * k, x + to * 0.22 * k, y + 0.26 * k, 0.09 * k, 0.06 * k, 0.12 * k, b0 + 0.02, f); F.limb(x + to * 0.22 * k, y + 0.26 * k, x + to * 0.2 * k, y + 0.02 * k, 0.055 * k, 0.034 * k, 0.09 * k, b0 + 0.02);
  F.limb(x, y + 0.34 * k, x + to * 0.08 * k, y + 0.66 * k, 0.12 * k, 0.13 * k, 0.13 * k, b0 + 0.02, (t, v) => 0.006 * k * Math.sin(t * 40) * Math.cos(v * 9)); F.limb(x - 0.1 * k, y + 0.38 * k, x + 0.12 * k, y + 0.4 * k, 0.03 * k, 0.03 * k, 0.05 * k, b0 + 0.12 * k);
  const sx = x + to * 0.12 * k, sy = y + 0.68 * k;
  F.limb(sx, sy, sx + to * 0.2 * k, sy - 0.06 * k, 0.055 * k, 0.045 * k, 0.1 * k, b0 + 0.06 * k); F.limb(sx + to * 0.2 * k, sy - 0.06 * k, sx + to * 0.38 * k, sy + 0.02 * k, 0.042 * k, 0.03 * k, 0.09 * k, b0 + 0.07 * k); F.lump(sx + to * 0.4 * k, sy + 0.03 * k, 0.036 * k, 0.032 * k, 0.06 * k, 0, b0 + 0.09 * k);
  F.limb(x - to * 0.02 * k, sy, x - to * 0.18 * k, sy + 0.1 * k, 0.055 * k, 0.045 * k, 0.1 * k, b0 + 0.02); F.limb(x - to * 0.18 * k, sy + 0.1 * k, x - to * 0.06 * k, sy + 0.26 * k, 0.042 * k, 0.03 * k, 0.08 * k, b0 + 0.02);
  F.limb(x - to * 0.12 * k, sy + 0.24 * k, x + to * 0.5 * k, sy + 0.36 * k, 0.02 * k, 0.01 * k, 0.04 * k, b0 + 0.05 * k);
  head(F, x + to * 0.12 * k, y + 0.84 * k, k, b0 + 0.07 * k, to, gear, 0.8);
}
function horse(F, x, y, k, b0, to) {
  F.lump(x, y + 0.5 * k, 0.36 * k, 0.19 * k, 0.17 * k, to * 0.12, b0); F.lump(x - to * 0.26 * k, y + 0.5 * k, 0.18 * k, 0.2 * k, 0.17 * k, 0, b0);
  F.limb(x + to * 0.24 * k, y + 0.58 * k, x + to * 0.44 * k, y + 0.9 * k, 0.15 * k, 0.085 * k, 0.15 * k, b0 + 0.01); F.limb(x + to * 0.42 * k, y + 0.92 * k, x + to * 0.62 * k, y + 0.78 * k, 0.075 * k, 0.042 * k, 0.13 * k, b0 + 0.03);
  for (let q = 0; q < 9; q++) F.limb(x + to * (0.24 + q * 0.022) * k, y + (0.7 + q * 0.028) * k, x + to * (0.12 + q * 0.022) * k, y + (0.62 + q * 0.03) * k, 0.028 * k, 0.012 * k, 0.05 * k, b0 + 0.1 * k);
  for (const s of [0, 1]) F.lump(x + to * (0.42 + s * 0.035) * k, y + 1.0 * k, 0.014 * k, 0.04 * k, 0.05 * k, to * -0.2, b0 + 0.05);
  F.cut(x + to * 0.49 * k, y + 0.895 * k, 0.014 * k, 0.012 * k, 0.03 * k); F.cut(x + to * 0.6 * k, y + 0.79 * k, 0.01 * k, 0.008 * k, 0.02 * k);
  for (const [a, b, c, d] of [[0.26, 0.4, 0.44, 0.24], [0.18, 0.38, 0.22, 0.02], [-0.3, 0.42, -0.42, 0.2], [-0.2, 0.4, -0.16, 0.02]]) { F.limb(x + to * a * k, y + b * k, x + to * c * k, y + d * k, 0.075 * k, 0.036 * k, 0.1 * k, b0); F.limb(x + to * c * k, y + d * k, x + to * (c - 0.06) * k, y + Math.max(0, d - 0.16) * k, 0.034 * k, 0.024 * k, 0.07 * k, b0); }
  F.limb(x - to * 0.42 * k, y + 0.58 * k, x - to * 0.6 * k, y + 0.26 * k, 0.06 * k, 0.02 * k, 0.08 * k, b0, (t, v) => 0.01 * k * Math.sin(v * 12));
}
function lion(F, x, y, k, b0, to) {
  F.lump(x - to * 0.16 * k, y + 0.2 * k, 0.34 * k, 0.15 * k, 0.14 * k, to * 0.2, b0);
  F.lump(x + to * 0.2 * k, y + 0.32 * k, 0.2 * k, 0.21 * k, 0.15 * k, 0, b0, (u, v) => { const q = Math.atan2(v, u); return 0.014 * k * Math.sin(q * 15 + Math.hypot(u, v) * 7); });
  F.lump(x + to * 0.26 * k, y + 0.33 * k, 0.095 * k, 0.1 * k, 0.09 * k, 0, b0 + 0.1 * k); F.lump(x + to * 0.31 * k, y + 0.295 * k, 0.055 * k, 0.045 * k, 0.07 * k, 0, b0 + 0.15 * k); F.cut(x + to * 0.32 * k, y + 0.265 * k, 0.034 * k, 0.012 * k, 0.05 * k);
  for (const s of [-1, 1]) F.cut(x + to * 0.265 * k + s * 0.034 * k, y + 0.355 * k, 0.013 * k, 0.01 * k, 0.03 * k);
  for (const [a, c] of [[0.16, 0.36], [0.28, 0.46], [-0.36, -0.2], [-0.42, -0.5]]) F.limb(x + to * a * k, y + 0.16 * k, x + to * c * k, y + 0.03 * k, 0.065 * k, 0.04 * k, 0.1 * k, b0 + 0.02);
}
function dragon(F, x0, x1, y, amp, k, b0, r) {
  const n = 46; let px = x0, py = y; const scale = (t, v) => 0.008 * k * Math.sin(t * 22) * Math.cos(v * 6);
  for (let i = 1; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t + 0.05 * Math.sin(t * 9), yy = y + amp * Math.sin(t * 8.5) * (1 - 0.3 * t), q = (0.03 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * k; F.limb(px, py, x, yy, q, q, 0.13 * k, b0 + 0.05 * k * Math.cos(t * 8.5), scale); if (i % 2) F.limb(x, yy + q * 0.8, x + 0.03 * k, yy + q * 1.6, 0.03 * k, 0.008 * k, 0.05 * k, b0 + 0.03 * k); px = x; py = yy; }
  F.lump(px + 0.06 * k, py + 0.04 * k, 0.15 * k, 0.08 * k, 0.13 * k, 0.25, b0 + 0.05 * k); F.limb(px + 0.12 * k, py + 0.06 * k, px + 0.34 * k, py + 0.12 * k, 0.05 * k, 0.03 * k, 0.1 * k, b0 + 0.06 * k); F.limb(px + 0.1 * k, py - 0.01 * k, px + 0.3 * k, py - 0.05 * k, 0.04 * k, 0.024 * k, 0.09 * k, b0 + 0.05 * k);
  F.cut(px + 0.08 * k, py + 0.075 * k, 0.018 * k, 0.014 * k, 0.03 * k); for (let q = 0; q < 4; q++) F.limb(px - 0.02 * k, py + 0.1 * k, px - (0.12 + q * 0.05) * k, py + (0.2 - q * 0.05) * k, 0.022 * k, 0.006 * k, 0.05 * k, b0 + 0.06 * k);
}
function wings(F, x, y, k, b0, to, r) {   // the Simurgh: body, long neck, two raised wings of long feathers, trailing tail plumes
  F.lump(x, y, 0.13 * k, 0.2 * k, 0.13 * k, 0.3 * to, b0); F.limb(x + to * 0.05 * k, y + 0.14 * k, x + to * 0.16 * k, y + 0.36 * k, 0.06 * k, 0.035 * k, 0.1 * k, b0 + 0.02); F.lump(x + to * 0.18 * k, y + 0.39 * k, 0.05 * k, 0.045 * k, 0.09 * k, 0, b0 + 0.03); F.limb(x + to * 0.21 * k, y + 0.385 * k, x + to * 0.29 * k, y + 0.35 * k, 0.022 * k, 0.005 * k, 0.05 * k, b0 + 0.05);
  for (const s of [-1, 1]) for (let q = 0; q < 11; q++) { const a = 0.35 + q * 0.1, L = (0.62 - q * 0.022) * k; F.limb(x + s * 0.08 * k, y + 0.1 * k, x + s * Math.cos(a) * L, y + 0.1 * k + Math.sin(a) * L * 0.8, 0.034 * k, 0.022 * k, 0.05 * k, b0 + 0.004 * q, (t, v) => 0.004 * k * Math.sin(t * 60)); }
  for (let q = 0; q < 6; q++) F.limb(x - to * 0.05 * k, y - 0.14 * k, x - to * (0.25 + q * 0.09) * k, y - (0.36 - q * 0.05) * k, 0.03 * k, 0.018 * k, 0.045 * k, b0);
}
const rocks = (F, w, h, seed, amp = 0.05) => { const n = noise2(seed, 16), m = noise2(seed + 1, 8); for (let j = 0; j < F.ny; j++) for (let i = 0; i < F.nx; i++) { const u = i / F.nx * w * 1.1, v = j / F.ny * h * 1.6, a = fbm(m, u * 2 + 1, v * 2 + 1, 3), b = Math.abs(fbm(n, u * 4 + a * 3 + 2, v * 4 + a * 2 + 2, 3) - 0.5) * 2; F.z[j * F.nx + i] += amp * (0.4 + b) * (1.15 - 0.5 * j / F.ny); } };

const SCENES = {
  // the court: a crowned king in the middle, the elders either side of him (r070 left, r011 left, s194, w056)
  court(F, r) { rocks(F, F.w, F.h, 11, 0.02); for (let q = 0; q < 26; q++) F.limb(q / 25 * F.w, F.h * 0.3, q / 25 * F.w + 0.03, F.h, 0.045, 0.05, 0.03, 0); const n = 7; for (const i of [1, 5, 3, 0, 2, 4, 6]) { const m = i === 3, x = (i + 0.5) / n * F.w; sitter(F, x, m ? -0.1 : i % 2 ? -0.02 : -0.34, m ? 1.75 : 1.62, m ? 0.03 : i % 2 ? 0.0 : 0.09, i < 3 ? 0.8 : i > 3 ? -0.8 : 0.15, m ? 'crown' : i % 2 ? 'turban' : 'helmet', m ? 0.8 : 0.5 + r(), r); } },
  // the hero and the dragon, his horse beside him (r070 right, s197, r003)
  dragon(F, r) { rocks(F, F.w, F.h, 21, 0.05); dragon(F, F.w * 0.02, F.w * 0.58, F.h * 0.5, F.h * 0.24, 1.25, 0.04, r); fighter(F, F.w * 0.78, -0.12, 1.42, 0.06, -1, 'helmet', r); sitter(F, F.w * 0.15, -0.3, 1.6, 0.07, 1, 'turban', 1, r); sitter(F, F.w * 0.93, -0.3, 1.45, 0.02, -1, 'helmet', 0.6, r); },
  // the long one along a side wall: the seven labours in one flow (r072, w091, s203-s216)
  labours(F, r) { const w = F.w; rocks(F, w, F.h, 31, 0.06); lion(F, w * 0.075, 0.05, 1.9, 0.05, 1); horse(F, w * 0.2, -0.02, 1.26, 0.04, -1); fighter(F, w * 0.31, -0.12, 1.4, 0.07, -1, 'helmet', r); dragon(F, w * 0.38, w * 0.54, F.h * 0.45, F.h * 0.24, 1.2, 0.05, r); fighter(F, w * 0.63, -0.12, 1.42, 0.07, -1, 'helmet', r); wings(F, w * 0.735, F.h * 0.52, 1.6, 0.05, 1, r); horse(F, w * 0.85, -0.02, 1.24, 0.05, 1); fighter(F, w * 0.955, -0.1, 1.36, 0.06, -1, 'helmet', r); },
  // the smaller plaques of the stair walls, lower relief
  bull(F, r) { horse(F, F.w * 0.45, 0.1, 0.95, 0.01, 1); fighter(F, F.w * 0.74, 0.12, 0.95, 0.03, -1, 'helmet', r); },
  duel(F, r) { fighter(F, F.w * 0.3, 0.12, 1.05, 0.01, 1, 'helmet', r); fighter(F, F.w * 0.74, 0.12, 1.05, 0.02, -1, 'crown', r); },
  camp(F, r) { for (let q = 0; q < 9; q++) F.limb(F.w * 0.5, F.h * 1.02, q / 8 * F.w, F.h * 0.62, 0.02, 0.05, 0.03, 0); sitter(F, F.w * 0.26, 0.1, 1.05, 0.02, 1, 'turban', 1, r); sitter(F, F.w * 0.72, 0.16, 1.1, 0.02, -1, 'crown', 0.7, r); },
};
// relief(name, w, h): the carving standing in the x-y plane, facing +z, its left foot at the origin; `depth` squeezes it
export function relief(name, w, h, { cell = 0.013, depth = 1, seed = 5, tint = [1, 1, 1], glow = [1.35, 1.55, 1.55], soft = 0.4 } = {}) {
  const F = new Field(w, h, cell); SCENES[name](F, rng(seed));
  const { nx, ny } = F, pos = new Float32Array(nx * ny * 3), col = new Float32Array(nx * ny * 3), idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
  // the chisel's rounding: two light passes over the overlaps, then the stone's own grain
  { const z = F.z, t0 = new Float32Array(nx * ny); for (let it = 0; it < 2; it++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, l = i ? k - 1 : k, q = i < nx - 1 ? k + 1 : k, d = j ? k - nx : k, u = j < ny - 1 ? k + nx : k; t0[k] = z[k] * 0.36 + (z[l] + z[q] + z[d] + z[u]) * 0.16; } z.set(t0); } const g = rng(seed + 99); for (let k = 0; k < z.length; k++) z[k] += (g() - 0.5) * 0.0028; }
  // a wide blur of the heights: what lies below its surroundings is in shade
  const bl = F.z.slice(), t = new Float32Array(nx * ny); for (let it = 0; it < 2; it++) { const q = 5; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let u = -q; u <= q; u++) s += bl[j * nx + Math.max(0, Math.min(nx - 1, i + u))]; t[j * nx + i] = s / (2 * q + 1); } bl.set(t); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { let s = 0; for (let v = -q; v <= q; v++) s += t[Math.max(0, Math.min(ny - 1, j + v)) * nx + i]; bl[j * nx + i] = s / (2 * q + 1); } }
  const cx = w / (nx - 1), cy = h / (ny - 1), at = (i, j) => F.z[Math.max(0, Math.min(ny - 1, j)) * nx + Math.max(0, Math.min(nx - 1, i))];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const k = j * nx + i; pos[k * 3] = i * cx; pos[k * 3 + 1] = j * cy; pos[k * 3 + 2] = F.z[k] * depth;
    let a = -(at(i + 1, j) - at(i - 1, j)) / (2 * cx), b = -(at(i, j + 1) - at(i, j - 1)) / (2 * cy); const l = Math.hypot(a, b, 1); a /= l; b /= l; const c = 1 / l;
    // lit by tubes under the glass (from below and in front), a little lamp light from above
    const v = j / ny, below = Math.max(0, -b * 0.72 + c * 0.62 + 0.05) * (1.25 - 1.0 * v), above = Math.max(0, b * 0.6 + c * 0.5), ao = Math.max(0.28, Math.min(1.12, 1 + (F.z[k] - bl[k]) * 7));
    for (let q = 0; q < 3; q++) col[k * 3 + q] = tint[q] * ao * (glow[q] * below * 0.62 + soft * above * [1, 0.85, 0.65][q] + 0.08);
  }
  let o = 0; for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx[o++] = a; idx[o++] = a + 1; idx[o++] = a + nx + 1; idx[o++] = a; idx[o++] = a + nx + 1; idx[o++] = a + nx; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3)); g.setIndex(new BufferAttribute(idx, 1)); g.computeVertexNormals();
  return new Mesh(g, lit());
}
export function build() { const g = new Group(), m = relief('court', 3, 1.25); m.position.x = -1.5; g.add(m); return g; }
