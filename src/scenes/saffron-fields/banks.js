// The low earth banks between the plots, for as far as they are seen: beyond the fine soil (which has its own near the
// eye) they are drawn here, lumpy strips along the plan's lines, of the same earth.
import { BufferGeometry, Float32BufferAttribute, Mesh } from 'three';
import { SKEW, FIELD, XS, ZS, bank } from './plan.js';
import { outline } from './around.js';
import { soilMaterial } from './soil.js';
import { vnoise } from './shade.js';

export const meta = {
  id: 'saffron-fields/banks', name: { fa: 'مرزهای خاکی کرت‌ها', en: 'Earth banks between plots' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 78, d: 285, h: 0.2 }, sources: ['NOTES.md'], budget: { tris: 32000 },
};
const PROFILE = [[-1.0, -0.05], [-0.55, 0.04], [-0.28, 0.13], [0, 0.19], [0.28, 0.13], [0.55, 0.04], [1.0, -0.05]], W = PROFILE.length;
export function build({ land = () => 0 } = {}) {
  const P = [], C = [], ix = [], xOf = (xs, z) => xs - SKEW.k * (SKEW.z0 - z);
  const line = (at, n, along, own) => {   // own: the field's banks, whose height is the plan's
    const o = P.length / 3;
    for (let i = 0; i <= n; i++) for (const [a, h] of PROFILE) {
      const [x, z] = at(i / n, a), k = 0.65 + 0.75 * vnoise(x * 1.4, z * 1.4, 31), wob = own ? 0 : (vnoise(x * 0.5, z * 0.5, 32) - 0.5) * 0.5;
      const X = x + (along ? wob : 0), Z = z + (along ? 0 : wob), c = 1.08 + 0.2 * vnoise(x * 0.9, z * 0.9, 33); P.push(X, land(X, Z) + (h < 0 ? h : own ? bank(X, Z) : h * k * (0.8 + 1.4 * Math.max(0, vnoise(X * 0.4, Z * 0.4, 35) - 0.5) * 2)), Z); C.push(c, c, c);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < W - 1; j++) { const a = o + i * W + j; if (along) ix.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); else ix.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
  };
  for (const xs of XS) line((t, a) => { const z = FIELD.z[0] + (FIELD.z[1] - FIELD.z[0]) * t; return [xOf(xs + a, z), z]; }, 420, true, true);
  for (const z of ZS) line((t, a) => [xOf(FIELD.x[0] + (FIELD.x[1] - FIELD.x[0]) * t, z + a), z + a], 130, false, true);
  // low banks round the nearest mapped plots
  for (const id of ['strip-n1', 'orchard', 'strip-s1']) { const p = outline(id); p.forEach(([ax, az], i) => { const [bx, bz] = p[(i + 1) % p.length], L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L; line((t, a) => [ax + (bx - ax) * t + nx * a, az + (bz - az) * t + nz * a], Math.min(260, Math.ceil(L / 1.2)), Math.abs(nx) > 0.5); }); }
  // both directions face up whatever way a line was wound
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3]; if ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2]) < 0) { const q = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = q; } }
  g.setIndex(ix); g.computeVertexNormals();
  const m = new Mesh(g, soilMaterial(true)); m.name = 'banks'; return m;
}
