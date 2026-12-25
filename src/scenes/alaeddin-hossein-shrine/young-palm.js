// The young date palm of the square's tubs, leaflet by leaflet, as a kind of its own for the shared low plants (src/lib/plants/low): no trunk yet, a short thick butt of cut stubs,
// ten to fifteen dark green fronds of about 1.2 m that rise steeply and lean over at their ends, the outer ones nearly level, a dry one low down now and then (bl07).
import { Body, V } from '../../lib/plants/low/body.js';
import { lowPart } from '../../lib/plants/low/part.js';
import { SHRUBS } from '../../lib/plants.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/young-palm', name: { fa: 'نخل جوانِ گلدان‌های میدان', en: 'Young date palm of the tubs' },
  kind: 'plant', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 2.3, d: 2.3, h: 1.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (P24, tubs)', 'reference photo bl07 (SOURCES.md)'],
  budget: { tris: 60000 },
};
export const types = {
  butt: { open: true, stem: true, a: '#5d4a36', b: '#75614a', grain: 1 }, stub: { open: true, a: '#6f5a41', b: '#b39a75', shape: [0.8, 0.3], fold: 0.12, through: 0, grain: 0.7, grow: [0.5, 0.5] },
  rib: { stem: true, a: '#71823f', b: '#a3aa68', grain: 0.1, grow: [0, 0.4] }, deadrib: { stem: true, a: '#94784f', b: '#b49a6c', grain: 0.4, grow: [0, 0.4] },
  leaf: { a: '#304a20', b: '#5f7c3a', shape: [0.4, 0.35], fold: 0.5, through: 0.22, gloss: 0.1, grow: [0.3, 0.7], grain: 0.3 }, dead: { a: '#978667', b: '#c0af8c', shape: [0.45, 0.4], fold: 0.8, through: 0.35, grow: [0.3, 0.7], grain: 0.2 }, fibre: { a: '#6b5238', b: '#94794f', shape: [0.6, 0.5], through: 0.2, fold: 0.1, grain: 0.2 },
};
export const look = { d0: 14, fall: 1.2, least: 150, mid: 0.8, fine: 1.4, wind: 0.8, flutter: 0.6, foot: 0, nofoot: true, shade: 0.5 };
export const season = () => ({});
export const forms = 4;
export function grow(seed, form) {
  const B = new Body(seed, types), r = B.r, H = [0.34, 0.26, 0.4, 0.3][form], N = [13, 11, 15, 10][form];
  B.stem('butt', [V(0, -0.06, 0), V(0, H * 0.6, 0), V(0, H, 0)], 0.17, 0.09, { keep: 400 });
  for (let j = 0; j < 34; j++) { const t = j / 34, a = j * 2.39996, o = V(Math.cos(a), 0, Math.sin(a)); B.add('stub', V(o.x * (0.17 - 0.07 * t), H * t * 0.95 - 0.02, o.z * (0.17 - 0.07 * t)), o.clone().multiplyScalar(0.5).add(V(0, 1, 0)), o, 0.12 + 0.07 * r(), 0.085, { bend: -0.25, keep: 3, tint: r() }); }
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, o = V(Math.cos(a), 0, Math.sin(a)); B.add('fibre', V(o.x * 0.09, H * (0.7 + 0.35 * r()), o.z * 0.09), V(o.x * 0.5, 1, o.z * 0.5), o, 0.14 + r() * 0.1, 0.06, { bend: 0.3 }); }
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), dead = i === N - 1 && form % 2 === 0, a = i * 2.39996 + (r() - 0.5) * 0.5, e0 = dead ? 0.05 : 1.44 - 0.95 * Math.pow(k, 1.1) + (r() - 0.5) * 0.16, L = (dead ? 0.9 : 0.86 + 0.42 * Math.sin(Math.min(1, k * 1.5 + 0.15) * 1.57)) * (0.86 + 0.26 * r()), o = V(Math.cos(a), 0, Math.sin(a)), tw = (r() - 0.5) * 0.8, M = 8, drop = 0.35 + 0.85 * Math.cos(e0) * (0.7 + r() * 0.6), P = [o.clone().multiplyScalar(0.05 + 0.05 * k).add(V(0, H - 0.05 * k, 0))], D = []; let sway = 0;
    for (let j = 0; j < M; j++) { const t = (j + 0.5) / M, e = e0 - drop * t * t * 1.25; sway += (r() - 0.5) * 0.06; const d = V(Math.cos(a + sway) * Math.cos(e), Math.sin(e), Math.sin(a + sway) * Math.cos(e)); D.push(d); P.push(P[j].clone().addScaledVector(d, L / M)); }
    const keys = []; for (let j = 0; j < M; j++) keys.push(B.stem(dead ? 'deadrib' : 'rib', [P[j], P[j + 1]], 0.012 * (1 - j / M) + 0.002, 0.012 * (1 - (j + 1) / M) + 0.002, { keep: 30 - 22 * j / M, tint: 0.3 + 0.5 * r(), under: keys[j - 1] ?? 1 }));
    const n = 42; for (let j = 0; j < n; j++) { const t = 0.12 + 0.88 * (j + r() * 0.5) / n, x = Math.min(0.9999, t) * M, q = Math.floor(x), p = P[q].clone().lerp(P[q + 1], x - q), d = D[q], s0 = V().crossVectors(d, V(0, 1, 0)); if (s0.lengthSq() < 0.01) s0.set(-o.z, 0, o.x); s0.normalize(); const u0 = V().crossVectors(s0, d), c = Math.cos(tw * t), w = Math.sin(tw * t), s = s0.clone().multiplyScalar(c).addScaledVector(u0, w), u = u0.multiplyScalar(c).addScaledVector(s0, -w), thorn = t < 0.22, ll = thorn ? 0.04 + 0.05 * r() : 0.27 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.7)), 0.65) * (0.85 + 0.3 * r());
      for (const g of [-1, 1]) { const v = s.clone().multiplyScalar(g).addScaledVector(d, 0.6 + 0.8 * t * t + (r() - 0.5) * 0.15).addScaledVector(u, dead ? -0.7 : [0.18, 0.42, 0.66][(j + (g > 0 ? 1 : 0)) % 3] + (r() - 0.5) * 0.18), nn = u.clone().addScaledVector(s, -g * 0.5); B.add(dead || (k > 0.7 && r() < 0.05 * t) ? 'dead' : 'leaf', p, v, nn, ll, thorn ? 0.006 : 0.019 + r() * 0.007, { bend: 0.12 + 0.5 * r(), tint: 0.15 + 0.55 * r() + 0.25 * (1 - k), order: r(), under: keys[q] }); } }
  }
  return B.pack({ solid: 0.5, cells: 20 });
}
SHRUBS['young-palm'] ||= { types, look, season, forms, grow };
export const build = (ctx) => lowPart(ctx, 'young-palm');
