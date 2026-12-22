// The White Palace's two outer stairs, one design (plan.js EAST_STAIR, GARDEN_STAIR): an upper flight between cheek walls
// of pale ashlar that start level with the floor's parapet and then fall with the steps to an end pier; there a second
// wall runs off to each side, falling to the ground, and the lower steps spread out before it, each turning the corner
// and running back to the wall. Risers counted (28 and 24), sizes from white-palace-082, 117, 166, 167, 168, 229.
import { Soup } from './geo.js';
import { materials } from './stone.js';
import { placed, ZC, LOG_AXIS, EAST_STAIR, GARDEN_STAIR } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-stair', name: { fa: 'پلکان‌های بیرونی کاخ سفید', en: 'White Palace: the outer stairs' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 52, d: 53, h: 5.7 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace', 'places/saadabad-palace/refs/white-palace (005, 082, 084, 166, 167, 168, 229, 256)'], budget: { tris: 3000 },
};

function stair(P, at, out) {
  const { S, W, C, F, G, L } = out, r = P.rise, o1 = P.o0 + P.nU * P.treadU, yb = -(P.nU + P.nL) * r;
  const box = (T, a0, a1, y0, y1, b0, b1, skip) => T.prism((a, y, b) => at(a, y, b), [[a0, y0], [a1, y0], [a1, y1], [a0, y1]], b0, b1, skip);
  // upper flight: step i's tread at -(i+1) r; each block runs back under the one above
  for (let i = 0; i < P.nU; i++) box(S, P.o0 + i * P.treadU - 0.06, P.o0 + (i + 1) * P.treadU, -(i + 1) * r - r - 0.05, -(i + 1) * r, -P.half - 0.02, P.half + 0.02, (k) => k === 0 || k === 3);
  box(S, P.o0 - 0.06, P.o0 + 0.0, -r - 0.05, 0, -P.half, P.half, (k) => k === 0 || k === 3);
  // lower steps: a block for each, wider and farther out as they go down
  for (let k = 1; k < P.nL; k++) { const y = -(P.nU + k) * r, h = P.half + P.wall + k * P.side; box(S, o1 - 0.5, o1 + k * P.treadL, y - r - 0.05, y, -h, h, (q) => q === 0 || q === 3); }
  // the walls
  const pierTop = -(P.nU - 5.3) * r, capA = P.capTo, slopeEnd = o1 + 0.02, t = 0.13;
  for (const s of [-1, 1]) {
    const b0 = s * P.half, b1 = s * (P.half + P.wall), lo = Math.min(b0, b1), hi = Math.max(b0, b1), inn = 0.05;
    const top = [[P.start, P.wallTop], [capA, P.wallTop], [slopeEnd, pierTop]];
    W.prism(at, [[P.start, yb - 0.8], [o1, yb - 0.8], [o1, pierTop - t], [capA, P.wallTop - t], [P.start, P.wallTop - t]], lo + 0.01, hi - 0.01, (k) => k === 0);
    // coping, in two pieces
    C.prism(at, [[top[0][0], P.wallTop - t], [capA, P.wallTop - t], [capA, P.wallTop], [top[0][0], P.wallTop]], lo - inn, hi + inn); C.prism(at, [[capA, P.wallTop - t], [slopeEnd + 0.03, pierTop - t], [slopeEnd + 0.03, pierTop], [capA, P.wallTop]], lo - inn, hi + inn);
    // the end wall across, falling outward: its outline in the plane of the front
    const cr = (b, y, a) => at(a, y, s * b), e0 = P.half, e1 = P.half + P.wall + 0.25, e2 = P.endHalf, y2 = yb + 0.95, a0 = o1 - 0.5, a1 = o1 + 0.06;
    W.prism(cr, [[e0, yb - 0.8], [e2, yb - 0.8], [e2, y2 - t], [e1, pierTop - t - 0.02], [e0, pierTop - t - 0.02]], a0, a1, (k) => k === 0);
    C.prism(cr, [[e0 - 0.03, pierTop - t - 0.02], [e1, pierTop - t - 0.02], [e1, pierTop - 0.02], [e0 - 0.03, pierTop - 0.02]], a0 - 0.05, a1 + 0.05); C.prism(cr, [[e1, pierTop - t - 0.02], [e2 + 0.04, y2 - t], [e2 + 0.04, y2], [e1, pierTop - 0.02]], a0 - 0.05, a1 + 0.05);
    // the square light in the end wall's face, and one in the upper wall's inner face
    const lb = P.half + P.wall + 1.9, ly = pierTop - 0.95; F.prism(cr, [[lb - 0.36, ly - 0.3], [lb + 0.36, ly - 0.3], [lb + 0.36, ly + 0.3], [lb - 0.36, ly + 0.3]], a1 - 0.02, a1 + 0.03); L.prism(cr, [[lb - 0.29, ly - 0.23], [lb + 0.29, ly - 0.23], [lb + 0.29, ly + 0.23], [lb - 0.29, ly + 0.23]], a1, a1 + 0.037);
    const im = (a, y, b) => at(a, y, b), la = P.o0 + P.treadU * 6, yy = -6 * r + 0.42, f0 = s * (P.half - 0.03), f1 = s * (P.half + 0.02); F.prism(im, [[la - 0.3, yy - 0.25], [la + 0.3, yy - 0.25], [la + 0.3, yy + 0.25], [la - 0.3, yy + 0.25]], Math.min(f0, f1), Math.max(f0, f1)); L.prism(im, [[la - 0.24, yy - 0.19], [la + 0.24, yy - 0.19], [la + 0.24, yy + 0.19], [la - 0.24, yy + 0.19]], Math.min(f0 * 0.9988, f1), Math.max(f0 * 0.9988, f1));
    // the entrance stair's service door in the cheek wall's outer face (white-palace-161, 167)
    if (P.nU === 16) { const da = 19.2, w = 0.58, z = s * (P.half + P.wall); G.prism(im, [[da - w, yb + 0.02], [da + w, yb + 0.02], [da + w, -1.72], [da - w, -1.72]], Math.min(z * 0.99, z * 1.0005), Math.max(z * 0.99, z * 1.0005)); for (const [u0, u1, v0, v1] of [[da - w - 0.12, da - w, yb, -1.6], [da + w, da + w + 0.12, yb, -1.6], [da - w - 0.12, da + w + 0.12, -1.74, -1.6]]) F.prism(im, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], Math.min(z * 0.99, z * 1.006), Math.max(z * 0.99, z * 1.006)); }
  }
}
export function build() {
  const M = materials(), g = placed('white-palace-stair'), S = new Soup(), W = new Soup(), C = new Soup(), F = new Soup(), G = new Soup(), L = new Soup(), out = { S, W, C, F, G, L };
  S.ao = 0.95; stair(EAST_STAIR, (o, y, l) => [o, y, ZC + l], out); stair(GARDEN_STAIR, (o, y, l) => [LOG_AXIS + l, y, o], out);
  const steps = S.mesh(M.step, 'wp-steps'), cheeks = W.mesh(M.cheek, 'wp-cheeks'), cop = C.mesh(M.trim, 'wp-copings');
  g.add(steps, cheeks, cop, F.mesh(M.grey, 'wp-stair-frames', false), G.mesh(M.wire, 'wp-stair-doors', false), L.mesh(M.lamp, 'wp-stair-lights', false));
  g.userData.ground = [steps]; g.userData.solids = [cheeks, cop]; return g;
}
