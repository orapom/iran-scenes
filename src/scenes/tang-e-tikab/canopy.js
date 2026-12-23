// The closed wood of the park: where the satellite picture shows one roof of leaves, tall trees set so close that their crowns meet. Outlines read
// off the picture with a 5 m and a 10 m grid (about 2 m; crowns hide their trunks), the trees in them placed by chance.
import { surface, padY, onLine, inPoly, groundY, caveAt } from './field.js';
import { inTunnel } from './light-tunnel.js';
import { WALK, POOL, BASIN, MAST, EYE, BRIDGE, KIOSK, GATE } from './site.js';
import { RING, CLEARING } from './west-plan.js';
// [name, outline, metres between trunks, smallest and largest size, 1 where it stands on the rock]
export const WOOD = [
  ['notch', [[-53, -34], [-49, -37.4], [-44.5, -36], [-41, -30.6], [-37, -24.6], [-34, -22.4], [-27, -22.6], [-27, -19.6], [-30, -15.6], [-29.4, -11], [-31.8, -7], [-31.4, 2], [-36, 3], [-39, -5], [-41, -9], [-52, -9], [-53, -14], [-57, -18], [-62, -21.6], [-60, -24.4], [-54, -24.6], [-51, -28]], 3, 0.95, 1.5, 1],
  ['court', [[-29, 2], [-20, 0], [-2, -1], [1, 2], [0, 8], [-8, 15.4], [-16, 19.6], [-22, 18], [-27.6, 13.4], [-30.6, 8]], 4.6, 1.2, 1.7],
  ['walk', [[-39, 19], [-32, 17.6], [-24, 19], [-16.6, 23], [-20, 31], [-26, 31.4], [-30.6, 38], [-32, 46], [-38.6, 59], [-44, 63.6], [-43, 52], [-37, 43], [-33, 36], [-37, 33]], 4.6, 1.15, 1.65],
  ['pool', [[-80, 0], [-66, 0], [-58, 6], [-54, 11], [-53, 17], [-60, 19], [-67, 24], [-72, 30], [-73, 40], [-79, 47], [-88, 50], [-100, 42], [-104, 20], [-100, 1]], 5, 1.25, 1.85],
  ['south', [[-78, 51], [-68, 49], [-62, 55], [-50, 55.4], [-45, 60], [-50, 65], [-64, 70], [-76, 66], [-82, 58]], 4.8, 1.2, 1.7],
  ['west', [[-130, -8], [-104, -8], [-103, 20], [-99, 44], [-88, 52], [-122, 69], [-126, 50], [-128, 30]], 5.2, 1.2, 1.9],
  ['tunnel', [[-140, 88], [-120, 78], [-84, 59], [-76, 68], [-88, 82], [-112, 93], [-126, 88]], 5, 1.15, 1.7],
  ['shade', [[2, 13], [13, 10.6], [15, 15], [8, 20.6], [1, 20]], 4.2, 0.9, 1.25], ['wall', [[-14, 41], [-3, 41], [8, 35], [18, 30], [24, 27], [18, 34], [6, 43], [-6, 51]], 4.4, 0.95, 1.4],
];
export function wood(rng, seen) {
  const r = rng(4107), T = [], c = {}, o = {}, all = [...seen], sx = MAST.x - EYE.x, sz = MAST.z - EYE.z, sl = Math.hypot(sx, sz);
  for (const [name, P, gap, s0, s1, rocky] of WOOD) {
    const X = P.map((p) => p[0]), Z = P.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), n = Math.round((x1 - x0) * (z1 - z0) / (gap * gap) * 16);
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), pick = r(), size = r(), turn = r() * 6.28; if (!inPoly(P, x, z) || all.some((t) => Math.hypot(t.x - x, t.z - z) < (t.wood ? gap : 2.6)) || (rocky && caveAt(x, z) !== null)) continue;   // the cheap questions first
      if (rocky) { if (Math.abs(x + 46.8) < 4.4 && z > -23) continue;   // the fall itself stays in sight from the court
        if (Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 1) continue; const y = groundY(x, z); if (Math.abs(groundY(x + 0.5, z) - y) + Math.abs(groundY(x, z + 0.5) - y) > 2.6) continue; }
      else { surface(x, z, c); if (c.rock > 0.05) continue; } if (padY(x, z) !== undefined || inTunnel(x, z) !== null) continue; onLine(WALK, x, z, o); if (Math.abs(o.d) < 5) continue;
      if (Math.hypot(x - POOL.x, z - POOL.z) < POOL.ring + 1.4 || Math.hypot(x - BRIDGE.x, z - BRIDGE.z) < 7 || Math.hypot(x - MAST.x, z - MAST.z) < 4 || Math.hypot(x - KIOSK.x, z - KIOSK.z) < 6 || Math.hypot(x - GATE.x, z - GATE.z) < 9 || Math.hypot(x - RING.x, z - RING.z) < 12 || inPoly(CLEARING, x, z)) continue;
      // nothing tall between the opening view and the mast
      const low = Math.abs(((x - EYE.x) * sz - (z - EYE.z) * sx) / sl) < 5.5 && (x - EYE.x) * sx + (z - EYE.z) * sz < sl * sl * 1.05, tall = z < 0 || x < -40;
      const k = pick < 0.52 ? 'pepper' : pick < 0.86 || low || rocky ? 'grey' : 'euca', t = { k, x, z, s: low ? 0.65 + 0.25 * size : (s0 + (s1 - s0) * size) * (k === 'euca' ? 0.62 : k === 'grey' ? 1.12 : 1) * (tall ? 1 : 0.92), y: 0, a: turn, wood: name }; T.push(t); all.push(t);
    }
  }
  return T;
}
