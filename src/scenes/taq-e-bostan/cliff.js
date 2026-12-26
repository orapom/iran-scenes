// The limestone cliff the iwans are cut into: the great leaning slab on the left, the spur, the dressed bulk with its flat
// top, the jointed face falling away to the right under a ridge that runs down to the hill. Its heights and skin are
// baked by rock.js; here the mesh is cut for the big iwan (a recess behind its merlons, the dark slot beside it), the small
// iwan's round mouth and the open relief panel under its overhanging slab.
import { Group } from 'three';
import { noise2, fbm } from '../../tex.js';
import { shared } from './context.js';
import { SITE, YB, sm, arch } from './site.js';
import { axis, gridGeo } from './grid.js';
import { through } from '../../through.js';

export const meta = {
  id: 'taq-e-bostan/cliff', name: { fa: 'صخرهٔ طاق بستان', en: 'The cliff' }, kind: 'terrain', place: 'taq-e-bostan', made: 'code',
  size: { w: 200, d: 90, h: 100 }, sources: ['places/taq-e-bostan/NOTES.md', 'refs wm-01, itto-taghe-bustan-kermanshah'], budget: { tris: 220000 },
};

// the skyline of the near cliff as the classic view shows it (measured from wm-01)
const RIDGE = [[-125, 150], [-30, 96], [-7, 58], [3, 51], [15, 46.5], [23, 43.5], [36, 32], [43, 21.5], [52, 11], [60, 4], [75, -4]];
const nR = noise2(5104, 64), S = arch(SITE.small), B = SITE.big, P = SITE.panel;
export function ridge(x) {
  let k = 0; while (k < RIDGE.length - 2 && x > RIDGE[k + 1][0]) k++;
  const [x0, y0] = RIDGE[k], [x1, y1] = RIDGE[k + 1], t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0)));
  return y0 + (y1 - y0) * t + (fbm(nR, x * 0.09, 1.3, 4) - 0.5) * 7 * sm(60, 40, x) + (Math.floor(x * 0.23 + fbm(nR, x * 0.2, 5, 2) * 2) % 2) * 0.7;
}
export const BIG_TOP = YB + B.h + B.merlonH + 0.3, SLOT = [B.w / 2, B.w / 2 + 0.95, 14.9];

// the rock's face: z at (x, y), with everything the masons cut
export function face(H, x, y) {
  let z = H(x, y);
  const dArch = -S.depth(x, y);   // the small iwan's front: dressed flat round its mouth
  if (y < 11) z += (SITE.small.z - z) * sm(2.6, 0.5, dArch) * sm(11, 9, y);
  const dx = Math.abs(x - P.x) - P.w / 2, dy = Math.max(P.y - y, y - (P.y + P.h)), dP = Math.max(dx, dy);
  if (dP < 1.4) z += (P.z + 0.16 - z) * sm(1.4, 0.3, dP);
  if (dx < 0.35 && y > P.y + P.h && y < P.y + P.h + 0.55) z = Math.max(z, P.z + 0.62);   // the slab over the panel
  if (dP < 0) z = P.z - 0.12;
  if (x > 12 && x < 24) { const lim = 0.75 + 0.5 * sm(2.8, 5, y); z += Math.min(0, lim - z) * sm(12, 13.5, x) * sm(24, 22.5, x) * sm(5.5, 3.5, y); }   // the foot is cut back where one climbs to the bench
  const e = Math.abs(x) - B.w / 2;
  if (y < BIG_TOP + 3) {
    if (e > 0 && e < 2.2 && x < 0) z += (0.32 - z) * sm(2.2, 0.1, e) * sm(BIG_TOP + 3, BIG_TOP + 0.5, y);
    if (x > SLOT[0] && x < SLOT[1] && y < SLOT[2]) z = -0.75 + 0.9 * sm(10.5, 14.8, y) + (fbm(nR, y * 0.7, x, 3) - 0.5) * 0.5 * sm(8, 11, y);
    if (e < 0 && y < BIG_TOP - 0.35) z = -0.62;
    else if (e < 0) z += (0.1 + (fbm(nR, x * 0.45, y * 0.5, 3) - 0.5) * 1.3 - z) * sm(BIG_TOP + 3, BIG_TOP, y) * 0.85, z += (-0.62 - z) * sm(BIG_TOP + 0.75, BIG_TOP - 0.35, y + (fbm(nR, x * 0.8, 7, 3) - 0.5) * 0.9);   // the brow over the merlons
  }
  return z;
}

function surface(H, k) {
  const f = (x, y) => {
    const R = ridge(x);
    if (y > R) { const o = y - R; return [x, R + Math.min(4, o * 0.10), H(x, Math.min(R, 96)) - o * 1.5]; }
    const d = S.depth(x, y); if (d > 0 && d < 0.55 * k) { const e = S.edge(x, y); return [e[0], e[1], SITE.small.z]; }
    return [x, y, face(H, x, y)];
  };
  const xs = axis(-125, 75, (x) => k * (x > -10 && x < 30 ? 0.26 : x > -45 && x < 55 ? 0.5 : 1), [-B.w / 2, SLOT[0], SLOT[1], P.x - P.w / 2, P.x + P.w / 2]);
  const ys = axis(-3, 97, (y) => k * (y < 17 ? 0.26 : y < 50 ? 0.5 : 0.9), [P.y + P.h, P.y + P.h + 0.55, SLOT[2]]);
  const slabTop = YB + B.h - 0.4;
  return gridGeo(xs, ys, f, { colors: false, keep: (a, b, c, d, V) => {
    const x = (V[a * 3] + V[d * 3]) / 2, y = (V[a * 3 + 1] + V[d * 3 + 1]) / 2;
    for (const q of [a, b, c, d]) if (S.depth(V[q * 3], V[q * 3 + 1]) > 0.02) return false;
    return !(Math.abs(x) < B.w / 2 - 0.02 && y < slabTop && y > YB - 0.6);
  } });
}

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const T = shared(ctx); yield; const g = new Group(); const H = T.heights; yield;
  const cliff = T.mesh(surface(H, T.half ? 1.5 : 1), T.cliffMat); yield; const lo = T.mesh(surface(H, 3), T.cliffMat, false); yield;
  lo.visible = false; yield; g.add(cliff, lo); yield; g.userData.cliff = cliff; yield; g.userData.lo = lo; yield; g.userData.face = (x, y) => face(H, x, y); yield;
  return g;
}
