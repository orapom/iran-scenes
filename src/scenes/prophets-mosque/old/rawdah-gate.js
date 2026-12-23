// The way beside the mihrab of the Rawdah (p2-raw03, p2-raw05): two gilded posts, twisted in the middle, a green board with the hadith the photos show between them, over it a
// scrolled crest with a round green plate, under it a hanging lattice; and the brass rail with ball heads that closes the other bays of that line (p2-raw07).
import { SphereGeometry, CircleGeometry, TorusGeometry, CylinderGeometry } from 'three';
import { O, tag, oldSurface, dress, pierced } from './surface.js';
import { BOARD } from './cuts.js';
import { quad, gbox } from './pieces.js';
import { at, box, lathe, merge } from '../kit.js';
export const meta = {
  id: 'prophets-mosque/rawdah-gate', name: { fa: 'گذر کنار محراب نبوی', en: 'The way beside the mihrab' }, kind: 'prop', place: 'prophets-mosque', made: 'code', size: { w: 2.2, d: 0.2, h: 3.8 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-texts'], budget: { tris: 3500 },
};
function twist(y0, y1, r) { const n = 40, g = new CylinderGeometry(r, r, y1 - y0, 10, n, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(x, z), q = r * (1 + 0.24 * Math.cos(a * 2 - y * 26)); p.setXYZ(i, Math.sin(a) * q, y, Math.cos(a) * q); } g.computeVertexNormals(); return at(tag(g, O.GOLD), 0, (y0 + y1) / 2, 0); }
export function gate(w) {   // w: between the posts' middles
  const G = []; for (const s of [-1, 1]) G.push(at(merge([box(0.12, 1.05, 0.12, 0, 0.525, 0, O.GOLD), box(0.16, 0.06, 0.16, 0, 0.03, 0, O.GOLD), box(0.15, 0.05, 0.15, 0, 1.07, 0, O.GOLD), twist(1.09, 2.0, 0.042), lathe([[0.05, 2.0], [0.065, 2.04], [0.035, 2.08], [0.035, 2.9], [0.055, 2.94]], 10, O.GOLD), at(tag(new SphereGeometry(0.06, 10, 8), O.GOLD), 0, 2.98, 0)]), s * w / 2, 0, 0));
  const [v0, v1] = BOARD(3), bw = w - 0.10; for (const s of [0, Math.PI]) { G.push(at(quad(bw, 0.44, O.BOARD, 0, 2.62, 0.031, [0, v0, 1, v1]), 0, 0, 0, s), at(tag(new CircleGeometry(0.20, 28), O.GREEN), 0, 3.16, 0.025, 0).applyMatrix4(turn(s)), at(quad(bw * 0.92, 0.36, O.FRET, 0, 3.02, 0.012, [0, 0.1, bw * 1.1, 0.5]), 0, 0, 0, s), at(quad(bw, 0.26, O.FRET, 0, 2.26, 0.004, [0, 0.5, bw * 1.3, 0.8]), 0, 0, 0, s)); }
  G.push(gbox(bw, 0.05, 0.07, 0, 2.86, 0), gbox(bw, 0.05, 0.07, 0, 2.38, 0), box(bw, 0.44, 0.055, 0, 2.62, 0, O.GOLD), at(tag(new TorusGeometry(0.215, 0.022, 8, 30), O.GOLD), 0, 3.16, 0));
  return merge(G);
}
export function rail(w, h = 0.95) { const G = [box(w, 0.05, 0.07, 0, h - 0.03, 0, O.GOLD), box(w, 0.09, 0.09, 0, 0.06, 0, O.GOLD), box(w, 0.03, 0.05, 0, h - 0.24, 0, O.GOLD)], n = Math.max(2, Math.round(w / 0.12)); for (let i = 1; i < n; i++) G.push(tag(at(new CylinderGeometry(0.011, 0.011, h - 0.3, 5, 1, true), -w / 2 + i * w / n, h / 2 - 0.08, 0), O.GOLD)); for (let i = 0; i < n; i++) G.push(tag(at(new TorusGeometry(0.045, 0.008, 4, 10), -w / 2 + (i + 0.5) * w / n, h - 0.13, 0), O.GOLD));
  for (const s of [-1, 1]) G.push(at(lathe([[0.05, 0], [0.05, h], [0.03, h + 0.02], [0.075, h + 0.07], [0.09, h + 0.13], [0.06, h + 0.19], [0.02, h + 0.21], [0.03, h + 0.25], [0.004, h + 0.29]], 12, O.GOLD), s * w / 2, 0, 0)); return merge(G); }
import { Matrix4 } from 'three';
const turn = (a) => new Matrix4().makeRotationY(a);
// alone
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(); return partRoot(U, pierced(merge([gate(2), at(rail(1.6), 2.2, 0, 0)]), dress(oldSurface(U)))); }
