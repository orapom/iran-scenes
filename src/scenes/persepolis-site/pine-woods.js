// The pine woods of 1971 round the tent city, the hotel's garden trees and the row along the entrance walk's northern side, each wood within its outline on the satellite (±4 m): planted in rows then, some gaps now. So many trees stand here,
// seldom seen near, that each is a light one: a leaning trunk and five or six ragged pads of needles (the avenue's own trees near the plaza are the full ones: trees.js). As built: none.
import { BufferAttribute, Color, CylinderGeometry, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { rnd, vn } from './tachara-geo.js';
import { landY } from './kit.js';
import { TENTS } from './tent-city.js';

// [outline, spacing, share planted]
export const WOODS = [
  [[[-154, 178], [-138, 190], [-141, 239], [-141, 295], [-157, 357], [-184, 347], [-157, 275], [-148, 213]], 4.6, 0.9], [[[-182, 194], [-160, 204], [-159, 259], [-168, 286], [-215, 235], [-203, 212]], 4.6, 0.95],
  [[[-337, 12], [-304, 18], [-272, 43], [-239, 69], [-209, 97], [-198, 122], [-209, 137], [-227, 136], [-240, 134], [-270, 104], [-297, 104], [-304, 77], [-275, 66], [-305, 47], [-346, 29]], 5.0, 0.72], [[[-287, 116], [-262, 122], [-268, 159], [-280, 142]], 5.4, 0.5], [[[-190, 98], [-177, 119], [-179, 137], [-192, 128]], 5.2, 0.8], [[[-167, 134], [-141, 144], [-141, 152], [-172, 146]], 5.0, 0.7],
  [[[-420, 128], [-378, 119], [-364, 132], [-358, 185], [-408, 200], [-420, 200]], 4.7, 0.93], [[[-420, 280], [-364, 284], [-358, 307], [-362, 350], [-420, 372]], 4.8, 0.88], [[[-272, 311], [-249, 320], [-240, 345], [-250, 390], [-300, 385], [-292, 345]], 4.8, 0.88],
  [[[-242, -178], [-226, -178], [-224, -130], [-242, -128]], 6.5, 0.6], [[[-184, -176], [-178, -176], [-164, -14], [-172, -14]], 4.6, 0.95], [[[-240, -74], [-174, -72], [-168, -20], [-242, -22]], 7.6, 0.55], [[[-258, -12], [-166, -8], [-166, -14.5], [-258, -19]], 5.5, 0.75], [[[-306, -100], [-262, -94], [-256, -30], [-262, -24], [-276, -84], [-306, -88]], 8.5, 0.5],
];
const inside = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
function pine(seed) {
  const r = rnd(seed), G = [], tint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = g.attributes.normal.getY(i) * 0.25 + 0.85; a.set([c[0] * k, c[1] * k, c[2] * k], i * 3); } g.setAttribute('color', new BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
  G.push(tint(new CylinderGeometry(0.012, 0.022, 0.8, 5, 1, true).translate(0, 0.4, 0).deleteAttribute('uv'), [0.2, 0.155, 0.12]));
  for (let i = 0; i < 6; i++) { const g = mergeVertices(new IcosahedronGeometry(1, 1).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, a = r() * 6.28, q = i ? 0.13 * r() + 0.05 : 0, y = 0.62 + i * 0.058, s = 0.2 - i * 0.012; for (let k = 0; k < p.count; k++) { const x = p.getX(k), Y = p.getY(k), z = p.getZ(k), w = 0.72 + 0.6 * vn(x * 2.4 + i * 7 + seed, Y * 2.4, z * 2.4); p.setXYZ(k, x * w * s + Math.cos(a) * q, Y * w * s * 0.62 + y, z * w * s + Math.sin(a) * q); } g.computeVertexNormals(); G.push(tint(g, [0.13, 0.17, 0.085])); }
  return mergeGeometries(G);
}
export function pineWoods(era = 'today') {
  const site = terraceGroup('west-woods'); if (era === 'complete') return site; const r = rnd(7.3), o = new Object3D(), c = new Color(), geos = [pine(1.3), pine(4.7)], mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: 2 });
  // the pads are not solid: needles in tufts with the sky between them, finer near the eye, closing up in the distance
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO; float hO(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
      float nO(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hO(i), hO(i + vec3(1, 0, 0)), f.x), mix(hO(i + vec3(0, 1, 0)), hO(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hO(i + vec3(0, 0, 1)), hO(i + vec3(1, 0, 1)), f.x), mix(hO(i + vec3(0, 1, 1)), hO(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float w = length(fwidth(vO)), k = 1.0 - smoothstep(0.004, 0.02, w); if (vO.y > 0.46) { float t = nO(vO * 34.0) * 0.6 + nO(vO * vec3(150.0, 90.0, 150.0)) * 0.4; if (k > 0.0 && t < 0.46 * k) discard; diffuseColor.rgb *= 0.62 + 0.85 * t; } else diffuseColor.rgb *= 0.7 + 0.6 * nO(vO * vec3(160.0, 40.0, 160.0)); }`); };
  WOODS.forEach(([P, sp, share], w) => { const X = P.map((p) => p[0]), Z = P.map((p) => p[1]), L = [[], []]; for (let x = Math.min(...X); x < Math.max(...X); x += sp) for (let z = Math.min(...Z); z < Math.max(...Z); z += sp) { const a = x + (r() - 0.5) * sp * 0.6, b = z + (r() - 0.5) * sp * 0.6; if (!inside(a, b, P) || r() > share || vn(a * 0.05, b * 0.05, w) > 0.55 + share * 0.5 || TENTS.some(([u, v]) => Math.hypot(a - u, b - v) < 10.5)) continue; L[r() < 0.5 ? 0 : 1].push([a, b, 8 + r() * 5.5, r()]); }
    L.forEach((T, g) => { if (!T.length) return; const m = new InstancedMesh(geos[g], mat, T.length); T.forEach(([x, z, h, q], i) => { o.position.set(x, landY(x, z) - 0.1, z); o.rotation.set((q - 0.5) * 0.12, q * 40, 0.06 * (q - 0.5)); o.scale.set(h * (0.85 + 0.3 * q), h, h * (0.85 + 0.3 * q)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(0.8 + 0.45 * ((q * 7.3) % 1))); }); m.name = 'west-wood-' + w + g; m.castShadow = true; m.userData.noCollide = true; m.computeBoundingSphere(); site.add(m); }); });
  return site;
}
export const meta = {
  id: 'persepolis-site/pine-woods', name: { fa: 'کاجستان‌های غرب صفه', en: 'The pine woods west of the terrace' }, kind: 'tree', place: 'persepolis-site', made: 'code',
  size: { w: 300, d: 560, h: 13.5 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 900000 },
};
export function build(ctx = {}) { return pineWoods(ctx.era); }
