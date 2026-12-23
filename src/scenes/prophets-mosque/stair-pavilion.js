// The 36 stair pavilions of the courts (201-236): the open houses of white marble over the stairs to the washrooms and the car park.
// Front from day03, day09 and p2-aer08: a high screen with a pointed portal in a rose panel, an opening with an iron grille and a green
// tiled hood either side of it, three small windows over each, low corner blocks with a wooden lattice box over a blind niche. Plan and roof
// from the satellite picture: 14.2 x 14.2 m, two grey-green slabs with a raised strip between, a low marble block along either side.
// The stair itself (one flight north from the south door, 5.1 m down) is a guess: no picture shows it. What it leads to is not built.
import { BoxGeometry, InstancedMesh, Matrix4, Group, Shape, Path } from 'three';
import { K, tag } from './surface.js';
import { at, box, extrude, archShape, panel, frame, merge } from './kit.js';
import { COURT_HOUSES } from './osm.js';

export const meta = {
  id: 'prophets-mosque/stair-pavilion', name: { fa: 'ورودی پله‌های زیر صحن', en: 'Stair pavilion of the courts' }, kind: 'building', place: 'prophets-mosque', made: 'code',
  size: { w: 14.2, d: 14.2, h: 7.3 }, sources: ['places/prophets-mosque/NOTES.md#stair-pavilions'], budget: { tris: 6500 },
};
export const WELL = { x: 3.2, z0: 4.5, z1: -5.1, y: -5.1 };   // the hole in the paving: half width, south and north edge, depth
const HW = 7.1, STEPS = 30;

const hood = (w) => { const s = new Shape(); s.moveTo(0, 0); s.lineTo(0.8, 0); s.lineTo(0.8, 0.1); s.lineTo(0, 0.52); s.lineTo(0, 0); const g = extrude(s, w, K.GREENROOF); g.translate(0, 0, -w / 2); g.rotateY(-Math.PI / 2); return g; };   // rises toward the wall, out along +z
let far = false;   // the far drawing: fewer, thicker bars, rounder things simpler
const post = (w, h, x, y) => { const g = new BoxGeometry(w, h, w); g.setIndex([...g.index.array].slice(0, 12).concat([...g.index.array].slice(24)));   // without its ends
  return tag(at(g, x, y, 0), K.IRON); };
const grille = (w, y0, y1) => { const G = [], n = Math.round(w / (far ? 0.75 : 0.22)); for (let i = 0; i <= n; i++) G.push(post(far ? 0.08 : 0.03, y1 - y0, -w / 2 + w * i / n, (y0 + y1) / 2)); for (const y of far ? [y1] : [y0 + 0.04, (y0 + y1) / 2, y1]) G.push(box(w, 0.07, 0.05, 0, y, 0, K.IRON)); return G; };

