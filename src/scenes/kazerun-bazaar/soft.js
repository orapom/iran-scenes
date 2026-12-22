// Soft darkness where things meet, in rooms lit evenly by lamps: under furniture and columns, and along the edges of a room.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/soft', name: { fa: 'سایهٔ نرم کنج‌ها', en: 'Soft shade in corners' }, kind: 'material', place: 'kazerun-bazaar', made: 'code', sources: [], budget: { tris: 100 },
};
// a round or oval patch on the floor
export const under = (B, x, y, z, w, d) => B.of('shade').quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] });
// a strip, darkest along a-b and gone at a-b + out
export const edge = (B, a, b, out, k = 0.7) => { const s = (p) => p.map((v, i) => v + out[i]), q = [a, b, s(b), s(a)], uv = [[k, 0.5], [k, 0.5], [1, 0.5], [1, 0.5]]; B.of('shade').quad(...q, { uv }); B.of('shade').quad(...[...q].reverse(), { uv: [...uv].reverse() }); };
// all the edges of a box-shaped room, a hair inside its faces; deep: how far the dark reaches
// a strip along an upright corner that fades out upwards, for rooms whose ceiling is no plane
const fade = (B, a, b, out) => { for (let i = 0; i < 4; i++) { const m = (t) => a.map((v, k) => v + (b[k] - v) * t); edge(B, m(i / 4), m((i + 1) / 4), out.map((v) => v * (1 - i * 0.12)), 0.7 + i * 0.09); } };
export function room(B, x0, x1, z0, z1, y0, y1, deep = 0.7) {
  const e = 0.012, X = [x0 + e, x1 - e], Z = [z0 + e, z1 - e], C = [[X[0], Z[0]], [X[1], Z[0]], [X[1], Z[1]], [X[0], Z[1]]], IN = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  C.forEach((a, i) => {
    const b = C[(i + 1) % 4], n = IN[i], p = IN[(i + 3) % 4], l = [n[0] * deep, 0, n[1] * deep];
    edge(B, [a[0], y0 + e, a[1]], [b[0], y0 + e, b[1]], l); edge(B, [a[0], y0, a[1]], [b[0], y0, b[1]], [0, deep * 0.7, 0]);
    if (y1) { edge(B, [a[0], y1 - e, a[1]], [b[0], y1 - e, b[1]], l); edge(B, [a[0], y1, a[1]], [b[0], y1, b[1]], [0, -deep, 0]); }
    const h = y1 || y0 + 2.6, edge2 = y1 ? edge : fade; edge2(B, [a[0], y0, a[1]], [a[0], h, a[1]], l); edge2(B, [a[0], y0, a[1]], [a[0], h, a[1]], [p[0] * deep, 0, p[1] * deep]);
  });
}
export function build(ctx) { const B = new Bufs(); under(B, 0, 0.01, 0, 1.2, 1.2); room(B, -2, 2, -2, 2, 0, 3); return B.meshes(mats(ctx), new Group()); }
