// The stone foot of the porch and of the great iwan as it stands on near photos (dh-permission-frame, dh-porch-tile, dh-gold-door): sawn slabs of buff to rose stone about 0.8 m broad, pitted, with clouds and stains and here and there a rusty
// thread; on them a coping 0.11 m high with a small moulded lip, its bedding level; and over the coping, before the tile begins, one course of buff bricks on end with a turquoise thread in every joint.
import { Group, Mesh } from 'three';
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';
import { box, quads } from './kit.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/dado', name: { fa: 'ازارهٔ سنگی رواق جلو', en: 'Stone dado of the porch' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.6, d: 0.1, h: 1.73 },
  sources: ['reference photos dh-permission-frame, dh-porch-tile, dh-gold-door (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md (P28-1)'], budget: { tris: 60, textures: 2 },
};
export const PANEL = 4;   // metres of wall on the sheet: five slabs side by side, two one over the other (the upper joint lies above the coping)
// polished: the porticos' slabs indoors, smooth, greyer, hardly any rust, broad faint upright bands (bl14, ls27)
export function dadoSheet(k = 1, polished = false) {
  const [grain, rusty, B] = polished ? [0.35, 0.2, [203, 190, 172]] : [1, 1, [208, 188, 157]];
  const N = Math.round(1024 * k), [c, g] = canvas(N, N), R = rng(83), F = 64, field = Array.from({ length: F * F }, () => R()), I = g.createImageData(N, N), D = I.data, slab = Array.from({ length: 10 }, () => [0.95 + R() * 0.09, (R() - 0.5) * 0.09, R() * F, R() * F]);
  const at = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), f = (p, q) => field[(((q % F) + F) % F) * F + (((p % F) + F) % F)]; return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v; };
  const four = new Float32Array(Math.ceil(N / 4)), five = new Float32Array(four.length);   // clouds and rust are slow: worked out for every fourth point
  for (let y = 0; y < N; y++) { const Y = y / N * PANEL, up = Y > 2 ? 5 : 0, h = y % (N / 2) < 1.5 ? 0.7 : 1;
    if (y % 4 === 0) for (let i = 0; i < four.length; i++) { const X = i * 4 / N * PANEL, [, , ox, oy] = slab[Math.min(4, X / 0.8 | 0) + up]; four[i] = at(X * 1.5 + ox, Y * 1.2 + oy) * 0.5 + at(X * 6 + oy, Y * 5 + ox) * 0.5; five[i] = Math.pow(at(X * 2.3 + oy, Y * 1.9 + ox) * 0.7 + at(X * 11, Y * 9 + oy) * 0.3, 5) * 2.2; }
    for (let x = 0; x < N; x++) { const X = x / N * PANEL, s = Math.min(4, X / 0.8 | 0), [v, t, ox, oy] = slab[s + up], e = Math.min(X - s * 0.8, (s + 1) * 0.8 - X), cloud = four[x >> 2], rust = five[x >> 2] * rusty, bed = at(X * 70 + ox, Y * 46 + oy);
      let q = v * h * (0.905 + cloud * 0.13 + ((bed - 0.5) * 0.11 + (R() - 0.5) * 0.13) * grain + (polished ? (at(X * 3.1 + oy, Y * 0.35 + ox) - 0.5) * 0.1 : 0)); if (bed > 0.86) q -= (bed - 0.86) * 0.9 * grain; if (e < 0.0028) q *= 0.66; else if (e < 0.007) q *= 1.03;
      const i = (y * N + x) * 4, w = t * 0.6 + (cloud - 0.5) * 0.035 + rust * 0.07; D[i] = B[0] * q * (1 + w * 0.5); D[i + 1] = B[1] * q * (1 - w * 0.35 - rust * 0.05); D[i + 2] = B[2] * q * (1 - w - rust * 0.12); D[i + 3] = 255; } }
  g.putImageData(I, 0, 0); return tex(c);
}
// one stretch of the wall's foot from x0 to x1, in the wall's own frame (its plane at z = zw, the slabs' face at zf, both looking to +z): [material's name, shape]. The slabs themselves are the caller's box up to y = t; f sets it in its place
export function dadoTop(x0, x1, t, zw, zf, f = (g) => g, brick = true) {
  const h = 0.11, p = zf + 0.014, a = x0 - 0.006, b = x1 + 0.006, L = [], S = Math.SQRT1_2, line = [[t - h, zf, t - h, p, [0, -1, 0]], [t - h, p, t - h + 0.016, p + 0.008, [0, -S, S]], [t - h + 0.016, p + 0.008, t - 0.006, p, [0, 0.1, 0.995]], [t - 0.006, p, t + 0.004, p - 0.01, [0, S, S]], [t + 0.004, p - 0.01, t + 0.004, zw, [0, 1, 0]]]; let s = 0;
  for (const [y0, z0, y1, z1, n] of line) { const l = Math.hypot(y1 - y0, z1 - z0); L.push([[a, y0, z0], [b, y0, z0], [b, y1, z1], [a, y1, z1], n, [[s, a], [s, b], [s + l, b], [s + l, a]]]); s += l; }
  for (const [x, n, q] of [[a, -1, 0], [b, 1, 1]]) { const P = [[x, t - h, zw], [x, t - h, p + 0.006], [x, t + 0.004, p - 0.004], [x, t + 0.004, zw]]; L.push([...(q ? [P[1], P[0], P[3], P[2]] : P), [n, 0, 0], [[0, 0], [zf - zw, 0], [zf - zw, h], [0, h]]]); }
  const out = [['stone', f(quads(L))]]; if (!brick) return out;
  const g = box(x0, x1, t + 0.004, t + 0.122, zw, zw + 0.03), u = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, q.getY(i) - t, q.getX(i)); out.push(['pBrick', f(g)]); return out;
}
export function build(ctx) { const { M } = shared(ctx), G = new Group(), t = 1.62; G.add(new Mesh(box(-0.8, 0.8, 0, t, 0, 0.06), M.pStone)); for (const [m, g] of dadoTop(-0.8, 0.8, t, 0, 0.06)) G.add(new Mesh(g, m === 'stone' ? M.pStone : M.pBrick)); return G; }
