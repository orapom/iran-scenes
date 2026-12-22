// The upper storey of the Nasir al-Mulk north front, one at each end (p02's elevation and photo): a room behind the outer arched
// opening with its lattice, and beside it a small gallery open to the courtyard. Reached from the stairs by a side door. The east one
// also has the head of its stair along its back. Inside: plaster over a brick foot, shelf niches, a flat ceiling (assumed).
// In the front's frame: u along it from the east corner, v into the building; the west one is the east one turned about the middle.
import { Group, PlaneGeometry } from 'three';
import { bayGeo, doorWall, box, Parts, frameMatrix } from './arch.js';
import * as brick from './mat/brick.js';
import * as brickIn from './mat/brick-in.js';
import * as plaster from './mat/plaster.js';
import * as stone from './mat/stone.js';
import * as panelMat from './mat/panel.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { runnerTexture } from './tex.js';
import { NS } from './north-east.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/upper-gallery', name: { fa: 'غرفه و ایوانچهٔ بالای جبههٔ شمالی', en: 'Upper room and gallery of the north front' }, kind: 'building', place: 'nasir-al-mulk', made: 'code',
  size: { w: 7.9, d: 7.1, h: 4 }, sources: ['SOURCES.md p02', 'NOTES.md#stairs'], budget: { tris: 700 },
};
// the rooms' rugs: runners laid side by side, w across in all, each picture whole (their own uvs)
export const rug = () => panelMat.build({}, 'room-rug', runnerTexture, { sky: 0.8 });
export const rugGeo = (w, len, x, y, z, turn = 0) => { const n = Math.max(1, Math.round(w / 0.98)), g = mergeGeometries(Array.from({ length: n }, (_, i) => new PlaneGeometry(w / n - 0.03, len - 0.06 * (i % 2)).translate((i - (n - 1) / 2) * w / n, 0, 0))); return g.rotateX(-Math.PI / 2).rotateY(turn).translate(x, y, z); };
export function build(ctx = {}, { west = false } = {}) {
  const C = SITE.CY, N = SITE.NI, L = C.z1 - C.z0, T = N.T, D = N.roomD + 0.3, Y = N.up, FL = Y + 0.015, m = L / 2, e0 = m - N.ow / 2 - 0.45, top = 9.92, M = frameMatrix(C.x0, C.z0, [-1, 0]), g = new Group(), P = new Parts(), K = new Parts();
  const mI = brickIn.build(), mG = plaster.build(), mS = stone.build(), X = (u) => (west ? L - u : u), B = (w, h, d, u, y, v) => box(w, h, d, X(u), y, v), W = 3.73, vE = T + D;
  // ---- the floors: the room (the east one round its stair's head), the gallery
  const fl = (u0, u1, v0, v1) => K.add(mS, B(u1 - u0, 0.155, v1 - v0, (u0 + u1) / 2, FL - 0.155, (v0 + v1) / 2));
  if (west) fl(0.0, W, 0.45, vE - 0.05); else { fl(0.0, NS.u2, 0.45, NS.v1); fl(NS.u2, W, 0.45, NS.v1); fl(NS.u2, W, NS.v1, NS.v2); fl(0.0, W, NS.v2, vE - 0.05); }
  fl(W, e0 + 0.6, 0.1, T); K.add(rug(), rugGeo(1.96, 2.9, X(1.85), FL + 0.015, T + (west ? 2.2 : 1.55)));
  // ---- the walls: the outer side one with the door to the passage, the inner one with three shelf niches, the back
  // (the east wall in three lengths, its middle one over the stair, so that the explorer does not take its long underside for a floor there)
  const sideWall = (y0, y1, t, e) => { const a = { u: 2.35, w: 1.0, spring: Y + 2.05, crown: Y + 2.5 }, b = (p, q) => box(q - p, y1 - y0, t, (p + q) / 2, y0, t / 2); return west ? doorWall(0, e, y0, y1, t, a) : [...doorWall(0, NS.v1, y0, y1, t, a), b(NS.v1, NS.v2), b(NS.v2, e)]; };
  P.add(mG, ...sideWall(Y - 0.02, 10.75, 0.14, vE).map((q) => q.rotateY(-Math.PI / 2).translate(west ? L + 0.07 : 0.07, 0, 0)));
  P.add(brick.build(), ...sideWall(Y - 0.6, N.h - 0.3, 0.03, vE + 0.05).map((q) => q.rotateY(-Math.PI / 2).translate(west ? L + 0.1 : -0.07, 0, 0)));   // outside, brick
  const sw = west ? 1.6 : 1.05, nd = west ? 0.2 : 0.07;   // (the east room is narrow at its stair's head: shallow niches)
  for (const k of west ? [0, 1, 2] : [0, 1]) P.add(mG, bayGeo(-sw / 2, sw / 2, 0, 2.55, nd, { u: 0, w: 0.84, spring: 1.35, crown: 1.75 }).translate(0, Y + 0.9, 0).rotateY(west ? Math.PI / 2 : -Math.PI / 2).translate(X(W - 0.02 - nd), 0, T + sw / 2 + k * sw), box(0.03, 2.55, sw + 0.02, X(W - 0.015), Y + 0.9, T + sw / 2 + k * sw));
  const nl = west ? 4.9 : 2.1; P.add(mI, B(0.24, 0.9, nl, W - 0.12, FL, T + nl / 2)); P.add(mS, B(0.27, 0.035, nl, W - 0.125, FL + 0.9, T + nl / 2));   // (the east one stops short of the stair's head)
  if (!west) P.add(mG, B(0.06, 9.4 - Y, vE - T - nl, W, FL, (vE + T + nl) / 2)); 
  P.add(mG, B(W, 9.4 - Y, 0.1, W / 2, Y, vE - 0.05)); P.add(mI, B(W - 0.1, 0.9, 0.04, W / 2, FL, vE - 0.12), ...(west ? [B(0.03, 0.9, vE - 3.0, 0.155, FL, (vE + 3.0) / 2)] : [B(0.03, 0.9, NS.v1 - 3.0, 0.155, FL, (NS.v1 + 3.0) / 2), B(0.03, 0.9, vE - NS.v2, 0.155, FL, (vE + NS.v2) / 2)]));
  // ---- the ceilings with a plain cornice, the gallery's back and its far end
  P.add(mG, B(W + 0.1, 0.2, D, W / 2, 9.4, T + D / 2), B(e0 + W, 0.2, T, (W + e0) / 2, top, T / 2), B(W - 0.1, 0.09, 0.09, W / 2, 9.31, vE - 0.14), B(0.09, 0.09, D, 0.18, 9.31, T + D / 2));
  P.add(mG, B(e0 - W + 0.2, top - Y - 0.9, 0.12, (W + e0) / 2, Y + 0.9, T + 0.04), B(0.12, top - Y, T - 0.12, e0 - 0.04, FL, T / 2 + 0.05)); P.add(mI, B(e0 - W + 0.2, 0.9, 0.15, (W + e0) / 2, FL, T + 0.04));
  if (!west) {   // breast walls round the stair's open head: along its front, at its lower end the wall; one comes up at u2 and turns into the room
    P.add(mG, B(NS.u2 - 0.3, 0.95, 0.12, NS.u2 / 2 - 0.05, FL, NS.v1 - 0.06), B(NS.u2 - 0.3, 0.95, 0.12, NS.u2 / 2 - 0.05, FL, NS.v2 + 0.06)); P.add(mS, B(NS.u2 - 0.26, 0.04, 0.17, NS.u2 / 2 - 0.05, FL + 0.95, NS.v1 - 0.06), B(NS.u2 - 0.26, 0.04, 0.17, NS.u2 / 2 - 0.05, FL + 0.95, NS.v2 + 0.06));
  }
  const id = west ? 'west' : 'east'; for (const [A, n] of [[P, 'upper-gallery-' + id], [K, 'upper-gallery-floor-' + id]]) { const q = A.build(n); q.children.forEach((c) => c.geometry.applyMatrix4(M)); g.add(q); }
  g.userData.ground = [g.children[1]]; g.name = 'upper-gallery'; return g;
}
