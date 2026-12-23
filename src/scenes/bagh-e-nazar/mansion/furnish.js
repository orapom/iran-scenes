// What stands in the mansion's rooms: mats, a knotted rug, bolsters, a samovar with its tray and tea glasses, oil lamps, jars, a hearth's irons, a travelling chest. None is documented for this house; they are
// things of a well-to-do household of the province about 1890 (D). The rug's pattern is our own, of plain lozenges and combs, no copy of a piece.
import { AdditiveBlending, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, MeshLambertMaterial, Points, PointsMaterial, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { dress, shared } from '../context.js';
import { cv } from '../tex.js';
import { LAMP, light as low } from './hall.js';
import { light as high } from './great.js';
import { light as steps } from './stair.js';
import { LIT, lit, stuff } from './plaster.js';
import { G, U, at } from './plan.js';
import { Sheet } from './wall.js';

export const meta = {
  id: 'bagh-e-nazar/mansion-furnishings', name: { fa: 'فرش و اسباب اتاق‌های کوشک', en: 'Rugs and furnishings of the mansion' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4, d: 6, h: 1.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-inside-after-a-related-house'], budget: { tris: 24000 },
};
// a turned outline drawn smooth: three steps between every two of its points
const fine = (P) => P.flatMap((p, i) => { const n = P[i + 1]; if (!n) return [p]; const a = P[i - 1] || p, b = P[i + 2] || n; return [0, 1, 2].map((k) => { const t = k / 3, f = (e) => 0.5 * (2 * p[e] + (n[e] - a[e]) * t + (2 * a[e] - 5 * p[e] + 4 * n[e] - b[e]) * t * t + (3 * p[e] - a[e] - 3 * n[e] + b[e]) * t * t * t); return [Math.max(0, f(0)), f(1)]; }); });
const BRASS = [0.30, 0.205, 0.092], CLAY = [0.38, 0.20, 0.11], DIM = [0.05, 0.042, 0.036], WHITE = [0.80, 0.77, 0.70];
// knots of a village rug, 96 across by 160 along: three stepped lozenges on madder, a border of combs, guards of teeth
function rug() {
  const X = 96, Y = 160, [c, g] = cv(X * 6, Y * 6, '#000'), r = rng(63), K = { m: [122, 34, 26], b: [26, 34, 58], i: [214, 196, 160], o: [178, 98, 38], g: [58, 74, 52], k: [40, 26, 22] }, at2 = (x, y) => {
    const u = Math.min(x, X - 1 - x), v = Math.min(y, Y - 1 - y), e = Math.min(u, v), along = u < v ? y : x; if (e < 2) return 'k'; if (e < 4) return (along >> 1) % 2 ? 'i' : 'm'; if (e < 13) { const p = ((along % 14) + 14) % 14 - 6.5, q = e - 8.5, d = Math.abs(p) + Math.abs(q) * 1.2; return d < 2 ? 'o' : d < 4.4 ? 'i' : d < 5.6 ? 'm' : Math.abs(q) > 3.4 ? 'g' : 'b'; } if (e < 15) return (along >> 1) % 2 ? 'b' : 'i';
    const m = (y - 15) / ((Y - 30) / 3), cy = (m - Math.floor(m) - 0.5) * (Y - 30) / 3, cx = x - X / 2 + 0.5, d = Math.floor((Math.abs(cx) * 0.72 + Math.abs(cy)) / 2) * 2; if (d < 4) return 'i'; if (d < 8) return 'm'; if (d < 10) return 'i'; if (d < 16) return Math.floor(m) === 1 ? 'g' : 'b'; if (d < 18) return 'o'; if (d < 20) return 'k'; if (Math.abs(cx) > 20 && Math.abs(Math.abs(cx) - 26) + Math.abs(Math.abs(cy) - 14) < 4) return Math.abs(Math.abs(cx) - 26) + Math.abs(Math.abs(cy) - 14) < 2 ? 'o' : 'i'; if ((x * 7 + y * 13) % 53 === 0) return 'i'; return 'm'; };
  for (let y = 0; y < Y; y++) { const ab = 0.88 + 0.2 * r(); for (let x = 0; x < X; x++) { const k = K[at2(x, y)], q = ab * (0.86 + 0.24 * r()) * (1 - 0.18 * Math.max(0, Math.sin(x * 0.09) * Math.sin(y * 0.06))); g.fillStyle = `rgb(${k.map((v) => Math.round(v * q)).join()})`; g.fillRect(x * 6, y * 6, 6, 6); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x * 6, y * 6 + 5, 6, 1); g.fillRect(x * 6 + 5, y * 6, 1, 6); } }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// a cloth lying on a floor: a sheet with soft waves, its texture from 0 to 1
function lay(F, s, d, w, l, rot, y, light, one = true, col = [1, 1, 1]) { const c = Math.cos(rot), k = Math.sin(rot), n = 12, m = 18; F.grid(Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const a = (i / n - 0.5) * w, b = (j / m - 0.5) * l, e = Math.min(1, Math.min(i, n - i, j, m - j)); return { p: at(s + a * c - b * k, y + 0.004 + e * (0.007 + 0.004 * Math.sin(i * 1.3 + j * 0.7) * Math.sin(j * 1.1)), d + a * k + b * c), u: one ? [i / n, j / m] : [a, b], c: col }; })), () => true, light); }
const bolster = (F, s, d, along, y, col, light) => { const n = 24, P = [[0.02, -0.33], [0.085, -0.325], [0.115, -0.29], [0.119, -0.245], [0.1195, -0.24], [0.125, -0.2], [0.128, 0], [0.125, 0.2], [0.1195, 0.24], [0.119, 0.245], [0.115, 0.29], [0.085, 0.325], [0.02, 0.33]]; F.grid(P.map(([r, t], i) => Array.from({ length: n + 1 }, (_, j) => { const a = j / n * 6.2832, q = r * (Math.sin(a) < -0.5 ? 0.93 : 1), c = Math.abs(t) > 0.242 && Math.abs(t) < 0.3 ? [0.62, 0.55, 0.42] : col; return { p: along ? at(s + Math.cos(a) * q, y + 0.118 + Math.sin(a) * q, d + t) : at(s + t, y + 0.118 + Math.sin(a) * q, d - Math.cos(a) * q), u: [a * 0.12, t], c }; })), () => true, light); };
const lampAt = (B, H, [s, y, d], light) => { B.lathe(-s, d, [[0, 0], [0.055, 0], [0.05, 0.012], [0.018, 0.03], [0.015, 0.05], [0.045, 0.075], [0.052, 0.1], [0.04, 0.125], [0.02, 0.135], [0.022, 0.15], [0, 0.15]], BRASS, 12, { y, light }); H.push(-s, y + 0.19, d); };
export function furnish(S) {
  const M = stuff(S), G0 = new Group(), B = new Sheet(), C = new Sheet(), K = new Sheet(), R = new Sheet(), T = new Sheet(), P = new Sheet(), glow = [];
  // below: reed mats over the floor's middle, three great jars at the back, a bench of boards, a lamp in a niche, a copper ewer
  lay(K, -0.1, 3.0, 2.3, 3.4, 0.02, G, low, false, [0.44, 0.34, 0.2]); lay(K, 0.05, 6.0, 2.1, 2.1, -0.04, G, low, false, [0.40, 0.31, 0.18]);
  for (const [s, d, k] of [[1.62, 7.3, 1], [1.05, 7.38, 0.82], [1.68, 6.62, 0.72]]) C.lathe(-s, d, fine([[0, 0], [0.13, 0], [0.2, 0.12], [0.27, 0.34], [0.275, 0.5], [0.22, 0.68], [0.14, 0.78], [0.135, 0.83], [0.165, 0.86], [0.16, 0.88], [0.125, 0.86], [0.11, 0.7]].map(([r, h]) => [r * k, h * k])), CLAY, 32, { y: G, light: low }), C.lathe(-s, d, [[0.165, 0.86], [0.17, 0.885], [0.03, 0.91], [0.03, 0.94], [0, 0.945]].map(([r, h]) => [r * k, h * k]), [0.17, 0.12, 0.075], 32, { y: G, light: low });
  T.box(-1.95, -1.5, G + 0.40, G + 0.45, 2.45, 4.8, [0.2, 0.13, 0.075], { light: low, step: 0.5 }); for (const d of [2.55, 3.6, 4.65]) for (const s of [1.55, 1.87]) T.box(-s - 0.03, -s + 0.03, G, G + 0.4, d - 0.03, d + 0.03, [0.17, 0.11, 0.065], { light: low });
  B.lathe(-1.7, 4.3, fine([[0, 0], [0.06, 0], [0.075, 0.03], [0.09, 0.1], [0.075, 0.17], [0.03, 0.22], [0.028, 0.29], [0.045, 0.31], [0.02, 0.35], [0, 0.36]]), [0.40, 0.18, 0.08], 28, { y: G + 0.45, light: low }); lampAt(B, glow, [LAMP[0] + 0.32, 1.09, 3.62 + 0.68], low); lampAt(B, glow, [-2.18, 1.09, 5.66], low);
  lampAt(B, glow, [-4.29, 2.61, 5.2], steps); lampAt(B, glow, [-4.3, 5.41, 2.1], steps);
  // above: palm mats wall to wall, the rug, bolsters along the wall, the tray and samovar, a lamp on the rug's edge and in a niche, a chest, ashes and irons in the hearth
  lay(K, -0.98, 4.3, 1.96, 6.7, 0, U, high, false, [0.50, 0.40, 0.25]); lay(K, 0.98, 4.3, 1.96, 6.7, 0, U, high, false, [0.47, 0.37, 0.225]); lay(R, 0.55, 3.9, 1.75, 2.9, 0.03, U + 0.012, high);
  for (const [s, d, a, k] of [[1.83, 3.0, 1, [0.26, 0.05, 0.035]], [1.83, 3.72, 1, [0.045, 0.06, 0.11]], [1.83, 4.46, 1, [0.26, 0.05, 0.035]], [1.83, 5.2, 1, [0.09, 0.12, 0.07]]]) bolster(P, s, d, a, U + 0.02, k, high);
  B.lathe(0.3, 3.6, [[0, 0.004], [0.23, 0.004], [0.265, 0.022], [0.262, 0.03], [0.225, 0.014], [0, 0.012]], BRASS, 36, { y: U + 0.022, light: high }); B.lathe(0.38, 3.52, fine([[0.07, 0], [0.075, 0.015], [0.04, 0.03], [0.045, 0.06], [0.09, 0.09], [0.105, 0.16], [0.108, 0.25], [0.095, 0.3], [0.1, 0.31], [0.05, 0.33], [0.04, 0.37], [0.055, 0.385], [0.05, 0.4], [0, 0.4]]), BRASS, 32, { y: U + 0.034, light: high }); B.box(0.37, 0.39, U + 0.13, U + 0.15, 3.63, 3.70, BRASS, { light: high }).box(0.375, 0.385, U + 0.15, U + 0.185, 3.665, 3.675, BRASS, { light: high });
  for (const e of [-1, 1]) { B.box(0.38 + e * 0.1 - 0.012, 0.38 + e * 0.1 + 0.012, U + 0.2, U + 0.215, 3.505, 3.535, BRASS, { light: high }).box(0.38 + e * 0.135 - 0.012, 0.38 + e * 0.135 + 0.012, U + 0.2, U + 0.30, 3.51, 3.53, BRASS, { light: high }).box(0.38 + e * 0.115 - 0.03, 0.38 + e * 0.115 + 0.03, U + 0.29, U + 0.302, 3.51, 3.53, BRASS, { light: high }); }
  B.lathe(0.38, 3.52, fine([[0.04, 0], [0.07, 0.03], [0.075, 0.07], [0.05, 0.1], [0.02, 0.115], [0, 0.12]]), [0.74, 0.70, 0.62], 28, { y: U + 0.434, light: high }); for (const [a, b] of [[0.2, 3.7], [0.31, 3.76], [0.13, 3.58], [0.42, 3.74]]) B.lathe(a, b, [[0, 0], [0.036, 0.002], [0.04, 0.008], [0.015, 0.008], [0.017, 0.012], [0.02, 0.03], [0.016, 0.045], [0.024, 0.066], [0.022, 0.066]], WHITE, 12, { y: U + 0.036, light: high });
  lampAt(B, glow, [0.42, U + 0.022, 3.05], high); lampAt(B, glow, [2.17, U + 0.86, 3.85], high); B.lathe(-2.16, 2.55, fine([[0, 0], [0.05, 0], [0.08, 0.06], [0.07, 0.13], [0.03, 0.18], [0.045, 0.23], [0.035, 0.23]]), [0.16, 0.24, 0.27], 28, { y: U + 0.86, light: high });
  { const c = [0.15, 0.085, 0.045], b = (a, e, y, Y, d, D, k) => T.box(-e, -a, U + y, U + Y, d, D, k, { light: high }); b(1.12, 1.94, 0.05, 0.46, 7.1, 7.6, c); b(1.10, 1.96, 0.46, 0.52, 7.08, 7.62, c.map((v) => v * 1.15)); for (const s of [1.2, 1.53, 1.82]) b(s - 0.02, s + 0.02, 0.05, 0.525, 7.092, 7.1, DIM); b(1.47, 1.59, 0.34, 0.46, 7.08, 7.095, BRASS); for (const s of [1.16, 1.9]) for (const d of [7.14, 7.56]) b(s - 0.03, s + 0.03, 0, 0.05, d - 0.03, d + 0.03, c); }
  C.box(0.45, 1.05, U, U + 0.03, 7.72, 8.1, [0.13, 0.115, 0.1], { light: high }); for (const [a, b, q] of [[0.6, 7.86, 0.3], [0.78, 7.9, -0.4], [0.88, 7.84, 0.1]]) T.box(-0.16, 0.16, 0, 0.05, -0.028, 0.028, [0.05, 0.036, 0.028], { light: () => [0.25, 0.6], T: ([x, y, z]) => [a + x * Math.cos(q) - z * Math.sin(q), U + 0.03 + y, b + x * Math.sin(q) + z * Math.cos(q)] });
  const carpet = lit(dress(S, new MeshLambertMaterial({ map: rug(), vertexColors: true }), { ...LIT, key: 'kushk-rug', lamp: 0, map: '{ vec4 n = texture2D(uNoise, vWp.xz * 1.7); diffuseColor.rgb *= 0.86 + 0.26 * n.r; }' }), true);
  G0.add(B.mesh(M.metal, { name: 'brass' }), C.mesh(M.cloth, { name: 'jars' }), K.mesh(M.mat, { name: 'mats', cast: false }), R.mesh(carpet, { name: 'rug', cast: false }), T.mesh(M.woodIn, { name: 'chest-bench' }), P.mesh(M.cloth, { name: 'bolsters' }));
  // the flames, seen only at night
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(glow, 3)); const [c, q] = cv(64, 64, '#000'), h = q.createRadialGradient(32, 38, 1, 32, 34, 30); h.addColorStop(0, '#fff'); h.addColorStop(0.18, '#ffd58a'); h.addColorStop(0.4, '#8a4a16'); h.addColorStop(1, '#000'); q.fillStyle = h; q.fillRect(0, 0, 64, 64); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  const halo = new Points(g, new PointsMaterial({ map: t, size: 0.24, blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false })); halo.name = 'flames'; halo.visible = false; halo.userData.noCollide = true; return { group: G0, halo };
}
export function build(ctx) { return furnish(shared(ctx)).group; }
