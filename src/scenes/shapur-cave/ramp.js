// About 270: the way from the slope up on to the cave's floor. The wall and steps there today are of 1958, and nothing is recorded of what was before; a bank
// of earth and stones is assumed, no steeper than the slope below it.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/ramp', name: { fa: 'خاکریز ورودی غار، حدود ۲۷۰ (حدسی)', en: 'Bank up to the mouth, about 270 (assumed)' }, kind: 'terrain', place: 'shapur-cave', made: 'code',
  size: { w: 13, d: 12, h: 2.4 }, sources: ['places/shapur-cave/NOTES.md#climb'], budget: { tris: 1200 },
};
export function build(ctx) {
  const nx = 26, nz = 24, P = [], C = [], I = [], sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, G = ctx.ground || (() => -2.5), foot = G(15.6, 10.4) ?? -2.6;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, t = j / nz, x = 14 + u * (9 + 5 * t) + 1.6 * t, z = -1.4 + t * 12, low = (z > 1.6 ? G(x, z) ?? -2.6 : -2.6), k = sm((0.5 - Math.abs(u)) / 0.2), top = -0.3 + (foot + 0.3) * sm((t - 0.1) / 0.9); P.push(x, low - 0.25 + (Math.max(top, low) + 0.3 - low) * k + 0.05 * Math.sin(x * 3.1) * Math.sin(z * 2.7), z); C.push(0.72, 0.66, 0.57); if (i < nx && j < nz) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setIndex(I); g.computeVertexNormals(); const m = new Mesh(g, rock(ctx, { kind: 'slope', color: 0xe2e8ee })); m.name = 'ramp'; m.receiveShadow = m.castShadow = true; return m;
}
