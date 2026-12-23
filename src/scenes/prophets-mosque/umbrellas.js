// The great umbrellas of the courtyards (250 of them since 2010): an octagonal granite column with the same capital,
// carved block and four leaning gilded lanterns as the lamp columns, a gilded neck, and the folding membrane, 25.5 m
// square when open, off-white with interlacing blue lines and blue diamonds (umbd01, umbd02, p2-lmp01), folded a slender
// lobed column with gold and grey-blue bands (min02, umb02). They open after sunrise and close in the evening. The
// membrane is one instanced mesh whose shape eases between the two in the vertex shader (umbrella-shape.js); steel arms
// lie on its upper side with gilded hubs (air03).
import { PlaneGeometry, InstancedMesh, Object3D, MeshDepthMaterial, RGBADepthPacking, Group } from 'three';
import { K, tag, surface } from './surface.js';
import { at, drum, lathe, merge } from './kit.js';
import { head, shaft } from './lamps.js';
import { UMB_GLSL } from './umbrella-shape.js';
import { UMBRELLAS } from './plan.js';

export const meta = {
  id: 'prophets-mosque/umbrellas', name: { fa: 'چترهای بزرگ صحن', en: 'The courtyard umbrellas' }, kind: 'prop', place: 'prophets-mosque', made: 'code',
  size: { w: 25.5, d: 25.5, h: 21.7 }, sources: ['places/prophets-mosque/NOTES.md#umbrellas'], budget: { tris: 900000 },
};

function mast() {
  const H = head(5.6, 1.0, false), y = H.top;
  return merge([shaft(5.6, 0.5), H.G, drum(1.2, 1.36, y - 0.05, y + 0.04, 8, K.GOLD, Math.PI / 8), drum(1.36, 0.5, y + 0.04, y + 0.42, 8, K.GOLD, Math.PI / 8), lathe([[0.5, y + 0.4], [0.66, y + 0.55], [0.66, y + 0.85], [0.5, y + 1.0], [0.45, y + 1.5]], 16, K.GOLD)]);
}
// the hub on top of the mast, above the membrane when open; it rises with the folding crown
const hub = (y) => at(lathe([[0.75, 0], [0.55, 0.12], [0.3, 0.5], [0.14, 0.62], [0.2, 0.8], [0.1, 0.98], [0.14, 1.1], [0.0, 1.6]], 12, K.GOLD), 0, y, 0);

// from afar: the shaft, the capital and the block, no lanterns' frames
export function mastFar() { return merge([drum(0.95, 0.6, 0, 1.0, 8, K.GRANITE, Math.PI / 8), drum(0.54, 0.54, 1.0, 5.6, 8, K.GRANITE, Math.PI / 8), drum(0.5, 0.9, 5.6, 6.9, 8, K.ARAB, Math.PI / 8), drum(0.92, 0.92, 6.9, 7.6, 8, K.SLATE, Math.PI / 8), drum(0.8, 1.1, 7.9, 9.3, 8, K.LANTERN, Math.PI / 8), drum(1.36, 0.5, 9.35, 9.8, 8, K.GOLD, Math.PI / 8)]); }

