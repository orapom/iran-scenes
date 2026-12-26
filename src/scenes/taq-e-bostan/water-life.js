// On the pond: white domestic geese in a loose raft on the left, greylag geese and mallards, and the blue rowing boat.
import { Group, Mesh, SphereGeometry, CylinderGeometry, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { makeBirds, birdShapes } from '../../lib/birds.js';
import { shared } from './context.js';
import { SITE } from './site.js';
import { through } from '../../through.js';
export const meta = {
  id: 'taq-e-bostan/water-life', name: { fa: 'غازها و قایق آبی', en: 'Geese and the blue boat' }, kind: 'animal', place: 'taq-e-bostan', made: 'code',
  size: { w: 60, d: 20, h: 1 }, sources: ['refs itto-taghe-bustan-kermanshah, itto-taq-bostan-kermanshah-2022, itto-tagh-bostan-rock-reliefs-2021'], budget: { tris: 30000 },
};
export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx) {
  const { patch } = shared(ctx); yield; const y = SITE.pond.water; yield;
  const group = new Group(); const r = rng(5801); yield; const R = (a, b) => a + r() * (b - a); yield;
  const bd = new SphereGeometry(0.28, 10, 8); yield; bd.scale(1.5, 0.75, 1); yield; bd.translate(0, 0.1, 0); yield;
  const nk = new CylinderGeometry(0.05, 0.07, 0.42, 6); yield; nk.rotateZ(-0.25); yield; nk.translate(0.33, 0.34, 0); yield;
  const hd = new SphereGeometry(0.08, 8, 6); yield; hd.scale(1.4, 1, 1); yield; hd.translate(0.42, 0.56, 0); yield;
  const bk = new CylinderGeometry(0.0, 0.03, 0.1, 5); yield; bk.rotateZ(-Math.PI / 2); yield; bk.translate(0.53, 0.55, 0); yield;
  const goose = mergeGeometries([bd, nk, hd]); yield;
  const gm = patch(new MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.7 }), 'geese'); yield;
  const geese = []; yield;
  for (let k = 0; k < 8; k++) {
    const o = new Mesh(goose, gm); o.position.set(-46 + R(-6, 9), y, 32 + R(-4, 6)); o.rotation.y = R(-0.6, 0.6) + (r() < 0.3 ? Math.PI : 0); o.castShadow = true;
    const b = new Mesh(bk, new MeshStandardMaterial({ color: 0xe0902a, roughness: 0.6 })); o.add(b);
    group.add(o); geese.push({ o, ph: r() * 6.28, v: R(0.05, 0.15) });
   yield; } yield;
  // the boat: clinker sides flaring to a rubbed white gunwale, a square stern, a deep forefoot, two thwarts
  const hull = (() => {
    const L = 3.7, W = 1.34, D = 0.52, N = 22, M = 8, P = [], C = [], I = [];
    const half = (t) => W / 2 * Math.pow(Math.min(1, (1 - t) * 2.1 + 0.02), 0.62) * (0.82 + 0.18 * Math.min(1, t * 3));
    const pt = (t, a, inn) => { const w = Math.max(0.012, half(t) - inn), sh = D + 0.17 * Math.pow(t, 3) + 0.04 * (1 - t), k = Math.abs(a); return [(t - 0.5) * L - inn * (t > 0.9 ? 1 : 0) + 0.14 * t * k * k, 0.02 + inn + (sh - inn * 0.4) * Math.pow(k, 2.3), Math.sign(a) * w * Math.pow(k, 0.62) * (0.72 + 0.28 * k)]; };
    for (const inn of [0, 0.035]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M * 2; j++) { const a = j / M - 1, p = pt(i / N, a, inn); P.push(...p); const top = Math.abs(a) > 0.97, st = 0.88 + 0.12 * (j % 2); C.push(...(top ? [0.85, 0.88, 0.88] : inn ? [0.22 * st, 0.5 * st, 0.66 * st] : [0.045 * st, 0.33 * st, 0.62 * st])); }
    const R = M * 2 + 1, O = (N + 1) * R; for (let q = 0; q < 2; q++) for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a = q * O + i * R + j, b = a + 1, c = a + R, d = c + 1; I.push(a, b, d, a, d, c); }
    for (let i = 0; i < N; i++) for (const j of [0, R - 1]) { const a = i * R + j, b = a + R; I.push(a, b, b + O, a, b + O, a + O); }
    for (let j = 0; j < R - 1; j++) I.push(M, j, j + 1); // the stern board
    for (const t of [0.24, 0.55]) { const k = P.length / 3, w = half(t) - 0.05, x = (t - 0.5) * L; for (const [dx, dy] of [[-0.12, 0], [0.12, 0], [0.12, 0.04], [-0.12, 0.04]]) for (const s of [-1, 1]) { P.push(x + dx, 0.34 + dy, s * w); C.push(0.6, 0.62, 0.6); } I.push(k + 4, k + 5, k + 7, k + 4, k + 7, k + 6, k, k + 2, k + 3, k, k + 3, k + 1, k + 2, k + 4, k + 5, k + 2, k + 5, k + 3, k, k + 1, k + 7, k, k + 7, k + 6); }
    const gg = new BufferGeometry(); gg.setAttribute('position', new Float32BufferAttribute(P, 3)); gg.setAttribute('color', new Float32BufferAttribute(C, 3)); gg.setIndex(I); gg.computeVertexNormals(); return gg;
  })(); yield;
  const boat = new Mesh(hull, patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: DoubleSide }), 'boat')); yield;
  boat.position.set(-9, y - 0.12, 47); yield; boat.rotation.y = 0.12; yield; boat.castShadow = true; yield; group.add(boat); yield;
  // greylag geese and mallards from the shared birds, keeping to the left half and the middle
  yield* birdShapes('greylagGoose', 'mallard'); const birds = [makeBirds({ species: 'greylagGoose', mode: 'swim', count: 7, area: { center: [6, 46], r: 9 }, water: y, seed: 41, still: ctx.STILL }), makeBirds({ species: 'mallard', mode: 'swim', count: 8, area: { center: [-22, 52], r: 12 }, water: y, seed: 42, still: ctx.STILL })]; yield;
  for (const b of birds) { group.add(b.group); yield; } yield;
  Object.assign(group.userData, {
    applyColors(col, night) { for (const b of birds) b.applyColors(col, night); },
    update(t, dt, camera) {
      for (const b of birds) b.update(t, dt, camera);
      for (const g of geese) { g.o.position.y = y + Math.sin(t * 1.3 + g.ph) * 0.015; g.o.position.x += Math.cos(g.o.rotation.y) * g.v * 0.004; g.o.rotation.y += Math.sin(t * 0.2 + g.ph) * 0.0006; }
      boat.rotation.z = Math.sin(t * 0.7) * 0.01; boat.position.y = y - 0.12 + Math.sin(t * 0.9) * 0.01;
    },
  }); yield;
  return group;
}
