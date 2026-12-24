// The common reed of rivers and marshes (Phragmites australis, نی): a stand of jointed canes 2 to 3 m high, long leaves on two sides all blown to one, brown plumes
// from September. Green April to October, straw in winter, the canes staying.
import { Body, V, way } from './body.js';
import { lowPart } from './part.js';
export const meta = {
  id: 'shared/plant-reed', name: { fa: 'نی رودخانه', en: 'Common reed' }, kind: 'plant', place: 'shared', made: 'code',
  size: { w: 2.3, d: 2.1, h: 2.9 }, sources: ['src/lib/plants/README.md', 'src/lib/plants/SOURCES.md'], budget: { tris: 790000 },
};
export const types = {
  cane: { stem: true, a: '#8b8a4e', b: '#b5a868', grain: 0.4, gloss: 0.03, grow: [0, 0.4] }, joint: { stem: true, a: '#6b5a3a', b: '#8a734a', grain: 0.2 }, leaf: { a: '#62704d', b: '#919a74', shape: [0.42, 0.72], fold: 0.35, through: 0.6, gloss: 0.05, grow: [0.3, 0.7], grain: 0.5 },
  dead: { a: '#a48f60', b: '#cbb888', shape: [0.52, 0.6], fold: 0.5, through: 0.4, grow: [0.3, 0.7], grain: 0.3 }, plume: { a: '#957b59', b: '#ccb48c', shape: [0.7, 0.55], through: 0.6, fold: 0.1, grow: [0.2, 0.8], grain: 0 },
};
export const look = { d0: 12, fall: 1.22, least: 90, mid: 0.5, fine: 1.6, wind: 2.2, foot: 7, shade: 0.7 };
export function season(m) { return m >= 11 || m <= 3 ? { leaf: { a: '#a18b58', b: '#cbb684', show: m >= 11 ? 0.8 : 0.45, through: 0.35 }, cane: { a: '#a8925c', b: '#cdb983' } } : m === 10 ? { leaf: { a: '#86874e', b: '#dcc07c' }, cane: { a: '#9a8c55', b: '#c6b47c' } } : { ...(m < 9 ? { plume: { show: m < 7 ? 0.12 : 0.3 } } : {}), ...(m < 6 ? { leaf: { a: '#667a4a', b: '#939f6c' } } : {}) }; }
export function grow(seed, form) {
  const B = new Body(seed, types), r = B.r, H = [2.7, 2.2, 3][form], n = [64, 46, 72][form], W = [0.75, 0.6, 0.85][form], wa = r() * 6.283;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * W, h = H * (0.42 + 0.58 * Math.pow(r(), 0.6)), old = r() < 0.2, p = V(Math.cos(a) * d, -0.1, Math.sin(a) * d), v = V(Math.cos(a) * 0.1 * d / W + Math.cos(wa) * 0.05 + (r() - 0.5) * 0.24, 1, Math.sin(a) * 0.1 * d / W + Math.sin(wa) * 0.05 + (r() - 0.5) * 0.24), N = 6, P = way(r, p, v, h, N, { rise: 0, gnarl: 0.045 }), at = (t) => { const x = Math.min(0.9999, t) * N, j = Math.floor(x); return P[j].clone().lerp(P[j + 1], x - j); }, r0 = 0.0036 + r() * 0.0022, tone = r();
    const under = B.stem('cane', P, r0, r0 * 0.45, { keep: 6, tint: old ? 1 : tone * 0.8 }); const nodes = Math.round(h / 0.155), pa = r() * 6.283, plume = !old && h > H * 0.72 && r() < 0.75;
    for (let k = 1; k < nodes; k++) { const t = k / nodes, q = at(t), up = P.end; B.add('joint', q, up, V(1, 0, 0), 0.008, r0 * 2.4 * (1 - 0.5 * t), { keep: 0.3, under }); if (t < 0.12 || (old && r() < 0.6)) continue;
      // two rows, both drawn over to the side the wind blows
      const s = (k % 2 ? 1 : -1), f = pa + (s > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.6, lee = 0.8, g = V(Math.cos(f) + Math.cos(wa) * lee, 1.25 + r() * 0.7 + t * 0.5, Math.sin(f) + Math.sin(wa) * lee), l = (0.2 + 0.28 * Math.sin(Math.PI * Math.min(1, 0.2 + t * 0.72))) * (0.8 + r() * 0.4) * H / 2.7, dead = old || r() < 0.08 + 0.75 * smooth(0.6, 0.12, t); B.add(dead ? 'dead' : 'leaf', q, g, V(-g.x * 0.6, 1.2, -g.z * 0.6), l, 0.01 + l * 0.026 * (0.8 + r() * 0.4), { bend: (dead ? 1.6 : 0.7) + r() * 0.9, keep: 1.4, under }); }
    if (plume) { const top = P[N], c = V(Math.cos(wa), 0, Math.sin(wa)), L = 0.2 + r() * 0.1; for (let k = 0; k < 17; k++) {   // a head: thin branches in whorls, all drooping to the lee, each hung with small silky spikelets
      const t = k / 17, q = top.clone().addScaledVector(P.end, t * L).addScaledVector(c, t * t * L * 0.6), e = k * 2.4, sp = 0.75 * (1 - t * 0.5), l = (0.13 - 0.07 * t) * (0.8 + r() * 0.4), S = way(r, q, V(Math.cos(e) * sp + c.x * 0.7, 1.1, Math.sin(e) * sp + c.z * 0.7), l, 3, { rise: -0.3, gnarl: 0.12 }), u2 = B.stem('plume', S, 0.0007, 0.0004, { keep: 2.5, under }); for (let h = 0; h < 30; h++) { const x = 0.25 + 2.7 * r(), z = Math.min(2, Math.floor(x)), w = S[z].clone().lerp(S[z + 1], Math.min(1, x - z)), g = S[z + 1].clone().sub(S[z]).normalize(); B.add('plume', w, V(g.x + (r() - 0.5) * 0.9, g.y - 0.25 + (r() - 0.5) * 0.6, g.z + (r() - 0.5) * 0.9), V(c.x, 0.5, c.z), 0.011 + r() * 0.012, 0.0036 + r() * 0.002, { bend: 0.5 * r(), keep: 1.2, under: u2 }); } } }
  }
  for (let i = 0; i < 190; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * W * 1.1; B.add('dead', V(Math.cos(a) * d, 0.01 + r() * 0.04, Math.sin(a) * d), V(r() - 0.5, 0.1 * r(), r() - 0.5), V(0, 1, 0), 0.15 + r() * 0.3, 0.014, { bend: r() - 0.5, keep: 0.6 }); }
  return B.pack({ solid: 0.6 });
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const forms = 3;
export const build = (ctx) => lowPart(ctx, 'reed');
