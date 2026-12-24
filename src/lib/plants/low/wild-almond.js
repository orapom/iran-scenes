// The mountain almond of the dry Zagros slopes (Prunus scoparia, بادام کوهی): a broom 2 to 3.5 m high; several bent grey stems from one root, that fork low
// and end in hundreds of thin straight grey-green twigs, leafless but for a few narrow leaves from April to June; white blossom in late winter.
import { Body, V, way, turned, across } from './body.js';
import { lowPart } from './part.js';
export const meta = {
  id: 'shared/plant-wild-almond', name: { fa: 'بادام کوهی', en: 'Mountain almond' }, kind: 'plant', place: 'shared', made: 'code',
  size: { w: 3.3, d: 3, h: 2.6 }, sources: ['src/lib/plants/README.md', 'src/lib/plants/SOURCES.md'], budget: { tris: 790000 },
};
export const types = {
  bark: { open: true, stem: true, a: '#776d63', b: '#978d81', grain: 0.6, grow: [0, 0.1] }, twig: { stem: true, a: '#7d8071', b: '#abaa99', grain: 0.3, gloss: 0.02, grow: [0, 0.55] },
  leaf: { a: '#66734c', b: '#8d966a', shape: [0.75, 0.8], through: 0.5, fold: 0.35 }, petal: { a: '#e9dcd8', b: '#fbf6f2', shape: [1.5, 0.6], through: 0.35, fold: 0.25, grain: 0.15, grow: [0.5, 0.5] }, nut: { stem: true, a: '#6d7560', b: '#8b8a76', shape: [0.85, 0.42], grain: 0.3, grow: [0.5, 0.5] }, cup: { stem: true, a: '#7c2f33', b: '#a34a45', shape: [1, 0.8] },
};
export const look = { d0: 4.6, fall: 1.35, least: 90, mid: 0.35, fine: 0.35, wind: 0.8, foot: 5, shade: 0.7 };
export const stage = (m, d) => (m === 2 || (m === 3 && d < 25) ? 'bloom' : 'leaf');
export function season(m) { const leaf = [0, 0, 0.1, 0.9, 1, 0.8, 0.45, 0.25, 0.15, 0.08, 0, 0][m - 1], dry = m > 7 || m < 3; return { nut: { show: m >= 4 && m <= 8 ? 1 : 0, ...(m >= 7 ? { a: '#7a6750', b: '#9b8769' } : {}) }, leaf: { show: leaf, ...(dry ? { a: '#8a8350', b: '#a99a62' } : {}) }, ...(m >= 4 && m <= 6 ? { twig: { a: '#75806d', b: '#a0a892' } } : {}) }; }
export function grow(seed, form, stage) {
  const B = new Body(seed + 5, types), r = B.r, H = [3, 2.4, 3.5][form], W = [1, 0.85, 1.05][form], ends = [], n0 = [15, 13, 15][form];
  // the bent stems, forking twice
  const limb = (p, d, l, r0, lev, under = 1, tall = 0.78 + r() * 0.36) => {
    const P = way(r, p, d, l, 4, { rise: lev ? 0.13 : 0.1, gnarl: 0.42 }), r1 = r0 * 0.68; const key = B.stem('bark', P, r0, r1, { keep: [200, 60, 16][lev], under }); const q = P[4]; if (lev >= 2) { for (const [j, b] of [[4, 0.1], [3, 0.35], [2, 0.45], [1, 0.6], [2, 0.7]]) ends.push([P[j], turned(P.end, b + r() * 0.3, r), r1, key, tall]); return; }
    if (lev) for (const j of [2, 3]) ends.push([P[j], turned(P.end, 0.5 + r() * 0.4, r), r1, key, tall]); const k = 2 + (r() < 0.55 ? 1 : 0); for (let i = 0; i < k; i++) limb(q, turned(P.end, 0.3 + r() * 0.45, r), l * (0.62 + r() * 0.3), r1 * (0.65 + 0.25 * r()), lev + 1, key, tall);
  };
  for (let i = 0; i < n0; i++) { const a = (i + r() * 0.7) / n0 * 6.283, o = 0.15 + 0.85 * Math.sqrt((i * 0.618) % 1); limb(V(Math.cos(a) * 0.09, -0.1, Math.sin(a) * 0.09), V(Math.cos(a) * o * W, 0.9, Math.sin(a) * o * W), H * (0.15 + r() * 0.12), 0.017 + r() * 0.015, 0); }
  // the broom: long straight twigs from every end and along it, all striving up and a little out
  const out = (p) => V(p.x, 0, p.z).multiplyScalar(0.42 / H), dress = (P, l, under) => { const bloom = stage === 'bloom', k = Math.round(l * (bloom ? 11 : 9)); for (let i = 0; i < k; i++) { const t = (0.15 + 0.85 * r()) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(t)), q = P[j].clone().lerp(P[j + 1], t - j), d = P[j + 1].clone().sub(P[j]).normalize(), s = across(d, r);
    if (bloom && r() < 0.62) { const f = s.clone().addScaledVector(d, 0.4).normalize(), c = q.clone().addScaledVector(f, 0.007), w = 0.011 + r() * 0.003; B.add('cup', q, f, d, 0.008, 0.005, { under }); for (let h = 0; h < 5; h++) { const e = across(f, r); const a = h / 5 * 6.283 + i, u = V().crossVectors(f, Math.abs(f.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0)).normalize(), v = V().crossVectors(f, u), g = u.multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)).addScaledVector(f, 0.3 + 0.15 * e.x); B.add('petal', c, g, f, w, w * 0.85, { bend: -0.3, keep: 1.3, under }); } }
    else if (!bloom && r() < 0.045) B.add('nut', q.clone().addScaledVector(s, 0.004), s.clone().addScaledVector(d, 0.8), d, 0.018, 0.0125, { keep: 0.8, under });
    else if (!bloom) { const g = s.multiplyScalar(0.75).add(d); B.add('leaf', q, g, V(0, 1, 0).addScaledVector(d, 0.3), 0.018 + r() * 0.022, 0.0034 + r() * 0.0022, { bend: 0.3, keep: 0.8, under }); } } };
  const full = stage === 'bloom' ? 0.6 : 1;
  for (const [q, d, rr, under, tall] of ends) { const n = Math.round((1.6 + r() * 2.4) * full * (0.7 + 0.5 * tall)); for (let i = 0; i < n; i++) {
    const v = turned(d, 0.1 + r() * 0.4, r).addScaledVector(V(0, 1, 0), 0.65 + r() * 0.6).add(out(q).multiplyScalar(1.5)).normalize(), l = H * (0.14 + r() * 0.2) * tall, P = way(r, q.clone().addScaledVector(d, -r() * 0.12), v, l, 3, { rise: 0.03, gnarl: 0.1 }), w = Math.min(rr * 0.5, 0.0028 + r() * 0.0014); const key = B.stem('twig', P, w, 0.0011, { keep: 2.4, tint: r(), under }); dress(P, l, key);
    for (let k = 0, m = 1 + Math.floor(r() * 3); k < m; k++) { const j = 1 + Math.floor(r() * 2), p = P[j].clone(), e = turned(P.end, 0.18 + r() * 0.3, r), S = way(r, p, e, l * (0.3 + r() * 0.35), 2, { rise: 0.05, gnarl: 0.08 }); const k2 = B.stem('twig', S, 0.0019, 0.0008, { keep: 1.4, tint: r(), under: key }); if (r() < 0.6) dress(S, l * 0.4, k2); } } }
  // dead twigs low inside, and what has fallen
  for (let i = 0; i < 60; i++) { const a = r() * 6.283, l = 0.15 + r() * 0.3, h = 0.15 + r() * 0.6; B.add('bark', V(Math.cos(a) * h * 0.4, h * 0.8, Math.sin(a) * h * 0.4), V(Math.cos(a), r() * 0.8, Math.sin(a)), V(0, 1, 0), l, 0.004, { taper: 0.4 }); }
  for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * H * 0.42; B.add('bark', V(Math.cos(a) * d, 0.006, Math.sin(a) * d), V(r() - 0.5, 0.03, r() - 0.5), V(0, 1, 0), 0.04 + r() * 0.14, 0.003 + r() * 0.002, { keep: 0.5 }); }
  return B.pack({ solid: 1.15 });
}
export const forms = 3;
export const build = (ctx) => lowPart(ctx, 'wild-almond');
