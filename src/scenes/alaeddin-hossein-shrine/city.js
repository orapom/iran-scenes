// The quarter round the shrine: every house at its true outline (OpenStreetMap, quarter-data.js), plain brick or plaster
// blocks of one to three storeys with dark window strips; the big shopping building in the south-west; the bare
// mountains of Shiraz on the horizon. Heights are estimates (grade D); streets and houses in detail come in a later pass.
import { BoxGeometry, BufferGeometry, CircleGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, Object3D, MeshStandardMaterial, Shape } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2, fbm } from '../../tex.js';
import { BLOCKS } from './quarter-data.js';
import { NORTH } from './plan.js';
import { HOUSES, REPLACED } from './precinct-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/city', name: { fa: 'محلهٔ آستانه و کوه‌ها', en: 'The Astaneh quarter and the mountains' },
  kind: 'terrain', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 9000, d: 9000, h: 500 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#surroundings', 'OpenStreetMap (ODbL), SOURCES.md'],
  budget: { tris: 40000 },
};
export function build(ctx) {
  const G = new Group(), r = rng(5), geos = []; G.name = 'city';
  // the mapped outlines, those the map lacks (read off the satellite picture), and east of them, where neither map nor picture was traced, plain
  // houses on a loose grid (no source for each)
  const more = HOUSES.map(([a, b, c, d, h]) => Object.assign([[a, c], [b, c], [b, d], [a, d]], { h })), q = rng(23), far = (x, z) => [...BLOCKS, ...more].every((p) => p.every(([a, b]) => Math.hypot(a - x, b - z) > 11)) && Math.abs(z - (118 + (x - 60) * 0.2)) > 15; for (let x = 62; x < 226; x += 15) for (let z = -218; z < 226; z += 14) { if (x < 146 && z > -138 && z < 108) continue; const X = x + q() * 3, Z = z + q() * 3; if (x > 74 && x < 94 && z < -130) continue; if (far(X, Z) && q() < 0.93) { const w = 5.4 + q() * 1.6, d = 5 + q() * 1.6, a = (q() - 0.5) * 0.12, c = Math.cos(a), s = Math.sin(a); more.push([[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [X + u * c - v * s, Z + u * s + v * c])); } }
  for (const p of [...BLOCKS.filter((_, i) => !REPLACED.includes(i)), ...more]) {
    const cx = p.reduce((a, q) => a + q[0], 0) / p.length, cz = p.reduce((a, q) => a + q[1], 0) / p.length, area = Math.abs(p.reduce((a, q, i) => { const n = p[(i + 1) % p.length]; return a + q[0] * n[1] - n[0] * q[1]; }, 0)) / 2;
    const h = p.h || area > 2500 ? p.h || 9.2 : r() < 0.6 ? 3.4 + r() * 1.4 : 6.4 + r() * 2.6, s = new Shape(); p.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), n = g.attributes.normal, q = g.attributes.position, col = new Float32Array(q.count * 3), c = new Color().setHSL(0.09 + r() * 0.02, 0.18 + r() * 0.16, 0.56 + r() * 0.16), k = new Color('#8d887e'); void cx; void cz;
    for (let i = 0; i < q.count; i++) { const up = n.getY(i) > 0.5, t = up ? k : c; col.set([t.r, t.g, t.b], i * 3); } g.setAttribute('color', new Float32BufferAttribute(col, 3)); geos.push(g);
  }
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), uLamp = { value: 0 };
  mat.onBeforeCompile = (sh) => { sh.uniforms.uLamp = uLamp; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN2;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position; vN2 = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN2; uniform float uLamp; float wGlow = 0.0;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vN2.y < 0.5) { float u = abs(vN2.x) > abs(vN2.z) ? vW.z : vW.x; vec2 q = vec2(u / 3.1, vW.y / 3.2), f = fract(q), id = floor(q); float rnd = fract(sin(dot(id + floor(vN2.xz * 3.0), vec2(12.9, 78.2))) * 43758.5);
          float aa = fwidth(q.x) + fwidth(q.y), win = smoothstep(0.32 - aa, 0.32 + aa, f.x) * smoothstep(0.68 + aa, 0.68 - aa, f.x) * smoothstep(0.34 - aa, 0.34 + aa, f.y) * smoothstep(0.76 + aa, 0.76 - aa, f.y) * step(0.45, rnd) * smoothstep(1.2, 0.3, aa);
          diffuseColor.rgb *= 0.92 + 0.08 * step(0.06, fract(vW.y / 3.2)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.17, 0.18), win * 0.85); wGlow = win * step(0.78, rnd); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * (wGlow * vec3(1.0, 0.72, 0.38) * 0.7 + diffuseColor.rgb * vec3(1.0, 0.7, 0.42) * 0.045 * exp(-vW.y * 0.2));'); };
  const m = new Mesh(mergeGeometries(geos), mat); m.castShadow = m.receiveShadow = true; m.name = 'houses'; G.add(m);
  // beyond the mapped quarter: the flat city as plain blocks on its streets' grid, out to 1.6 km, and the valley floor
  { const g = new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), im = new InstancedMesh(g, new MeshStandardMaterial({ roughness: 1 }), 2600), o = new Object3D(), c = new Color(); let k = 0; while (k < 2600) { const a = r() * Math.PI * 2, d = 232 + Math.pow(r(), 0.8) * 1400, x = Math.sin(a) * d, z = -Math.cos(a) * d; if (Math.abs(x) < 226 && Math.abs(z) < 226) continue; o.position.set(x, -0.1, z); o.rotation.y = -0.05 + (r() < 0.2 ? 0.5 : 0); const s = d > 900 ? 1.7 : 1; o.scale.set((9 + r() * 13) * s, 3.2 + r() * r() * 11, (9 + r() * 13) * s); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k++, c.setHSL(0.09, 0.14 + r() * 0.12, 0.5 + r() * 0.2)); } im.userData.noCollide = true; G.add(im);
    const fl = new Mesh(new CircleGeometry(7000, 48).rotateX(-Math.PI / 2).translate(0, -0.4, 0), new MeshStandardMaterial({ color: '#8f8676', roughness: 1 })); fl.userData.noCollide = true; G.add(fl); }
  // the ridges: Shiraz lies in a long valley running north-west; bare hills 250-500 m over it, 3-6 km off, to the north-east and south-west (ls, nd20, holy2017)
  const n1 = noise2(71, 64), P = [], C = [], N = 220, turn = NORTH * Math.PI / 180, lo = new Color('#a89680'), hi = new Color('#8f7f72');
  for (const [R, hmax, off] of [[3600, 300, 0], [5200, 520, 9]]) for (let i = 0; i < N; i++) { const f = (j) => { const a = j / N * Math.PI * 2, az = a + turn, w = 0.3 + 0.7 * Math.pow(Math.abs(Math.sin(az - 0.78 + Math.PI)), 1.2); return [Math.sin(a) * R, hmax * w * (0.35 + 0.9 * fbm(n1, j / N * 22 + off, off, 5)), -Math.cos(a) * R]; }, a = f(i), b = f((i + 1) % N); for (const [q, c] of [[[a[0], -20, a[2]], lo], [[b[0], -20, b[2]], lo], [b, hi], [[a[0], -20, a[2]], lo], [b, hi], [a, hi]]) { P.push(...q); C.push(c.r, c.g, c.b); } }
  const rg = new BufferGeometry(); rg.setAttribute('position', new Float32BufferAttribute(P, 3)); rg.setAttribute('color', new Float32BufferAttribute(C, 3)); rg.computeVertexNormals(); const ridge = new Mesh(rg, new MeshStandardMaterial({ vertexColors: true, roughness: 1, side: 2 })); ridge.userData.noCollide = true; ridge.frustumCulled = false; G.add(ridge);
  G.userData.applyColors = (col, night, sky) => { uLamp.value = sky && typeof sky.sunAlt === 'number' ? Math.min(1, Math.max(0, (4 - sky.sunAlt) / 8)) : night; void ctx; }; return G;
}
