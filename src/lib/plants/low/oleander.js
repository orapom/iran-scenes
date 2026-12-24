// Oleander (Nerium oleander, خرزهره): the shrub of the stream beds of Fars and of town gardens, 2 to 3 m; many straight stems from the root, bare below, leathery narrow leaves
// in threes round the upper shoots, pink flowers in heads May to October, long pods after.
import { Body, V, way, turned, side } from './body.js';
import { lowPart } from './part.js';
export const meta = {
  id: 'shared/plant-oleander', name: { fa: 'خرزهره', en: 'Oleander' }, kind: 'plant', place: 'shared', made: 'code',
  size: { w: 3, d: 2.8, h: 2.3 }, sources: ['src/lib/plants/README.md', 'src/lib/plants/SOURCES.md'], budget: { tris: 790000 },
};
export const types = {
  bark: { open: true, stem: true, a: '#7a7264', b: '#a09885', grain: 0.8, grow: [0, 0.12] }, shoot: { stem: true, a: '#70803f', b: '#93985a', grain: 0.2, grow: [0, 0.5] }, leaf: { a: '#475844', b: '#727f67', shape: [0.85, 0.8], fold: 0.16, through: 0.32, gloss: 0.11, grow: [0.45, 0.55] }, old: { a: '#a59a48', b: '#a8874a', shape: [0.85, 0.72], fold: 0.3, through: 0.4, gloss: 0.05 },
  petal: { petal: true, a: '#e07fa8', b: '#f7c3d6', shape: [1.55, 0.45], fold: 0.15, through: 0.75, grain: 0.1, grow: [0.5, 0.5] }, bud: { stem: true, a: '#a92f55', b: '#cf5f82', shape: [1, 0.8], grain: 0 }, pod: { stem: true, a: '#7f8a4a', b: '#9a7f52', shape: [0.9, 0.3], grain: 0.4 },
};
export const look = { d0: 8.5, fall: 1.35, least: 90, mid: 0.4, fine: 1.5, wind: 1, foot: 5, shade: 0.8 };
export const stage = (m) => (m >= 5 && m <= 10 ? 'bloom' : 'leaf');
export const season = (m) => ({ pod: { show: m >= 9 || m <= 2 ? 1 : 0 }, ...(m >= 4 && m <= 5 ? { leaf: { a: '#475e40', b: '#768c5e' } } : {}) });
export function grow(seed, form, stage) {
  const B = new Body(seed, types), r = B.r, H = [2.4, 1.9, 2.8][form], n = [19, 15, 21][form], bloom = stage === 'bloom', shoots = [];
  const stem = (p, d, l, r0, lev, under = 1) => { const P = way(r, p, d, l, 4, { rise: 0.07, gnarl: 0.13 }), r1 = r0 * 0.62; const key = B.stem('bark', P, r0, r1, { keep: [200, 50, 14][lev], under }); if (lev === 2 || (lev === 1 && r() < 0.12)) { shoots.push([P[4], P.end, r1, key]); if (r() < 0.5) shoots.push([P[2], turned(P.end, 0.7, r), r1 * 0.7, key]); return; } if (r() < 0.75) shoots.push([P[lev ? 2 : 1 + Math.floor(r() * 3)], turned(P.end, 0.75 + r() * 0.3, r), r1 * 0.6, key]); const k = 3 - (r() < 0.35 ? 1 : 0), a = r() * 6.283; for (let i = 0; i < k; i++) { const s = side(P.end, a + i / k * 6.283), g = 0.4 + r() * 0.25; stem(P[4], P.end.clone().multiplyScalar(Math.cos(g)).addScaledVector(s, Math.sin(g)), l * (0.5 + r() * 0.25), r1 * 0.72, lev + 1, key); } };
  for (let i = 0; i < n; i++) { const a = (i + r() * 0.8) / n * 6.283 * 2.4, o = 0.12 + 0.75 * Math.sqrt((i + 0.4) / n); stem(V(Math.cos(a) * o * 0.22, -0.1, Math.sin(a) * o * 0.22), V(Math.cos(a) * o, 1, Math.sin(a) * o), H * (0.27 + r() * 0.13) * (1.05 - 0.2 * o), 0.013 + r() * 0.008, 0); }
  for (const [p, d, w, k0] of shoots) {
    const l = 0.3 + r() * 0.2, P = way(r, p, d, l, 3, { rise: 0.12, gnarl: 0.08 }), at = (t) => { const x = Math.min(0.999, t) * 3, j = Math.floor(x); return P[j].clone().lerp(P[j + 1], x - j); }; const under = B.stem('shoot', P, Math.min(w, 0.0045), 0.0022, { keep: 5, under: k0 }); const k = Math.round(l / 0.03), a0 = r() * 6.283;
    for (let i = 0; i < k; i++) { const t = (i + 0.4) / k, q = at(t), up = P[Math.min(3, Math.floor(t * 3) + 1)].clone().sub(P[Math.min(2, Math.floor(t * 3))]).normalize(); for (let j = 0; j < 3; j++) { if (r() < 0.06 + 0.2 * (1 - t)) continue; const s = side(up, a0 + i * 1.05 + j * 2.094 + (r() - 0.5) * 0.3), e = 1.25 - 0.85 * t * t + (r() - 0.5) * 0.3, g = up.clone().multiplyScalar(Math.cos(e)).addScaledVector(s, Math.sin(e)), nn = up.clone().multiplyScalar(Math.sin(e)).addScaledVector(s, -Math.cos(e)), L = (0.115 + 0.055 * Math.sin(Math.PI * (0.2 + 0.6 * t))) * (0.8 + r() * 0.35); B.add(r() < 0.012 * (2 - t) ? 'old' : 'leaf', q, g, nn, L, L * (0.125 + r() * 0.035), { bend: 0.1 + r() * 0.5, tint: 0.65 * r() + 0.35 * t, under }); } }
    const top = P[3]; if (bloom && r() < 0.78) { const m = 8 + Math.floor(r() * 9); for (let i = 0; i < m; i++) { const f = turned(P.end, 0.25 + r() * 0.75, r), c = top.clone().addScaledVector(f, 0.05 + r() * 0.045); B.add('shoot', top, f, V(1, 0, 0), c.distanceTo(top), 0.0025, { keep: 0.7, under }); if (r() < 0.2) { B.add('bud', c, f, V(1, 0, 0), 0.03, 0.009, { under }); continue; } const a = r() * 6.283; for (let h = 0; h < 5; h++) { const s = side(f, a + h * 1.2566); B.add('petal', c, s.clone().addScaledVector(f, 0.35), f.clone().addScaledVector(s, -0.3), 0.026 + r() * 0.005, 0.021, { bend: 0.35, tint: r(), keep: 1.6, under }); } } for (let i = 0; i < 4; i++) B.add('bud', top.clone().addScaledVector(P.end, 0.02), turned(P.end, 0.2 + r() * 0.5, r), V(1, 0, 0), 0.035, 0.007, { under }); }
    else if (!bloom && r() < 0.16) for (let i = 0; i < 2; i++) B.add('pod', top, turned(P.end, 0.5 + r() * 0.5, r), V(1, 0, 0), 0.12, 0.008, { under });
  }
  for (let i = 0; i < 130; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * H * 0.45; B.add('old', V(Math.cos(a) * d, 0.006 + r() * 0.012, Math.sin(a) * d), V(r() - 0.5, 0.05, r() - 0.5), V((r() - 0.5) * 0.6, 1, (r() - 0.5) * 0.6), 0.09 + r() * 0.04, 0.016, { bend: r() * 1.2 - 0.6, tint: 0.8 + 0.2 * r(), keep: 0.5 }); }
  return B.pack({ solid: 0.6 });
}
export const forms = 3;
export const build = (ctx) => lowPart(ctx, 'oleander');
