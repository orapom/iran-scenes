// The gorge's riverside trees and shrubs, leaf by leaf for close by: several leaning stems, twigs drooping from them, narrow leaves in
// two rows along each twig (f148, f308: willow, oleander and tamarisk at the water, grey-green, seen through). One unit shape 1 high,
// its crown 1 in radius, scaled for each; a lighter lumpy crown stands in for it from afar.
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Group, InstancedMesh, Object3D, Color, Vector3, CylinderGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WIND, LEAFLIT, crownGeo, sprayGeo } from '../landscape.js';
import { mulberry } from '../palace/plan.js';

export const meta = {
  id: 'bishapur/gorge-willow', name: { fa: 'بید و گز کنار آب', en: 'Willow and tamarisk by the water' },
  kind: 'tree', place: 'bishapur', made: 'code', size: { w: 4, d: 4, h: 4.5 },
  sources: ['f148', 'f156', 'f308', 'b101'], budget: { tris: 45000 },
};
export function willowGeo(seed, twigs = 170, per = 30, leaf = 0.04) {
  const r = mulberry(seed), P = [], N = [], C = [], T = [], tri = (a, b, c, n, k, t) => { for (const [q, w] of [[a, t[0]], [b, t[1]], [c, t[2]]]) { P.push(...q); N.push(...n); C.push(...k); T.push(w); } };
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), len = (v) => Math.hypot(...v), unit = (v) => { const l = len(v) || 1; return v.map((q) => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const limb = (a, b, w0, w1) => { const d = unit(add(b, a, -1)), u = unit(cross(d, [0.3, 0.2, 0.9])), v = cross(d, u), ring = (p, w) => [0, 1, 2, 3].map((i) => add(add(p, u, Math.cos(i * 1.571) * w), v, Math.sin(i * 1.571) * w)), A = ring(a, w0), B = ring(b, w1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, n = unit(add(add(A[i], A[j]), a, -2)), k = [0.82, 0.66, 0.95]; tri(A[i], B[i], A[j], n, k, [0, 0, 0]); tri(A[j], B[i], B[j], n, k, [0, 0, 0]); } };
  const stems = 5, nodes = [];
  for (let s = 0; s < stems; s++) { const a = s / stems * 6.283 + r() * 0.8, o = 0.12 + r() * 0.3; let p = [Math.cos(a) * 0.04, -0.03, Math.sin(a) * 0.04], w = 0.032; for (let i = 1; i <= 4; i++) { const h = i / 4 * (0.66 + r() * 0.24), q = [Math.cos(a + r() * 0.5 - 0.25) * o * Math.pow(i / 4, 1.3) * 1.7, h, Math.sin(a + r() * 0.5 - 0.25) * o * Math.pow(i / 4, 1.3) * 1.7]; limb(p, q, w, w * 0.72); p = q; w *= 0.72; if (i > 1) nodes.push(q); } }
  for (let t = 0; t < twigs; t++) {
    const b = nodes[Math.floor(r() * nodes.length)], a = r() * 6.283, e = r() * 1.1 - 0.15, l = 0.28 + r() * 0.45; let p = b, d = unit([Math.cos(a), 0.3 + e, Math.sin(a)]); const m = 5, seg = l / m, shade = 0.72 + r() * 0.5; if (t % 3 === 0) limb(b, add(b, d, l * 0.6), 0.006, 0.003);
    for (let i = 0; i < m; i++) { d = unit(add(d, [0, -0.2, 0])); const q = add(p, d, seg);
      for (let k = 0; k < per / m * 2; k++) { const c = add(p, d, r() * seg), sd = unit([r() - 0.5, r() * 0.5 - 0.35, r() - 0.5]), L = leaf * (0.7 + r() * 0.7), tip = add(c, unit(add(sd, d, 0.7)), L), wv = unit(cross(sd, d)), hw = L * 0.15, md = add(add(c, tip), [0, 0, 0]).map((v) => v / 2), out = unit([c[0] * 1.1, (c[1] - 0.45) * 1.3 + 0.25, c[2] * 1.1]), inn = Math.min(1, 0.42 + 0.75 * Math.hypot(c[0], (c[1] - 0.5) * 1.6, c[2])), g = shade * inn * (0.8 + r() * 0.4), col = [g * (0.95 + r() * 0.15), g, g * 0.9]; tri(c, add(md, wv, hw), tip, out, col, [0.3 + c[1], 0.3 + c[1], 0.3 + c[1]]); tri(c, tip, add(md, wv, -hw), out, col, [0.3 + c[1], 0.3 + c[1], 0.3 + c[1]]); }
      p = q; }
  }
  const g = new BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aT', T, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, n)); return g;
}
export function willowMat() {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, vertexColors: true, side: 2 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.uniforms.uLeafLit = LEAFLIT;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute float aT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 rW = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float g1 = sin(uWind * 1.2 + rW.x * 0.11 + rW.z * 0.07), g2 = sin(uWind * 3.7 + position.x * 9.0 + position.y * 7.0 + rW.x);
      transformed.xz += aT * aT * (g1 * 0.022 + 0.012) * vec2(1.0, 0.4) + aT * g2 * 0.006;`);
    // (the leaf's normal always looks out of the crown: not turned round for the leaf's back)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uLeafLit;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse += diffuseColor.rgb * uLeafLit * 1.5;');
  };
  m.customProgramCacheKey = () => 'bsp-willow'; return m;
}
// list: [x, y, z, radius, height, tint r g b]; far: the material of the stand-in crowns; near by within `range` metres, cell by cell
export function grove(list, far, { cell = 26, range = 36, seed = 1, twigs, per, leaf, make, lite = false, name = 'gorge-willow' } = {}) {   // lite: a plainer stand-in, for the kinds that stand in hundreds
  const G = new Group(), near = [0, 7].map((k) => (make ? make(seed + k) : willowGeo(seed + k, twigs, per, leaf))), r = mulberry(seed + 3), blob = [[9, 0.85, 0.75], [8, 0.8, 0.9]].map(([n, a, b]) => { const g = crownGeo(r, lite ? 5 : n, a, b, 0.75, lite ? 0 : 1); return mergeGeometries([g, lite ? sprayGeo(g, r, 34, 0.8) : sprayGeo(g, r, 200, 0.5)]); }), mat = willowMat(), o = new Object3D(), c = new Color(), cells = new Map(), p = new Vector3(); G.name = name;
  blob.forEach((g, i) => {   // (with a trunk: its tint undoes the leaves' green)
    g.scale(0.54, lite ? 0.46 : 0.36, 0.54); g.translate(0, lite ? 0.52 : 0.6, 0); let t = new CylinderGeometry(0.045, 0.075, 0.6, 5, 1); t.translate(0, 0.27, 0); t.deleteAttribute('uv'); t = t.toNonIndexed(); const n = t.attributes.position.count, k = new Float32Array(n * 3); for (let q = 0; q < n; q++) k.set([1.1, 0.75, 1.2], q * 3); t.setAttribute('color', new Float32BufferAttribute(k, 3)); blob[i] = mergeGeometries([g, t]);
  });
  list.forEach((q, i) => { const k = Math.floor(q[0] / cell) + ',' + Math.floor(q[2] / cell) + ',' + i % 2; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); });
  for (const [k, L] of cells) { const v = +k.slice(-1), pair = [[near[v], mat], [blob[v], far]].map(([g, m], b) => { const im = new InstancedMesh(g, m, L.length); L.forEach(([x, y, z, w, h, cr, cg, cb], i) => { const j = Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1; o.position.set(x, y, z); o.rotation.set(0, j * 6.28, 0); o.scale.set(w * 1.25, h, w * 1.25); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setRGB(cr, cg, cb).multiplyScalar((0.8 + j * 0.4) * (b ? 1.75 : 1))); }); im.castShadow = im.receiveShadow = true; im.userData.noCollide = true; im.computeBoundingSphere(); G.add(im); return im; }); G.userData.pairs = [...(G.userData.pairs || []), pair]; }
  G.userData.near = (cam) => { for (const [a, b] of G.userData.pairs) { const close = p.copy(cam.position).distanceTo(a.boundingSphere.center) < range + cell * 0.6; a.visible = close; b.visible = !close; } };
  return G;
}
export function build() { return grove([[-2.4, 0, 0, 1.9, 4.4, 0.3, 0.34, 0.17], [2, 0, 0.6, 1.0, 1.9, 0.36, 0.37, 0.22]], new MeshStandardMaterial({ vertexColors: true }), { seed: 5 }).children[0].parent; }
