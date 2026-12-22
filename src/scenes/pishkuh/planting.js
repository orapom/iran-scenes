// What grows in the park and where: every tree stands where the imagery shows one (data.js TREES), as an Eldar pine,
// an Arizona cypress, an ash or a young broadleaf by its size and place; the water garden's locusts and clipped
// conifers, the juniper beds beside its steps, the bank below the memorial and the wild scrub of the slope as the
// photographs show them (places/pishkuh/NOTES.md, "Planting"). Gives lists for trees.js.
import { treeList, groundClass, curve } from './grid.js';
import { ROADS, TERRACE, SQUARE, PROMENADE, LOT, SANDLOT, GRAVEL, KIOSK, PAVILION, ISLAND, GARDEN, POOL, LOOKOUT, axis, toAxis, gardenAt, inPoly, polyDist, offset, segDist } from './site.js';
import { groundY, PARK } from './relief.js';
import { HALLS } from './halls.js';
import { rng } from '../../tex.js';

const T = { pine: [0.165, 0.205, 0.095], cypress: [0.165, 0.21, 0.12], ash: [0.235, 0.285, 0.105], locust: [0.27, 0.32, 0.125], ball: [0.14, 0.205, 0.085], juniper: [0.18, 0.225, 0.105], bush: [0.21, 0.225, 0.13], dry: [0.27, 0.24, 0.15], redbud: [0.2, 0.08, 0.09] };
export function onRoad(x, z, m) { for (const rd of ROADS) for (let i = 0; i < rd.pts.length - 1; i++) if (segDist(x, z, rd.pts[i], rd.pts[i + 1]) < rd.w / 2 + m) return true; return false; }
export function planting() {
  const r = rng(303), R = (a, b) => a + r() * (b - a), trees = [], shrubs = [], gy = (x, z) => groundY(x, z) - curve(x, z);
  const put = (kind, x, z, h, o = {}) => { const near = Math.hypot(x - LOOKOUT[0], z - LOOKOUT[1]); if (near < 82 && z < 55) { if (near < 42 && h > 1.2 && x > 80) return; h = Math.min(h, 2.6); } const c = T[o.tint || kind] || T.ash, k = R(0.86, 1.14); (o.shrub ? shrubs : trees).push({ kind, x, y: gy(x, z) - 0.05, z, h, wk: o.wk, tint: [c[0] * k * R(0.94, 1.08), c[1] * k, c[2] * k * R(0.9, 1.1)], nk: o.nk ?? (near < 130 ? 0.7 : near < 330 ? 0.46 : near < 560 ? 0.27 : 0.14) }); };
  const halls = HALLS.map((h) => h.q);
  const free = (x, z, m = 0.6) => { const [u, v] = toAxis(x, z); if (u > -40 && u < 145 && Math.abs(v) < 11.4) return false; if (polyDist(x, z, TERRACE) < 0.6 || onRoad(x, z, m)) return false; for (const p of [SQUARE, PROMENADE, LOT, SANDLOT, GRAVEL]) if (inPoly(x, z, p)) return false; for (const p of halls) if (inPoly(x, z, p)) return false; if (Math.hypot(x - PAVILION[0], z - PAVILION[1]) < 7.5 || Math.hypot(x - POOL.c[0], z - POOL.c[1]) < 7) return false; const dx = x - LOOKOUT[0], dz = z - LOOKOUT[1], gu = dx * GARDEN.a[0] + dz * GARDEN.a[1], gv = dx * GARDEN.r[0] + dz * GARDEN.r[1]; return !(gu > -7 && gu < 27 && Math.abs(gv) < 9.6); };
  for (const [x, z, w] of treeList()) {
    if ((x < 60 && z > -20) || (x < 300 && z > 75) || z > 200) continue;                    // the dark rock's shadows, not trees
    if (!free(x, z)) continue;
    const q = r(), g = groundClass(x, z), avenue = onRoad(x, z, 6);
    if (w > 4.2) { const k = avenue ? (q < 0.55 ? 'ash' : 'pine') : q < 0.7 ? 'pine' : q < 0.82 ? 'cypress' : 'ash'; put(k, x, z, k === 'pine' ? w * R(1.15, 1.5) : k === 'cypress' ? w * R(1.3, 1.7) : w * R(1.05, 1.35)); }
    else if (w > 2.6) { const k = q < 0.5 ? 'pine' : q < 0.72 ? 'cypress' : 'ash'; put(k, x, z, w * R(1.15, 1.6)); }
    else put(q < 0.35 ? 'pine' : q < 0.6 ? 'juniper' : 'ash', x, z, w * R(1.0, 1.4), { nk: 0.14 });
    if (g !== 0 && w > 3.4 && r() < 0.35) { const a = R(0, 6.3), X = x + Math.cos(a) * w * 0.8, Z = z + Math.sin(a) * w * 0.8; if (free(X, Z)) put(r() < 0.5 ? 'pine' : 'ash', X, Z, w * R(0.8, 1.1)); }
  }
  // the locusts and clipped conifers of the plaza
  for (const [u, v, h] of [[-1, -7.6, 6.2], [9.5, 9.2, 6.8], [22, -8.0, 7], [31, 8.1, 7.4], [37, -8.1, 6.8], [46, 8.1, 6.6], [52, -8.0, 6.4]]) put('locust', ...axis(u, v), h, { nk: 0.75 });
  for (const [u, v, h] of [[-6.5, -3.0, 1.3], [-6, 4.3, 1.5], [-5, -9.0, 1.5], [1, -5.7, 2.9], [5.8, -2.7, 2.7], [6.4, 2.5, 2.2], [7, 4.3, 2.0], [8, -5.8, 1.9], [-2, 9.1, 2.0], [16, -9.0, 1.8], [18, 9.0, 1.9], [27, -9.0, 1.8], [35, 9.1, 1.8], [40, -9.1, 1.7], [55, 7.5, 1.8], [59, -5.4, 1.9], [60, 5.4, 1.9], [66, -3.7, 2.6], [66, 3.7, 2.8], [73, -4.1, 2.4], [74, 4.1, 2.4], [81, -3.3, 2.2], [81, 3.8, 2.3]]) put('ball', ...axis(u, v), h, { nk: 0.8 });
  for (const [u, v] of [[63, 7.6], [70, -7.4], [78, 7.6], [84, -8]]) put('cypress', ...axis(u, v), R(2.6, 3.4), { nk: 0.6 });
  // the hedge and shrubs on the plaza's bank toward the main road
  for (let u = -6; u < 84; u += 1.5) { put('bush', ...axis(u, 11.5 + R(-0.2, 0.3)), R(1.3, 2.4), { nk: 0.5, tint: 'ash' }); if (r() < 0.4) put('bush', ...axis(u, 13.6), R(0.6, 1.1), { nk: 0.4, tint: 'ash' }); }
  // the conifer beds beside the stone tiers
  for (const [P, n] of [[[[86, -32], [109, -13], [99, -3], [84, -14]], 46], [[[104, -2], [113, -9], [121, 0], [122, 11], [115, 17], [106, 9]], 38]]) { let k = 0; for (let t = 0; t < 900 && k < n; t++) { const x = R(82, 124), z = R(-34, 20); if (!inPoly(x, z, P) || Math.abs(toAxis(x, z)[1]) < 9.6 || onRoad(x, z, 0.8)) continue; put(r() < 0.85 ? 'cypress' : 'pine', x, z, R(1.8, 3.4), { nk: 0.7, wk: 1.25 }); k++; } }
  // the bank below the memorial's wall, and the belt of trees round its hedge on the north and west
  const B = offset(TERRACE, 1.8); for (const [x, z] of B) { if (x > 353 || (z < -156 && x > 335)) continue; if (z < -140 ? r() < 0.75 : r() < 0.35) put(z < -140 ? (r() < 0.55 ? 'pine' : 'ash') : 'juniper', x + R(-0.6, 0.6), z + R(-0.6, 0.6), z < -140 ? R(3.2, 6) : R(1.1, 2.1), { nk: 0.5 }); }
  for (const [x, z] of offset(TERRACE, 7.4, 2)) if (z > -146 && x < 350 && r() < 0.62) put('juniper', x, z, R(0.9, 1.6), { nk: 0.5 });
  for (const [x, z] of offset(TERRACE, 5)) if (z > -146 && x < 350 && r() < 0.2) put('bush', x, z, R(0.6, 1.2), { nk: 0.4, tint: 'dry' });
  for (const [x, z] of offset(TERRACE, 5.5, 3)) if (z < -136 && x < 332) put(r() < 0.6 ? 'pine' : 'ash', x + R(-1, 1), z + R(-1, 1), R(3.5, 6.5));
  put('ash', 332, -128.5, 3.2, { nk: 0.8 }); for (const [x, z] of [[262, -127], [269, -126], [271, -133], [263, -135]]) put('juniper', x, z, R(0.8, 1.3), { nk: 0.6 });
  // the red shrubs by the shell pool, saplings along its path
  for (let k = 0; k < 9; k++) put('bush', 47 + R(-3, 3), -4.5 + R(-1.2, 1.2), R(1.2, 1.9), { nk: 0.9, tint: 'redbud' }); for (const [x, z] of [[58.6, -3], [63, 2.4], [67.5, 5]]) put('ash', x, z, R(3, 4), { nk: 0.8 });
  // the broad thicket below the main road, on the east slope (the foreground of the classic photographs)
  for (let k = 0; k < 330; k++) { const x = R(196, 300), z = R(-96, -26); if (!free(x, z, 1.5) || (z < -88 && r() < 0.5)) continue; const e = Math.abs((x - 200) * 0.55 + (z + 48)) < 26 || groundClass(x, z) === 4 || groundClass(x, z) === 2; if (!e && r() < 0.8) continue; put(r() < 0.8 ? 'ash' : 'bush', x, z, R(1.8, 4.2), { nk: 0.34, tint: r() < 0.35 ? 'dry' : 'ash' }); }
  // wormwood and thorn cushions over the open slopes, thicker on the green ground
  for (let k = 0; k < 9000; k++) { const x = R(PARK.x0, PARK.x1), z = R(PARK.z0, PARK.z1), g = groundClass(x, z), d = Math.hypot(x - LOOKOUT[0], z - LOOKOUT[1]); if (r() > (g === 4 ? 0.9 : g === 1 ? 0.6 : 0.36) || (d > 260 && r() < 0.55) || !free(x, z, 1)) continue; put('bush', x, z, R(0.4, 1.15), { shrub: 1, nk: d < 90 ? 0.26 : 0.1, tint: r() < 0.6 ? 'bush' : 'dry' }); }
  return { trees, shrubs };
}
