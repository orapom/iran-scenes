// On the hill to the right: the pale wall that steps down its slope and the low site buildings behind.
import { Mesh, MeshStandardMaterial, BufferGeometry, Float32BufferAttribute } from 'three';
import { shared } from './context.js';
import { groundY } from './ground.js';
export const meta = {
  id: 'taq-e-bostan/hill-top', name: { fa: 'دیوار و ساختمان‌های بالای تپه', en: 'Wall and low buildings on the hill' }, kind: 'building', place: 'taq-e-bostan', made: 'code',
  size: { w: 60, d: 14, h: 5 }, sources: ['refs wm-01, itto-taqe-bostan-rock-reliefs-2021, wm-07'], budget: { tris: 1000 },
};
export function build(ctx) {
  const { patch } = shared(ctx);
  const P = [], N = [], C = [], I = [];
  const box = (x0, x1, z0, z1, h, col) => {
    const y0 = Math.min(groundY(x0, z0), groundY(x1, z1), groundY(x0, z1), groundY(x1, z0)) - 0.5, y1 = Math.max(groundY(x0, z0), groundY(x1, z1)) + h;
    const f = [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]],
      [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]],
      [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]]];
    for (const [a, b, c, d, n] of f) { const k = P.length / 3; for (const q of [a, b, c, d]) { P.push(...q); N.push(...n); C.push(...col); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  };
  const white = [0.68, 0.64, 0.57], cream = [0.6, 0.54, 0.45];
  box(74, 82, -36, -31, 2.8, cream); box(86, 92, -35, -31, 2.4, white);
  for (let x = 60; x < 84; x += 1.0) box(x, x + 1.01, -21.2 - (x - 60) * 0.2, -21 - (x - 60) * 0.2, 1.5, [0.62, 0.56, 0.47]);   // the rendered wall follows the slope
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new Mesh(g, patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), 'hilltop')); m.castShadow = m.receiveShadow = true;
  return m;
}
