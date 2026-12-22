// The excavated citadel: grey gravel walks with stone kerbs on OpenStreetMap's lines, the rows of squared stone blocks
// beside the main walk, and rubble foundation walls between the walk and the north wall. The photo from the citadel's
// wall shows the blocks and the rubble rooms; where each room stands is not on any map found yet, so it is approximate.
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, BoxGeometry, Matrix4, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm } from '../../tex.js';
import { PATHS, PATH_W } from './osm.js';
import { heightAt, wallS } from './land.js';
import { build as stone, tone, bare, boulder } from './stone.js';
import { shared } from './shared.js';

export const meta = {
  id: 'soltaniyeh/citadel-site', name: { fa: 'محوطهٔ کاوش‌شدهٔ ارگ', en: 'The excavated citadel' }, kind: 'building', place: 'soltaniyeh', made: 'code',
  size: { w: 192, d: 305, h: 2.3 }, sources: ['places/soltaniyeh/NOTES.md', 'OpenStreetMap (ODbL)'], budget: { tris: 700000 },
};
// rubble rooms: [x, z, w, d, turn] in the scene, beside the main walk
const ROOMS = [[-3, 243, 9, 7, 0.1], [9, 238, 7, 8, 0.12], [-8, 228, 6, 6, 0.05], [38, 214, 9, 6, -0.1], [47, 232, 7, 7, 0.0], [-9, 196, 8, 6, 0.1]];
export function rubble() { const L = []; ROOMS.forEach(([x, z, w, d, t], i) => { const c = Math.cos(t), s = Math.sin(t), P = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]); for (let k = 0; k < 4; k++) { const a = P[k], b = P[(k + 1) % 4]; if ((i + k) % 4 === 1) { L.push([a, [a[0] + (b[0] - a[0]) * 0.35, a[1] + (b[1] - a[1]) * 0.35]], [[a[0] + (b[0] - a[0]) * 0.68, a[1] + (b[1] - a[1]) * 0.68], b]); } else L.push([a, b]); } }); return L; }

