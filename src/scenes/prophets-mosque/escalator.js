// The moving stairs from the halls to the prayer deck on the roof, six of them on the visitors' map (plan04, by doors 6, 15, 27, 36 and in the
// middle block of either long side); the satellite picture shows the dark roof light over the middle ones. Two moving stairs with a fixed one
// between, in a marble-clad well; over it a roof light of dark glass and a small house with a door to the deck. Their looks inside are a guess.
import { Group, Mesh, Shape } from 'three';
import { K } from './surface.js';
import { at, box, extrude, merge, panel, frame } from './kit.js';
import { ESCALATORS, ESC } from './plan-halls.js';
export const meta = {
  id: 'prophets-mosque/escalator', name: { fa: 'پله‌برقی بام', en: 'Escalators to the roof' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 24.2, d: 6.4, h: 16.2 }, sources: ['places/prophets-mosque/NOTES.md#escalators'], budget: { tris: 2600 },
};
const TOP = 12.75, A = 1.8, B = 22.0, N = 74, W = ESC.w / 2;   // the deck; where the rise begins and ends along the run

function steps() {   // local: x along the run, z across
  const G = [box(A, 0.06, 2 * W - 0.4, A / 2, 0.03, 0, K.STEP), box(ESC.len - B, 0.2, 2 * W, (ESC.len + B) / 2, TOP - 0.09, 0, K.STEP)], t = (B - A) / N, r = TOP / N;
  for (let i = 0; i < N; i++) { const x = A + t * (i + 0.5), y = r * (i + 1); G.push(box(t + 0.01, r * 1.7, 1.5, x, y - r * 0.85, 0, K.STEP)); for (const s of [-1, 1]) G.push(box(t + 0.01, r * 1.7, 1.2, x, y - r * 0.85, s * 1.75, K.TREAD)); }
  return merge(G);
}
function well(s) {   // s: the side the hall lies on
  const G = [], tri = new Shape([[A, 0], [B, TOP], [B, TOP - 0.7], [A + 1.2, 0]].map(([x, y]) => ({ x, y })));   // the underside
  G.push(at(extrude(tri, 2 * W - 0.4, K.MARBLE), 0, 0, -W + 0.2));
  // balustrades of dark glass with a black rail
  for (const z of [-2.42, -1.08, 1.08, 2.42]) { const b = new Shape([[A - 0.9, 0.05], [A, 0.05], [B, TOP + 0.05], [B + 0.6, TOP + 0.05], [B + 0.6, TOP + 0.95], [B - 0.1, TOP + 0.95], [A - 0.1, 0.95], [A - 0.9, 0.95]].map(([x, y]) => ({ x, y }))); G.push(at(extrude(b, 0.06, K.STEEL), 0, 0, z - 0.03)); const L = Math.hypot(B - A, TOP), h = box(L + 0.4, 0.08, 0.12, 0, 0, 0, K.IRON); h.rotateZ(Math.atan2(TOP, B - A)); G.push(at(h, (A + B) / 2, TOP / 2 + 0.98, z), box(0.9, 0.08, 0.12, A - 0.5, 0.98, z, K.IRON), box(0.8, 0.08, 0.12, B + 0.25, TOP + 0.98, z, K.IRON)); }
  // the long walls, up to the ceiling and over it; the foot is open for 1.8 m, the head to the side of the hall
  const y1 = 15.9; for (const e of [-1, 1]) { const door = e === s; G.push(box(B - A, y1, 0.2, (A + B) / 2, y1 / 2, e * (W - 0.1), K.MARBLE), box(B - A, 0.12, 0.26, (A + B) / 2, 2.6, e * (W - 0.1), K.GOLD)); if (door) G.push(box(ESC.len - B, y1 - TOP - 2.5, 0.2, (ESC.len + B) / 2, (y1 + TOP + 2.5) / 2, e * (W - 0.1), K.MARBLE), box(ESC.len - B, TOP - 0.2, 0.2, (ESC.len + B) / 2, (TOP - 0.2) / 2, e * (W - 0.1), K.MARBLE)); else G.push(box(ESC.len - B, y1, 0.2, (ESC.len + B) / 2, y1 / 2, e * (W - 0.1), K.MARBLE)); }
  G.push(box(0.2, y1, 2 * W, ESC.len - 0.1, y1 / 2, 0, K.MARBLE), box(0.3, y1 - 4.6, 2 * W, A, (y1 + 4.6) / 2, 0, K.MARBLE), at(frame(5.4, 1.9, 0.3, 0.14, K.GOLD), A - 0.1, 0, 0, -Math.PI / 2));
  // over the deck: walls faced in the building's stone, the roof light, the little house's roof
  const m = (A + B) / 2; G.push(box(ESC.len + 0.3, 0.2, 2 * W + 0.3, ESC.len / 2, y1, 0, K.CREAM), box(11, 0.5, 4.5, m - 1, y1 + 0.3, 0, K.CREAM), box(10.6, 0.1, 4.1, m - 1, y1 + 0.58, 0, K.GLASS));
  for (const e of [-1, 1]) G.push(box(ESC.len + 0.1, y1 - TOP, 0.08, e === s ? (B - 0.05) / 2 : ESC.len / 2, (y1 + TOP) / 2, e * (W + 0.04), K.SAUDI)); { const g = G.pop(), q = G.pop(); G.push(...(s > 0 ? [q, box(B, y1 - TOP, 0.08, B / 2, (y1 + TOP) / 2, W + 0.04, K.SAUDI)] : [box(B, y1 - TOP, 0.08, B / 2, (y1 + TOP) / 2, -W - 0.04, K.SAUDI), g])); }
  G.push(box(0.08, y1 - TOP, 2 * W, ESC.len + 0.04, (y1 + TOP) / 2, 0, K.SAUDI), box(0.08, y1 - TOP, 2 * W, -0.04, (y1 + TOP) / 2, 0, K.SAUDI), box(A, y1 - TOP, 0.2, A / 2, (y1 + TOP) / 2, W - 0.1, K.MARBLE), box(A, y1 - TOP, 0.2, A / 2, (y1 + TOP) / 2, -W + 0.1, K.MARBLE));
  for (const x of [6, 11, 16]) for (const e of [-1, 1]) G.push(box(1.6, 0.14, 0.06, x, TOP * (x - A) / (B - A) + 3.0, e * (W - 0.22), K.LAMP));
  return merge(G);
}
export function escalators(mat) {
  const g = new Group(), S = [], P = []; for (const [x, z, a, s] of ESCALATORS) { S.push(at(steps(), x, 0, z, a)); P.push(at(well(s), x, 0, z, a)); }
  const ground = new Mesh(merge(S), mat), walls = new Mesh(merge(P), mat); g.add(ground, walls); g.traverse((m) => { if (m.isMesh) { m.receiveShadow = m.castShadow = true; m.userData.noReflect = true; } }); g.userData = { ground, walls }; return g;
}
// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([steps(), well(1)]), U.mat)); }