// post: another column, in true metres (`grow`: it takes the umbrella's own scale). What it returns has fill(list): other umbrellas in the
// same meshes, at most as many as the first list
export function umbrellas(U, list = UMBRELLAS, post = null, fine = [64, 9], grow = !post) {
  const n = list.length, o = new Object3D(), G = new Group();
  const bend = (key, extra = '') => {
    const m = surface(U, { key }), prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => {
      prev(sh); sh.uniforms.uOpen = U.uOpen;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + UMB_GLSL)
        .replace('#include <beginnormal_vertex>', `
          vec3 P0 = umb(uv, uOpen), Pu = umb(uv + vec2(0.003, 0.0), uOpen), Pv = umb(uv + vec2(0.0, 0.012), uOpen);
          vec3 objectNormal = normalize(cross(Pu - P0, Pv - P0) + vec3(0.0, 1e-6, 0.0));`)
        .replace('vK = aK; vUv0 = uv; vObj = position;', 'vK = aK; vUv0 = uv; vObj = P0;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = P0;')
        .replace('vec4 wq = modelMatrix * instanceMatrix * vec4(position, 1.0);', 'vec4 wq = modelMatrix * instanceMatrix * vec4(P0, 1.0);')
        .replace('* normal);', '* objectNormal);');
    };
    m.side = 2; return m;
  };
  const sheet = tag(new PlaneGeometry(1, 1, ...fine), K.FABRIC); sheet.translate(0.5, 0.5, 0);
  { const u = sheet.attributes.uv, p = sheet.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getY(i)); }
  const can = new InstancedMesh(sheet, bend('canopy'), n), mm = new InstancedMesh(post || mast(), U.mat, n), hb = new InstancedMesh(hub(0), U.mat, n);
  const dm = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  dm.onBeforeCompile = (sh) => { sh.uniforms.uOpen = U.uOpen; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + UMB_GLSL).replace('#include <begin_vertex>', 'vec3 transformed = umb(uv, uOpen);'); };
  can.customDepthMaterial = dm;
  const lay = () => { list.forEach(([x, z, s = 1, sy = 1], i) => { o.position.set(x, 0, z); o.scale.set(s, sy, s); o.updateMatrix(); can.setMatrixAt(i, o.matrix); if (!grow) { o.scale.set(1, 1, 1); o.updateMatrix(); } mm.setMatrixAt(i, o.matrix); }); for (const m of [can, mm, hb]) { m.count = list.length; m.instanceMatrix.needsUpdate = true; } };
  lay();
  for (const m of [mm, can, hb]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; G.add(m); }
  can.userData.noReflect = hb.userData.noReflect = true;
  let last = -1;
  G.userData.update = () => {   // the hub follows the crown up as the arms fold
    if (Math.abs(U.uOpen.value - last) < 1e-4) return; last = U.uOpen.value;
    list.forEach(([x, z, s = 1, sy = 1], i) => { o.position.set(x, (20.6 + (12.9 - 20.6) * last) * sy, z); o.scale.setScalar(s); o.updateMatrix(); hb.setMatrixAt(i, o.matrix); }); hb.instanceMatrix.needsUpdate = true;
  };
  G.userData.update(); G.userData.masts = mm; G.userData.fill = (l) => { list = l; lay(); last = -1; G.userData.update(); };
  return G;
}

// All umbrellas of the courts: full ones round the eye, light ones beyond, chosen again when the eye has moved 10 m. `hide(u, eye)`: those
// the mosque hides from there are left out. Every one casts its shadow.
const NEAR = 120, FULL = 72;
export function fields(U, list = UMBRELLAS) {
  const near = umbrellas(U, list.slice(0, FULL)), far = umbrellas(U, list, mastFar(), [32, 4], true), G = new Group(); G.add(near, far); let x = 1e9, y = 0, z = 0, zone = null;
  for (const m of far.children) m.userData.noReflect = true; G.userData.noCollide = true; G.traverse((m) => { m.userData.noCollide = true; });
  G.userData.update = () => { near.userData.update(); far.userData.update(); };
  G.userData.look = (eye, name, hide) => {   // true when the choice changed
    if (name === zone && Math.hypot(eye.x - x, eye.y - y, eye.z - z) < 10) return false; ({ x, y, z } = eye); zone = name;
    const L = list.filter((u) => !hide || !hide(u, eye)).map((u) => [Math.hypot(u[0] - x, u[1] - z, y - 1.6), u]).sort((a, b) => a[0] - b[0]); let k = 0; while (k < L.length && k < FULL && L[k][0] < (y > 40 ? 70 : NEAR)) k++;
    near.userData.fill(L.slice(0, k).map((q) => q[1])); far.userData.fill(L.slice(k).map((q) => q[1])); return true;
  };
  return G;
}

// alone: one umbrella, opening and folding every 12 s
import { partU, partRoot } from './surface.js';
export function build() {
  const U = partU(), g = umbrellas(U, [[0, 0]]), up = g.userData.update;
  g.userData.update = (t) => { U.uOpen.value = 0.5 + 0.5 * Math.sin(t * 0.52); up(); };
  return partRoot(U, g);
}
