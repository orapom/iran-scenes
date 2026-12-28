// The rock that comes down from the vault to right over the crown, in both states: a pale, rough mass, wide above and narrow below (st-hk8, st-hk9), in which the
// travellers of 1840 saw a cut stump. (The block pedestal that stood here in 270 is gone: the photos show a sunken bed in a low outcrop, statue-bed.js.)
import { BufferAttribute, CylinderGeometry, Group, Mesh } from 'three';
import { build as rock } from './rock.js';
import { STATUE as S } from './plan.js';
export const meta = {
  id: 'shapur-cave/pedestal', name: { fa: 'پارهٔ تراشیدهٔ سقف بالای تاج', en: 'Cut stump on the vault over the crown' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 2.4, d: 2.2, h: 1.7 }, sources: ['places/shapur-cave/NOTES.md#statue'], budget: { tris: 2200 },
};
const n3 = (x, y, z) => Math.sin(x * 5.1 + z * 2.3 + y) * Math.sin(y * 4.3 - x * 1.7 + z * 3.1) + 0.5 * Math.sin(x * 11 + y * 7) * Math.sin(z * 13 - y * 5) + 0.25 * Math.sin(x * 23 - z * 19) * Math.sin(y * 21 + z * 7);
export function build(ctx) {
  const o = new Group(); o.name = 'pedestal';
  const g = new CylinderGeometry(1.2, 0.42, 1.7, 40, 24, false), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 0.85) / 1.7, k = (0.80 + 0.2 * t * t) * (1 + 0.16 * n3(x * 1.3, y * 0.8, z * 1.3));      // drawn in under the middle, uneven all round
    p.setXYZ(i, x * k, y + (t < 0.02 ? 0.10 * n3(x * 2, 0, z * 2) : 0), z * k * 0.9);
  }
  g.computeVertexNormals();
  // it is the same rock as the vault: its light and its place on the skin's pictures are those of the vault over it, so that no seam shows
  const k = ctx.skin?.attributes, X = S[0] + 0.02, Y = S[1] + 7.92, Z = S[2] - 0.15;
  if (k?.aSkin) {
    const L = []; for (let i = 0; i < k.position.count; i++) { const x = k.position.getX(i) - X, z = k.position.getZ(i) - Z; if (x * x + z * z < 9 && k.position.getY(i) > S[1] + 5.5) L.push([x, z, i]); }
    const T = new Uint16Array(p.count * 2), B = new Uint8Array(p.count * 4), C = new Uint8Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) * 1.15, z = p.getZ(i) * 1.15, t = [0, 0], b = [0, 0, 0, 0]; let s = 0;
      for (const [a, c, j] of L) { const w = Math.exp(-((a - x) ** 2 + (c - z) ** 2) / 0.05) + 1e-9; s += w; for (let q = 0; q < 2; q++) t[q] += w * k.aSkin.array[j * 2 + q]; for (let q = 0; q < 4; q++) b[q] += w * k.aBake.array[j * 4 + q]; }
      T.set(t.map((v) => v / s), i * 2); B.set(b.map((v) => v / s), i * 4); C.fill(255, i * 3, i * 3 + 3);
    }
    g.setAttribute('aSkin', new BufferAttribute(T, 2, true)); g.setAttribute('aBake', new BufferAttribute(B, 4, true)); g.setAttribute('color', new BufferAttribute(C, 3, true));
  }
  const s = new Mesh(g, rock(ctx, k?.aSkin ? { kind: 'skin' } : { kind: 'stone', color: 0xb9ae9c, bump: 0.8, tone: 0.6 })); s.position.set(X, Y, Z); s.userData.noCollide = true; o.add(s);
  return o;
}
