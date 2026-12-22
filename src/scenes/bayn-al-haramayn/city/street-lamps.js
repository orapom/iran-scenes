// Plain lamp posts along the town's main streets, with a soft warm pool under each at night (dimmer than the plaza). Their places and form are
// ASSUMED: one every 28 m, by turns on either kerb of the mapped streets. One mesh for the posts, one for the pools.
import { AdditiveBlending, BoxGeometry, CanvasTexture, Color, CylinderGeometry, InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { night } from '../floor-shader.js';
import { ABBAS, HUSAYN, PLAZA, STREETS, STREET_W } from '../plan.js';
import { inside, pairs, unpack } from './mesh.js';
import { OPEN, PLOTS } from './town-data.js';

export const meta = {
  id: 'bayn-al-haramayn/street-lamps', name: { fa: 'چراغ‌های خیابان', en: 'Street lamps' }, kind: 'prop', place: 'bayn-al-haramayn', made: 'code',
  size: { w: 1.7, d: 0.3, h: 7.6 }, sources: ['plan-data.js (streets); form and spacing assumed'], budget: { tris: 8000, textures: 1 },
};
export function build() {
  const g = new Group(), at = []; g.name = 'street-lamps';
  const plots = unpack(PLOTS).map((q) => q.p).filter((p) => Math.hypot(...p[0]) < 560), no = [ABBAS.p, HUSAYN.p, PLAZA.p, ...OPEN.map(pairs)];
  for (const s of STREETS) {
    if (!['secondary', 'tertiary', 'pedestrian', 'residential'].includes(s.kind)) continue; const h = (s.w || STREET_W[s.kind] || 5) / 2 + 0.35; let run = 14, side = 1;
    for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.01) continue; const c = (b[0] - a[0]) / L, d = (b[1] - a[1]) / L;
      for (; run < L; run += 28) { side = -side; const x = a[0] + c * run - d * h * side, z = a[1] + d * run + c * h * side; if (Math.hypot(x, z) > 370 || no.some((p) => inside(p, x, z)) || plots.some((p) => Math.abs(p[0][0] - x) < 60 && Math.abs(p[0][1] - z) < 60 && inside(p, x, z)) || at.some((q) => Math.hypot(q[0] - x, q[1] - z) < 13)) continue; at.push([x, z, Math.atan2(c * side, d * side) + Math.PI / 2]); }
      run -= L; }
  }
  const post = mergeGeometries([new CylinderGeometry(0.05, 0.09, 7.5, 4, 1, true).translate(0, 3.75, 0), new BoxGeometry(0.06, 0.06, 1.4).translate(0, 7.45, 0.7), new BoxGeometry(0.22, 0.1, 0.6).translate(0, 7.42, 1.35)].map((q) => q.toNonIndexed()));
  const steel = new MeshStandardMaterial({ color: '#8b8d8c', roughness: 0.6, metalness: 0.3 }), c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [t, a] of [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); x.fillStyle = q; x.fillRect(0, 0, 64, 64);
  const warm = new Color('#ffcf94'), pool = new MeshBasicMaterial({ map: new CanvasTexture(c), color: warm, transparent: true, blending: AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -20 });
  const flare = pool.clone(); steel.onBeforeCompile = (s) => { s.uniforms.uN = night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uN;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(3.0, 2.3, 1.5) * uN * step(vP.y, 7.4) * step(1.0, vP.z);'); };
  const posts = new InstancedMesh(post, steel, at.length), pools = new InstancedMesh(new PlaneGeometry(22, 22).rotateX(-Math.PI / 2), pool, at.length), o = new Object3D();
  at.forEach(([X, Z, yaw], i) => { o.position.set(X, 0.05, Z); o.rotation.set(0, yaw, 0); o.updateMatrix(); posts.setMatrixAt(i, o.matrix); o.position.set(X + 1.35 * Math.sin(yaw), 0.14, Z + 1.35 * Math.cos(yaw)); o.updateMatrix(); pools.setMatrixAt(i, o.matrix); });
  posts.name = 'street-lamp-posts'; pools.name = 'street-lamp-pools'; pools.renderOrder = 2; flare.dispose(); posts.computeBoundingSphere(); pools.computeBoundingSphere();
  g.add(posts, pools); g.userData.noCollide = true; g.userData.posts = at.filter(([X, Z]) => Math.hypot(X, Z) < 330).map(([X, Z]) => [X, Z, 0.12]);
  g.userData.applyColors = (col, n, lamps) => { const v = lamps ?? n; pools.visible = v > 0.02; pool.color.copy(warm).multiplyScalar(0.10 * v); };
  g.userData.tris = at.length * (post.attributes.position.count / 3 + 2); return g;
}
