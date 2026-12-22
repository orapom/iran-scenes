// A dome seen from below: the square under it drawn in to a round, then the bowl. Used by the 1920s mosque and the seminary's hall.
import { Group } from 'three';
import { Bufs } from './geo.js';
import { mats } from './mats.js';
export const meta = {
  id: 'kazerun-bazaar/cupola', name: { fa: 'گنبد از درون', en: 'Dome from the inside' }, kind: 'building-part', place: 'kazerun-bazaar', made: 'code',
  size: { w: 7, d: 7, h: 5.2 }, sources: ['places/kazerun-bazaar/NOTES.md#the-old-bazaar'], budget: { tris: 1200 },
};
const side = (u) => { const t = (u * 4) % 4, k = Math.floor(t), q = (t - k) * 2 - 1; return [[1, q], [-q, 1], [-1, -q], [q, -1]][k]; };
// x, z: middle; half: of the square; y0: where the square ends; r: the round, `rise` above it; prof: [share of r, height above the round]
export function cupola(B, x, z, half, y0, r, rise, prof, o, m = 'white') {
  const w = B.of(m), n = prof.length - 1, { col, ...L } = o;
  w.sheet(48, 4, (u, v) => { const [a, b] = side(u), l = Math.hypot(a, b), k = half * (1 - v) + r / l * v; return { p: [x + a * k, y0 + rise * Math.sin(v * 1.5708), z + b * k], uv: [u * 24, v * 1.2], ...L }; }, { col });
  w.sheet(48, n, (u, v) => { const [q, h] = prof[Math.round(v * n)], [a, b] = side(u), l = Math.hypot(a, b); return { p: [x + a / l * r * q, y0 + rise + h, z + b / l * r * q], uv: [u * 18, h], ...L }; }, { col });
}
export function build(ctx) { const B = new Bufs(); cupola(B, 0, 0, 3.5, 0, 3.15, 0.9, [[1, 0], [0.97, 1.5], [0.79, 2.6], [0.51, 3.5], [0.003, 4.3]], { col: [1, 0.98, 0.94], sky: 0.36, lamp: 1 }); return B.meshes(mats(ctx), new Group()); }
