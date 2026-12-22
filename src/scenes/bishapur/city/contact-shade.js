// The soft shade where things stand on the ground or hang before a wall, which the sun's shadow map does not give: along the foot of
// the walls, round the columns' platform, under the mats before the doors. Thin transparent strips, one mesh, one draw.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
export const meta = {
  id: 'bishapur/contact-shade', name: { fa: 'سایهٔ نرم پای دیوارها', en: 'Soft shade at the walls\' feet' },
  kind: 'material', place: 'bishapur', made: 'code', size: { w: 1, d: 1, h: 0 }, sources: ['b041', 'b023'], budget: { tris: 9000 },
};
export class Shade {
  constructor(ground) { this.P = []; this.C = []; this.ground = ground; }
  quad(a, b, c, d, ka, kb, kc, kd) { for (const [p, k] of [[a, ka], [b, kb], [c, kc], [a, ka], [c, kc], [d, kd]]) { this.P.push(...p); this.C.push(0.055, 0.04, 0.028, k); } }
  // along the ground from (x0, z0) to (x1, z1), fading out over w metres to the side (nx, nz)
  foot(x0, z0, x1, z1, nx, nz, w = 0.9, k = 0.5) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 0.9)), S = [[0, 1], [0.25, 0.52], [0.6, 0.16], [1, 0]], pt = (i, q) => { const t = i / n, x = x0 + (x1 - x0) * t + nx * w * q, z = z0 + (z1 - z0) * t + nz * w * q; return [x, this.ground(x, z) + 0.025, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const [q0, a] = S[j], [q1, b] = S[j + 1], e = (m) => Math.min(1, Math.min(m, n - m) / 0.8 + 0.35); this.quad(pt(i, q0), pt(i + 1, q0), pt(i + 1, q1), pt(i, q1), k * a * e(i), k * a * e(i + 1), k * b * e(i + 1), k * b * e(i)); }
  }
  mesh() {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new Float32BufferAttribute(this.C, 4));
    const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: 2 })); m.name = 'city-contact-shade'; m.userData.noCollide = true; m.renderOrder = 1; return m;
  }
}
export function build() { const s = new Shade(() => 0); for (const [a, b, c, d, x, z] of [[-1, -1, 1, -1, 0, -1], [1, -1, 1, 1, 1, 0], [1, 1, -1, 1, 0, 1], [-1, 1, -1, -1, -1, 0]]) s.foot(a, b, c, d, x, z); return s.mesh(); }
