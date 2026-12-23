// The pine woods west of the terrace: Eldar pines planted from 1961 on and thickened round the tent city of 1971, about sixty hectares with cypresses and ash among them (the published history of the wood); closed stands in rows today, dark, their
// crowns met, bare trunks inside. Where they stand and how densely: the tree cover off the satellite (woods-map.js). In squares of 60 m, each with three levels: needles on cards near the eye, fewer farther off, ragged solid crowns beyond.
// As built: none. (The avenue's own trees near the plaza: trees.js; the star's single trees: tent-city.js.)
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, IcosahedronGeometry, InstancedMesh, LOD, MeshLambertMaterial, MeshStandardMaterial, Object3D } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { rnd, vn } from './tachara-geo.js';
import { landY } from './kit.js';
import { TENTS } from './tent-city.js';
import { MAP, cover } from './woods-map.js';
import { needleTexture } from './trees3d.js';
import { noiseTex } from './stone.js';

const tint = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) a.set(f(p.getX(i), p.getY(i), p.getZ(i), i), i * 3); g.setAttribute('color', new BufferAttribute(a, 3)); return g; };
const BARK = (x, y) => { const k = 0.8 + 0.3 * y; return [0.2 * k, 0.155 * k, 0.125 * k]; };
// the lobes of a crown of height 1: [x, y, z, radius]
function lobes(seed) { const r = rnd(seed), L = [[0, 0.88, 0, 0.13]]; for (let i = 0; i < 9; i++) { const f = i / 8, a = i * 2.4 + r() * 0.9, d = (0.09 + 0.13 * Math.sin(Math.PI * (0.25 + 0.65 * f))) * (0.75 + 0.5 * r()); L.push([Math.cos(a) * d, 0.8 - 0.42 * f + (r() - 0.5) * 0.05, Math.sin(a) * d, 0.105 + 0.05 * r()]); } return L; }
function wood(seed, LB, n) { const r = rnd(seed + 9), G = [], cyl = (p, q, a, b, s) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d); G.push(new CylinderGeometry(b, a, L, s, 1, true).rotateZ(-Math.acos(d[1] / L)).rotateY(-Math.atan2(d[2], d[0])).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2)); }; const bx = (r() - 0.5) * 0.05, bz = (r() - 0.5) * 0.05; cyl([0, -0.04, 0], [bx, 0.42, bz], 0.0155, 0.012, 6); cyl([bx, 0.42, bz], [0, 0.86, 0], 0.012, 0.004, 5); for (const [x, y, z] of LB.slice(1, n)) cyl([bx * y, y - 0.12, bz * y], [x, y, z], 0.006, 0.003, 3); return mergeGeometries(G.map((g) => g.deleteAttribute('uv').toNonIndexed())); }
// needles on cards round the lobes: each card's light is its crown's, dark within and below
function needles(seed, LB, per, size) {
  const r = rnd(seed + 3), p = [], n = [], u = [], c = []; for (const [X, Y, Z, R] of LB) for (let i = 0; i < per; i++) {
    let x, y, z; do { x = r() * 2 - 1; y = r() * 2 - 1; z = r() * 2 - 1; } while (x * x + y * y + z * z > 1 || x * x + y * y + z * z < 0.12); y *= 0.72; const s = size * (0.75 + 0.5 * r()), a = r() * 3.14, t = (r() - 0.5) * 1.5, ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(t), st = Math.sin(t), cx = X + x * R, cy = Y + y * R, cz = Z + z * R, nx = cx * 2.6 + x * 0.5, ny = (cy - 0.6) * 2.2 + y * 0.6 + 0.35, nz = cz * 2.6 + z * 0.5, l = Math.hypot(nx, ny, nz) || 1, k = (0.42 + 0.58 * Math.min(1, Math.hypot(cx, cz) / 0.2)) * (0.6 + 0.4 * Math.min(1, Math.max(0, (cy - 0.35) / 0.45))) * (0.85 + 0.3 * r());
    for (const [q, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(cx + (q * ca - w * st * sa) * s, cy + w * ct * s, cz + (q * sa + w * st * ca) * s); n.push(nx / l, ny / l, nz / l); u.push(q / 2 + 0.5, w / 2 + 0.5); c.push(k, k, k * 0.96); } }
  const g = new BufferGeometry(); for (const [m, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(m, new BufferAttribute(new Float32Array(a), s)); return g;
}
// far off: the lobes as ragged bodies on one trunk
function solid(seed, LB) {
  const G = [tint(new CylinderGeometry(0.008, 0.015, 0.6, 4, 1, true).translate(0, 0.27, 0).deleteAttribute('uv').toNonIndexed(), BARK)];
  for (const [X, Y, Z, R] of [LB[0], LB[2], LB[4], LB[6], LB[8]]) { const g = mergeVertices(new IcosahedronGeometry(1, 0).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), w = R * (1.0 + 0.6 * vn(x * 2.4 + seed, y * 2.4, z * 2.4 + X * 9)); p.setXYZ(k, X + x * w, Y + y * w * 0.85, Z + z * w); } g.computeVertexNormals(); G.push(tint(g.toNonIndexed(), (x, y, z) => { const k = 0.5 + 0.55 * Math.min(1, Math.max(0, (y - 0.35) / 0.5)); return [0.074 * k, 0.098 * k, 0.05 * k]; })); }
  return mergeGeometries(G);
}
export const plantAt = (() => { let L = null; return () => { if (L) return L; L = []; const r = rnd(7.3), c = cover(); for (let j = 0; j < MAP.nz; j++) for (let i = 0; i < MAP.nx; i++) { const k = c[j * MAP.nx + i]; if (!k || r() > [0, 0.3, 0.72, 0.97][k]) continue; const x = MAP.x0 + (i + 0.5 + (r() - 0.5) * 0.46) * MAP.cell, z = MAP.z0 + (j + 0.5 + (r() - 0.5) * 0.46) * MAP.cell; if (TENTS.some(([u, v]) => Math.hypot(x - u, z - v) < 10.5)) continue; L.push([x, z, (k === 3 ? 9.2 : 7.6) + r() * 4 + 2.2 * vn(x * 0.02, z * 0.02, 3.3), r(), k]); } return L; }; })();
export function pineWoods(era = 'today') {
  const site = terraceGroup('west-woods'); if (era === 'complete') return site; const o = new Object3D(), c = new Color(), LB = [1.3, 4.7].map(lobes);
  const leaf = new MeshLambertMaterial({ map: needleTexture(), alphaTest: 0.42, alphaToCoverage: true, vertexColors: true, side: 2 }), bark = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), far = new MeshLambertMaterial({ vertexColors: true });
  // bark in long grey-brown plates between dark cracks, warmer up the trunk
  bark.onBeforeCompile = (sh) => { sh.uniforms.nTex = { value: noiseTex() }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vBk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBk = vec4(atan(normal.z, normal.x) * 0.1592 + instanceMatrix[3].x, (instanceMatrix * vec4(position, 1.0)).y, position.y, 0.0);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vBk; uniform sampler2D nTex; float bk9;').replace('#include <color_fragment>', '#include <color_fragment>\n{ vec4 a = texture2D(nTex, vec2(vBk.x * 1.0, vBk.y * 0.16)), b = texture2D(nTex, vec2(vBk.x * 3.0, vBk.y * 0.9)); bk9 = smoothstep(0.34, 0.6, a.r * 0.6 + b.g * 0.4); diffuseColor.rgb *= mix(0.38, 1.25, bk9) * (0.85 + 0.4 * b.b); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.3, 0.95, 0.72), smoothstep(0.35, 0.7, vBk.z)); }').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + 0.7 * vec3(-dFdx(bk9), -dFdy(bk9), 0.0));'); }; bark.customProgramCacheKey = () => 'pss-wood-bark';
  leaf.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; leaf.customProgramCacheKey = () => 'pss-wood-leaf';
  // the solid crowns: a broken outline and dark gaps, by noise in the crown's own space
  far.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position + instanceMatrix[3].xyz * 0.37;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO; float hO(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }\nfloat nO(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hO(i), hO(i + vec3(1, 0, 0)), f.x), mix(hO(i + vec3(0, 1, 0)), hO(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hO(i + vec3(0, 0, 1)), hO(i + vec3(1, 0, 1)), f.x), mix(hO(i + vec3(0, 1, 1)), hO(i + vec3(1, 1, 1)), f.x), f.y), f.z); }')
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ float w = length(fwidth(vO)), t = nO(vO * 22.0) * 0.6 + nO(vO * 61.0) * 0.4; t = mix(t, 0.5, smoothstep(0.012, 0.05, w)); if (t < 0.3) discard; diffuseColor.rgb *= 0.45 + 1.1 * t; }'); }; far.customProgramCacheKey = () => 'pss-wood-far';
  const LV = LB.map((L, i) => { const s = [1.3, 4.7][i]; return [[0, [[tint(wood(s, L, 9), BARK), bark, 'wood'], [needles(s, L, 24, 0.078), leaf, 'needles']]], [80, [[tint(wood(s, L, 3), BARK), bark, 'wood'], [needles(s + 2, L, 9, 0.115), leaf, 'needles']]], [210, [[solid(s, L), far, 'solid']]]]; });
  const sq = new Map(), S = 60; for (const t of plantAt()) { const k = Math.floor((t[0] - MAP.x0) / S) + ',' + Math.floor((t[1] - MAP.z0) / S); (sq.get(k) || sq.set(k, []).get(k)).push(t); } let w = 0;
  for (const T of sq.values()) { const cx = T.reduce((s, t) => s + t[0], 0) / T.length, cz = T.reduce((s, t) => s + t[1], 0) / T.length, cy = landY(cx, cz) + 5, lod = new LOD(), casts = cx > -200 && Math.abs(cz + 30) < 190; lod.position.set(cx, cy, cz);
    for (const [d, P] of LV[w % 2]) { const q = new Object3D(); for (const [g, m, name] of P) { const im = new InstancedMesh(g, m, T.length); T.forEach(([x, z, h, a, k], i) => { o.position.set(x - cx, landY(x, z) - 0.1 - cy, z - cz); o.rotation.set((a - 0.5) * 0.14, a * 40, ((a * 5.3) % 1 - 0.5) * 0.12); const wd = h * (0.92 + 0.4 * ((a * 3.7) % 1)) * (k === 3 ? 1 : 1.12); o.scale.set(wd, h, wd); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const b = 0.78 + 0.42 * ((a * 7.3) % 1); name === 'needles' ? im.setColorAt(i, c.setRGB(0.18 * b, 0.21 * b, 0.13 * b)) : im.setColorAt(i, c.setScalar(b)); }); im.name = 'west-wood-' + name; im.castShadow = casts; im.receiveShadow = false; im.userData.noCollide = true; im.computeBoundingSphere(); q.add(im); } lod.addLevel(q, d); } site.add(lod); w++; }
  return site;
}
export const meta = {
  id: 'persepolis-site/pine-woods', name: { fa: 'کاجستان‌های غرب صفه', en: 'The pine woods west of the terrace' }, kind: 'tree', place: 'persepolis-site', made: 'code',
  size: { w: 500, d: 745, h: 15 }, sources: ['places/persepolis-site/NOTES.md#today-the-tent-city-and-the-woods'], budget: { tris: 1500000 },
};
export function build(ctx = {}) { return pineWoods(ctx.era); }
