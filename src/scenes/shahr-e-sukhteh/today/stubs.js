// The row of dark timber stubs in the crest of the platform behind the great stair, set in mud (photos c2016-11, c2019-15),
// and the rods in white or yellow concrete feet that hold the rope round the ruins (c2016-14, -27).
import { CylinderGeometry, Group, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/stubs', name: { fa: 'ته‌چوب‌ها و میله‌ها', en: 'Timber stubs and rope rods' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 5, d: 1, h: 1.1 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#building-1'], budget: { tris: 3000 } };
const many = (g, color, L) => { const m = new InstancedMesh(g, bounced(new MeshLambertMaterial({ color })), L.length), o = new Object3D(); L.forEach(([x, y, z, s = 1, t = 0], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(t, i * 1.7, t * 0.7); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.computeBoundingSphere(); return m; };
export const CREST = [[258.2, -476.9], [258.65, -476.95], [259.5, -477], [260.1, -477.05], [260.6, -477.05], [261.3, -477.1], [261.8, -477.15]];
export function stubs(height) { return many(new CylinderGeometry(0.055, 0.065, 0.34, 7), '#5a4632', CREST.map(([x, z], i) => [x, height(x, z) + 0.03, z, 0.9 + (i % 3) * 0.16, ((i * 7) % 5 - 2) * 0.07])); }
export function rods(line, height, gap = 4.2) {
  const P = []; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } P.push(line.at(-1));
  const G = new Group(), foot = new CylinderGeometry(0.06, 0.17, 0.3, 9); G.add(many(new CylinderGeometry(0.014, 0.014, 1, 5), '#4b3c30', P.map(([x, z]) => [x, height(x, z) + 0.6, z, 1, 0.03]))); for (const [q, c] of [[0, '#d9b04e'], [1, '#e6e2d8']]) G.add(many(foot, c, P.filter((_, i) => i % 2 === q).map(([x, z]) => [x, height(x, z) + 0.12, z]))); return G;
}
export function build() { const G = new Group(), s = many(new CylinderGeometry(0.075, 0.085, 0.42, 7), '#4a3828', CREST.map(([x], i) => [x - 260, 0.2, 0, 1, (i % 3 - 1) * 0.07])); G.add(s, rods([[-3, 1.5], [3, 1.5]], () => 0, 2)); return G; }
