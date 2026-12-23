// Small pieces that several furnishings of the old hall are put together from: a flat picture cut from a sheet, tiles of the qibla wall by their row, a frame of moulding, uv in metres.
import { PlaneGeometry, Mesh } from 'three';
import { O, tag, mapUV, oldSurface, dress } from './surface.js';
import { at, box, merge } from '../kit.js';
import { ROW, WIDE } from './rows.js';
export const meta = {
  id: 'prophets-mosque/old-pieces', name: { fa: 'قطعه‌های کوچک', en: 'Small pieces' }, kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 1, d: 0.1, h: 1 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 200 },
};
// w x h, its middle at x, y, facing +z at z; r = [u0, v0, u1, v1]
export function quad(w, h, k, x, y, z, r = [0, 0, 1, 1]) { const g = tag(new PlaneGeometry(w, h), k), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, r[0] + (r[2] - r[0]) * u.getX(i), r[1] + (r[3] - r[1]) * u.getY(i)); return at(g, x, y, z); }
// uv in metres (times s) on whichever side a face looks
export const metric = (g, s = 1) => mapUV(g, (x, y, z, nx, nz) => (Math.abs(nx) > 0.7 ? [z * s, y * s] : Math.abs(nz) > 0.5 ? [x * s, y * s] : [x * s, z * s]));
export const gbox = (w, h, d, x, y, z, k = O.GOLDR, s = 1.4) => metric(box(w, h, d, x, y, z, k), s);
// a course of tiles from x0 to x1, its foot at y; the pattern runs on by x
export const course = (row, x0, x1, y, z, h = ROW[row].h) => quad(x1 - x0, h, O.TILE, (x0 + x1) / 2, y + h / 2, z, [x0 / WIDE, ROW[row].v0, x1 / WIDE, ROW[row].v1]);
// a moulding round a field w x h (outer size), t wide, d deep, back at z
export const rim = (w, h, t, d, k, x, y, z) => merge([box(w, t, d, x, y + h / 2 - t / 2, z + d / 2, k), box(w, t, d, x, y - h / 2 + t / 2, z + d / 2, k), box(t, h - 2 * t, d, x - w / 2 + t / 2, y, z + d / 2, k), box(t, h - 2 * t, d, x + w / 2 - t / 2, y, z + d / 2, k)]);
// after a mirroring: turn every triangle about, so that it faces outwards again
export function flip(g) { for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let j = 0; j < a.itemSize; j++) { const t = a.getComponent(i + 1, j); a.setComponent(i + 1, j, a.getComponent(i + 2, j)); a.setComponent(i + 2, j, t); } return g; }
// alone: a framed piece of the crimson course
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(), m = dress(oldSurface(U)); return partRoot(U, new Mesh(merge([course('crimson', -2, 2, 0, 0), rim(4.2, 1.25, 0.1, 0.06, O.GOLD, 0, 0.53, 0)]), m)); }
