// The flowering plants of the beds (commons-03, -14): a thicket of upright stems of uneven height, 0.55 to 1.3 m, with opposite leaves all the way
// down to the soil, side shoots, and on the tips lantana heads of 3-4 cm (rounds of small florets, paler in their middle) or zinnias of 6-9 cm (rows of
// blunt petals round a yellow eye) in red, orange, pink and yellow. Four levels: every leaf near by; from afar fewer and larger ones.
import { Color, Group, Mesh, MeshLambertMaterial, DoubleSide, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Crown } from './leaf.js';

export const meta = {
  id: 'bagh-e-nazar/flowers', name: { fa: 'شاه‌پسند و آهار', en: 'Lantana and zinnias' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.1, d: 1.1, h: 1.35 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 48000 },
};
const V = (x, y, z) => new Vector3(x, y, z), UP = V(0, 1, 0);
// p: { stems, low, high (their heights), spread, leaf (length), hue, zinnia (share of the heads that are zinnias), cols }
function plant(seed, { stems, low, high, spread, leaf, hue, zinnia, cols, heads }, step) {
  const r = rng(seed), C = new Crown(step ? 'diamond' : 'plain'), keep = [1, 0.5, 0.16, 0.062][step], big = [1, 1.35, 2.4, 3.9][step], pick = rng(seed + 5);
  const put = (p, dir, out, l, w, k, y) => { const u = r(); if (u > keep) return; const c = (0.35 + 0.65 * Math.min(1, y * 1.25)) * k; C.leaf(p, dir, out, l * big, w * big, [hue[0] * c, hue[1] * c, hue[2] * c], 0.45, (r() - 0.5) * 0.9); };
  const head = (c, t, zin, col) => {
    const k = new Color(col), u = V(-t.z, 0, t.x), tone = (q, y) => [Math.min(1, k.r * q + y), Math.min(1, k.g * q + y * 0.8), k.b * q]; if (u.lengthSq() < 1e-3) u.set(1, 0, 0); u.normalize(); const v = V(0, 0, 0).crossVectors(t, u), d = V(0, 0, 0), p = V(0, 0, 0);
    const rows = zin ? (step === 0 ? [[13, 0.006, 0, 0.034, 0.013, 0], [11, 0.004, 0.006, 0.026, 0.012, 0.04], [8, 0.001, 0.01, 0.017, 0.01, 0.06]] : step === 1 ? [[8, 0, 0, 0.038, 0.024, 0]] : [[4, 0, 0, 0.044, 0.05, 0]]) : step === 0 ? [[9, 0.008, 0, 0.0105, 0.0105, 0], [6, 0.003, 0.006, 0.0095, 0.0095, 0.1]] : step === 1 ? [[5, 0, 0, 0.02, 0.018, 0.02]] : [[3, 0, 0, 0.028, 0.034, 0]], s = 0.85 + 0.35 * pick();
    rows.forEach(([n, R, lift, l, w, y], q) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + q * 0.5; d.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)); p.copy(c).addScaledVector(d, R * s).addScaledVector(t, lift * s); d.addScaledVector(t, zin ? 0.12 + q * 0.25 : 0.35 + q * 0.5); C.leaf(p, d, t, l * s, w * s, tone(0.8 + 0.3 * pick(), y), 0.7, 0, step > 1 ? 'diamond' : 'petal'); } });
    if (zin && step < 2) for (let i = 0; i < 5; i++) { const a = i * 1.257; d.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)).addScaledVector(t, 0.9); C.leaf(p.copy(c).addScaledVector(t, 0.01), d, t, 0.009 * s, 0.009 * s, [0.75, 0.5, 0.06], 0.7, 0, 'petal'); }
  };
  for (let i = 0; i < stems; i++) {
    const a = i * 2.4 + r(), R = spread * Math.sqrt((i + 0.5) / stems), foot = V(Math.cos(a) * R, 0, Math.sin(a) * R), h = low + (high - low) * Math.pow(r(), 1.3), lean = V(Math.cos(a), 0, Math.sin(a)).multiplyScalar((0.05 + 0.16 * r()) * h).add(V((r() - 0.5) * 0.12, 0, (r() - 0.5) * 0.12)), at = (t) => foot.clone().addScaledVector(lean, t * t).addScaledVector(UP, h * t), n = Math.round(h / 0.062);
    if (step < 2) for (const q of [0, 1]) for (let k = 0; k < 4; k++) { const s = at(k / 4), e = at((k + 1) / 4), out = V(Math.cos(a + q * 1.57), 0, Math.sin(a + q * 1.57)); C.leaf(s, e.clone().sub(s), out, s.distanceTo(e) * 1.02, 0.009, [0.13, 0.15, 0.05], 0.3, 0, 'diamond'); }
    for (let j = 0; j < n; j++) { const t = (j + 0.6) / n, p = at(t), g = a + j * 1.57 + r() * 0.5, l = leaf * (1.12 - 0.5 * t * t) * (0.8 + 0.4 * r()); for (const s of [0, Math.PI]) { const o = V(Math.cos(g + s), 0, Math.sin(g + s)), d = o.clone().addScaledVector(UP, 0.05 + 0.9 * t - 0.35 * r()); put(p, d, V(o.x * 0.6, 0.8, o.z * 0.6), l, l * 0.46, 0.75 + 0.5 * r(), p.y); } }
    // side shoots fill the thicket
    for (let k = 0; k < 3; k++) { const t = 0.25 + 0.6 * r(), g = r() * 6.283, s = at(t), l = 0.1 + 0.16 * r(), dir = V(Math.cos(g), 0.8, Math.sin(g)).normalize(), e = s.clone().addScaledVector(dir, l); for (let j = 0; j < 5; j++) { const q = (j + 1) / 5, b = g + j * 2.4, o = V(Math.cos(b), 0.35 + q * 0.4, Math.sin(b)); put(s.clone().lerp(e, q), o, V(o.x, 0.9, o.z), leaf * 0.8, leaf * 0.38, 0.75 + 0.5 * r(), s.y); } if (pick() < heads * 0.5) head(e.clone().addScaledVector(UP, 0.03), dir.clone().add(V(0, 0.8, 0)).normalize(), false, cols[Math.floor(pick() * cols.length)]); else pick(); }
    if (pick() < heads) { const t = V(lean.x * 0.8 + pick() * 0.3 - 0.15, 1, lean.z * 0.8 + pick() * 0.3 - 0.15).normalize(); head(at(1).addScaledVector(UP, 0.02), t, pick() < zinnia, cols[Math.floor(pick() * cols.length)]); }
  }
  return { leaf: C.geometry() };
}
const warm = ['#e2421c', '#ef7a1d', '#f2b62c', '#d92f4a', '#e77a96', '#ef8f2a'], pink = ['#d9486b', '#e88ea6', '#e2622a', '#efb52a', '#c92f2a'];
const SORTS = [
  [11, { stems: 21, low: 0.8, high: 1.14, spread: 0.52, leaf: 0.092, hue: [0.15, 0.235, 0.06], zinnia: 0.1, cols: [...pink, ...warm], heads: 1 }],
  [23, { stems: 19, low: 0.85, high: 1.22, spread: 0.5, leaf: 0.1, hue: [0.165, 0.25, 0.075], zinnia: 0.75, cols: warm, heads: 0.92 }],
  [37, { stems: 22, low: 0.7, high: 1.02, spread: 0.56, leaf: 0.086, hue: [0.14, 0.225, 0.05], zinnia: 0.3, cols: warm, heads: 1 }],
];
export const kinds = () => SORTS.map(([s, o]) => ({ lods: [0, 1, 2, 3].map((k) => plant(s, o, k)), r: o.spread * 1.7, y: o.high / 2, foot: o.spread * 0.7 }));
export function build() { const G = new Group(), m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }); SORTS.forEach(([s, o], i) => { const q = new Mesh(plant(s, o, 0).leaf, m); q.position.x = (i - 1) * 1.3; q.castShadow = true; G.add(q); }); return G; }
