// The soft shade where a small thing meets the ground. The southern plain's sun picture is coarse (17 cm a texel) and starts a shadow some 30 cm off its foot, so statues seemed to float: this lays a dark, fading rim round a foot [x0, x1, z0, z1] just over the ground.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';
let M = null;
export function contactShade([x0, x1, z0, z1], y, { reach = 0.45, k = 0.55 } = {}) {
  const p = [], c = [], R = [[0, k], [0.12, k * 0.62], [0.45, k * 0.24], [1, 0]], N = 12, at = (i, d) => { const s = i % (4 * N), side = Math.floor(s / N), a = (side + (s % N) / N) * Math.PI / 2 + Math.PI / 4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, u = Math.cos(a), v = Math.sin(a), m = Math.max(Math.abs(u), Math.abs(v)); const l = Math.hypot(u, v); return [cx + u / m * (x1 - x0) / 2 + u / l * d * reach, y, cz + v / m * (z1 - z0) / 2 + v / l * d * reach]; };
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 * N; i++) { const q = [at(i, R[j][0]), at(i + 1, R[j][0]), at(i + 1, R[j + 1][0]), at(i, R[j + 1][0])], a = [R[j][1], R[j][1], R[j + 1][1], R[j + 1][1]]; for (const t of [0, 2, 1, 0, 3, 2]) { p.push(...q[t]); c.push(0, 0, 0, a[t]); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 4));
  M ??= new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: 2 }); const m = new Mesh(g, M); m.name = 'contact-shade'; m.userData.noCollide = true; m.renderOrder = 1; return m;
}
export const meta = {
  id: 'persepolis-site/contact-shade', name: { fa: 'سایهٔ پای تندیس‌ها', en: 'The shade at a statue\'s foot' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 1.5, d: 2.5, h: 0.01 }, sources: ['places/persepolis-site/NOTES.md#more-from-the-library'], budget: { tris: 300 },
};
export async function build() { return contactShade([-0.3, 0.3, -0.78, 0.78], 0.01); }
