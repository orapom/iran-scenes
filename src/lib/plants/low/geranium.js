// The geranium in its clay pot (Pelargonium x hortorum, شمعدانی), as it stands round the pools, on the steps and in the windows of Iranian houses: thick brown stems, round scalloped leaves,
// each of seven folded lobes with its dark band, heads of red flowers on long stalks. The pot: thrown clay, 24 cm wide, rim, saucer, salt bloom and damp foot (pot.js).
import { Body, V, way, turned, side } from './body.js';
import { lowPart } from './part.js';
export const meta = {
  id: 'shared/plant-geranium-pot', name: { fa: 'گلدان شمعدانی', en: 'Geranium in a clay pot' }, kind: 'plant', place: 'shared', made: 'code',
  size: { w: 0.42, d: 0.41, h: 0.56 }, sources: ['src/lib/plants/README.md', 'src/lib/plants/SOURCES.md'], budget: { tris: 60000 },
};
export const types = {
  stem: { stem: true, a: '#75683f', b: '#8d8a4c', grain: 0.5, grow: [0, 0.3] }, stalk: { stem: true, a: '#7c9048', b: '#9aa75d', grain: 0.1, grow: [0, 0.4] }, lobe: { ring: true, a: '#56703f', b: '#8a9f5e', shape: [1.7, 0.42], fold: 0.24, through: 0.5, gloss: 0.02, grow: [0.5, 0.5], grain: 0.55 }, dry: { a: '#a87f3f', b: '#b99b55', shape: [1.6, 0.62], fold: 0.7, through: 0.4 },
  petal: { petal: true, a: '#c92a26', b: '#f0644f', shape: [1.6, 0.42], fold: 0.18, through: 0.7, grain: 0.25, grow: [0.5, 0.5] }, bud: { stem: true, a: '#7f9348', b: '#b3403a', shape: [1, 0.7], grain: 0 }, soil: { a: '#40332a', b: '#66523f', shape: [1, 0.7], through: 0, fold: 0.5, grain: 0.3 },
};
export const look = { d0: 6, fall: 1.25, least: 80, mid: 0.6, fine: 5, wind: 0.6, foot: 30, shade: 1, wide: 0.6, pot: true, high: true };
export const stage = (m) => (m >= 4 && m <= 11 ? 'bloom' : 'leaf');
export const season = () => ({});
export const POT = 0.225;   // the height of the earth in it
export function grow(seed, form, stage) {
  const B = new Body(seed, types), r = B.r, bloom = stage === 'bloom', n = [9, 7, 8][form], T = [0.21, 0.16, 0.26][form], tips = [];
  for (let i = 0; i < n; i++) { const a = (i + r() * 0.6) / n * 6.283, o = 0.25 + r() * 0.75, P = way(r, V(Math.cos(a) * 0.045, POT - 0.02, Math.sin(a) * 0.045), V(Math.cos(a) * o, 0.9, Math.sin(a) * o), T * (0.6 + r() * 0.5), 4, { rise: 0.14, gnarl: 0.35 }); B.stem('stem', P, 0.0058, 0.0042, { keep: 5 }); tips.push(P); if (r() < 0.6) { const S = way(r, P[2], turned(P.end, 0.8, r), T * 0.45, 3, { rise: 0.2, gnarl: 0.3 }); B.stem('stem', S, 0.0045, 0.0036, { keep: 4 }); tips.push(S); } }
  const leaf = (q, g, R, dry) => { // a round leaf: seven lobes side by side round the end of its stalk, each folded, the whole a shallow bowl
    const up = V(g.x * 0.75 + (r() - 0.5) * 0.7, 1, g.z * 0.75 + (r() - 0.5) * 0.7).normalize(), f = g.clone().addScaledVector(up, -g.dot(up)).normalize(), s = V().crossVectors(up, f), cup = 0.35 + r() * 0.4, tone = r(), wavy = 0.1 + r() * 0.25; for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.79 + (r() - 0.5) * 0.08, e = f.clone().multiplyScalar(Math.cos(a)).addScaledVector(s, Math.sin(a)), l = R * (1.02 - 0.05 * Math.abs(k - 3)) * (0.94 + r() * 0.12), d = e.clone().addScaledVector(up, cup), nn = up.clone().addScaledVector(e, -cup); B.add(dry ? 'dry' : 'lobe', q, d, nn, l, l * 0.9, { bend: 0.85 + wavy * (k % 2 ? 1 : -1), tint: tone * 0.92 + r() * 0.08, keep: 1.2 }); } };
  for (const P of tips) { const m = 7 + Math.floor(r() * 4); for (let i = 0; i < m; i++) { const t = 1 - i / m * 0.85, x = Math.min(0.999, t) * (P.length - 1), j = Math.floor(x), q = P[j].clone().lerp(P[j + 1], x - j), a = i * 2.4 + r() * 0.7, l = 0.04 + (1 - t) * 0.07 + r() * 0.025, S = way(r, q, V(Math.cos(a), 0.45 + t * 0.7, Math.sin(a)), l, 2, { rise: 0.1, gnarl: 0.1 }); B.stem('stalk', S, 0.0015, 0.0012, { keep: 1.8 }); leaf(S[2], S.end, 0.018 + (1 - t) * 0.018 + r() * 0.016, i > m - 2 && r() < 0.16); } }
  if (bloom) for (let i = 0; i < [5, 3, 6][form]; i++) { const P = tips[Math.floor(r() * tips.length)], l = 0.09 + r() * 0.13, S = way(r, P[P.length - 1], V(P.end.x * 0.8, 1, P.end.z * 0.8), l, 3, { rise: 0.05, gnarl: 0.28 }); B.stem('stalk', S, 0.0019, 0.0016, { keep: 3 }); const c = S[3], small = r() < 0.2, m = small ? 9 : 25 + Math.floor(r() * 8);
    for (let k = 0; k < m; k++) { const y = 1 - (k + 0.5) / m * 1.45, a = k * 2.4, q = Math.sqrt(1 - y * y), f = V(Math.cos(a) * q, y, Math.sin(a) * q), e = c.clone().addScaledVector(f, small ? 0.014 : 0.023 + r() * 0.011); B.add('stalk', c, f, V(1, 0, 0), e.distanceTo(c), 0.0014, { keep: 0.4 }); if (small || r() < 0.14) { B.add('bud', e, f, V(1, 0, 0), 0.011, 0.005); continue; } const a0 = r() * 6.283; for (let h = 0; h < 5; h++) { const s = side(f, a0 + h * 1.2566); B.add('petal', e, s.clone().addScaledVector(f, 0.35 + r() * 0.7), f.clone().addScaledVector(s, -0.4), 0.0145 + r() * 0.004, 0.0135, { bend: 0.5, keep: 1.7 }); } } }
  // the earth in the pot, clods and a few fallen leaves
  for (let i = 0; i < 130; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.096; B.add('soil', V(Math.cos(a) * d, POT - 0.008 + r() * 0.006, Math.sin(a) * d), V(r() - 0.5, 0.25 * r(), r() - 0.5), V((r() - 0.5) * 0.9, 1, (r() - 0.5) * 0.9), 0.02, 0.018, { bend: 1.1, keep: 0.5 }); }
  return B.pack({ solid: 0.7, cells: 16 });
}
export const forms = 3;
export const build = (ctx) => lowPart(ctx, 'geranium');
