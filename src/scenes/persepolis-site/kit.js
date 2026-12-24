// A small kit for today's plain things round the terrace (offices, cabins, roofs, tent frames, walls, benches): boxes, posts and sheets, each with its own colour, gathered into one mesh a place. Lit by the site's own sun; at night
// the windows and lamps given with `glow` shine. Terrace metres.
import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { landH } from './ground.js';
import { groundAt } from './tomb-land.js';
import { lampU, noiseTex } from './stone.js';

// the ground round the terrace, whichever land lies there
export const landY = (x, z, C = false) => (x > 205 || z > 560 ? groundAt(x, z, C) : landH(x, z, C));
// painted plaster, block and concrete of today: a fine grain, slow patches, thin runs under the edges, dust at the foot; no picture
let kitM = null;
export function kitMaterial(color = null) {   // color: a material of its own in that one colour (for a mesh without colours, under another light)
  if (kitM && color === null) return kitM; const m = new MeshStandardMaterial(color === null ? { vertexColors: true, roughness: 0.88, metalness: 0.02, side: 2 } : { color, roughness: 0.92 }); if (color === null) kitM = m;
  m.onBeforeCompile = (sh) => { sh.uniforms.nTex = { value: noiseTex() }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKw, vKn, vWp, vWn;').replace('#include <project_vertex>', '#include <project_vertex>\nvKw = vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vKn = vWn = mat3(modelMatrix) * normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKw, vKn, vWp, vWn; uniform sampler2D nTex; vec2 kB;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(vKn), an = abs(n); vec2 p = an.y > 0.7 ? vKw.xz : vec2(dot(vKw.xz, normalize(vec2(-n.z, n.x) + 1e-5)), vKw.y); float w = length(fwidth(p)), nk = 1.0 - smoothstep(0.004, 0.03, w), mk = 1.0 - smoothstep(0.06, 0.4, w);
        vec4 a = texture2D(nTex, p * 0.045 + 0.3), b = texture2D(nTex, p * 0.41 + 0.6), c = texture2D(nTex, p * 3.1), s = texture2D(nTex, vec2(p.x * 0.55, p.y * 0.05)); float side = 1.0 - step(0.7, an.y);
        float k = 1.0 + (a.r - 0.5) * 0.34 + (b.g - 0.5) * 0.3 * mk + (c.r - 0.5) * 0.26 * nk; k *= 1.0 - side * 0.16 * smoothstep(0.5, 0.85, s.b * 0.7 + b.a * 0.3); diffuseColor.rgb *= k; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.84, 0.74, 0.6), 0.38 * smoothstep(0.45, 0.8, a.b * 0.6 + b.r * 0.4)); kB = (c.gb - 0.5) * 0.5 * nk + (b.gb - 0.5) * 0.22 * mk; }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 t9 = normalize(cross(normal, vec3(0.13, 0.98, 0.11)) + 1e-4); normal = normalize(normal + t9 * kB.x + cross(normal, t9) * kB.y); }'); };
  m.customProgramCacheKey = () => 'pss-kit' + (color === null); return m;
}
export class Kit {
  constructor() { this.g = []; this.w = []; }
  put(geo, color, glow = false) { const q = geo.index ? geo.toNonIndexed() : geo, n = q.attributes.position.count, c = new Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } q.setAttribute('color', new Float32BufferAttribute(a, 3)); q.deleteAttribute('uv'); (glow ? this.w : this.g).push(q); return this; }
  // a box: its foot's middle at (x, y, z), w along the direction a (radians, from +x toward -z), d across it
  box(x, y, z, w, h, d, a, color, glow) { return this.put(new BoxGeometry(w, h, d).translate(0, h / 2, 0).rotateY(a).translate(x, y, z), color, glow); }
  rod(p, q, r, color, n = 5) { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz), g = new CylinderGeometry(r, r, L, n, 1, true); g.rotateZ(-Math.acos(dy / L)).rotateY(-Math.atan2(dz, dx)).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); return this.put(g, color); }
  tri(a, b, c, color) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([...a, ...b, ...c], 3)); g.computeVertexNormals(); return this.put(g, color); }
  // a house on four corners [[x, z] x 4] (its long side first to second): walls, a flat roof with its edge, doors and windows along both long sides
  house(P, { h = 3.2, wall = 0xcfc3ab, roof = 0xb9b08f, edge = 0.35, bay = 3.4, sill = 1.0, y = null, slope = 0, trim = 0x6d5a48 } = {}) {
    const [a, b, , d] = P, L = Math.hypot(b[0] - a[0], b[1] - a[1]), D = Math.hypot(d[0] - a[0], d[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), cx = P.reduce((s, p) => s + p[0], 0) / 4, cz = P.reduce((s, p) => s + p[1], 0) / 4, ys = P.map(([x, z]) => landY(x, z)), y0 = y ?? Math.max(...ys) - 0.1, lo = Math.min(...ys) - 0.6;
    const at = (u, v) => [cx + u * Math.cos(t) + v * Math.sin(t), cz - u * Math.sin(t) + v * Math.cos(t)];
    if (y0 - lo > 0.2) this.box(cx, lo, cz, L + 0.5, y0 - lo, D + 0.5, t, 0x9a8f7c); this.box(cx, y0, cz, L, h, D, t, wall); this.box(cx, y0 + h, cz, L + 2 * edge, 0.18, D + 2 * edge, t, roof); void slope;
    for (const s of [-1, 1]) { const n = Math.max(1, Math.floor((L - 1) / bay)); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * bay, door = i % 4 === 1 && s > 0, [x, z] = at(u, s * (D / 2 + 0.02)); door ? this.box(x, y0, z, 1.0, 2.1, 0.06, t, trim) : this.box(x, y0 + sill, z, 1.5, h - sill - 0.7, 0.06, t, 0x2e3a40, true); if (!door) this.box(x, y0 + sill - 0.08, z, 1.7, 0.08, 0.16, t, 0xe0d8c6); } }
    return { at, y: y0, L, D, t, cx, cz };
  }
  // a wall along points, following the ground
  wall(P, h, th, color, { step = 4, cap = null, y = landY } = {}) { for (let k = 1; k < P.length; k++) { const [a, b] = P[k - 1], [c, d] = P[k], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / step)), t = Math.atan2(-(d - b), c - a); for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, x = a + (c - a) * s, z = b + (d - b) * s, g = y(x, z); this.box(x, g - 0.8, z, L / n + 0.05, h + 0.8, th, t, color); if (cap) this.box(x, g + h, z, L / n + 0.05, 0.09, th + 0.12, t, cap); } } return this; }
  build(site, name, { cast = true, solid = true } = {}) {
    if (this.g.length) { const m = new Mesh(mergeGeometries(this.g), kitMaterial()); m.name = name; m.castShadow = cast; m.receiveShadow = true; if (!solid) m.userData.noCollide = true; site.add(m); }
    if (this.w.length) { const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: 0xffb765, emissiveIntensity: 0 }), m = new Mesh(mergeGeometries(this.w), mat); m.name = name + '-windows'; m.userData.noCollide = true; m.onBeforeRender = () => { mat.emissiveIntensity = 0.75 * lampU.lampK.value; }; site.add(m); }
    return site;
  }
}
export const meta = {
  id: 'persepolis-site/kit', name: { fa: 'جعبه‌ابزار بناهای امروز', en: 'A kit for today\'s plain buildings' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 14, d: 6, h: 3.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 1500 },
};
export async function build() { const { Group } = await import('three'), k = new Kit(), g = new Group(); k.house([[-7, -3], [7, -3], [7, 3], [-7, 3]], { y: 0 }); return k.build(g, 'house'); }
