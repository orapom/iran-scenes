// The opened graves of the cemetery: round and long pits, about a metre deep, their lips rounded with mud plaster
// (photos c2016-24, -28). Which grave lies where is not published for us: the places are ours (grade D), the kind is right.
import { BoxGeometry, Mesh } from 'three';
import { skin, build as material } from '../land/material.js';
import { digGraves } from './grave-pits.js';
export const meta = { id: 'shahr-e-sukhteh/graves', name: { fa: 'گورهای گشوده', en: 'Opened graves' }, kind: 'building-part', place: 'shahr-e-sukhteh', made: 'code', size: { w: 3.4, d: 2.2, h: 1.1 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#cemetery'], budget: { tris: 3000 } };
export function build(ctx) {   // one pit in a small square of ground
  const c = 0.08, W = 48, f = { x0: -W * c / 2, z0: -W * c / 2, c, W, y: new Float32Array(W * W), coat: new Float32Array(W * W), kind: new Float32Array(W * W) }; digGraves(f, [{ x: 0, z: 0, r: 0.8, k: 1.3, a: 0.4, d: 0.9 }]);
  const g = new BoxGeometry(W * c, 1.4, W * c, W - 1, 1, W - 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const a = Math.round((p.getX(i) / c) + (W - 1) / 2), b = Math.round((p.getZ(i) / c) + (W - 1) / 2); p.setY(i, 0.7 + (f.y[Math.min(W - 1, b) * W + Math.min(W - 1, a)] || 0)); } g.computeVertexNormals(); return new Mesh(skin(g), material(ctx));
}
