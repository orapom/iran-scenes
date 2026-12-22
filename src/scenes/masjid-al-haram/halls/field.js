// Where the columns stand and which of them an arch joins, for each hall, from the surveyed outlines (outlines.js):
//   ring    the mataf expansion: four rows round the mataf, on the ring front's own radial bays
//   first   the first Saudi expansion's halls round it: 5.6 m between centres ("five metres between columns")
//   fahd    the King Fahd halls: 6.67 m, so that their three domes fall on every third bay
//   north   the third expansion: naves that run out from FAN between arcades (a column every 5.1 m), lintels across them
// Bay sizes and their sources: notes/halls.md. A node is [x, z, turn, scale, square pier]; an edge [x, z, turn, length, 'beam' if flat].
import { inUpper, onUp } from './upper-plan.js';
import { frames, polygon } from '../path.js';
import { OTTO, RING } from '../plan.js';
import { MAIN, NORTH, FAN, SKYLIGHTS, NORTH_DOMES, FAHD_X, FAHD_WELL, STAIRS_S, STAIRS_N, STAIRS_NORTH, PORCHES, inside, edgeDist } from './outlines.js';

const G0 = OTTO.depth + RING.gap;
const inRect = (R, x, z, m) => x > R.x0 - m && x < R.x1 + m && z > R.z0 - m && z < R.z1 + m;
const porch = (x, z) => PORCHES.some(([a, b, r]) => Math.hypot(a - x, b - z) < r);
export const FAHD = { x0: -162, z0: -34, p: 20 / 3 };
export const FIRST = { p: 5.6 };
export const NORTH_GRID = { r0: 222, dr: 10.2, da: 0.041 };
export const isFahd = (x, z) => x < FAHD_X && z > -100 && z < 93;

// a tall flight's footprint: distance along and across it
export const flightAt = ([x0, z0, x1, z1], x, z) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; return [(x - x0) * ux + (z - z0) * uz, Math.abs((x - x0) * uz - (z - z0) * ux), l]; };
const onFlight = (x, z, m) => STAIRS_NORTH.some((f) => { const [a, b, l] = flightAt(f, x, z); return a > -m - 2 && a < l + m + 2 && b < 2.2 + m; });
export const skyFrame = ([x, z]) => { const a = Math.atan2(x - FAN.x, FAN.z - z); return { x, z, a, w: 18, d: 27 }; };   // turned to the fan's radius
export function skyRect(s, m = 0) { const f = skyFrame(s), c = Math.cos(f.a), n = Math.sin(f.a), hw = f.w / 2 + m, hd = f.d / 2 + m; return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => [f.x + u * c - v * n, f.z + u * n + v * c]); }
const inSky = (x, z, m) => SKYLIGHTS.some((s) => inside(skyRect(s, m), x, z));
const inDome = (x, z, m) => NORTH_DOMES.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + m);

