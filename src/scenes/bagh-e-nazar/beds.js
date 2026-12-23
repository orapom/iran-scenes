// The flower beds round the pool (commons-03, -30, -32): kerbs of rough concrete painted in white, green and blue blocks, and over
// them, chest high, lantana and zinnias (flowers.js); nearer the avenue dark shrubs under the orange trees; clipped round
// bushes along the building path (fawiki-garden). Every bush is its own leaves and flower heads.
import { Color, Group, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Forest } from './forest.js';
import { shared, matt } from './context.js';
import { Mould, arc } from './geom.js';
import { joint, kerbPaint, stone } from './kerbstone.js';
import { tuft, weedStuff } from './weeds.js';
import { Crown, puffs, around } from './leaf.js';
import { BEDS } from './layout.js';
import { kind as rose } from './rose.js';
import { kinds as flowers } from './flowers.js';

export const meta = {
  id: 'bagh-e-nazar/beds', name: { fa: 'باغچه‌های گل دور حوض', en: 'Flower beds round the pool' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 29, d: 29, h: 1.3 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 420000 },
};
// one bush: w wide, h high; flowers: colours of its heads. step 0: seen from a step away, every leaf small and rounded, the heads flat rounds of small
// flowers, paler in their middle; 1: from five metres; 2: from eleven; 3: from afar
function bush(seed, { w, h, count, len, wid, hue, flowers = [], heads = 0, round = false }, step) {
  const far = step > 1; if (step === 0) { count *= round ? 2.4 : 1.8; len *= round ? 0.86 : 0.66; wid *= round ? 0.9 : 0.68; } else if (step === 1) { count *= round ? 0.6 : 0.85; len *= round ? 1.25 : 0.92; wid *= round ? 1.3 : 1.05; } else { count /= 4.5; len *= 1.9; wid *= 2.3; heads = Math.round(heads * 0.6); if (step === 3) { count /= 2; len *= 1.8; wid *= 1.8; heads = Math.round(heads * 0.7); } }
  const r = rng(seed), C = new Crown(step ? 'diamond' : 'plain'), list = round ? [{ c: new Vector3(0, h * 0.48, 0), r: new Vector3(w, h * 0.52, w) }] : Array.from({ length: 9 }, () => { const a = r() * 6.28, d = Math.sqrt(r()) * w * 0.8, s = 0.24 + r() * 0.16; return { c: new Vector3(Math.cos(a) * d, h * (0.35 + r() * 0.45), Math.sin(a) * d), r: new Vector3(s, s * 1.2, s) }; });
  if (round) C.core(list[0].c, list[0].r.clone().multiplyScalar(0.8), [0.05, 0.1, 0.025], r, 12, true);
  puffs(C, list, new Vector3(0, h * 0.25, 0), { count, len, wid, hang: -0.1, bend: round ? 0.75 : 0.6, open: round ? 0 : 0.35, col: (q, k) => { const l = (0.3 + 0.7 * k) * (0.75 + 0.5 * q()); return [hue[0] * l, hue[1] * l, hue[2] * l]; } }, r);
  if (!round) for (let i = 0; i < count / 6; i++) { const a = r() * 6.28, d = r() * w; C.leaf(new Vector3(Math.cos(a) * d, r() * h * 0.6, Math.sin(a) * d), new Vector3(r() - 0.5, r() - 0.2, r() - 0.5), new Vector3(Math.cos(a), 0.4, Math.sin(a)), len, wid, [hue[0] * 0.35, hue[1] * 0.35, hue[2] * 0.35], 0.6); }
  const u = new Vector3(), v = new Vector3(), d = new Vector3(), p = new Vector3(), spot = rng(seed + 1);
  for (let i = 0; i < heads; i++) {
    const f = list[Math.floor(spot() * list.length)], t = around(Math.floor(spot() * 24), 24, spot); t.y = Math.abs(t.y) + 0.25; t.normalize(); const c = t.clone().multiply(f.r).multiplyScalar(1.12).add(f.c), k = new Color(flowers[Math.floor(spot() * flowers.length)]), big = spot() < 0.25 ? 1.5 : 1, tone = (q, y) => [Math.min(1, k.r * q + y), Math.min(1, k.g * q + y * 0.75), k.b * q]; t.y += 0.5; t.normalize(); u.set(-t.z, 0, t.x).normalize(); v.crossVectors(t, u);
    for (const [m, R, lift, s, y] of far ? [[3, 0, 0, 0.05, 0]] : step ? [[5, 0.002, 0, 0.026, 0], [1, -0.012, 0.004, 0.024, 0.16]] : [[8, 0.007, 0, 0.0165, 0], [5, 0.001, 0.004, 0.0125, 0.12]]) for (let j = 0; j < m; j++) { const a = j / m * 6.283 + i; d.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); p.copy(c).addScaledVector(d, R * big).addScaledVector(t, lift * big); d.addScaledVector(t, far ? 0.5 : 0.12); C.leaf(p, d, t, s * big, s * big * (far ? 1 : 1.05), tone(0.82 + 0.3 * r(), y), 0.7, 0, far ? 'diamond' : 'petal'); }
  }
  return { leaf: C.geometry(), fill: C.inner?.geometry() };
}
export function build(ctx) {
  const S = shared(ctx), G = new Group(), r = rng(303), K = new Mould(), W = new Mould(), earth = new Mould(), paint = ['#c4c4b6', '#bdbfb4', '#97a860', '#c6c5b8', '#86a3ae'];
  for (const b of BEDS) {
    const n = Math.round((b.a1 - b.a0) / 4.5), ring = [...arc(b.r0, b.a0, b.a1, n), ...arc(b.r1, b.a1, b.a0, n)]; earth.poly(ring, 0.13, '#5a4631');
    // the kerb, length by length, a little out of line; here and there a tuft in a joint or at its foot
    const tall = b.plant === 'shrub' ? 0.28 : 0.23, weed = (x, z, q) => { if (r() < 0.55) tuft(W, x + (r() - 0.5) * 0.06, r() < 0.35 ? tall - 0.05 : 0.02, z + (r() - 0.5) * 0.06, q * (0.05 + 0.09 * r()), r); };
    for (const [R, s] of [[b.r0, 1], [b.r1, -1]]) for (let i = 0; i < n; i++) { const e = (t) => { const a = (b.a0 + (b.a1 - b.a0) * (i + t) / n) / 57.2958; return [Math.sin(a) * R, Math.cos(a) * R]; }, f = (t) => (s > 0 ? e(1 - t) : e(t)), L = R * (b.a1 - b.a0) / 57.2958 / n; stone(K, f, L, { w: 0.2, y1: tall + r() * 0.02, col: paint[(i * 2 + (s > 0 ? 0 : 1)) % 5], r }); const p = e(0), q = e(0.06), o = R + (r() < 0.5 ? 0.11 : -0.11) ; joint(K, p, [q[0] - p[0], q[1] - p[1]], 0.2, -0.1, tall); weed(p[0] / R * o, p[1] / R * o, 1); }
    for (const [a0, s] of [[b.a0, 1], [b.a1, -1]]) for (let R = b.r0 + 0.08; R < b.r1 - 0.1; R += 0.7) { const a = a0 / 57.2958, e = (t) => [Math.sin(a) * (R + 0.7 * t), Math.cos(a) * (R + 0.7 * t)]; stone(K, (t) => (s > 0 ? e(t) : e(1 - t)), 0.7, { w: 0.2, y1: tall + r() * 0.02, col: paint[Math.round(R * 3) % 5], r }); const p = e(0), d = 0.11 * (r() < 0.5 ? 1 : -1); joint(K, p, [Math.sin(a), Math.cos(a)], 0.2, -0.1, tall); weed(p[0] + Math.cos(a) * d, p[1] - Math.sin(a) * d, 1); }
  }
  G.add(K.mesh(kerbPaint(S, 'bed', 0.55), { name: 'bed-kerbs' }), earth.mesh(matt(S, 'bedearth', { grain: 0.5, size: 0.7 }), { cast: false, name: 'bed-earth' }), W.mesh(weedStuff(S), { cast: false, name: 'joint-weeds' }));
  if (!ctx.slow) { const f = new Forest(S), k = kinds(); f.add({ kinds: k, looks }, places().map((p) => ({ ...p, y: 0.1 })), 9); for (const t of f.sets) for (const L of t.lods) for (const im of L) if (L === t.lods[0]) { im.count = t.mine.length; t.mine.forEach((q, n) => { q.m.toArray(im.instanceMatrix.array, n * 16); im.instanceColor.array.set(q.c, n * 3); }); } G.add(f.group); }
  G.userData.solids = G.children.slice(0, 2); return G;
}
const SORTS = [[41, { w: 0.62, h: 1.2, count: 1100, len: 0.075, wid: 0.036, hue: [0.06, 0.125, 0.035] }], [53, { w: 1.05, h: 1.75, count: 5200, len: 0.05, wid: 0.028, hue: [0.12, 0.22, 0.04], round: true }]];
export const kinds = () => [...flowers(), ...SORTS.map(([n, o]) => { return { lods: [0, 1, 2, 3].map((k) => bush(n, o, k)), r: o.w * 1.3, y: o.h / 2, foot: o.w * 0.62 }; }), rose()];
export const looks = { leaf: { gloss: 0.04, through: 0.5, under: 0.15, near: 1 }, bark: 'orange', sway: 0.9, flutter: 0.004, dist: [4.5, 11, 34] };
// where the bushes stand: thick in the beds, the clipped ones along the building path
export function places() {
  const r = rng(304), P = [];
  for (const b of BEDS) { const area = (b.a1 - b.a0) / 114.6 * (b.r1 ** 2 - b.r0 ** 2), edge = b.plant === 'shrub' ? 0.42 : 0.36, n = Math.round(area * (b.plant === 'shrub' ? 1.6 : 3.0)); for (let i = 0; i < n; i++) { const a = (b.a0 + 2.2 + (b.a1 - b.a0 - 4.4) * ((i * 0.618034) % 1)) / 57.2958, R = Math.sqrt((b.r0 + edge) ** 2 + r() * ((b.r1 - edge) ** 2 - (b.r0 + edge) ** 2)); P.push({ x: Math.sin(a) * R, y: 0.1, z: Math.cos(a) * R, s: 0.8 + r() * 0.34, kind: b.plant === 'shrub' ? 3 : i % 17 === 2 ? 5 : Math.floor(r() * 3) }); } }
  // low plants along the kerbs of the shrub beds, so that no strip of soil lies bare
  for (const b of BEDS) if (b.plant === 'shrub') { const put = (d, R) => { const a = d / 57.2958; P.push({ x: Math.sin(a) * R + (r() - 0.5) * 0.12, y: 0.1, z: Math.cos(a) * R + (r() - 0.5) * 0.12, s: 0.5 + r() * 0.22, kind: r() < 0.3 ? 0 : 2 }); }; for (const R of [b.r0 + 0.38, b.r1 - 0.42]) for (let d = b.a0 + 1.8, k = 28 / R; d < b.a1 - 1.5; d += k) put(d, R); for (const d of [b.a0 + 2, b.a1 - 2]) for (let R = b.r0 + 0.8; R < b.r1 - 0.6; R += 0.5) put(d, R); }
  // and along both kerbs of the beds behind the pool: closed to the edge (commons-14)
  for (const b of BEDS) if (b.plant !== 'shrub') for (const R of [b.r0 + 0.42, b.r1 - 0.45]) for (let d = b.a0 + 2.4, k = 38 / R; d < b.a1 - 2; d += k) { const a = d / 57.2958; P.push({ x: Math.sin(a) * R, y: 0.1, z: Math.cos(a) * R, s: 0.72 + r() * 0.2, kind: Math.floor(r() * 3) }); }
  // clipped balls of about 1.5 m by the building: two at its wall (three more once stood across the path, fawiki-garden; in 2024 they are gone, commons-05) (fawiki-garden), one beyond the crossing path (commons-04)
  for (const [x, z, q] of [[26.6, -74.15, 0.7], [24.9, -74.2, 0.66], [47, -67.7, 0.74]]) P.push({ x, y: -0.25, z, s: q, kind: 4 });
  for (let x = -40; x < 66; x += 9.5) if (Math.abs(x + 1) > 4 && (x < 6 || x > 60)) P.push({ x: x + r() * 2, y: -0.25, z: -67.9 + r() * 0.3, s: 0.7 + r() * 0.35, kind: 4 });
  return P;
}
