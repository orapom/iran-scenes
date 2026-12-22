// The ground right round the White Palace at close range: the asphalt forecourt and drive, the stone paving along the foot
// of both stairs, the few steps at the south-east corner and the flight up along the north side, the garden's lawn (white-
// palace-001, 082, 084, 161, 167, 259; the satellite for the outlines). Heights from levels.js. It lies over the
// site's coarse terrain, which is sunk here (terrain.js).
import { Soup } from './geo.js';
import { materials } from './stone.js';
import { placed, OUTLINE, ZC, LOG_AXIS, ZN, ZS, XB, XC, GZ, EAST_STAIR, GARDEN_STAIR, G_EAST, G_GARDEN } from './plan.js';
import { ANNEX } from './walls.js';
import { AREA, localLevel, inOutline, CORNER, NE_STEPS, NORTH } from './levels.js';

export const meta = {
  id: 'saadabad-palace/white-palace-forecourt', name: { fa: 'محوطهٔ جلوی کاخ سفید', en: 'White Palace: forecourt and garden floor' },
  kind: 'terrain', place: 'saadabad-palace', made: 'code', size: { w: 109, d: 109, h: 6.5 },
  sources: ['places/saadabad-palace/NOTES.md#ground', 'places/saadabad-palace/refs/white-palace (001, 082, 084, 161, 167, 259)'], budget: { tris: 30000 },
};
const E = EAST_STAIR, G = GARDEN_STAIR, eO = E.o0 + E.nU * E.treadU + E.nL * E.treadL, gO = G.o0 + G.nU * G.treadU + G.nL * G.treadL;
export const BED = { x: 48.6, z: -4.9, rx: 7, rz: 9.5 };     // the island with the archer's rock
function zone(x, z) {
  if (x > 17.8) { if (x > 36 && z > 28) return 'lawn'; if (x < eO + 2.0 && Math.abs(z - ZC) < E.endHalf + 1.6) return 'paving'; return z < -33 && x > 24 ? 'lawn' : 'asphalt'; }
  if (z > 15) { if (x > 9.4 && z < 24) return 'paving'; if (z < gO + 1.6 && Math.abs(x - LOG_AXIS) < G.endHalf + 1.8) return 'paving'; if (x > 13) return 'asphalt'; return 'lawn'; }
  if (z < ZN && z > ZN - 7) return 'paving'; if (x < -21 && x > -26) return 'paving'; return 'lawn';
}
export function build() {
  const M = materials(), g = placed('white-palace-forecourt'), S = { asphalt: new Soup(), paving: new Soup(), lawn: new Soup() }, A = AREA;
  const lines = (a, b, extra) => [...new Set([...Array.from({ length: Math.round(b - a) + 1 }, (_, i) => a + i), ...extra])].sort((p, q) => p - q);
  const xs = lines(A.x0, A.x1, [...OUTLINE.map((p) => p[0]), eO + 2, 17.8, CORNER.x0 - 0.02, CORNER.x1 + 0.02, NE_STEPS.x0, NE_STEPS.x1, ANNEX.x0, ANNEX.x1]), zs = lines(A.z0, A.z1, [...OUTLINE.map((p) => p[1]), gO + 1.6, NE_STEPS.z0, ZN - ANNEX.d]);
  const e = 1e-3, Y = (x, z, cx, cz) => localLevel(x + Math.sign(cx - x) * e, z + Math.sign(cz - z) * e) + 0.02;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const x0 = xs[i], x1 = xs[i + 1], z0 = zs[j], z1 = zs[j + 1], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4 || inOutline(cx, cz) || (cx > ANNEX.x0 && cx < ANNEX.x1 && cz < ZN && cz > ZN - ANNEX.d)) continue;
    if (cx > NE_STEPS.x0 && cx < NE_STEPS.x1 && cz > NE_STEPS.z0 && cz < ZN) continue;     // the flight itself, below
    if (cx > CORNER.x0 && cx < CORNER.x1 && cz > ZS && cz < ZS + 14) continue;
    const s = S[zone(cx, cz)]; s.ao = 1; s.wash = 0.7 * Math.exp(-Math.max(0, Math.hypot(Math.max(XB - cx, 0, cx - XC), Math.max(ZN - cz, 0, cz - GZ)) - 6) / 13); /* the floodlights' spill */ const P = (x, z) => [x, Y(x, z, cx, cz), z]; s.quad(P(x0, z1), P(x1, z1), P(x1, z0), P(x0, z0), [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
  }
  const st = new Soup(), n = CORNER.n, w = (CORNER.x1 - CORNER.x0) / n, r = (G_GARDEN - G_EAST) / n;
  for (let i = 0; i < n; i++) st.box(CORNER.x0 + i * w - 0.05, G_EAST - 0.4, ZS + 0.01, CORNER.x0 + (i + 1) * w, G_GARDEN + 0.02 - i * r, ZS + 14, 'y');
  const N = 29, q = NE_STEPS, dx = (q.x1 - q.x0) / N, rr = (NORTH - G_EAST) / N;
  for (let i = 0; i < N; i++) st.box(q.x0 + i * dx - 0.05, G_EAST - 1, q.z0, q.x0 + (i + 1) * dx, NORTH + 0.02 - i * rr, q.z1 - 0.01, 'y');
  // the island: grass inside a stone kerb
  const kb = new Soup(); kb.wash = 0.06; const y = G_EAST, K = 48, el = (i, d) => { const a = (i / K) * 6.2832; return [BED.x + Math.cos(a) * (BED.rx + d), BED.z + Math.sin(a) * (BED.rz + d)]; }; S.lawn.wash = 0.1;
  for (let i = 0; i < K; i++) { const a = el(i, 0), b = el(i + 1, 0), c = el(i, 0.18), d = el(i + 1, 0.18); S.lawn.tri([BED.x, y + 0.24, BED.z], [b[0], y + 0.13, b[1]], [a[0], y + 0.13, a[1]], [BED.x, BED.z], b, a); kb.quad([a[0], y + 0.15, a[1]], [b[0], y + 0.15, b[1]], [d[0], y + 0.15, d[1]], [c[0], y + 0.15, c[1]]); kb.quad([d[0], y - 0.05, d[1]], [c[0], y - 0.05, c[1]], [c[0], y + 0.15, c[1]], [d[0], y + 0.15, d[1]]); }
  // the low stone wall beside that flight (white-palace-084)
  const lw = new Soup(); lw.prism((a, y, b) => [a, y, b], [[q.x0 - 1, NORTH - 1.5], [q.x1 + 0.4, G_EAST - 0.4], [q.x1 + 0.4, G_EAST + 0.75], [q.x0 - 1, NORTH + 0.8]], q.z0 - 0.4, q.z0);
  g.userData.ground = [];
  for (const [k, s] of Object.entries(S)) { const m = s.mesh(M[k], `wp-ground-${k}`); m.castShadow = false; g.add(m); g.userData.ground.push(m); }
  const m = st.mesh(M.step, 'wp-ground-steps'), l = lw.mesh(M.cheek, 'wp-ne-wall'); const kerb = kb.mesh(M.trim, 'wp-bed-kerb'); g.add(m, l, kerb); g.userData.ground.push(m, kerb); g.userData.solids = [l]; return g;
}