export function build(ctx) {
  const S = shared(ctx), r = rng(2121), n = noise2(91, 32), G = new Group(); G.name = meta.id;
  // ---- the walks
  const pos = [], nor = [], kerb = [], blocks = [];
  PATHS.forEach((P, pi) => {
    for (let i = 0; i < P.length - 1; i++) {
      const [ax, az] = P[i], [bx, bz] = P[i + 1], L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, m = Math.ceil(L / 2.2), w = PATH_W / 2, ry = Math.atan2(-dz, dx);
      const Q = (t, s) => { const x = ax + dx * t - dz * s, z = az + dz * t + dx * s; return [x, heightAt(x, z) + 0.045, z]; };
      for (let j = 0; j < m; j++) { const t0 = (j - (j ? 0 : 0.25)) * L / m, t1 = (j + 1 + (j === m - 1 ? 0.25 : 0)) * L / m, a = Q(t0, -w), b = Q(t1, -w), c = Q(t1, w), d = Q(t0, w); pos.push(...a, ...c, ...b, ...a, ...d, ...c); for (let q = 0; q < 6; q++) nor.push(0, 1, 0);
        for (const s of [-w - 0.06, w + 0.06]) { const q = Q((t0 + t1) / 2, s), k = new BoxGeometry(L / m - 0.02, 0.16, 0.12); k.applyMatrix4(new Matrix4().makeRotationY(ry).setPosition(q[0], q[1] - 0.02, q[2])); kerb.push(tone(bare(k), 0.7 + r() * 0.15)); } }
      if (pi === 0) for (let t = 1; t < L; t += 2.3) for (const s of [-w - 1.1, w + 1.1]) if (r() < 0.92) { const q = Q(t, s), g = new BoxGeometry(1.15, 0.95, 0.62, 5, 4, 3), p = g.attributes.position, ph = r() * 30; for (let v = 0; v < p.count; v++) { const e = fbm(n, p.getX(v) * 2 + ph, p.getY(v) * 2 + p.getZ(v) + ph, 3) - 0.5; p.setXYZ(v, p.getX(v) * (1 + e * 0.05), p.getY(v) + e * 0.06, p.getZ(v) * (1 + e * 0.08)); } g.computeVertexNormals(); g.applyMatrix4(new Matrix4().makeRotationY(ry + (r() - 0.5) * 0.06).setPosition(q[0], q[1] + 0.4, q[2])); blocks.push(tone(bare(g), 0.8 + r() * 0.25, 0.03)); }
    }
  });
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pos, 3)); pg.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  const gm = new MeshStandardMaterial({ color: 0x8f8f8e, roughness: 1 });
  gm.onBeforeCompile = (sh) => { sh.uniforms.uNoise = S.U.uNoise; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vWp;').replace('#include <color_fragment>', '#include <color_fragment>\nvec4 a = texture2D(uNoise, vWp.xz * 1.9), b = texture2D(uNoise, vWp.xz * 0.21), c = texture2D(uNoise, vWp.xz * 5.3); diffuseColor.rgb *= (0.45 + 0.75 * a.a + 0.35 * (c.a - 0.5)) * (0.85 + 0.3 * b.g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.42, 0.31), smoothstep(0.55, 0.7, b.b) * 0.5);'); };
  const walk = new Mesh(pg, gm); walk.receiveShadow = true; G.add(walk);
  // ---- rubble walls: courses of rounded stones in earth, their tops broken
  const rooms = new Group(), wallMat = stone(ctx, { color: 0xbfa27c }); G.add(rooms);
  for (const [a, b] of rubble()) {
    const walls = [];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ry = Math.atan2(-dz, dx), ph = r() * 50;
    const H = (t) => 0.45 + 1.0 * fbm(n, t * 0.35 + ph, ph, 3), core = new BoxGeometry(L, 1, 0.5, Math.ceil(L / 0.3), 1, 1), p = core.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getX(i) + L / 2; p.setY(i, p.getY(i) > 0 ? H(t) - 0.06 : -0.3); }
    core.computeVertexNormals(); const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, y = heightAt(mx, mz); core.applyMatrix4(new Matrix4().makeRotationY(ry).setPosition(mx, y, mz)); walls.push(tone(bare(core), 0.6, 0.05));
    for (const s of [-1, 1]) for (let h = 0.08; h < 1.5; h += 0.17) for (let t = r() * 0.2; t < L;) { const w = 0.07 + Math.pow(r(), 1.5) * 0.17; if (h < H(t) + 0.04) { const g = boulder(w, 0.06 + r() * 0.05, 0.12, r() * 60, 1); g.applyMatrix4(new Matrix4().makeRotationY(ry + (r() - 0.5) * 0.3).setPosition(a[0] + dx * t - dz * s * (0.17 + r() * 0.06), y + h + (r() - 0.5) * 0.09, a[1] + dz * t + dx * s * (0.17 + r() * 0.06))); walls.push(tone(bare(g), 0.62 + r() * 0.5, 0.04 * r())); } t += w * 1.95; }
    for (let t = 0; t < L; t += 0.3 + r() * 0.3) { const g = boulder(0.13 + r() * 0.1, 0.08, 0.14, r() * 60, 1); g.applyMatrix4(new Matrix4().makeRotationY(r() * 3).setPosition(a[0] + dx * t, y + H(t) - 0.02, a[1] + dz * t)); walls.push(tone(bare(g), 0.95 + r() * 0.25, 0.02)); }
    const w = new Mesh(mergeGeometries(walls), wallMat); w.receiveShadow = true; w.userData.c = [mx, mz]; rooms.add(w);   // each wall by itself, drawn only from near enough
  }
  G.userData.update = (t, dt, cam) => { if (cam) for (const w of rooms.children) w.visible = Math.hypot(cam.position.x - w.userData.c[0], cam.position.z - w.userData.c[1]) < 150; };
  const mesh = (l, o) => { const m = new Mesh(mergeGeometries(l), stone(ctx, o)); m.receiveShadow = true; G.add(m); return m; };
  mesh(kerb, { color: 0xb9ad98 }); G.userData.blocks = mesh(blocks, { color: 0xc4a87c }); G.userData.rubble = rooms;
  G.userData.walk = walk; void wallS;
  return G;
}
