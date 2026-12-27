// The valley between the last relief and Shapur Cave: one ground out of two. W of the seam the city's rings of land, E of it the cave's 30 m sheet, and
// between them a strip that starts as the one and ends as the other (seam.js). The same function gives the height to the eye and to the feet: what is drawn is
// what one walks on. Also here: what stops a walker in the valley, and the road up from the gorge (road.js). Built once both sides are there.
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { groundY } from '../site.js';
import { DEM } from '../../shapur-cave/dem.js';
import { height as caveLand } from '../../shapur-cave/land.js';
import { PATH, RIVER } from '../../shapur-cave/osm.js';
import { E0, S0, UP, toCave } from './frame.js';
import { EAST, SEAM } from './seam.js';
import { steps as roadSteps, BUMP, WAYS } from './road.js';
import { steps as partSteps } from '../valley/index.js';
import { VALLEY } from './bounds.js';
export const meta = {
  id: 'bishapur/valley-ground', name: { fa: 'زمین دره میان تنگ چوگان و غار شاپور', en: 'Valley ground between Tang-e Chogan and Shapur Cave' }, kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 5100, d: 6960, h: 1100 }, sources: ['places/bishapur/NOTES.md#one-world-with-shapur-cave', 'SRTM 1 arc-second', 'OpenStreetMap (ODbL)'], budget: { tris: 150000 },
};
const { d: D, n: N } = DEM, X0 = E0 + DEM.x0, Z0 = S0 + DEM.z0, COL = Math.ceil((SEAM.to - X0) / D), XC = X0 + COL * D;      // the first column of the cave's sheet that is all its own
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
// the cave's sheet at its own nodes; towards the outer edges of what it covers it passes into the city's far land
const nodes = new Map();
function node(i, j) {
  const k = j * N + i; let y = nodes.get(k); if (y !== undefined) return y; const x = X0 + i * D, z = Z0 + j * D, w = sm(EAST[1] - 20, EAST[1] - 340, x) * sm(EAST[2] + 20, EAST[2] + 340, z) * sm(EAST[3] - 20, EAST[3] - 340, z);
  y = UP + caveLand(x - E0, z - S0) - 0.4; if (w < 1) y = mix(groundY(x, z) - 2, y, w); nodes.set(k, y); return y;
}
const tri = (a, b, c, d, u, v) => (u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v));
const sheet = (x, z) => { const u = (x - X0) / D, v = (z - Z0) / D, i = Math.floor(u), j = Math.floor(v); return tri(node(i, j), node(i + 1, j), node(i, j + 1), node(i + 1, j + 1), u - i, v - j); };
// the strip: every 10 m, on the city's own nodes, its last column on the cave's
const XS = []; for (let x = SEAM.from; x <= SEAM.to; x += 10) XS.push(x); XS.push(XC);
const knots = new Map();
function knot(x, z) { const k = x * 100003 + z; let y = knots.get(k); if (y === undefined) { if (x >= XC) y = sheet(XC, z); else { const c = groundY(x, z) - 0.3, w = sm(SEAM.cut, SEAM.to, x); y = w > 0 ? mix(c, sheet2(x, z), w) : c; } knots.set(k, y); } return y; }
const sheet2 = (x, z) => UP + caveLand(x - E0, z - S0) - 0.4;
function strip(x, z) { let i = Math.min(XS.length - 2, Math.max(0, Math.floor((x - XS[0]) / 10))); const a = XS[i], b = XS[i + 1], j = Math.floor(z / 10) * 10; return tri(knot(a, j), knot(b, j), knot(a, j + 10), knot(b, j + 10), (x - a) / (b - a), (z - j) / 10); }
// the city's ring of land there, as it is drawn (10 m triangles, 0.3 m down)
const ring = (x, z) => { const i = Math.floor(x / 10) * 10, j = Math.floor(z / 10) * 10; return tri(knot(i, j), knot(i + 10, j), knot(i, j + 10), knot(i + 10, j + 10), (x - i) / 10, (z - j) / 10); };
export const bare = (x, z) => (x >= XC ? sheet(x, z) : x >= SEAM.from ? strip(x, z) : ring(x, z));

const near = (P, x, z, r) => { let b = r; for (let i = 1; i < P.length; i++) { const [p, q] = P[i - 1], u = P[i][0] - p, v = P[i][1] - q; if (x < Math.min(p, p + u) - b || x > Math.max(p, p + u) + b || z < Math.min(q, q + v) - b || z > Math.max(q, q + v) + b) continue; const t = Math.min(1, Math.max(0, ((x - p) * u + (z - q) * v) / (u * u + v * v || 1))), d = Math.hypot(x - p - t * u, z - q - t * v); if (d < b) b = d; } return b; };
const W = (P) => P.map(([e, s]) => [e + E0, s + S0]), STREAM = W(RIVER).filter(([x]) => x > 1880), CLIMB = W(PATH);

// near the cave its own slope, elsewhere the sheets
const ground = (cave) => (x, z) => { const [a, b] = toCave(x, z), q = cave.slopeY(a, b); return q == null ? bare(x, z) : q + UP; };
// what stands in the valley (../valley/): from the cave's address it comes before the city's side does
export function parts({ whole, cave, far }) { return partSteps({ whole, cave, far, land: ground(cave) }); }

