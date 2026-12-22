// The tower's openings and hidden ways, worked out once from the measured sizes in ../frame.js: every wall that an opening
// passes through cuts the same hole. Bearings in degrees, metres. Sources: places/radkan-tower/NOTES.md.
import { T, DOOR_AZ, STAIR_AZ } from '../frame.js';
import { pt, pol } from './geo.js';

export const DOORS = [DOOR_AZ, DOOR_AZ + 180];
export const PLINTH_R = T.plinth.across / 2, PLINTH_HALF = PLINTH_R * Math.tan(Math.PI / 12);
export const IN_R = T.chamber.across / 2, IN_HALF = IN_R * Math.tan(Math.PI / 8);
export const FLOOR = 0.02;

// half-columns: circles of radius `r` centred at `c` from the axis; between two of them a flat strip of plain brick
export const COL = { r: 0.42, c: T.columns.rCrown - 0.42, n: T.columns.n, top: T.columns.y1 - 0.43 };
export const STRIP = { r: T.columns.rGroove, half: T.columns.rGroove * Math.tan(5 * Math.PI / 180) - COL.r * 0.998 + 0.004 };

// the doors' flat arched head
export const DOOR = { half: T.door.w / 2, h: T.door.h, spring: T.door.h - 0.17 };
export const FRAME_R = PLINTH_R - 0.28, LEAF = 0.59;      // where the wooden frames stand, and a leaf's width
export const doorTop = (x) => { const s = T.door.h - DOOR.spring, w = DOOR.half, R = (w * w + s * s) / (2 * s); return T.door.h - R + Math.sqrt(Math.max(0, R * R - x * x)); };
export const doorXs = Array.from({ length: 9 }, (_, i) => -DOOR.half + (i / 8) * T.door.w);
export const doorLoop = (az, r, y0 = -0.3, half = DOOR.half, dy = 0) => [pt(az, -half, y0, r), ...doorXs.map((x) => pt(az, x * half / DOOR.half, doorTop(x) - dy, r)), pt(az, half, y0, r)];
const rect = (az, x, y0, y1, r) => [pt(az, -x, y0, r), pt(az, -x, y1, r), pt(az, x, y1, r), pt(az, x, y0, r)];
export { rect as rectLoop };

// the upper windows: a slit in the groove outside, wide and deep-silled inside
const W = T.window;
export const WINDOWS = W.az.map((az) => ({ az, out: { half: STRIP.half, y0: W.y - W.hOut / 2, y1: W.y + W.hOut / 2, r: STRIP.r }, in: { half: W.wIn / 2, y0: W.yIn - W.hIn / 2, y1: W.yIn + W.hIn / 2, r: IN_R } }));

// The stair in the wall: from its doorway just above the plinth it turns clockwise, passes under the window at 210 and over
// the one at 300, and comes out on the ledge between the lost dome and the cone.
export const STAIR = { az0: STAIR_AZ, r0: 4.62, r1: 5.16, head: 1.88, door: { half: 0.31, y0: T.plinth.h, y1: T.plinth.h + 1.7 }, ledge: 11.6, rise: 0.22 };
const KEYS = [[STAIR_AZ - 4, T.plinth.h], [STAIR_AZ + 5, T.plinth.h], [245, 4.85], [295, 8.55], [371, STAIR.ledge]];
export const STAIR_END = 371;
export function stairY(az) { for (let i = 1; i < KEYS.length; i++) if (az <= KEYS[i][0]) { const [a, p] = KEYS[i - 1], [b, q] = KEYS[i]; return p + (q - p) * Math.max(0, (az - a) / (b - a)); } return STAIR.ledge; }
export const STEPS = (() => { // each step: from bearing a to b, its tread at y
  const n = Math.round((STAIR.ledge - T.plinth.h) / STAIR.rise), h = (STAIR.ledge - T.plinth.h) / n, inv = (y) => { for (let i = 2; i < KEYS.length; i++) if (y <= KEYS[i][1] + 1e-6) { const [a, p] = KEYS[i - 1], [b, q] = KEYS[i]; return a + (b - a) * (y - p) / (q - p); } return STAIR_END; };
  const S = [{ a: STAIR_AZ - 4, b: STAIR_AZ + 5, y: T.plinth.h }]; for (let k = 1; k <= n; k++) S.push({ a: inv(T.plinth.h + (k - 1) * h), b: inv(T.plinth.h + k * h), y: T.plinth.h + k * h }); return S;
})();
export const TRAP = (() => { let a = 300; while (stairY(a) + STAIR.head < STAIR.ledge) a += 0.5; return a; })();   // from here on the stair is open to the cone

