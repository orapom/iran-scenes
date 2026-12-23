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

export function stairPavilions(mat) {
  const L = COURT_HOUSES.filter((h) => h.n), g = new Group(), walls = new Group(), ground = new Group(), M = new Matrix4(); g.add(walls, ground);
  const put = (geo, list, to, name = '') => { if (!list.length) return; const im = new InstancedMesh(geo, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.name = name; im.castShadow = im.receiveShadow = true; to.add(im); return im; };
  const of = (h) => (h.z > -20 ? 's' : h.z < -320 ? 'n' : h.x < 0 ? 'w' : 'e'), S = shell(), SF = shell(true), T = stair(), R = rails(), full = side(13.6), fullFar = side(13.6, true), half = side(8.6, true);
  // the south court's houses twice: in full those within 55 m of the eye, light the others; what stops a walker is the light one, never drawn itself
  let fine, light, rail, steps; const SH = L.filter((h) => of(h) === 's'), SP = SH.map((h) => new Matrix4().makeTranslation(h.x, 0, h.z));
  for (const c of 'nwe') { const P = L.filter((h) => of(h) === c).map((h) => new Matrix4().makeTranslation(h.x, 0, h.z)); put(SF, P, walls, c); put(R, P, walls, c); put(T, P, ground, c); }
  put(SF, SP, walls, 'solid').layers.disable(0); put(T, SP, ground, 'solid').layers.disable(0);
  fine = put(S, SP, g, 's'); rail = put(R, SP, g, 's'); steps = put(T, SP, g, 's'); light = put(SF, SP, g, 's'); steps.userData.noReflect = rail.userData.noReflect = true; for (const m of [fine, rail, steps, light]) m.userData.noCollide = true;
  // by the northern row the umbrellas' masts stand 5-7 m north of the houses' middle: the blocks are shorter there; by 207 one stands in the block's place
  const A = [], AF = [], B = []; for (const h of L) for (const s of [-1, 1]) { if (h.n === 207 && s > 0) continue; const short = h.n >= 220 && h.n <= 230 && h.n % 2 === 0; M.makeRotationY(s > 0 ? 0 : Math.PI).setPosition(h.x + s * 11.5, 0, h.z - (short ? 2.6 : 0)); (short ? B : h.z > -20 ? A : AF).push(M.clone()); }
  put(full, A, walls, 's'); put(fullFar, AF, walls, 'side'); put(half, B, walls, 'n');
  // the marble mirrors only the south court's houses, and never what is below it
  for (const m of [...walls.children, ...ground.children]) if (m.name !== 's') m.userData.noReflect = true;
  let last = '';
  g.userData = { walls, ground, look(p) {   // which are drawn in full: asked every frame, changed seldom
    const near = SH.map((h) => p.y < 25 && Math.hypot(h.x - p.x, h.z - p.z) < 55), key = near.map(Number).join(''); if (key === last) return false; last = key; let n = 0, m = 0;
    SP.forEach((M, i) => { if (near[i]) { fine.setMatrixAt(n, M); rail.setMatrixAt(n, M); steps.setMatrixAt(n++, M); } else light.setMatrixAt(m++, M); }); fine.count = rail.count = steps.count = n; light.count = m;
    for (const q of [fine, rail, steps, light]) { q.visible = q.count > 0; q.instanceMatrix.needsUpdate = true; if (q.count) q.computeBoundingSphere(); } return true; } }; return g;
}
export const wells = COURT_HOUSES.filter((h) => h.n).map((h) => [h.x - WELL.x, h.x + WELL.x, h.z + WELL.z0, h.z + WELL.z1]);

// alone: one of them
import { Mesh } from 'three';
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([shell(), stair(), rails(), at(side(13.6), 11.5, 0, 0), at(side(13.6), -11.5, 0, 0, Math.PI)]), U.mat)); }
