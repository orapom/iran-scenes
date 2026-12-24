// Grounds that look used: paving laid slab by slab, trodden earth with grit, worn lime floors (README: ground/README.md).
//   import { ground } from '../lib/ground.js';
//   const g = ground(ctx, 'slabs' | 'earth' | 'lime', { area: [[x, z], ...], y: 0, turn, walls, paths, drains, grow }); scene.add(g);   update: g.userData.update(t, dt, camera)
//   ground(ctx, 'earth', { mesh: myTerrain, height: (x, z) => y, ... })   the same on a mesh of the scene's own;   groundMaterial(ctx, kind, opts)   only the material
import { Float32BufferAttribute, Group, Mesh, Shape, ShapeGeometry } from 'three';
import { groundMaterial } from './ground/material.js';
import { field } from './ground/field.js';
import { loose } from './ground/loose.js';
import { KINDS } from './ground/kinds.js';

export { groundMaterial, field, loose, KINDS };
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

export function ground(ctx, kind, o = {}) {
  const G = new Group(), { area, holes = [], mesh, y = 0, walls, paths, drains, grow, reach, stones, tufts, near, ...look } = o, K = KINDS[kind], h = o.height || (() => y); G.name = `ground-${kind}`; delete look.height;
  if (!area && !mesh) throw new Error('ground(): area or mesh');
  let box = o.box; if (!box) { if (area) box = [Math.min(...area.map((p) => p[0])), Math.min(...area.map((p) => p[1])), Math.max(...area.map((p) => p[0])), Math.max(...area.map((p) => p[1]))]; else { mesh.updateWorldMatrix(true, false); mesh.geometry.computeBoundingBox(); const b = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld); box = [b.min.x, b.min.z, b.max.x, b.max.z]; } }
  const F = o.field || (walls || paths || drains || grow ? field({ box, walls, paths, drains, grow, reach, seed: o.seed }) : null), m = groundMaterial(ctx, kind, { ...look, field: F });
  if (mesh) { mesh.material = m; } else {
    const s = new Shape(); area.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z))); for (const H of holes) { const q = new Shape(); H.forEach(([x, z], i) => (i ? q.lineTo(x, -z) : q.moveTo(x, -z))); s.holes.push(q); }
    const g = new ShapeGeometry(s).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); g.setAttribute('normal', new Float32BufferAttribute(Array.from({ length: p.count }, () => [0, 1, 0]).flat(), 3)); const f = new Mesh(g, m); f.receiveShadow = true; f.name = G.name + '-floor'; G.add(f); }
  // what lies on it, near the eye
  const lay = K.loose && near !== false ? K.loose : null; let L = null;
  if (lay) { const on = (x, z) => (area ? inside(area, x, z) && !holes.some((H) => inside(H, x, z)) : x > box[0] && x < box[2] && z > box[1] && z < box[3]), use = (x, z) => (F ? F.at(x, z) : [0, 0, 0, 0]), ks = stones ?? 1, kt = tufts ?? 1;
    L = loose(ctx, { ambient: o.ambient, ...lay.look, ...o.loose, seed: o.seed, ground: (x, z) => (on(x, z) ? h(x, z) : null), stones: (x, z) => { const u = use(x, z); return ks * (lay.stones * (1 - 0.65 * u[0]) + u[1] * lay.foot); }, tufts: (x, z) => { const u = use(x, z); return kt * (u[3] * lay.grow + u[1] * lay.weeds); } }); G.add(L); }
  G.userData = { material: m, field: F, loose: L, update: (t, dt, camera) => L?.userData.update(t, dt, camera) }; return G;
}