// slits in the grooves (photos c04, c12, c26, c48). `to`: where each leads: the dome's foot, the stair, or nowhere (a hollow)
export const SLITS = [
  ...[120, 140, 160, 210, 250].map((az) => ({ az, y0: 9.3, y1: 9.7, to: 'dome' })), { az: 300, y0: 9.3, y1: 9.7, to: 'stair' },
  ...[240, 250].map((az) => ({ az, y0: 5.32, y1: 5.6, to: 'stair' })), ...[230, 240, 260].map((az) => ({ az, y0: 2.5, y1: 2.72, to: null })),
];
export const DRUM = { r: 4.5, y0: 9.2, y1: STAIR.ledge };     // the wall behind the lost dome's foot

// the cone, outside and inside
export const CONE = { y0: T.eave.y + 0.06, r0: T.eave.r - 0.05, tip: T.apex, in0: STAIR.ledge, inR: STAIR.r1, in1: 12.9, inTip: 24.3, smooth: 22.7 };
export const coneR = (y) => Math.max(0.02, CONE.r0 * (CONE.tip + 0.12 - y) / (CONE.tip + 0.12 - CONE.y0));
export const coneInR = (y) => (y <= CONE.in1 ? CONE.inR : Math.max(0.02, CONE.inR * (CONE.inTip - y) / (CONE.inTip - CONE.in1)));
// openings through the cone: three house-shaped ones at its foot, a square one over the south-east door, broken holes
const O = T.coneOpenings, hA = (w, y) => (w / 2 / coneR(y)) * 180 / Math.PI;
const house = (az) => { const h = hA(O.w, O.y); return { az, half: h, y0: O.y - O.h / 2, y1: O.y + O.h * 0.12, apex: O.y + O.h / 2, big: true }; };
const sq = (az, y, w, h = w) => ({ az, half: hA(w, y), y0: y - h / 2, y1: y + h / 2 });
export const CONE_HOLES = [...O.az.map(house), { ...sq(DOOR_AZ, 16.4, 0.38), big: true }, sq(75, 14.4, 0.2, 0.16), sq(165, 14.4, 0.16, 0.22), sq(255, 14.35, 0.2, 0.16), sq(345, 14.4, 0.18, 0.2),
  sq(53, 14.0, 0.34, 0.2), sq(42, 13.8, 0.26, 0.2), sq(100, 19.2, 0.2), sq(64, 19.8, 0.17), sq(285, 22.2, 0.12)];
export const coneTop = (h) => (h.apex ? (u) => h.y1 + (h.apex - h.y1) * (1 - Math.abs(u - h.az) / h.half) : undefined);
// the loop of an opening on the cone at radius function R
export function coneLoop(h, R) {
  const a = h.az - h.half, b = h.az + h.half, L = [pol(a, R(h.y0), h.y0), pol(a, R(h.y1), h.y1)];
  if (h.apex) L.push(pol(h.az, R(h.apex), h.apex)); L.push(pol(b, R(h.y1), h.y1), pol(b, R(h.y0), h.y0)); if (h.apex) L.push(pol(h.az, R(h.y0), h.y0)); return L;
}
