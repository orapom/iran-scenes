// The date palm beside the Sardar at the end of the pool (Phoenix dactylifera; w10, w14): a stout trunk ringed with the
// stubs of old leaves, a round head of long arching grey-green feathers.
import { Mesh, Group, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, DoubleSide, CylinderGeometry, Color } from 'three';
import { rng } from '../../../tex.js';
import { box, finish, merge } from '../geom.js';
import { litPatch } from '../kahgel.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/palm', name: { fa: 'نخل خرما', en: 'Date palm' }, kind: 'tree', place: 'dowlatabad-garden', made: 'code',
  size: { w: 7, d: 7, h: 6.2 }, sources: ['refs w10, w14'], budget: { tris: 16000 },
};
export const PALM = { x: -8.4, z: 171.5, h: 3.0 };
export function build(ctx) {
  const { U } = shared(ctx), G = new Group(), r = rng(77), R = (a, b) => a + r() * (b - a), h = PALM.h, pos = [], col = [], c = new Color();
  const tri = (a, b, d, k) => { pos.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) col.push(k.r, k.g, k.b); };
  for (let i = 0; i < 46; i++) {
    const az = i * 2.39996, up = 1.35 - 1.75 * (i / 46), L = R(2.9, 3.7), dx = Math.cos(az), dz = Math.sin(az), sx = -dz, sz = dx, N = 26, spine = []; let y = h, q = 0.15, t = up;
    for (let k = 0; k <= N; k++) { spine.push([dx * q, y, dz * q]); q += Math.cos(t) * L / N; y += Math.sin(t) * L / N; t -= (1.5 + 0.3 * r()) / N; }
    c.setRGB(0.2, 0.25, 0.13).multiplyScalar(R(0.75, 1.25) * (1.15 - 0.45 * i / 46));
    for (let k = 1; k <= N; k++) {
      const [a, b] = [spine[k - 1], spine[k]], wd = 0.022 * (1 - k / N) + 0.006; tri([a[0] - sx * wd, a[1], a[2] - sz * wd], [a[0] + sx * wd, a[1], a[2] + sz * wd], b, c);
      if (k < 4) continue;
      const l = 0.62 * Math.sin(Math.PI * Math.min(1, 0.15 + 0.85 * k / N)) + 0.1, fx = b[0] - a[0], fy = b[1] - a[1], fz = b[2] - a[2], m = Math.hypot(fx, fy, fz);
      for (const s of [-1, 1]) for (const o of [0, 0.5]) { const p = [a[0] + fx * o, a[1] + fy * o, a[2] + fz * o], e = [p[0] + sx * s * l * 0.8 + fx / m * l * 0.55, p[1] + fy / m * l * 0.5 + R(-0.05, 0.16), p[2] + sz * s * l * 0.8 + fz / m * l * 0.55]; tri(p, [p[0] + fx * 0.34, p[1] + fy * 0.34, p[2] + fz * 0.34], e, c); }
    }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const leaf = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.7 }); litPatch(leaf, U, 'palm-leaf', 0.5); const crown = new Mesh(g, leaf); crown.userData.noCollide = true;
  const T = [finish(new CylinderGeometry(0.24, 0.3, h + 0.2, 12).translate(0, h / 2 - 0.05, 0), { cx: 0, cz: 0, nx: 0, nz: 1 }, 0.7)];
  for (let j = 0; j < 17; j++) for (let i = 0; i < 9; i++) { const a = (i + (j % 2) / 2) * Math.PI * 2 / 9, y = 0.1 + j * h / 17; T.push(finish(box(-0.075, 0.075, y, y + 0.2, -0.02, 0.08 + 0.03 * ((i * 7 + j) % 3)), { cx: Math.sin(a) * 0.26, cz: Math.cos(a) * 0.26, nx: Math.sin(a), nz: Math.cos(a) }, 0.75 + 0.3 * r())); }
  const bark = new MeshStandardMaterial({ color: 0x7a5c40, vertexColors: true, roughness: 0.95 }); litPatch(bark, U, 'palm-bark', 0.6); const trunk = new Mesh(merge(T), bark);
  for (const m of [crown, trunk]) { m.castShadow = m.receiveShadow = true; G.add(m); }
  G.position.set(PALM.x, 0, PALM.z); return G;
}
