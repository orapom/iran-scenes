// The Ghamamah mosque, 300 m south-west of the Green Dome: a prayer hall under six domes (2 x 3, the southern middle one larger, with windows in its
// drum), before it to the north an open porch of five pointed arches under five low domes, the minaret at the north-west corner. Plan, turn and domes
// from the satellite picture (+/-1 m), front, walls, minaret and heights from two photographs of 2013 and 2015 (Commons). Outside only.
import { Mesh, Shape, Path } from 'three';
import { K } from '../../prophets-mosque/surface.js';
import { at, box, extrude, archShape, panel, frame, merge } from '../../prophets-mosque/kit.js';
import { dome, parapet, minaret } from './parts.js';
export const meta = {
  id: 'medina/ghamamah', name: { fa: 'مسجد غمامه', en: 'Ghamamah mosque' }, kind: 'building', place: 'prophets-mosque', made: 'code', size: { w: 32, d: 24, h: 23 },
  sources: ['places/prophets-mosque/NOTES.md#small-mosques'], budget: { tris: 16000 },
};
export const AT = [-419.2, 155.1, 0.136];   // its middle and its turn (7.8 degrees, east end to the north)
export function ghamamah() {   // local: x along the front (east), z south
  const G = [], W = 15.8, S = 11.8, P = -5.6, N = -11.8, H = 8.2, HP = 6.9;
  // the hall: ashlar walls with blind pointed arches, a pair of small windows and a round one in each
  G.push(box(2 * W, H, S - P, 0, H / 2, (S + P) / 2, K.BASALT)); const blind = (u, z, a, w) => { const L = [at(frame(w, 3.0, 0.45, 0.14, K.BASALT, 0.4), 0, 1.2, 0.02), at(panel(w - 0.1, 3.0, 0.03, K.CREAM, 0.4), 0, 1.2, 0)]; for (const s of [-1, 1]) L.push(at(panel(0.62, 1.5, 0.06, K.WOOD), s * 0.45, 2.6, 0.02)); L.push(at(panel(0.5, 0.3, 0.06, K.WOOD), 0, 4.75, 0.02)); for (const g of L) G.push(at(g, u, 0, z, a)); };
  for (const u of [-10.4, 0, 10.4]) blind(u, S, 0, 6.2); for (const v of [-1.5, 6.6]) for (const s of [-1, 1]) blind(s * W, v, s * Math.PI / 2, 5.4);
  G.push(...parapet(-W, W, P, S, H));
  // the porch
  const sh = new Shape([[-W, 0], [W, 0], [W, HP], [-W, HP]].map(([x, y]) => ({ x, y }))), bw = 5.3, c0 = -8.9; for (let i = 0; i < 5; i++) sh.holes.push(new Path(archShape(4.1, 2.7, 0.35).getPoints(8).map((p) => ({ x: p.x - (c0 + i * bw), y: Math.max(0.02, p.y) }))));
  G.push(at(extrude(sh, 0.9, K.BASALT, 8), 0, 0, N + 0.9, Math.PI)); for (const s of [-1, 1]) G.push(box(0.9, HP, P - N, s * (W - 0.45), HP / 2, (P + N) / 2, K.BASALT)); G.push(box(2 * W, 0.4, P - N, 0, HP - 0.2, (P + N) / 2, K.WHITE), box(2 * W + 0.3, 1.0, 0.8, 0, HP + 0.3, N + 0.32, K.WHITE));
  for (let i = 0; i < 5; i++) { const x = c0 + i * bw; G.push(at(frame(4.1, 2.7, 0.4, 0.1, K.BASALT, 0.35), x, 0, N, Math.PI), box(i === 2 ? 2.6 : 1.8, 3.2, 0.12, x, 1.6, P - 0.05, K.WOOD), ...dome(x, HP + 0.05, (P + N) / 2, 2.35, 0.25, 0, 0.6)); }
  for (const [x, z, r, d, n] of [[-10.6, -1.4, 3.9, 0.7, 16], [0, -1.4, 3.7, 0.7, 16], [10.6, -1.4, 3.9, 0.7, 16], [-10.6, 6.9, 3.9, 0.7, 16], [10.6, 6.9, 3.9, 0.7, 16], [0, 6.6, 4.8, 2.2, 20]]) { G.push(...dome(x, H - 0.1, z, r, d, n)); if (d > 2) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; G.push(at(panel(0.7, 0.75, 0.12, K.WOOD), x + Math.sin(a) * r * 1.0, H + 0.4, z + Math.cos(a) * r * 1.0, a)); } }
  G.push(...minaret(-W + 1.5, N + 1.5, 22.5)); return at(merge(G), AT[0], 0, AT[1], AT[2]);
}
import { partU, partRoot } from '../../prophets-mosque/surface.js';
export function build() { const U = partU(), m = new Mesh(ghamamah(), U.mat); m.position.set(-AT[0], 0, -AT[1]); return partRoot(U, m); }