function front() {   // facing +z at z = 0, 14.2 m wide
  const G = [], sh = new Shape(); sh.moveTo(-5.75, 0); sh.lineTo(5.75, 0); sh.lineTo(5.75, 7.0); sh.lineTo(3.2, 7.0); sh.lineTo(3.2, 7.3); sh.lineTo(-3.2, 7.3); sh.lineTo(-3.2, 7.0); sh.lineTo(-5.75, 7.0); sh.lineTo(-5.75, 0);
  sh.holes.push(archShape(3.1, 4.2, 0.36, Path)); const rect = (x, y, w, h) => new Path([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]].map(([a, b]) => ({ x: a, y: b })));
  for (const s of [-1, 1]) { sh.holes.push(rect(s * 3.75, 0.9, 2.9, 3.45)); for (const d of [-0.9, 0, 0.9]) sh.holes.push(rect(s * 3.9 + d, 5.7, 0.55, 0.66)); }
  G.push(at(extrude(sh, 0.5, K.MARBLE, far ? 3 : 8), 0, 0, -0.5));
  const p = new Shape([[-2.0, 0], [2.0, 0], [2.0, 6.85], [-2.0, 6.85]].map(([x, y]) => ({ x, y }))); p.holes.push(archShape(3.3, 4.2, 0.36, Path)); const q = extrude(p, 0.06, K.SAUDI, far ? 3 : 8);
  G.push(q, at(frame(3.1, 4.2, 0.16, 0.14, K.MARBLE, 0.36, far ? 3 : 8), 0, 0, 0), box(4.3, 0.14, 0.16, 0, 6.92, 0.05, K.MARBLE), box(11.7, 0.12, 0.66, 0, 7.02, -0.25, K.MARBLE));
  for (const s of [-1, 1]) {
    G.push(at(hood(3.2), s * 3.75, 4.5, 0), box(3.0, 0.14, 0.2, s * 3.75, 0.86, 0.04, K.MARBLE)); for (const g of grille(2.9, 0.95, 3.6)) G.push(at(g, s * 3.75, 0, -0.25));
    for (const d of [-0.9, 0, 0.9]) G.push(box(0.55, 0.66, 0.05, s * 3.9 + d, 6.03, -0.3, K.GLASS), ...(far ? [] : [box(0.7, 0.07, 0.14, s * 3.9 + d, 5.68, 0.04, K.MARBLE)]));
    // the leaves of the gate, folded back inside
    if (!far) for (const g of grille(1.5, 0.08, 3.4)) G.push(at(g, s * 1.62, 0, -1.3, Math.PI / 2));
  }
  return merge(G);
}
function corner() {   // the south-east one: faces +z and +x, its outer corner at 0, 0
  const G = [box(1.35, 5.6, 1.35, -0.675, 2.8, -0.675, K.MARBLE), box(1.5, 0.12, 1.5, -0.675, 5.62, -0.675, K.MARBLE)];
  for (const a of [0, 1]) { const L = [box(1.16, 1.4, 0.2, -0.675, 4.62, 0.1, K.SAUDI), at(panel(0.62, 2.1, 0.03, K.SAUDI, 0.5, far ? 2 : 5), -0.675, 0.45, 0.005)]; for (const d of [-0.25, 0.25]) L.push(at(panel(0.4, 0.72, 0.03, K.GLASS, 0, far ? 2 : 5), -0.675 + d, 4.12, 0.19)); for (const g of L) G.push(a ? at(g, 0, 0, -1.35, Math.PI / 2) : g); }
  return merge(G);
}
function flank() {   // facing +z, between two corner blocks: 11.5 m
  const G = [], sh = new Shape([[-5.75, 0], [5.75, 0], [5.75, 5.6], [-5.75, 5.6]].map(([x, y]) => ({ x, y })));
  for (const x of [-3.75, 0, 3.75]) { sh.holes.push(new Path([[x - 1.6, 0.9], [x + 1.6, 0.9], [x + 1.6, 4.35], [x - 1.6, 4.35]].map(([a, b]) => ({ x: a, y: b })))); for (const g of grille(3.2, 0.95, 3.6)) G.push(at(g, x, 0, -0.2)); }
  G.push(at(extrude(sh, 0.4, K.MARBLE), 0, 0, -0.4), at(hood(11.2), 0, 4.5, 0), box(11.6, 0.12, 0.55, 0, 5.62, -0.2, K.MARBLE)); return merge(G);
}
export function shell(light = false) {
  far = light;
  const G = [], S = Math.PI, H = S / 2;
  for (const a of [0, S]) G.push(at(front(), a ? 0 : 0, 0, a ? -HW : HW, a));
  G.push(at(flank(), HW, 0, 0, H), at(flank(), -HW, 0, 0, -H), at(corner(), HW, 0, HW), at(corner(), HW, 0, -HW, H), at(corner(), -HW, 0, -HW, S), at(corner(), -HW, 0, HW, -H));
  // the roof: two slabs a little below the walls' tops, a raised strip with a white vault, all white underneath
  for (const s of [-1, 1]) G.push(box(5.4, 0.16, 13.2, s * 4.1, 5.2, 0, K.GREYSTAR), box(5.4, 0.1, 13.2, s * 4.1, 5.06, 0, K.MARBLE), box(0.2, 1.9, 13.2, s * 1.45, 6.0, 0, K.MARBLE), box(0.7, 0.16, 5, s * 4.1, 4.95, 0, K.LAMP));
  G.push(box(3.0, 0.16, 13.2, 0, 6.9, 0, K.MARBLE), box(2.3, 0.7, 6.6, 0, 7.2, 2.4, K.WHITE), box(2.6, 0.12, 1.6, 0, 7.02, -4.6, K.GREYSTAR));
  // round the well: a marble rail on three sides
  const { x, z0, z1, y } = WELL, m = (z0 + z1) / 2, L = z0 - z1;
  for (const s of [-1, 1]) G.push(box(0.2, 1.0, L + 0.2, s * (x + 0.1), 0.5, m, K.MARBLE), box(0.3, 0.08, L + 0.3, s * (x + 0.1), 1.02, m, K.GRANITE), box(0.12, -y, L, s * (x + 0.06), y / 2, m, K.MARBLE), box(0.05, 0.12, 2.6, s * (x - 0.03), -1.6, z1 + 2.4, K.LAMP));
  G.push(box(2 * x + 0.4, 1.0, 0.2, 0, 0.5, z1 - 0.1, K.MARBLE), box(2 * x + 0.5, 0.08, 0.3, 0, 1.02, z1 - 0.1, K.GRANITE), box(2 * x, -y, 0.12, 0, y / 2, z1 - 0.06, K.MARBLE));
  for (const s of [-1, 1]) G.push(box(1.7, 2.3, 0.08, s * 1.4, y + 1.15, z1 + 0.03, K.GLASS), box(1.9, 0.12, 0.12, s * 1.4, y + 2.36, z1 + 0.05, K.STEEL));
  return merge(G);
}
// from high up: the walls with their dark openings, the hoods, the roof's slabs and its raised strip
function shellAir() {
  const G = [box(14.2, 5.6, 14.2, 0, 2.8, 0, K.MARBLE), box(11.5, 1.6, 13.9, 0, 6.2, 0, K.MARBLE), box(4.6, 0.1, 12.4, -4.1, 7.02, 0, K.GREYSTAR), box(4.6, 0.1, 12.4, 4.1, 7.02, 0, K.GREYSTAR), box(2.3, 0.7, 6.6, 0, 7.2, 2.4, K.WHITE)];
  for (const s of [-1, 1]) { G.push(box(4, 6.8, 0.1, 0, 3.4, s * 7.09, K.SAUDI), box(3.1, 6, 0.1, 0, 3, s * 7.12, K.SHADE), box(11.2, 0.4, 0.8, 0, 4.7, s * 7.4, K.GREENROOF), box(0.8, 0.4, 11.2, s * 7.4, 4.7, 0, K.GREENROOF), ...[-3.75, 0, 3.75].map((z) => box(0.1, 3.4, 3.2, s * 7.12, 2.6, z, K.GLASS)), box(1.2, 1.4, 14.5, s * 6.4, 4.6, 0, K.SAUDI)); for (const e of [-1, 1]) G.push(box(2.9, 3.4, 0.1, e * 3.75, 2.6, s * 7.12, K.GLASS)); }
  return merge(G);
}
const sideAir = (len) => merge([box(1.7, 2.0, len, 0, 1, 0, K.MARBLE), box(1.6, 1.5, 0.3, -1.6, 0.75, len / 2 - 0.2, K.MARBLE), box(1.6, 1.5, 0.3, -1.6, 0.75, 0.2 - len / 2, K.MARBLE)]);
export function stair() {   // the flight, its landing and the handrails between the three lanes
  const G = [], { x, z0, z1, y } = WELL, run = 8.1, t = run / STEPS, r = -y / STEPS;
  for (let i = 0; i < STEPS; i++) G.push(box(2 * x, r * 1.6, t + 0.02, 0, -r * (i + 1) - r * 0.8 + 0.0001, z0 - t * (i + 0.5), K.STEP));
  G.push(box(2 * x, 0.2, z0 - run - z1, 0, y - 0.1, (z0 - run + z1) / 2, K.STEP)); return merge(G);
}
function rails() { const G = [], { z0, y } = WELL, a = Math.atan2(-y, 8.1), L = Math.hypot(8.1, y); for (const s of [-1.05, 1.05]) { const g = box(0.06, 0.06, L, 0, 0, 0, K.STEEL); g.rotateX(-a); G.push(at(g, s, y / 2 + 0.95, z0 - 4.05)); for (let i = 0; i < 7; i++) { const u = (i + 0.2) / 6.5; G.push(box(0.05, 0.95, 0.05, s, y * u + 0.47, z0 - 8.1 * u, K.STEEL)); } } return merge(G); }
function side(len, light = false) {   // the low block beside the house: a slatted back, short walls toward the house
  const G = [box(1.6, 1.95, len, 0, 0.98, 0, K.MARBLE), box(1.72, 0.25, len + 0.1, 0, 0.12, 0, K.GRANITE), box(1.75, 0.1, len + 0.14, 0, 1.98, 0, K.WHITE)];
  for (let z = -len / 2 + 1; z < len / 2 - 0.6; z += 1.9) for (let i = 0; i < (light ? 1 : 4); i++) G.push(box(1.64, light ? 0.6 : 0.06, 1.3, 0, light ? 1.2 : 0.9 + i * 0.2, z, light ? K.SHADE : K.STEEL));
  for (const z of [-len / 2 + 0.2, -len / 2 + 2.2, len / 2 - 2.2, len / 2 - 0.2]) G.push(box(1.7, 1.5, 0.3, -1.6, 0.75, z, K.MARBLE)); return merge(G);
}

