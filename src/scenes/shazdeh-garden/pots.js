// The pots (r02, r04, r12, r14, r22, r54): tapered terracotta pots of many sizes, a few of black plastic, close along the
// rims of the big pool and the forecourt's channel, bigger ones at the walls' ends; geraniums, small palms and green plants.
import { Group, InstancedMesh, LatheGeometry, Vector2, MeshStandardMaterial, Object3D, Color } from 'three';
import { rng } from '../../tex.js';
import { shared, nightGlow } from './context.js';
import { flowerCards } from './beds.js';
import { BIG, WALL_H, WALLS, NB, X } from './layout.js';

export const meta = {
  id: 'shazdeh-garden/pots', name: { fa: 'گلدان‌های سفالی', en: 'Terracotta pots' }, kind: 'prop', place: 'shazdeh-garden', made: 'code',
  size: { w: 20, d: 255, h: 15 }, sources: ['places/shazdeh-garden/NOTES.md#planting'], budget: { tris: 60000 },
};
export function build(ctx) {
  const S = shared(ctx), r = rng(47), R = (a, b) => a + r() * (b - a), P = [], group = new Group();
  const put = (x, y, z, s) => P.push([x, y, z, s * R(0.62, 0.86)]);
  { // round the big pool's rim
    const y = WALL_H + 0.2, w = BIG.hw + BIG.rim / 2, z0 = BIG.z0 + BIG.rim / 2, z1 = BIG.z1 - BIG.rim / 2;
    for (let x = -w; x <= w; x += R(0.5, 0.72)) { put(x, y, z0, r() < 0.06 ? 1.15 : 0.72); put(x + 0.2, y, z1, r() < 0.06 ? 1.15 : 0.72); }
    for (let z = z0 - 0.6; z > z1; z -= R(0.6, 0.9)) { put(-w, y, z, 0.75); put(w, y, z, 0.75); }
  }
  for (const s of [1, -1]) {
    for (let z = -9; z > -26; z -= R(0.75, 1.5)) put(s * (X.rim + R(0.2, 0.32)), 0.0, z, r() < 0.15 ? 1.3 : R(0.7, 1.0));   // along the forecourt's channel
    for (let x = 2.8; x < 10; x += R(0.9, 1.6)) put(s * x, 0, -8.75 + R(-0.1, 0.1), R(0.7, 1.3));                              // and its cross channel
    for (let i = 1; i < NB; i++) { put(s * 2.75, (i + 1) * WALL_H + 0.07, WALLS[i] - 0.2, 1.15); if (r() < 0.5) put(s * 6.2, (i + 1) * WALL_H + 0.07, WALLS[i] - 0.2, 1.0); }
  }
  const g = new LatheGeometry([[0, 0], [0.12, 0], [0.135, 0.02], [0.2, 0.31], [0.225, 0.32], [0.23, 0.38], [0.205, 0.385], [0.19, 0.34], [0, 0.34]].map(([a, b]) => new Vector2(a, b)), 14);
  const mat = nightGlow(new MeshStandardMaterial({ roughness: 0.9, metalness: 0 }), S.U, 'pot', 0.9);
  const m = new InstancedMesh(g, mat, P.length), o = new Object3D(), c = new Color(), F = [];
  P.forEach(([x, y, z, s], i) => {
    o.position.set(x, y, z); o.rotation.set(0, r() * 6, 0); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, r() < 0.13 ? c.setRGB(0.03, 0.03, 0.03) : c.setHSL(R(0.05, 0.085), R(0.4, 0.55), R(0.36, 0.5)));
    const kind = r() < 0.5 ? 0 : 4; for (let q = 0; q < (s > 1.2 ? 3 : 1); q++) F.push({ x: x + R(-0.05, 0.05), y: y + 0.3 * s + q * 0.12 * s, z: z + R(-0.05, 0.05), s: s * R(0.6, 0.85), kind });
  });
  m.castShadow = m.receiveShadow = true; group.add(m, flowerCards(S, F, r));
  group.traverse((q) => { q.userData.noCollide = true; });
  return group;
}
