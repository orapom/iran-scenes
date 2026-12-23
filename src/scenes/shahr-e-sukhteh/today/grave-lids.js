// The little gabled mud lids the conservators set over the opened graves, each with its triangular eye, and the tall
// stepped pillar of earth left standing in the main square (paper C fig. 8).
import { bounced } from '../land/light.js';
import { BoxGeometry, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshLambertMaterial, Object3D, Path, Shape } from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng, noise2 } from '../../../tex.js';
import { skin, build as material } from '../land/material.js';
export const meta = { id: 'shahr-e-sukhteh/grave-lids', name: { fa: 'سرپوش‌های گلی گورها', en: 'Mud lids over the graves' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.62, d: 0.42, h: 0.78 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#cemetery'], budget: { tris: 60000 } };
const n = noise2(66, 64);
export function lid(seed = 0) {
  const s = new Shape(); s.moveTo(-0.3, -0.2); s.lineTo(0.3, -0.2); s.lineTo(0.28, 0.4); s.quadraticCurveTo(0.27, 0.46, 0.2, 0.52); s.lineTo(0.06, 0.66); s.quadraticCurveTo(0, 0.71, -0.06, 0.66); s.lineTo(-0.2, 0.52); s.quadraticCurveTo(-0.27, 0.46, -0.28, 0.4); s.closePath();
  const e = new Path(); e.moveTo(-0.085, 0.42); e.lineTo(0.085, 0.42); e.lineTo(0, 0.55); e.closePath(); s.holes.push(e);
  let g = new ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.035, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -0.17); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + (n(y * 9 + seed, z * 9) - 0.5) * 0.05, y + (n(x * 9, z * 9 + seed) - 0.5) * 0.05, z + (n(x * 8 + seed, y * 8) - 0.5) * 0.05); }
  g = g.toNonIndexed(); g.computeVertexNormals(); return skin(g, 1, 0, 0, 0.95);
}
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
export function graveLids(P, G, mat) {
  const r = rng(2205), A = new Group(), spots = [], f = G.fields.find((q) => q.id === 'cemetery'); A.name = 'grave-lids';
  const wallAt = (x, z) => { const i = Math.round((x - f.x0) / f.c), j = Math.round((z - f.z0) / f.c); for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) if (f.wall[(j + b) * f.W + i + a] > 0.1) return true; return false; };
  for (const g of f.graves) for (let i = 0, n = 1 + (r() * 3.2 | 0), a0 = r() * 6.28; i < n; i++) {   // beside the opened pits, one to three each (photo c2016-28)
    const a = a0 + i * (0.8 + r() * 0.7), e = g.r * g.k + 0.65 + r() * 0.35, x = g.x + Math.cos(a) * e, z = g.z + Math.sin(a) * e; if (wallAt(x, z) || f.graves.some((h) => Math.hypot(h.x - x, h.z - z) < h.r * h.k + 0.5) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 0.8)) continue; spots.push([x, z]);
  }
  for (const [k, count] of [[0, 135], [1, 22], [2, 60]]) {   // the main square, the strip south of it, the second square
    const ring = P.pits[k].p, xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), knots = Array.from({ length: Math.ceil(count / 6) }, () => [a + r() * (b - a), c + r() * (d - c)]);
    for (let i = 0, t = 0; i < count && t < 4000; t++) { const q = knots[(r() * knots.length) | 0], x = q[0] + (r() + r() - 1) * 5, z = q[1] + (r() + r() - 1) * 5; if (!inside(ring, x, z) || Math.min(x - a, b - x, z - c, d - z) < 1 || wallAt(x, z) || f.graves.some((g) => Math.hypot(g.x - x, g.z - z) < g.r * g.k + 0.55) || spots.some((s) => Math.hypot(s[0] - x, s[1] - z) < 0.95)) continue; spots.push([x, z]); i++; }
  }
  const o = new Object3D(), tag = new Object3D(), tags = []; for (let k = 0; k < 3; k++) { const L = spots.filter((_, i) => i % 3 === k), m = new InstancedMesh(lid(k * 5), mat, L.length); L.forEach(([x, z], i) => { o.position.set(x, G.height(x, z) - 0.02, z); o.rotation.set((r() - 0.5) * 0.08, (r() - 0.5) * 0.7, (r() - 0.5) * 0.08); o.scale.set(0.85 + r() * 0.35, 0.75 + r() * 0.45, 0.85 + r() * 0.3); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (r() < 0.45) { tag.position.set(-0.165, 0.605, 0.02); tag.rotation.z = 0.79; tag.updateMatrix(); tags.push(o.matrix.clone().multiply(tag.matrix)); } }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); A.add(m); }
  // the white number plates on their roofs (c2016-24); which number is whose is not known to us, so they are blank
  const pl = new InstancedMesh(new BoxGeometry(0.17, 0.012, 0.24), bounced(new MeshLambertMaterial({ color: '#e9e7e0' })), tags.length); tags.forEach((q, i) => pl.setMatrixAt(i, q)); pl.computeBoundingSphere(); A.add(pl);
  const dark = new InstancedMesh(new BoxGeometry(0.24, 0.2, 0.2), new MeshLambertMaterial({ color: '#2a2018' }), spots.length); { let i = 0; for (const c of A.children) if (c.isInstancedMesh && c !== pl) for (let k = 0; k < c.count; k++) { c.getMatrixAt(k, o.matrix); tag.position.set(0, 0.48, 0); tag.rotation.z = 0; tag.updateMatrix(); dark.setMatrixAt(i++, o.matrix.multiply(tag.matrix)); } } dark.computeBoundingSphere(); A.add(dark);   // the eye is a dark hollow
  A.userData.spots = spots; return A;
}
export function build(ctx) { return new Mesh(lid(), material(ctx)); }