export function* join({ ctx, city, cave, root, made, far }) {
  const G = new Group(), whole = ctx.era === 'complete'; G.name = 'valley'; const { mesh, mat } = cave.land;
  // ---- the cave's sheet without what the city's land and the strip cover
  const g = mesh.geometry, P = g.attributes.position, I = [], used = (i) => X0 + i * D; let t = performance.now(); const rest = () => performance.now() - t > 6;
  { const all = g.index.array; for (let k = 0; k < all.length; k += 6) { const a = all[k], i = a % N, j = (a - i) / N; if (i >= COL && used(i + 1) <= EAST[1] + D && Z0 + j * D >= EAST[2] - 1 && Z0 + (j + 1) * D <= EAST[3] + 1) for (let q = 0; q < 6; q++) I.push(all[k + q]); } }
  for (let j = 0; j < N; j++) { for (let i = COL; i < N; i++) { const x = X0 + i * D, z = Z0 + j * D; if (x > EAST[1] - 341 || z < EAST[2] + 341 || z > EAST[3] - 341) P.setY(j * N + i, node(i, j) - UP); } if (rest()) { yield; t = performance.now(); } }
  P.needsUpdate = true; g.setIndex(new BufferAttribute(new Uint32Array(I), 1)); yield;
  // ---- the strip
  { const nx = XS.length, nz = (EAST[3] - EAST[2]) / 10 + 1, V = new Float32Array(nx * nz * 3), U = new Float32Array(nx * nz * 2), A = new Float32Array(nx * nz), J = [], S = D * (N - 1);
    for (let j = 0; j < nz; j++) { const z = EAST[2] + j * 10; XS.forEach((x, i) => { const k = j * nx + i, [a, b] = toCave(x, z); V.set([a, knot(x, z) - UP + (x <= SEAM.cut ? 0.06 : 0) + (z < -2700 && x < SEAM.cut + 40 ? 3 : 0), b], k * 3); U.set([(x - X0) / S, 1 - (z - Z0) / S], k * 2); A[k] = sm(SEAM.from, SEAM.cut - 10, x); if (i && j) J.push(k - nx - 1, k - 1, k - nx, k - nx, k - 1, k); }); if (rest()) { yield; t = performance.now(); } }
    const h = new BufferGeometry(); h.setAttribute('position', new BufferAttribute(V, 3)); h.setAttribute('uv', new BufferAttribute(U, 2)); h.setAttribute('aW', new BufferAttribute(A, 1)); h.setIndex(J); h.computeVertexNormals();
    const m = mat[0].clone(); m.onBeforeCompile = mat[0].onBeforeCompile; m.defines = { ...m.defines, SEAM: 1 }; m.customProgramCacheKey = () => 'cave-land-seam'; const s = new Mesh(h, m); s.name = 'seam'; cave.cave.add(s); yield; }
  // ---- the ground under foot: near the cave its own slope, elsewhere the sheets; the road and its bridge on top
  const land = ground(cave), V = made || (yield* parts({ whole, cave, far })), H = new Map(), put = (x, z, r, q) => { const n = Math.ceil(r / 16) + 1, i = Math.floor(x / 16), j = Math.floor(z / 16); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const k = (i + a) + ',' + (j + b); (H.get(k) ?? H.set(k, []).get(k)).push(q); } };
  for (const [x, z, w, d, a] of V.blocks) put(x, z, Math.hypot(w, d) / 2, [x, z, Math.cos(a), Math.sin(a), w / 2 + 0.25, d / 2 + 0.25]);
  for (const [[a, , b], [u, , v]] of V.walls) { const l = Math.hypot(u - a, v - b); put((a + u) / 2, (b + v) / 2, l / 2, [(a + u) / 2, (b + v) / 2, (u - a) / l, (v - b) / l, l / 2 + 0.2, 0.32]); }
  const height = (x, z) => { const y = land(x, z), r = whole ? 99 : near(WAYS.road, x, z, 5); return r < 5 ? y + 0.1 * sm(3.6, 3.1, r) + BUMP(x, z) * sm(4.6, 3.9, r) : y; };
  const blocked = (x, z) => {
    if (V.band(x, z)) return true; for (const [p, q, c, e, w, d] of H.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)) || []) { const u = (x - p) * c + (z - q) * e, v = -(x - p) * e + (z - q) * c; if (Math.abs(u) < w && Math.abs(v) < d) return true; }
    if (near(STREAM, x, z, 4.2) < 4.2) return whole ? Math.hypot(x - 4840, z + 1755) > 14 : near(WAYS.road, x, z, 4.4) >= 4.4;   // too deep to wade (270: a ford where the bridge is now)
    if (Math.hypot(land(x + 1.5, z) - land(x - 1.5, z), land(x, z + 1.5) - land(x, z - 1.5)) / 3 > 1.1) return near(CLIMB, x, z, 5) >= 5 && near(WAYS.road, x, z, 6) >= 6; return false;
  };
  yield; G.add(yield* roadSteps({ whole, land, river: STREAM, detail: city.detail })); yield;
  root.add(G); return { group: G, height, blocked, land, bounds: VALLEY, parts: V };
}
