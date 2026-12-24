// Inside the rampart, some 50 m SE of the arch on the line of its cross passage: a pavement of dressed slabs 3.85 m wide between standing stones, and more of the same beside it (article,
// figs. 5, 6). It belongs to a larger building that was never dug. The slabs' outlines are his drawing's; the earth round them is as the dig left it.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { block } from '../neighbours/laid-block.js';
import { landY } from '../neighbours/plan.js';
import { PAVE, at, dir } from './plan.js';
import { clearing } from './ground.js';
export const meta = {
  id: 'bishapur/arch-pavement', name: { fa: 'سنگ‌فرش و سنگ‌های ایستاده درون بارو', en: 'Pavement and standing stones inside the rampart' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 9.8, d: 2.2, h: 0.6 }, sources: ['Shahmohammadpour 2021, figs. 5, 6', 'places/bishapur/NOTES.md#the-triumphal-arch'], budget: { tris: 20000 },
};
export function pavement(cut, night) {
  const P = [], C = [], U = Math.atan2(dir(1, 0)[0], -dir(1, 0)[1]), y = landY(...at(9, 44)), set = (u, v, l, w, h, b, dy, seed, tilt) => { const [x, z] = at(u, v); block(P, C, [x, z, l, w, h, b, tilt, seed], y + dy); };
  PAVE.slabs.forEach(([u, v, a, b], i) => set(u, v, a * 0.97, b * 0.97, 0.16, U, -0.08, 700 + i, 0.004 * Math.sin(i * 5))); PAVE.stones.forEach(([u, v, a, b, h], i) => set(u, v, b, a, h + 0.15, U + Math.PI / 2 + 0.05 * Math.sin(i * 9), -0.15, 740 + i, 0.05 * Math.sin(i * 4)));
  const g = new BufferGeometry(), G = new Group(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new Mesh(g, cut); m.castShadow = m.receiveShadow = true; m.name = 'arch-pavement'; G.add(m, clearing(night, [0.5, 40.5, 16, 47.5], landY)); return G;
}
export function build(ctx = {}) { const G = pavement(ctx.mat, { value: 0 }), [x, z] = at(8.2, 44), R = new Group(); G.position.set(-x, -landY(x, z), -z); R.add(G); return R; }
