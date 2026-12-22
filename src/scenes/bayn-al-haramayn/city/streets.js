// The floor of the town: asphalt between the blocks, each block raised by its kerb with a strip of pavement before the houses, bare earth on the
// open grounds. At night the street lamps leave soft pools, dimmer than the plaza. Block outlines: OpenStreetMap; kerb height assumed.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { night } from '../floor-shader.js';
import { PLAZA } from '../plan.js';
import { pit } from '../husayn-inside/plan.js';
import { flat } from '../shapes.js';
import { pairs, unpack } from './mesh.js';
import { HULL, OPEN, SLABS } from './town-data.js';

export const meta = {
  id: 'bayn-al-haramayn/town-streets', name: { fa: 'خیابان‌ها و پیاده‌روهای شهر', en: 'Town streets, kerbs and pavements' }, kind: 'terrain', place: 'bayn-al-haramayn', made: 'code',
  size: { w: 1450, d: 1280, h: 0.2 }, sources: ['city/make-town.py', 'plan-data.js'], budget: { tris: 8000 },
};
const KERB = 0.1;
export function build() {
  const g = new Group(); g.name = 'town-streets';
  const mat = (color, off, pool, slabs) => { const earth = pool < 0.1, m = new MeshStandardMaterial({ color, roughness: 0.95, polygonOffset: !!off, polygonOffsetFactor: off, polygonOffsetUnits: off * 10 });
    m.onBeforeCompile = (s) => { s.uniforms.uN = night; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uN;\nfloat th(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }\nfloat tn(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); return mix(mix(th(i), th(i + vec2(1, 0)), q.x), mix(th(i + vec2(0, 1)), th(i + vec2(1, 1)), q.x), q.y); }')
        .replace('#include <color_fragment>', `diffuseColor.rgb *= ${earth ? '0.62 + 0.42 * tn(vP.xz * 0.045) + 0.24 * tn(vP.xz * vec2(0.09, 0.5)) + 0.14 * tn(vP.xz * 1.9)' : '0.82 + 0.22 * tn(vP.xz * 0.16) + 0.14 * tn(vP.xz * 1.7)'};
diffuseColor.rgb *= 0.93 + 0.14 * mix(th(floor(vP.xz * 45.0)), 0.5, smoothstep(0.01, 0.04, fwidth(vP.x) + fwidth(vP.z)));${slabs ? ' { vec2 k = vec2(dot(vP.xz, vec2(0.978, 0.208)), dot(vP.xz, vec2(-0.208, 0.978))) / 0.4, w = fwidth(k), e = abs(fract(k) - 0.5); float j = max(smoothstep(0.5 - 0.03 - w.x, 0.5, e.x), smoothstep(0.5 - 0.03 - w.y, 0.5, e.y)) * (1.0 - smoothstep(0.15, 0.6, max(w.x, w.y))); diffuseColor.rgb *= (1.0 - 0.3 * j) * (0.94 + 0.12 * th(floor(k))); }' : ''}`)
        .replace('#include <emissivemap_fragment>', `{ totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.87, 0.70) * uN * ${pool.toFixed(2)} * (0.18 + 0.14 * tn(vP.xz * 0.05)); }`); };
    m.customProgramCacheKey = () => `bh-street-${pool}-${!!slabs}`; return m; };
  const add = (geo, m, name) => { const q = new Mesh(geo, m); q.name = name; q.receiveShadow = true; g.add(q); return q; };
  const slabs = unpack(SLABS).map((s) => s.p), P = [], N = [];
  for (const p of slabs) p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L]; for (const [q, y] of [[a, -0.14], [b, -0.14], [b, KERB], [a, -0.14], [b, KERB], [a, KERB]]) { P.push(q[0], y, q[1]); N.push(...n); } });
  const kerb = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('normal', new Float32BufferAttribute(N, 3));
  const road = add(flat(pairs(HULL), -0.01, [PLAZA.p, pit()]), mat('#74716b', 0, 0.75), 'asphalt'); const bare = add(mergeGeometries(OPEN.map((p) => flat(pairs(p), 0.03))), mat('#b29a78', -1, 0.03), 'bare-ground');
  const paved = add(mergeGeometries(slabs.map((p) => flat(p, KERB))), mat('#b9b1a3', 0, 0.34, true), 'pavements'); add(kerb, mat('#d0cabd', 0, 0.34), 'kerbs').material.side = 2;
  g.userData.tris = g.children.reduce((s, m) => s + (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3, 0); g.userData.floors = [road, bare, paved]; return g;
}
