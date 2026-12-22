// The painted iron rails of the White Palace: the balconies at the foot of the three arched windows and the panels
// between the upper loggia's columns: a double top rail, plain end posts with a square link, and in the middle a field of
// scrolls round a wave (white-palace-166 crop, 168, 117). The scrolls are drawn after the photos' main curves.
import { Soup, wallAt } from './geo.js';
import { materials } from './stone.js';
import { placed, XC, ARCHES, ARCH_SILL, LOG, UPPER } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-rail', name: { fa: 'نرده‌های آهنی کاخ سفید', en: 'White Palace: iron rails' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 36, d: 32, h: 2.2 },
  sources: ['places/saadabad-palace/refs/white-palace (117, 166, 168, 206)'], budget: { tris: 26000 },
};

const spiral = (cx, cy, r, turns, a0, dir = 1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = a0 + dir * t * turns * Math.PI * 2, q = r * (1 - 0.72 * t); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
const wave = (x0, x1, y0, y1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos(t * Math.PI))]; });
// one panel, u from -w/2 to w/2, v from 0 to h above `base`
export function rail(s, at, w, h, base, field = w) {
  const H = w / 2, a = (u, v, d) => at(u, v + base, d), bar = (u0, u1, v0, v1) => s.slab(a, u0, u1, v0, v1, -0.018, 0.018);
  s.slab(a, -H, H, h - 0.04, h, -0.03, 0.03); bar(-H, H, h - 0.13, h - 0.105); bar(-H, H, 0.04, 0.065);
  for (const u of [-H + 0.02, H - 0.02, -H + 0.13, H - 0.13]) bar(u - 0.013, u + 0.013, 0, h - 0.04);
  for (const k of [-1, 1]) { const u = k * (H - 0.21); bar(Math.min(u - 0.05, u + 0.05), Math.max(u - 0.05, u + 0.05), h * 0.62, h * 0.65); }
  const f = Math.min(field / 2, H - 0.16), t = h - 0.14, b = 0.07, W = (p, q = 0.017) => s.wire(a, p, q, -0.012, 0.012);
  for (const k of [-1, 1]) {
    const m = (p) => p.map(([x, y]) => [k * x, y]);
    W(m(wave(0.06 * f, 0.62 * f, t, h * 0.5)), 0.02); W(m(spiral(0.74 * f, h * 0.55, 0.14 * f, 1.1, Math.PI * 1.1, -1)));
    W(m(spiral(0.36 * f, h * 0.3, 0.2 * f, 1.2, Math.PI * 0.5, 1))); W(m(spiral(0.12 * f, h * 0.55, 0.13 * f, 1.15, Math.PI * 0.8, -1)));
    W(m(wave(0.5 * f, 0.96 * f, b, h * 0.42))); W(m(spiral(0.88 * f, h * 0.22, 0.13 * f, 1.0, Math.PI, 1))); W(m(wave(0, 0.2 * f, b, h * 0.2)));
  }
  return s;
}
export function build() {
  const s = new Soup(), g = placed('white-palace-rail');
  for (const A of ARCHES) rail(s, wallAt([XC - 0.02, A.c], [1, 0]), A.r * 2 - 0.04, 0.78, ARCH_SILL, A.r * 1.15);
  for (let i = 0; i < 5; i++) rail(s, wallAt([LOG.cols[i] + 1.522, LOG.colZ + 0.18], [0, 1]), 3.044 - 0.72, 0.98, UPPER + 0.06);
  const m = s.mesh(materials().bars, 'wp-rails'); g.add(m); return g;
}
