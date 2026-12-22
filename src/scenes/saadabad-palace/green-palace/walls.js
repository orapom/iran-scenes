// The Green Palace's walls: the dado of green marble with its basement windows, over it the veined Khamseh stone on every side with the openings of windows, portal and
// great garden window, engaged columns at the corners, the carved band under the eave (green-palace-012, 019, 021, 118, 142, 162, 165). The arcades are loggia.js.
import { whole } from '../slices.js';
import { Soup } from '../white-palace/geo.js';
import { materials } from './stone.js';
import { placed, OUTLINE, BAY_NE, HX, HL, XB, XG, ZE, ZB, ZG, ZGB, ZS, FOOT, DADO, TOP, FRIEZE, WIN, BAY_WIN, WING_WIN, SIDE_WIN, LOW, SIDE_LOW, GARDEN_LOW, PORTAL as P, GREAT } from './plan.js';
import { FACE, bayFaces, flatHead, shift, arched } from './kit.js';

export const meta = {
  id: 'saadabad-palace/green-palace-walls', name: { fa: 'دیوارهای کاخ سبز', en: 'Green Palace: walls' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 31.6, d: 24.2, h: 9.6 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace', 'places/saadabad-palace/refs/green-palace (012, 019, 021, 118, 142, 162, 165)'], budget: { tris: 40000 },
};
export const DEEP = 0.34;
const pair = (L) => L.flatMap((c) => [c, -c]);
export function* steps() {
  const M = materials(), g = placed('green-palace-walls'), d = new Soup(), w = new Soup(), t = new Soup(), H2 = TOP + 0.36;
  const rect = (c, W, v0, v1, u) => ({ u0: u(c) - W / 2, u1: u(c) + W / 2, v0, v1, reveal: DEEP });
  // the dado: each side from its left end A to its right end B (seen from outside), `u` turning a place along the front into metres from A
  const DAD = [[[-XB, ZB], [XB, ZB], pair([BAY_WIN]), (c) => c + XB, 0], [[XB, ZE], [HX, ZE], WING_WIN, (c) => c - XB, 0], [[-HX, ZE], [-XB, ZE], WING_WIN.map((c) => -c), (c) => c + HX, 0], [[XB, ZB], [XB, ZE], [], null, 0], [[-XB, ZE], [-XB, ZB], [], null, 0],
    [[HX, ZE], [HX, ZS], SIDE_LOW.filter((z) => z > ZS), (z) => ZE - z, 0], [[HL, ZS], [HL, ZG], SIDE_LOW.filter((z) => z < ZS), (z) => ZS - z, 0], [[-HX, ZS], BAY_NE.p[3], [], null, 0], [BAY_NE.p[0], [-HX, ZE], [], null, 0], ...[2, 1, 0].map((i) => [BAY_NE.p[i + 1], BAY_NE.p[i], [], null, 0]), [[-HL, ZG], [-HL, ZS], SIDE_LOW.filter((z) => z < ZS), (z) => z - ZG, 0], [[HX, ZS], [HL, ZS], [], null, 0], [[-HL, ZS], [-HX, ZS], [], null, 0],
    [[HL, ZG], [XG, ZG], GARDEN_LOW, (x) => HL - x, -0.35], [[-XG, ZG], [-HL, ZG], GARDEN_LOW.map((x) => -x), (x) => -XG - x, -0.35], [[XG, ZG], [XG, ZGB], [], null, 0], [[-XG, ZGB], [-XG, ZG], [], null, 0]];
  for (const [A, B, L, u, dy] of DAD) { yield; d.wall(A, B, FOOT, DADO, [...L.map((c) => rect(c, LOW.w, LOW.v0 + dy, LOW.top, u)), ...(A[1] === ZB && B[1] === ZB ? [{ u0: XB - P.half, u1: XB + P.half, v0: FOOT, v1: DADO }] : [])]); }
  yield; d.wall([XG, ZGB], [-XG, ZGB], FOOT, DADO, [{ u0: XG - 1.2, u1: XG + 1.2, v0: -0.55, v1: 1.5, reveal: DEEP }]);
  for (const [at, c] of [...pair([BAY_WIN]).map((c) => [FACE.bay, c]), ...pair(WING_WIN).map((c) => [FACE.wing, c]), ...SIDE_LOW.flatMap((z) => (z > ZS ? [[FACE.sideR, -z]] : [[FACE.logR, -z], [FACE.logL, z]])), ...pair(GARDEN_LOW).map((c) => [FACE.garden, c])]) { yield; flatHead(d, shift(at, c), LOW.w, LOW.edge, LOW.top, DEEP); }
  yield; flatHead(d, FACE.gbay, 2.4, 1.3, 1.5, DEEP);
  // the stone walls above it
  const win = (c, u) => rect(c, WIN.w, WIN.sill, WIN.top, u);
  yield; w.wall([XB, ZE], [HX, ZE], DADO, TOP, WING_WIN.map((c) => win(c, (x) => x - XB))); yield; w.wall([-HX, ZE], [-XB, ZE], DADO, TOP, WING_WIN.map((c) => win(-c, (x) => x + HX)));
  yield; w.wall([HX, ZE], [HX, ZS], DADO, TOP, SIDE_WIN.map((c) => win(c, (z) => ZE - z))); yield; w.wall([-HX, ZS], BAY_NE.p[3], DADO, TOP); w.wall(BAY_NE.p[0], [-HX, ZE], DADO, TOP);
  // the bay on the north-east side: its three faces, each with its light
  for (const f of bayFaces()) { yield; w.wall(f.a, f.b, DADO, TOP, [{ u0: f.L / 2 - f.w / 2, u1: f.L / 2 + f.w / 2, v0: WIN.sill, v1: f.top, reveal: DEEP }]); flatHead(w, f.at, f.w, f.top - 0.12, f.top, DEEP); }
  yield; w.wall([XB, ZB], [XB, ZE], DADO, H2); yield; w.wall([-XB, ZE], [-XB, ZB], DADO, H2); yield; w.wall([HX, ZS], [HL, ZS], DADO, TOP); yield; w.wall([-HL, ZS], [-HX, ZS], DADO, TOP); yield; w.wall([XG, ZG], [XG, ZGB], DADO, H2); yield; w.wall([-XG, ZGB], [-XG, ZG], DADO, H2);
  // the entrance bay: the portal's field is cut out here and filled by portal.js
  yield; w.wall([-XB, ZB], [XB, ZB], DADO, H2, [win(BAY_WIN, (x) => x + XB), win(-BAY_WIN, (x) => x + XB), { u0: XB - P.half, u1: XB + P.half, v0: DADO, v1: P.head }]);
  for (const [at, c] of [...pair([BAY_WIN]).map((c) => [FACE.bay, c]), ...pair(WING_WIN).map((c) => [FACE.wing, c]), ...SIDE_WIN.flatMap((z) => [[FACE.sideR, -z]])]) { yield; flatHead(w, shift(at, c), WIN.w, WIN.edge, WIN.top, DEEP); }
  // the garden bay with the great window: a flattened round arch
  const a = GREAT.w / 2, head = Array.from({ length: 29 }, (_, i) => { const q = Math.PI * (1 - i / 28); return [Math.cos(q) * a, GREAT.spring + Math.sin(q) * (GREAT.top - GREAT.spring)]; });
  yield; arched(w, FACE.gbay, -XG, XG, GREAT.sill, H2, [[[-a, GREAT.sill], ...head, [a, GREAT.sill]]], 0.5, { back: false }); yield; w.pane(FACE.gbay, -XG, XG, DADO, GREAT.sill, 0);
  // the ledge on the dado, its foot, the band under the eave
  const ledge = [[0, DADO - 0.2], [0.03, DADO - 0.18], [0.05, DADO - 0.12], [0.12, DADO - 0.07], [0.12, DADO + 0.01], [0, DADO + 0.06]]; 
  yield; t.sweep([[-P.half, ZB], ...OUTLINE.slice(4), ...OUTLINE.slice(0, 4), [P.half, ZB]], ledge, false, true);
  const bandAt = (y) => [[0, y], [0.05, y + 0.02], [0.05, y + 0.07], [0.02, y + 0.09], [0.02, y + 0.31], [0.07, y + 0.34], [0.07, y + 0.40], [0.13, y + 0.47], [0.13, y + 0.60]];
  const body = [[XG, ZG], [HL, ZG], [HL, ZS], [HX, ZS], [HX, ZE], [-HX, ZE], ...BAY_NE.p, [-HX, ZS], [-HL, ZS], [-HL, ZG], [-XG, ZG]], bayE = [[XB, ZE - 0.2], [XB, ZB], [-XB, ZB], [-XB, ZE - 0.2]], bayG = [[-XG, ZG + 0.2], [-XG, ZGB], [XG, ZGB], [XG, ZG + 0.2]];
  t.ao = 0.85; yield; t.sweep(body, bandAt(FRIEZE), false); yield; t.sweep(bayE, bandAt(FRIEZE + 0.3), false); yield; t.sweep(bayG, bandAt(FRIEZE + 0.3), false);
  // the carved leaves of the band: a row of small upright tongues
  t.ao = 0.95; const tongues = (path, y) => { for (let i = 0; i < path.length - 1; i++) { const [a, b] = [path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 0.2), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz, nz = -ux, at = (u, v, q) => [a[0] + ux * (L - u) + nx * q, v, a[1] + uz * (L - u) + nz * q]; for (let k = 0; k < n; k++) { const c = ((k + 0.5) * L) / n; t.slab(at, c - 0.062, c + 0.062, y + 0.13, y + 0.31, 0.02, 0.055); t.slab(at, c - 0.036, c + 0.036, y + 0.105, y + 0.13, 0.02, 0.045); } } }; yield; tongues(body, FRIEZE); yield; tongues(bayE, FRIEZE + 0.3); yield; tongues(bayG, FRIEZE + 0.3);
  // engaged columns: at the ends of the side blocks and of the corner piers (020, 021, 142)
  t.ao = 1; const col = (x, z) => { t.lathe(x, z, [[0.21, DADO + 0.04], [0.22, DADO + 0.14], [0.18, DADO + 0.2], [0.165, DADO + 0.3], [0.155, FRIEZE - 0.5], [0.18, FRIEZE - 0.47], [0.16, FRIEZE - 0.42], [0.2, FRIEZE - 0.26], [0.24, FRIEZE - 0.14], [0.24, FRIEZE]], 18); };
  for (const s of [-1, 1]) { yield; yield; col(s * (HX + 0.02), ZS + 0.42); yield; col(s * (HL + 0.02), ZG + 0.52); yield; col(s * (HL - 0.52), ZG - 0.02); }
  // the garden bay's pilasters with their capitals (043, 162)
  for (const s of [-1, 1]) { yield; const [p, q] = GREAT.pil, f = (u, v, e) => FACE.gbay(u, v, e), A = Math.min(s * p, s * q), B = Math.max(s * p, s * q); yield; w.slab(f, A, B, DADO + 0.05, FRIEZE - 0.05, 0, 0.22); for (const [y0, y1, e] of [[DADO + 0.05, DADO + 0.3, 0.05], [FRIEZE - 0.1, FRIEZE - 0.02, 0.05], [FRIEZE + 0.0, FRIEZE + 0.5, 0.03], [FRIEZE + 0.5, FRIEZE + 0.62, 0.08], [FRIEZE + 0.62, H2, 0.13]]) { yield; t.slab(f, A - e, B + e, y0, y1, 0, 0.22 + e); } }
  yield; g.add(d.mesh(M.dado, 'gp-dado')); yield; g.add(w.mesh(M.wall, 'gp-walls')); yield; g.add(t.mesh(M.trim, 'gp-mouldings')); return g;
}
export function build() { return whole(steps()); }
