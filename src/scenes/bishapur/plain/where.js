// Where grass and stones of the field may stand (meadow.js), and the height of the ground there as it is drawn: not on the digs, the paths, the floors and
// turf of the palace, the river's bank and Tang-e Chogan, which have their own.
import { CAM, demAt, groundY, mountainMask } from '../site.js';
import { digDist, digNorth } from '../dig.js';
import { taken } from '../neighbours/plan.js';
import { patchAt, westGrass } from '../west/plan.js';
import { across } from '../bank/course.js';
import { weight } from '../gorge/plan.js';
import { pathDist } from '../landscape.js';

export function grows({ NR }) {
  const node = new Map(), N = (i, j) => { const k = i * 1000 + j; let v = node.get(k); if (v === undefined) node.set(k, v = groundY(i * 10, j * 10) - 0.3); return v; };
  const y = (x, z) => { if (x < -250 && z > 205 && patchAt(x, z) >= 0) return groundY(x, z); if (x > NR[0] + 1 && x < NR[1] - 1 && z > NR[2] + 1 && z < NR[3] - 1) return groundY(x, z); if (x > 430 && x < 650 && z > -240 && z < -100) return groundY(x, z); const i = Math.floor(x / 10), j = Math.floor(z / 10), u = x / 10 - i, w = z / 10 - j; return u + w < 1 ? N(i, j) * (1 - u - w) + N(i + 1, j) * u + N(i, j + 1) * w : N(i + 1, j + 1) * (u + w - 1) + N(i, j + 1) * (1 - u) + N(i + 1, j) * (1 - w); };
  const free = (x, z) => {
    if (x > 440 && x < 640 && z > -238 && z < -104) return 0;
    const d0 = Math.hypot(x, z); if (d0 < 60 && digDist(x, z) < 0.6) return 0;
    { const dx = x - CAM.x, dz = z - CAM.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz) * 57.3; if (d < 100 && a > 38 && a < 126) return 0; }   // (before the set view the field is planted by landscape.js)
    if (pathDist(x, z) < 1.2 || across(x, z) || weight(x, z) > 0 || taken(x, z, 0.3) || digNorth(x, z) > 0.2 || (x < -250 && !westGrass(x, z, false))) return 0;
    return 1 - 0.8 * mountainMask(demAt(x, z));
  };
  return { free, y };
}
