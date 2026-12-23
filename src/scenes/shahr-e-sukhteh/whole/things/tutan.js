// The tutan, the boat of Sistan: bundles of reed bound together, the bow drawn up to a point; still made at Lake Hamun and set beside the site's reed finds
// in report 3 (p. 557, fig. 4). That the city's fishers used it is likely, not proven. About 4.6 m long.
import { Mesh, MeshLambertMaterial } from 'three';
import { Stuff, lin } from '../mesh.js';
export const meta = { id: 'shahr-e-sukhteh/tutan', name: { fa: 'توتن (قایق نیی)', en: 'Tutan, a reed boat' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.95, d: 4.6, h: 0.75 }, sources: ['places/shahr-e-sukhteh/NOTES.md#animals'], budget: { tris: 1500 } };
const REED = [lin([204, 184, 132]), lin([188, 164, 112]), lin([212, 196, 150])], ROPE = lin([128, 106, 72]), NET = lin([150, 134, 104]);
export function tutan(S, x, y, z, turn, seed = 1) {
  const c = Math.cos(turn), s = Math.sin(turn), at = (u, h, v) => [x + v * s + u * c, y + h, z + v * c - u * s], path = [[-2.05, 0.2, 0.55], [-1.7, 0.09, 0.85], [-0.8, 0.02, 1], [0.4, 0.02, 1], [1.3, 0.09, 0.8], [1.95, 0.3, 0.45], [2.4, 0.66, 0.12]];
  for (const [u, h, r] of [[-0.3, 0.02, 0.15], [-0.1, -0.03, 0.15], [0.1, -0.03, 0.15], [0.3, 0.02, 0.15], [-0.42, 0.2, 0.11], [0.42, 0.2, 0.11]]) for (let i = 0; i < path.length - 1; i++) { const [a, ha, ka] = path[i], [b, hb, kb] = path[i + 1]; S.pole(at(u * ka, h + ha, a), at(u * kb, h + hb, b), r * (0.45 + 0.55 * ka), REED[(i + seed + Math.round(u * 10 + 9)) % 3], 1, { sides: 8, r2: r * (0.45 + 0.55 * kb), cap: i === 0 ? 1 : i === path.length - 2 ? 2 : 0, tile: 0 }); }
  for (const v of [-1.5, -0.7, 0.2, 1.05, 1.65]) { const k = v > 1 ? 0.78 : v < -1 ? 0.86 : 1, h = v > 1.4 ? 0.2 : v > 0.9 ? 0.09 : v < -1.2 ? 0.08 : 0.02; for (const [a, b] of [[[-0.53, 0.2], [-0.45, 0.33]], [[-0.45, 0.33], [-0.28, 0.17]], [[-0.28, 0.17], [0.28, 0.17]], [[0.28, 0.17], [0.45, 0.33]], [[0.45, 0.33], [0.53, 0.2]], [[0.53, 0.2], [0.4, -0.1]], [[-0.53, 0.2], [-0.4, -0.1]]]) S.pole(at(a[0] * k, a[1] + h, v), at(b[0] * k, b[1] + h, v), 0.018, ROPE, 1, { sides: 5 }); }
  S.lathe(...at(0.02, 0.15, -1.1), [[0.24, 0], [0.26, 0.06], [0.16, 0.14], [0.02, 0.17]], NET, 0.9, { sides: 11, tile: 0.75, wob: 0.06 });   // the net, heaped
}
export function build() { const S = new Stuff(); tutan(S, 0, 0.12, 0, 0.9); return new Mesh(S.geometry(), new MeshLambertMaterial({ vertexColors: true })); }
