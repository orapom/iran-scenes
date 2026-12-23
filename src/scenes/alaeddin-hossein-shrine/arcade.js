// The east front of the long shopping building across Hosseini street, which faces the square (v-209IE-104..107 from the ground; its line from
// OpenStreetMap way 680066219): two storeys of cream brick, wide low arches below with white roller shutters, square windows in three lights
// above with a pierced brick panel over each, a plain cornice; before it a hedge, pines and planes, lamp posts with three lanterns, a kerb
// painted green and white. Signs are left out: no names.
import { BoxGeometry, CylinderGeometry, Group, SphereGeometry } from 'three';
import { rng } from '../../tex.js';
import { trees3d } from '../pishkuh/trees.js';
import { shared, SUN_DIR } from './context.js';
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { along, ribbon, shift } from './yard-kit.js';
import { HOSSEINI } from './streets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/arcade', name: { fa: 'نمای مجتمع خرید روبه‌روی میدان', en: 'The shopping building facing the square' },
  kind: 'building', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 61, d: 14, h: 9.4 },
  sources: ['reference frames v-209IE-104..107, -136 (SOURCES.md)', 'OpenStreetMap (ODbL): way 680066219'],
  budget: { tris: 40000 },
};
const A = [-58, 109.3], Bn = [-55.7, 48.6], H = 9.4;
export function build(ctx) {
  const { M, U, phone } = shared(ctx), S = new Bag('arcade'), G = new Group(), L = Math.hypot(Bn[0] - A[0], Bn[1] - A[1]), ry = Math.atan2(-(Bn[1] - A[1]), Bn[0] - A[0]), n = 13, bw = L / n, r = rng(12); G.name = 'arcade';
  const P = (m, g) => S.add(m, g.rotateY(ry).translate(A[0], 0, A[1])), low = Array.from({ length: n }, (_, i) => ({ x: (i + 0.5) * bw, w: i === 6 ? 3.0 : 3.7, y0: 0.32, spring: 2.7, apex: 3.62, pow: 2.6 })), W = Array.from({ length: n }, (_, i) => [(i + 0.5) * bw, 1.55]);
  P(M.gateBrick, face([[0, 0], [L, 0], [L, H], [0, H]], [...low.map((o) => arch(o, 14)), ...W.map(([x, w]) => [[x - w / 2, 5.5], [x + w / 2, 5.5], [x + w / 2, 7.05], [x - w / 2, 7.05]])]));
  low.forEach((o, i) => { P(M.gateBrick, reveal(arch(o, 14), 0, -0.3)); P(M.render, moulding(arch(o, 14), 0.22, 0.06)); if (i === 6) { P(M.dark, face(arch(o, 14)).translate(0, 0, -0.28)); P(M.semDoor, box(o.x - 1.5, o.x + 1.5, 2.5, 2.62, -0.28, -0.2)); for (const x of [-1.5, -0.5, 0.5, 1.5]) P(M.semDoor, box(o.x + x - 0.05, o.x + x + 0.05, 0.32, 3.4, -0.28, -0.2)); }
    else { P(M.towerBase, face(arch(o, 14)).translate(0, 0, -0.29)); const sh = r() < 0.75; if (sh) for (let k = 0; k < 22; k++) P(M.cabin, box(o.x - o.w / 2, o.x + o.w / 2, 0.34 + k * 0.105, 0.42 + k * 0.105, -0.29, -0.262)); else { P(M.glass, box(o.x - o.w / 2, o.x + o.w / 2, 0.34, 2.6, -0.29, -0.27)); for (const x of [-0.5, 0, 0.5]) P(M.dark, box(o.x + x * o.w - 0.04, o.x + x * o.w + 0.04, 0.34, 2.6, -0.27, -0.24)); } P(M.cabin, box(o.x - o.w / 2, o.x + o.w / 2, 2.6, 2.84, -0.29, -0.18)); } });
  for (const [x, w] of W) { P(M.glass, box(x - w / 2, x + w / 2, 5.5, 7.05, -0.22, -0.2)); P(M.gateBrick, reveal([[x - w / 2, 5.5], [x + w / 2, 5.5], [x + w / 2, 7.05], [x - w / 2, 7.05]], 0, -0.2)); for (const e of [-0.5, -0.17, 0.17, 0.5]) P(M.blue, box(x + e * w - 0.03, x + e * w + 0.03, 5.5, 7.05, -0.2, -0.15)); for (const y of [5.5, 6.55, 7.0]) P(M.blue, box(x - w / 2, x + w / 2, y, y + 0.05, -0.2, -0.15)); P(M.render, box(x - w / 2 - 0.12, x + w / 2 + 0.12, 5.36, 5.5, 0, 0.1));
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) P(M.brown, box(x - 0.72 + i * 0.16, x - 0.6 + i * 0.16, 7.5 + j * 0.13, 7.6 + j * 0.13, 0, 0.012)); }
  for (const [y0, y1, d] of [[4.3, 4.46, 0.14], [4.46, 4.6, 0.08], [8.2, 8.3, 0.06], [H - 0.3, H - 0.12, 0.12], [H - 0.12, H + 0.02, 0.22]]) P(M.render, box(-0.1, L + 0.1, y0, y1, 0, d)); P(M.gateStone, box(-0.05, L + 0.05, 0, 0.55, 0, 0.08)); for (let i = 0; i <= n; i++) { const x = i * bw; P(M.gateBrick, box(x - 0.28, x + 0.28, 0, H - 0.3, 0, 0.1)); if (i % 2) { P(M.dark, box(x - 0.03, x + 0.03, 3.25, 3.7, 0.1, 0.2)); P(M.globe, new CylinderGeometry(0.1, 0.06, 0.24, 6).translate(x, 3.15, 0.3)); P(M.dark, new CylinderGeometry(0.02, 0.13, 0.1, 6).translate(x, 3.32, 0.3)); } }
  // the garden strip between it and the street: hedge, lamp posts with three lanterns, trees, the painted kerb
  const K = shift(HOSSEINI, -7.1).filter(([, z]) => z > 48 && z < 112), hedge = K.map(([x, z]) => [x - 1.8, z]), leaf = [], near = [];
  { const F = new Bag('arcade-floor'), Q = K.map(([x, z]) => [x, z]), back = Q.map(([x, z]) => [Math.min(x - 4.6, -53 - (z - 48) * 0.036), z]); F.add(M.pavers, ribbon(Q.map(([x, z]) => [Math.min(x - 4.6, -53 - (z - 48) * 0.036), z]), Q.map(([, z]) => [-55.6 - (z - 48.6) * 0.038, z]), 0.03)); F.add(M.sand, ribbon(back, Q, 0.02)); F.add(M.asph, ribbon(Q, shift(HOSSEINI, -4.2).filter((_, i) => { const z = shift(HOSSEINI, -7.1)[i][1]; return z > 48 && z < 112; }), -0.064)); const f = F.group(false); f.name = 'arcade-floor'; G.add(f); G.userData.floors = [f]; }
  along(K, 1.2, (x, z, a) => { S.add(Math.round(z / 1.2) % 2 ? M.green2 : M.railWhite, box(-0.1, 0.1, -0.06, 0.16, -0.58, 0.58).rotateY(a).translate(x, 0, z)); }); along(hedge, 0.75, (x, z) => leaf.push({ kind: 'bush', x, y: 0, z, h: 0.95, tint: [0.08, 0.13, 0.045], nk: phone ? 0.4 : 0.6 }), 1);
  along(K.map(([x, z]) => [x - 3.4, z]), 11, (x, z) => { S.add(M.dark, new CylinderGeometry(0.05, 0.08, 3.4, 8).translate(x, 1.7, z)); for (let k = 0; k < 3; k++) { const a = k * 2.094; S.add(M.dark, new BoxGeometry(0.03, 0.03, 0.42).translate(0, 3.2, 0.21).rotateY(a).translate(x, 0, z)); S.add(M.globe, new SphereGeometry(0.13, 10, 8).translate(Math.sin(a) * 0.42, 3.4, Math.cos(a) * 0.42).translate(x, 0, z)); } }, 5);
  const T1 = trees3d(undefined, true), T2 = trees3d(undefined, false); for (let i = 0; i < 9; i++) { const z = 54 + i * 6.3 + (r() - 0.5) * 2, x = -51.8 - (z - 54) * 0.0 + (z > 78 ? 4 : 0) + (r() - 0.5) * 2, h = 8 + r() * 2.6; (i % 3 ? near : leaf).push({ kind: i % 3 ? 'pine' : 'ash', x, y: 0, z, h, tint: i % 3 ? [0.1, 0.13, 0.055] : [0.17, 0.21, 0.07], nk: phone ? 0.5 : 0.8 }); }
  const TG = new Group(); TG.name = 'arcade-trees'; T1.plant(TG, near, SUN_DIR.clone()); T2.plant(TG, leaf, SUN_DIR.clone()); TG.traverse((o) => { if (o.isInstancedMesh) o.userData.noCollide = true; }); const so = S.group((m) => m !== M.globe); so.name = 'arcade-front'; G.add(so, TG); G.userData.walls = [so];
  const crowns = new Set(); TG.traverse((o) => { if (o.material?.isMeshLambertMaterial) crowns.add(o.material); }); G.userData.applyColors = () => { const l = U.uLamp.value; for (const m of crowns) { m.emissive.set('#8a7038'); m.emissiveMap = m.map; m.emissiveIntensity = 0.08 * l; } }; return G;
}
