// The open cistern at the west end of the upper castle: a basin of about 8 x 5 m with an old vine at its south-west
// corner, both described by the gazetteer and the survey. Known: its size, that it is open and cut in the rock, the vine.
// Here its lower part is rock and its rim is built up in stone, to fit the scene's rock; the vine's frame is invented.
import { Mesh, PlaneGeometry, MeshStandardMaterial } from 'three';
import { alone } from './chamber.js';
import { POOL as B } from './plan.js';

export const meta = {
  id: 'alamut-castle/cistern', name: { fa: 'آب‌انبار روباز و تاک', en: 'Open cistern and vine' }, kind: 'water', place: 'alamut-castle', made: 'code',
  size: { w: 9, d: 6, h: 4.4 }, sources: ['places/alamut-castle/NOTES.md#plan'], budget: { tris: 15000 },
};
export function buildCistern({ P, K, R, r }) {
  const { x0, x1, z0, z1, y, depth } = B, M = K.M, bed = y - depth, tone = [0.9, 0.78, 0.68];
  const wall = (a, b, n) => M.quad(...[[a, bed], [b, bed], [b, y + 0.02], [a, y + 0.02]].map(([p, yy]) => [[p[0], yy, p[1]], n, [p[0] + p[1], yy], tone, 0, [y - yy, 5]]));
  wall([x1, z1], [x0, z1], [0, 0, -1]); wall([x0, z0], [x1, z0], [0, 0, 1]); wall([x0, z1], [x0, z0], [1, 0, 0]); wall([x1, z0], [x1, z1], [-1, 0, 0]);
  M.quad(...[[x0, z1], [x1, z1], [x1, z0], [x0, z0]].map(([x, z]) => [[x, bed, z], [0, 1, 0], [x, z], tone, 0, [3, 5]]));
  for (const [cx, cz, a, b] of [[(x0 + x1) / 2, z0 - 0.02, (x1 - x0) / 2 + 0.3, 0.26], [(x0 + x1) / 2, z1 + 0.02, (x1 - x0) / 2 + 0.3, 0.26], [x0 - 0.02, (z0 + z1) / 2, 0.26, (z1 - z0) / 2], [x1 + 0.02, (z0 + z1) / 2, 0.26, (z1 - z0) / 2]]) K.box(M, cx, cz, y - 0.2, y + 0.3, [1, 0], [0, 1], a, b, tone.map((v) => v * 1.12), 0);
  const mat = new MeshStandardMaterial({ color: 0x2c332c, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.86 });
  mat.onBeforeCompile = (sh) => {   // small ripples, moving slowly
    sh.uniforms.uTime = P.U.time; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position.xy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; uniform float uTime;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + 0.02 * vec3(sin(vW.x * 7.0 + uTime * 0.9) + sin(vW.y * 11.0 - uTime * 1.3), sin(vW.y * 8.0 + uTime) + sin(vW.x * 5.0 + vW.y * 9.0 + uTime * 0.7), 0.0));');
  };
  const w = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat); w.position.set((x0 + x1) / 2, y - 0.55, (z0 + z1) / 2); w.name = 'cistern-water'; P.scene.add(w);
  // the vine: a thick twisted stem at the south-west corner, led over a light frame of poles along the pool's south side
  const bark = [0.2, 0.15, 0.11], pole = [0.26, 0.19, 0.12], vx = x0 - 0.7, vz = z1 + 0.9, top = y + 2.6, Pl = K.Pl;
  let px = vx, pz = vz; for (let k = 0; k < 14; k++) { const yy = y + k * 0.19, q = 0.13 - k * 0.005; K.box(Pl, px, pz, yy, yy + 0.21, [Math.cos(k * 0.7), Math.sin(k * 0.7)], [-Math.sin(k * 0.7), Math.cos(k * 0.7)], q, q * 0.8, bark, 0); px += Math.sin(k * 0.9) * 0.05 + 0.02; pz -= Math.cos(k * 1.1) * 0.04; }
  const posts = []; for (let i = 0; i < 4; i++) for (const z of [z1 + 0.62, z1 + 2.5]) { const x = x0 - 0.3 + i * 2.6; posts.push([x, z, 0.07]); K.box(Pl, x, z, y, top, [1, 0], [0, 1], 0.05, 0.05, pole, 0); }
  for (const z of [z1 + 0.62, z1 + 2.5]) K.box(Pl, x0 + 3.6, z, top, top + 0.08, [1, 0], [0, 1], 4.3, 0.045, pole, 0);
  for (let i = 0; i < 15; i++) K.box(Pl, x0 - 0.5 + i * 0.58, z1 + 1.56, top + 0.08, top + 0.13, [1, 0], [0, 1], 0.025, 1.2, pole, 0);
  // leaves: lobed, each a fan of small faces, thick near the stem and thinner to the east, some hanging
  for (let k = 0; k < 1500; k++) {
    const u = Math.pow(r(), 1.25), x = x0 - 0.6 + u * 8.4 + R(-0.2, 0.2), z = z1 + 1.56 + R(-1.25, 1.25), yy = top + 0.16 + R(-0.05, 0.22) - (r() < 0.2 ? R(0, 0.7) : 0), s = R(0.07, 0.12), a = R(0, 6.28), tl = R(-0.5, 0.5), tk = R(-0.5, 0.5), g = R(0.7, 1.25), c = [0.13 * g, 0.21 * g, 0.055 * g];
    const pt = (t, q) => { const cx = Math.cos(a + t) * q * s, cz = Math.sin(a + t) * q * s; return [x + cx, yy + cx * tl + cz * tk, z + cz]; }, n = [-tl, 1, -tk], l = Math.hypot(...n), nn = n.map((v) => v / l), V = (p) => [p, nn, [p[0], p[2]], c, 0, [5, 5]];
    for (let j = 0; j < 3; j++) { const t = (j - 1) * 1.25; Pl.quad(V(pt(t + 3.14, 0.25)), V(pt(t + 0.42, 0.72)), V(pt(t, 1.15)), V(pt(t - 0.42, 0.72))); }
  }
  w.userData.posts = posts;
  return w;
}
export function build(ctx) { return alone(ctx, B.y, (o) => buildCistern(o)); }