// How each house is drawn goes by its distance from the eye: in full (with rails and stairs) within 48 m, light to 110 m, from further off or from
// high up as a plain body with dark openings. What stops a walker is the light one of every house, never drawn itself.
const FULL = 48, MID = 110;
export function stairPavilions(mat) {
  const L = COURT_HOUSES.filter((h) => h.n), g = new Group(), walls = new Group(), ground = new Group(), M = new Matrix4(); g.add(walls, ground);
  const put = (geo, list, to, name) => { const im = new InstancedMesh(geo, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.name = name; im.castShadow = im.receiveShadow = true; to.add(im); return im; };
  const at0 = L.map((h) => new Matrix4().makeTranslation(h.x, 0, h.z)), T = stair(), far = shell(true);
  for (const [geo, to] of [[far, walls], [T, ground]]) { const m = put(geo, at0, to, 'solid'); m.layers.disable(0); m.userData.noReflect = true; }
  // the low blocks either side: by the northern row the umbrellas' masts stand 5-7 m north of the houses' middle, the blocks are shorter there; by 207 one stands in the block's place
  const sides = L.map((h) => [-1, 1].flatMap((s) => { if (h.n === 207 && s > 0) return []; const short = h.n >= 220 && h.n <= 230 && h.n % 2 === 0; return [[M.makeRotationY(s > 0 ? 0 : Math.PI).setPosition(h.x + s * 11.5, 0, h.z - (short ? 2.6 : 0)).clone(), short]]; })), long = sides.flat().filter((q) => !q[1]).map((q) => q[0]), short = sides.flat().filter((q) => q[1]).map((q) => q[0]);
  for (const [len, l] of [[13.6, long], [8.6, short]]) { const m = put(sideAir(len), l, walls, 'solid'); m.layers.disable(0); m.userData.noReflect = true; }
  const see = (geo, list, mirror = false) => { const m = put(geo, list, g, 'see'); m.userData.noCollide = true; m.userData.noReflect = !mirror; return m; };
  const D = { fine: see(shell(), at0, true), rail: see(rails(), at0), steps: see(T, at0), light: see(far, at0), air: see(shellAir(), at0) }, B = { fine: see(side(13.6), long, true), light: see(side(13.6, true), long), air: see(sideAir(13.6), long), short: see(side(8.6, true), short), shortAir: see(sideAir(8.6), short) };
  let last = '';
  g.userData = { walls, ground, look(p, hide) {   // asked every frame, changed seldom; hide(house): what the mosque hides from there
    const how = L.map((h) => { if (hide && hide(h)) return 3; const d = Math.hypot(h.x - p.x, h.z - p.z); return p.y > 40 || d > MID ? 2 : d < FULL && p.y < 25 ? 0 : 1; }), key = how.join(''); if (key === last) return false; last = key;
    const n = new Map(), add = (m, q) => { const c = n.get(m) || 0; m.setMatrixAt(c, q); n.set(m, c + 1); };
    how.forEach((k, i) => { if (k > 2) return; add([D.fine, D.light, D.air][k], at0[i]); if (!k) { add(D.rail, at0[i]); add(D.steps, at0[i]); } for (const [m, s] of sides[i]) add(s ? (k < 2 ? B.short : B.shortAir) : [B.fine, B.light, B.air][k], m); });
    for (const m of [...Object.values(D), ...Object.values(B)]) { m.count = n.get(m) || 0; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); } } return true; } }; return g;
}
export const wells = COURT_HOUSES.filter((h) => h.n).map((h) => [h.x - WELL.x, h.x + WELL.x, h.z + WELL.z0, h.z + WELL.z1]);

// alone: one of them
import { Mesh } from 'three';
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([shell(), stair(), rails(), at(side(13.6), 11.5, 0, 0), at(side(13.6), -11.5, 0, 0, Math.PI)]), U.mat)); }