export function fields() {
  const main = (x, z, m) => inside(MAIN, x, z) && edgeDist(MAIN, x, z) > m && !porch(x, z);
  const out = {};
  // a straight grid: arches along both axes
  const square = (ok, x0, z0, p, scale, pier) => {
    const N = [], E = [], M = new Map();
    for (let i = -60; i < 60; i++) for (let j = -60; j < 60; j++) { const x = x0 + i * p, z = z0 + j * p; if (!ok(x, z)) continue; const n = [x, z, 0, scale, pier(i, j)]; N.push(n); M.set(i + ',' + j, n); }
    for (const k of M.keys()) { const [i, j] = k.split(',').map(Number), n = M.get(k); if (M.has(`${i + 1},${j}`)) E.push([n[0] + p / 2, n[1], 0, p]); if (M.has(`${i},${j + 1}`)) E.push([n[0], n[1] + p / 2, Math.PI / 2, p]); }
    return { N, E };
  };
  // the ring
  {
    const F = frames(G0, RING.bay), n = F.length, N = [], E = [], rows = [8.6, 16.6, 24.6, 32.4].map((d) => F.map((f) => { const x = f.x - f.tx * RING.bay / 2 + f.nx * d, z = f.z - f.tz * RING.bay / 2 + f.nz * d; return main(x, z, 2) ? [x, z, f.ry, 1.05, false] : null; }));
    rows.forEach((R, k) => R.forEach((a, i) => {
      if (!a) return; N.push(a);
      for (const b of [R[(i + 1) % n], rows[k + 1]?.[i]]) if (b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 17) E.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), l]); }
    }));
    out.ring = { N, E, style: 'fahd' };
  }
  const beyond = polygon(G0 + RING.depth + 2);
  out.first = { ...square((x, z) => main(x, z, 2.2) && !inside(beyond, x, z) && !(x < FAHD_X + 2 && z > -101 && z < 94), 0, 0, FIRST.p, 0.78, (i, j) => (i + j) % 4 === 0), style: 'first' };
  const W = { x0: FAHD_WELL[0][0], x1: FAHD_WELL[1][0], z0: FAHD_WELL[0][1], z1: FAHD_WELL[2][1] };
  // the well is 18 m wide, not a whole number of bays: the grid west of it starts again from its west side
  {
    const P = FAHD.p, ok = (x, z) => z > -100 && z < 93 && main(x, z, 2) && !inRect(STAIRS_S, x, z, 1.2) && !inRect(STAIRS_N, x, z, 1.2);
    const east = square((x, z) => x > W.x1 - 0.1 && x < FAHD_X - 1 && ok(x, z), W.x1, FAHD.z0, P, 1, (i, j) => i % 3 === 0 && ((j % 3) + 3) % 3 === 0);
    const west = square((x, z) => x < W.x0 + 0.1 && ok(x, z), W.x0, FAHD.z0, P, 1, (i, j) => i % 3 === 0 && ((j % 3) + 3) % 3 === 0);
    // north and south of the well the two middle rows
    const mid = { N: [], E: [] };
    for (let j = -12; j < 22; j++) { const z = FAHD.z0 + j * P; if (z > W.z0 - 0.1 && z < W.z1 + 0.1 && !(Math.abs(z - W.z0) < 0.1 || Math.abs(z - W.z1) < 0.1)) continue; if (!ok(-171, z)) continue;
      const row = [-180, -174, -168, -162]; mid.N.push([-174, z, 0, 1, false], [-168, z, 0, 1, false]); for (let k = 0; k < 3; k++) mid.E.push([(row[k] + row[k + 1]) / 2, z, 0, 6]);
      if (ok(-171, z + P) && !(z + P > W.z0 + 0.1 && z + P < W.z1 + 0.1)) mid.E.push([-174, z + P / 2, Math.PI / 2, P], [-168, z + P / 2, Math.PI / 2, P]); }
    out.fahd = { N: [...east.N, ...west.N, ...mid.N], E: [...east.E, ...west.E, ...mid.E], style: 'fahd' };
  }
  // the third expansion: rows of columns on arcs
  {
    const { r0, dr, da } = NORTH_GRID, N = [], E = [], M = new Map();
    for (let k = 0; k < 19; k++) for (let i = -19; i <= 19; i++) {
      const a = (i + 0.5) * da, r = r0 + k * dr, x = FAN.x + Math.sin(a) * r, z = FAN.z - Math.cos(a) * r;
      if (!inside(NORTH, x, z) || edgeDist(NORTH, x, z) < 2.6 || porch(x, z) || inSky(x, z, 1) || inDome(x, z, 1.2) || onFlight(x, z, 1)) continue;
      const n = [x, z, -a, 1.1, (i + 60) % 6 === 0 && k % 3 === 0]; N.push(n); M.set(k + ',' + i, n);
    }
    for (const [q, a] of M) { const [k, i] = q.split(',').map(Number); for (const [b, nave] of [[M.get(`${k},${i + 1}`), true], [M.get(`${k + 1},${i}`), false]]) if (b) { const dx = b[0] - a[0], dz = b[1] - a[1]; const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (!inSky(mx, mz, 0) && !inDome(mx, mz, 0) && !onFlight(mx, mz, 0)) {
        const ry = Math.atan2(-dz, dx), l = Math.hypot(dx, dz); if (nave) { E.push([mx, mz, ry, l, 'beam']); continue; }   // a flat lintel across the nave
        N.push([mx, mz, a[2], 1.1, false]); for (const q of [0.25, 0.75]) E.push([a[0] + dx * q, a[1] + dz * q, ry, l / 2]);   // two arches with a column between them along it
      } } }
    out.north = { N, E, style: 'north' };
  }
  return out;
}

// is (x, z) indoors ('' if not), and which hall
export function hallAt(x, z) {
  if (inside(NORTH, x, z)) return 'north';
  if (!inside(MAIN, x, z) || inside(polygon(G0 - 0.5), x, z)) return '';
  return isFahd(x, z) ? 'fahd' : inside(polygon(G0 + RING.depth), x, z) ? 'ring' : 'first';
}
// may something stand on the floor here (storey 0 ground, 1 first)? clear of the walls, wells, stairs and porches
export function floorFree(x, z, storey) {
  const h = hallAt(x, z); if (!h) return false;
  const P = h === 'north' ? NORTH : MAIN; if (edgeDist(P, x, z) < 3.5 || porch(x, z)) return false;
  if (inRect(STAIRS_S, x, z, 1.5) || (storey && inRect(STAIRS_N, x, z, 1.5)) || onFlight(x, z, 1.5)) return false;
  if (storey && onUp(x, z, 1.5)) return false;
  if (storey === 2 && !inUpper(x, z, 3.5)) return false;
  if (storey && (inside(FAHD_WELL, x, z) || inSky(x, z, 1) || inDome(x, z, 1))) return false;
  return true;
}
