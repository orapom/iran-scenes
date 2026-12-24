// A dry tussock of the steppe slopes (feather grass and beard grass: Stipa barbata, Hyparrhenia hirta; استپی و علف خشک): thin rolled blades from one crowded
// foot, the outer ones lying over, last year's grey thatch below, straw stalks with thin heads above. Green in March and April, straw from June.
import { Body, V, way } from './body.js';
import { lowPart } from './part.js';
export const meta = {
  id: 'shared/plant-dry-tuft', name: { fa: 'بوتهٔ علف استپی', en: 'Steppe grass tussock' }, kind: 'plant', place: 'shared', made: 'code',
  size: { w: 1, d: 0.8, h: 0.8 }, sources: ['src/lib/plants/README.md', 'src/lib/plants/SOURCES.md'], budget: { tris: 50000 },
};
export const types = {
  thatch: { a: '#857a69', b: '#b0a189', shape: [0.6, 0.35], fold: 0.5, through: 0.2, grow: [0.05, 0.95], grain: 0 }, blade: { a: '#a8946f', b: '#d6c5a0', shape: [0.5, 0.4], fold: 0.6, through: 0.45, grow: [0.05, 0.95], grain: 0.2 },
  green: { a: '#7d8150', b: '#a3a26c', shape: [0.5, 0.4], fold: 0.6, through: 0.45, grow: [0.05, 0.95], grain: 0.2 },
  culm: { stem: true, a: '#c2ad7e', b: '#e6d8b0', grain: 0.2, grow: [0, 0.8] }, awn: { a: '#dccba4', b: '#f4eacc', shape: [0.5, 0.6], through: 0.6, fold: 0.2, grow: [0.1, 0.9], grain: 0 },
};
export const look = { d0: 5, fall: 1.2, least: 46, mid: 0.2, fine: 5, wind: 1.6, flutter: 0.6, foot: 2.5, shade: 0.55 };
export function season(m) { return m >= 7 && m <= 11 ? { green: { a: '#a8946f', b: '#d6c5a0' } } : m >= 3 && m <= 4 ? { blade: { a: '#6d7c3e', b: '#97a05a' }, culm: { a: '#8c9150', b: '#aeb070', show: 0.5 }, awn: { show: 0.4 } } : m === 5 ? { blade: { a: '#918b5c', b: '#c2b482' } } : m === 2 || m === 12 || m === 1 ? { blade: { a: '#8d8055', b: '#bba978' }, awn: { show: 0.25 }, culm: { show: 0.6 } } : {}; }
export function grow(seed, form) {
  const B = new Body(seed, types), r = B.r, l0 = [0.42, 0.3, 0.5, 0.36][form], n = [520, 380, 520, 440][form], wide = [0.12, 0.1, 0.15, 0.13][form], cul = [26, 6, 44, 0][form], lean = [r() - 0.5, r() - 0.5];
  const foot = () => { const a = r() * 6.283, d = Math.pow(r(), 0.6) * wide; return [V(Math.cos(a) * d, -0.015, Math.sin(a) * d), a, d / wide]; };
  for (let i = 0; i < n; i++) { const [p, a0, k] = foot(), a = a0 + (r() - 0.5) * 1.5, old = r() < 0.42, o = (0.1 + 0.95 * k * r() + (old ? 0.6 * r() : 0)) * 1.05, l = l0 * (0.4 + 0.75 * r()) * (1 + 0.35 * (Math.cos(a) * lean[0] + Math.sin(a) * lean[1])) * (old ? 0.7 : 1), d = V(Math.cos(a) * o + lean[0] * 0.95, 1, Math.sin(a) * o + lean[1] * 0.95), out = V(-d.x, 0.4, -d.z).normalize(); B.add(old ? 'thatch' : r() < 0.2 ? 'green' : 'blade', p, d, out, l, 0.0017 + r() * 0.0016, { bend: (0.15 + r() * r() * 2.1) * (0.5 + o * 0.6), keep: old ? 0.8 : 1 });
    if (r() < 0.16) { const m = p.clone().addScaledVector(d.normalize(), l * (0.5 + 0.3 * r())); B.add(old ? 'thatch' : 'blade', m, V(d.x + (r() - 0.5) * 2.4, -0.1 - r(), d.z + (r() - 0.5) * 2.4), V(0, 1, 0), l * (0.25 + r() * 0.3), 0.0016, { bend: 0.3, keep: 0.6 }); } }   // some broken and hanging
  for (let i = 0; i < 300; i++) { const a = r() * 6.283, d = Math.pow(r(), 0.5) * wide * 1.25, v = r() * 6.283; B.add('thatch', V(Math.cos(a) * d, r() * 0.03, Math.sin(a) * d), V(Math.cos(a) * 0.8 + Math.cos(v) * 0.7, 0.1 + r() * 0.9, Math.sin(a) * 0.8 + Math.sin(v) * 0.7), V(0, 1, 0), 0.06 + r() * 0.14, 0.0026 + r() * 0.0016, { bend: (r() - 0.3) * 2.6, keep: 0.9 }); }   // the matted grey foot
  for (let i = 0; i < 110; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * l0 * 0.6; B.add('thatch', V(Math.cos(a) * d, 0.004, Math.sin(a) * d), V(r() - 0.5, 0.04, r() - 0.5), V(0, 1, 0), 0.05 + r() * 0.12, 0.0022, { keep: 0.4 }); }
  for (let i = 0; i < cul; i++) { const [p, a, k] = foot(), l = l0 * (0.8 + r() * 1.1), P = way(r, p, V(Math.cos(a) * 0.6 * k + lean[0] * 0.8 + (r() - 0.5) * 0.35, 1, Math.sin(a) * 0.6 * k + lean[1] * 0.8 + (r() - 0.5) * 0.35), l, 4, { rise: -0.06, gnarl: 0.16 }); const under = B.stem('culm', P, 0.0015, 0.0009, { keep: 3, tint: r() });
    for (let j = 0; j < 12; j++) { const t = 0.74 + 0.26 * j / 11, x = t * 4, q = Math.min(3, Math.floor(x)), e = P[q].clone().lerp(P[q + 1], x - q), v = P.end.clone().add(V((r() - 0.5) * 0.5 + lean[0], (r() - 0.3) * 0.4, (r() - 0.5) * 0.5 + lean[1])); B.add('awn', e, v, V(r() - 0.5, 1, r() - 0.5), 0.06 + r() * 0.12, 0.0015, { bend: 0.3 + r() * 1.1, under }); } }
  return B.pack({ solid: 0.5, cells: 14 });
}
export const forms = 4;
export const build = (ctx) => lowPart(ctx, 'dry-tuft');
