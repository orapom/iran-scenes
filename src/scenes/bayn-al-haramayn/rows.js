// The garden edge along both sides of the open floor (p39, p45): stone kerb, iron fence, shrubs and bougainvillea behind it, white
// stone water niches; it also places the stalls and the big screen (own files). Its places come from plaza-plan.js.
import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, Object3D, Shape } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { materials } from './mats.js';
import { HALLS, ROWS, RY, line, uv } from './plaza-plan.js';
import * as screen from './screen.js';
import * as stalls from './stalls.js';

export const meta = {
  id: 'bayn-al-haramayn/garden-edge', name: { fa: 'حاشیهٔ باغچه', en: 'Garden edge' },
  kind: 'prop', place: 'bayn-al-haramayn', made: 'code', size: { w: 152, d: 5, h: 3 }, sources: ['plaza-plan.js', 'NOTES.md'], budget: { tris: 90000 },
};

const arch = (w, h, t) => { const s = new Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w * 0.55); s.quadraticCurveTo(-w / 2, h - w * 0.12, 0, h); s.quadraticCurveTo(w / 2, h - w * 0.12, w / 2, h - w * 0.55); s.lineTo(w / 2, 0); return new ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 6 }); };
// a shrub: cards of leaf clumps standing round a rounded body, with normals of the body so that it is shaded as one
function shrub(r) {
  const P = [], N = [], U = [], C = [], T = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, y = 1 - 1.75 * (i + 0.5) / 46, q = Math.sqrt(Math.max(0, 1 - y * y)), n = [q * Math.cos(a), y, q * Math.sin(a)], R = (0.5 + 0.28 * r()) * (1 + 0.22 * Math.sin(3 * a + 1.3) * Math.cos(2.4 * y)), w = 0.36 + 0.14 * r(), t = r() * 6.283, tone = 0.45 + 0.4 * (y + 1) / 2 + 0.25 * r();
    const e = [-Math.sin(a), 0, Math.cos(a)], f = [-y * Math.cos(a), q, -y * Math.sin(a)], k = 0.5 * (r() - 0.5);      // e, f: along the body; k tips the card out
    for (const [s0, v0] of T) { const s = s0 * Math.cos(t) - v0 * Math.sin(t), v = s0 * Math.sin(t) + v0 * Math.cos(t); for (let j = 0; j < 3; j++) P.push((j === 1 ? 0.95 : 0) + n[j] * (R + k * v * w) * (j === 1 ? 1.1 : 1) + (e[j] * s + f[j] * v) * w); N.push(n[0], n[1] * 0.7 + 0.35, n[2]); U.push((s0 + 1) / 2, (v0 + 1) / 2); C.push(tone, tone, tone); }
  }
  return new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('normal', new Float32BufferAttribute(N, 3)).setAttribute('uv', new Float32BufferAttribute(U, 2)).setAttribute('color', new Float32BufferAttribute(C, 3));
}

export function build(ctx) {
  const { M } = materials(ctx), g = new Group(), o = new Object3D(), r = rng(91), { u0, u1 } = HALLS[0], L = u1 - u0; g.name = 'garden-edge';
  const inst = (geo, mat, list, name, shadow = false, each) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach(([u, d, s = 1, sy = s, t = 0], i) => { const [x, z] = uv(u, d); o.position.set(x, 0, z); o.rotation.y = RY + (d > 0 ? 0 : Math.PI) + t; o.scale.set(s, sy, s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); each?.(m, i); }); m.name = name; m.castShadow = shadow; m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  const both = (step, d, pad = 0) => [1, -1].flatMap((s) => line(u0 + pad, u1 - pad, step).map((u) => [u, s * d])), mid = (u0 + u1) / 2;
  inst(mergeGeometries([new BoxGeometry(L, 0.32, 0.4).translate(0, 0.16, 0)]), M.stone, [[mid, ROWS.fence], [mid, -ROWS.fence]], 'kerb', true);
  inst(mergeGeometries([0.45, 1.45].map((y) => new BoxGeometry(L, 0.05, 0.04).translate(0, y, 0))), M.iron, [[mid, ROWS.fence], [mid, -ROWS.fence]], 'rails');
  inst(new CylinderGeometry(0.014, 0.014, 1.35, 4, 1, true).translate(0, 0.98, 0), M.iron, both(0.24, ROWS.fence), 'pickets');
  inst(new BoxGeometry(L, 0.3, 5.4).translate(0, 0.15, -3), M.soil, [[mid, ROWS.fence], [mid, -ROWS.fence]], 'beds');
  const c = new Color(), shrubs = both(1.5, 19.3).filter(() => r() < 0.85).map(([u, d]) => [u + r() - 0.5, d + (r() - 0.5) * 1.6, 0.6 + r() * 0.75, 0.55 + r() * 0.95, r() * 6]);
  inst(shrub(r), M.leaf, shrubs, 'shrubs', false, (m, i) => m.setColorAt(i, r() < 0.2 ? c.set('#d467a8') : c.set(['#7f9a4e', '#6f8a4a', '#8d9a58'][i % 3]).multiplyScalar(0.9 + 0.5 * r())));
  const st = both(ROWS.stoneEvery, ROWS.stone, 3);
  inst(mergeGeometries([arch(0.95, 1.75, 0.55).translate(0, 0.22, -0.28), new BoxGeometry(1.2, 0.22, 0.95).translate(0, 0.125, 0).toNonIndexed()]), M.stoneWhite, st, 'water-niches', true);
  inst(arch(0.6, 1.05, 0.03).translate(0, 0.72, 0.27), M.niche, st, 'niche-panels');
  const st2 = stalls.build(ctx), sc = screen.build(ctx); g.add(st2, sc); g.userData.posts = [...st2.userData.posts, ...sc.userData.posts]; return g;
}
