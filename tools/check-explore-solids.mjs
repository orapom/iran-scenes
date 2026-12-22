// Checks src/explore-solids.js (what blocks a visitor in explore mode) on made-up walls, arches and slabs, and on random
// triangles: no wall may let anyone through, no opening may be blocked by what is over it.   node tools/check-explore-solids.mjs
import { solidsOnGrid, levelOf } from '../src/explore-solids.js';
const cell = 0.125, nx = 80, nz = 80, step = 0.5, head = 2;
let bad = 0; const ok = (name, v) => { if (!v) bad++; console.log(v ? 'ok  ' : 'BAD ', name); };
function grid(ground, tris, upper) {   // ground(x, z) and the triangles in metres
  const H0 = Float32Array.from({ length: nx * nz }, (_, q) => ground((q % nx + 0.5) * cell, ((q / nx | 0) + 0.5) * cell)), H = H0.slice(), blk = new Uint8Array(nx * nz);
  const tri = solidsOnGrid({ nx, nz, cell, H0, H, blk }, { step, head, upper });
  for (const t of tris) tri(t.flatMap(([x, y, z]) => [x / cell, y, z / cell]), 0, 3, 6);
  const at = (x, z) => Math.floor(z / cell) * nx + Math.floor(x / cell);
  return { b: (x, z) => blk[at(x, z)], h: (x, z) => H[at(x, z)], H0, H, blk };
}
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];
const range = (a, b, d = cell / 2) => Array.from({ length: Math.floor((b - a) / d) + 1 }, (_, k) => a + k * d);
const flat = () => 0;

{ // a wall 10 m long and 6 m high along z = 5.03, in two large triangles
  const g = grid(flat, quad([0, 0, 5.03], [9.99, 0, 5.03], [9.99, 6, 5.03], [0, 6, 5.03]));
  ok('a wall blocks along its whole length', range(0.01, 9.9).every((x) => g.b(x, 5.03))); ok('and nowhere else', !g.b(5, 4.8) && !g.b(5, 5.3));
}
{ // one wall with an arch from x = 4 to 6, springing at 2.2 m: a fan of triangles from its top corners, as builders make it
  const z = 5.03, P = Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1 - k / 12); return [5 + Math.cos(a), 2.2 + Math.sin(a), z]; }), T = [];
  for (let k = 0; k < 12; k++) T.push([k < 6 ? [0, 6, z] : [9.99, 6, z], P[k], P[k + 1]]);
  T.push([[0, 6, z], P[6], [9.99, 6, z]], [[0, 6, z], [0, 0, z], P[0]], [[0, 0, z], [4, 0, z], P[0]], [[9.99, 6, z], P[12], [9.99, 0, z]], [[9.99, 0, z], P[12], [6, 0, z]]);
  const g = grid(flat, T);
  ok('an arch in a one-piece wall is open', range(4.2, 5.8).every((x) => !g.b(x, z))); ok('its jambs block', range(0.01, 3.95).every((x) => g.b(x, z)) && range(6.05, 9.9).every((x) => g.b(x, z)));
}
{ // a stair of 0.18 m risers up to 3 m along x, and a slab at 3 m running past it, over half of it
  const st = (x) => Math.min(3, Math.floor(x / 0.3) * 0.18), g = grid((x) => st(x), quad([0, 3, 4], [9.99, 3, 4], [9.99, 3, 6], [0, 3, 6]));
  ok('a slab past a stair leaves its low steps free', !g.b(0.5, 5) && !g.b(1, 5)); ok('and blocks where it is at the body', g.b(3, 5) && g.b(4, 5)); ok('and not where it is the floor', !g.b(7, 5));
}
{ // a plinth 0.3 m high; the same on an upper floor beyond its edge
  const T = quad([2, 0.3, 2], [4, 0.3, 2], [4, 0.3, 4], [2, 0.3, 4]), g = grid(flat, T), u = grid((x) => (x < 3 ? 0 : NaN), T, true);
  ok('a low slab raises the ground', !g.b(3, 3) && Math.abs(g.h(3, 3) - 0.3) < 1e-6); ok('an upper floor gets no ground where it has none', u.h(3.5, 3) !== u.h(3.5, 3) && !u.b(3.5, 3) && Math.abs(u.h(2.5, 3) - 0.3) < 1e-6);
}
{ // a LOD: the same level whatever is drawn; an empty one or one left out of collisions is passed over
  const mesh = (n, o = {}) => ({ isMesh: true, visible: true, userData: o, children: [], geometry: { attributes: { position: { count: n } } } }), group = (visible, ...children) => ({ visible, userData: {}, children });
  const lod = (...L) => ({ isLOD: true, levels: L.map((object) => ({ object })) }), A = (v) => group(v, mesh(9)), empty = group(true);
  for (const drawn of [0, 1]) { const a = A(drawn === 0), b = A(drawn === 1); ok(`a LOD counts by its first level (level ${drawn} drawn)`, levelOf(lod(a, b)) === a); ok('an empty level is passed over', levelOf(lod(empty, b)) === b); }
  const n = group(true, mesh(9, { noCollide: true })), b = A(false); ok('so is one left out of collisions, but not as ground', levelOf(lod(n, b)) === b && levelOf(lod(n, b), undefined, true) === n); ok('none: null', levelOf(lod(n)) === null);
}
{ // random triangles over a rough ground: any point of one inside the body's band has its cell blocked, and a blocked
  // cell has the triangle in (or, for flat ones, within a hand of) its band
  let s = 7, leak = 0, over = 0, n = 0; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 4000; k++) {
    const big = k % 2 ? 8 : 0.6, o = [r() * 9, r() * 5 - 1, r() * 9], t = Array.from({ length: 3 }, () => [o[0] + (r() - 0.5) * big, o[1] + (r() - 0.5) * (k % 3 ? 4 : 0.3), o[2] + (r() - 0.5) * big]);
    const hs = (x, z) => Math.sin(x) * 0.6 + Math.cos(z * 1.3) * 0.5, g = grid(hs, [t]), hit = new Set();
    for (let a = 0; a <= 60; a++) for (let b = 0; a + b <= 60; b++) {
      const u = a / 60, v = b / 60, w = 1 - u - v, [x, y, z] = [0, 1, 2].map((i) => t[0][i] * u + t[1][i] * v + t[2][i] * w), i = Math.floor(x / cell), j = Math.floor(z / cell);
      if (i < 0 || j < 0 || i >= nx || j >= nz) continue; const q = j * nx + i, f = g.H0[q]; n++;
      if (y > f + step + 0.001 && y < f + head - 0.001 && !g.blk[q]) leak++;
      if (y > f + step - 0.13 && y < f + head + 0.13) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) hit.add(q + dj * nx + di);
    }
    if (big < 1) for (let q = 0; q < nx * nz; q++) if (g.blk[q] && !hit.has(q)) over++;
  }
  ok(`no point of ${n} on random triangles gets through (${leak})`, leak === 0); ok(`no cell blocked away from its triangle (${over})`, over === 0);
}
console.log(bad ? `${bad} failed` : 'all well'); process.exit(bad ? 1 : 0);
