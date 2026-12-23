// The big stone and clay jars of the courts: whole they are ovoid, on a brick foot; today their lower parts are left.
import { M, Mason } from './mason.js';
import { masonry } from './masonry-material.js';
export const meta = {
  id: 'chogha-zanbil/vessels', name: { fa: 'خمره‌های آب و قربانی', en: 'Jars for water and offerings' }, kind: 'prop', place: 'chogha-zanbil', made: 'code',
  size: { w: 1.1, d: 1.1, h: 1.35 }, sources: ['NOTES.md#courts'], budget: { tris: 1200 },
};
export const JAR = [[0.18, 0], [0.34, 0.12], [0.5, 0.42], [0.55, 0.72], [0.5, 0.98], [0.38, 1.16], [0.36, 1.24], [0.44, 1.32], [0.37, 1.33], [0.3, 1.2], [0, 0.9]];
export function jar(m, x, z, k = 1, broken = false, ao = 1) { const P = JAR.map(([r, y]) => [r * k, y * k + 0.12]); m.turned(x, z, broken ? [...P.slice(0, 5), [P[4][0] - 0.07, P[4][1]], [0.3 * k, 0.4 * k], [0, 0.35 * k]] : P, { mat: broken ? M.stone : M.clay, seg: 22, ao }); }
export function build() { const m = new Mason({}); jar(m, 0, 0, 1); jar(m, 1.6, 0, 0.7, true); return m.mesh(masonry({ age: 1 })); }
