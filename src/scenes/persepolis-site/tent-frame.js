// One tent's frame as it stands today, the cloth gone: pale grey steel pipe with rust coming through. A small spoked cap over two crown rings; from the lower ring two struts to each of four straight bars, which lie as chords of the
// eaves ring; under each bar a pair of raking legs; between the bars a rafter to the ring and a fan of thin posts at its foot; upright posts under the ring; an open box frame within, at the back. Our own construction from the
// proportions of photographs of 2012 and 2017 (NOTES.md, "Today: the tent city and the woods"); 13 m across, as published. Frame: y 0 the floor, +x toward the avenue.
import { BufferAttribute, CylinderGeometry, MeshStandardMaterial, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lampU, noiseTex } from './stone.js';

export const pipe = (p, q, r = 0.035, n = 5) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz) || 1e-6; return new CylinderGeometry(r, r, L, n, 1, true).rotateZ(-Math.acos(dy / L)).rotateY(-Math.atan2(dz, dx)).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); };
export const hoop = (R, y, r, seg = 36) => new TorusGeometry(R, r, 5, seg).rotateX(Math.PI / 2).translate(0, y, 0);
const at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r];
export function tentFrame() {
  const G = [], P = (...a) => G.push(pipe(...a)), R = 6.5, E = 3.45, c = 4.25, H = 4.95, q = Math.PI / 4;
  G.push(hoop(R, E, 0.04, 44), hoop(1.55, H, 0.045, 28), hoop(2.1, H + 0.36, 0.035, 30)); P([0, H + 0.36, 0], [0, H + 1.02, 0], 0.035); G.push(new CylinderGeometry(0.11, 0.11, 0.12, 8).translate(0, H + 1.0, 0));
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * q; P([0, H + 0.98, 0], at(a, 2.1, H + 0.37), 0.028); P(at(a, 1.55, H), at(a, 1.62, H + 0.36), 0.022); }
  for (let i = 0; i < 4; i++) {
    const a = i * 2 * q, [ca, sa] = [Math.cos(a), Math.sin(a)], M = (u, v, y) => [ca * u - sa * v, y, sa * u + ca * v], h = Math.sqrt(R * R - c * c);
    P(M(c, -h, E + 0.04), M(c, h, E + 0.04), 0.042); for (const s of [-1, 1]) { P(M(1.1, s * 1.1, H), M(c, 0, E + 0.05), 0.04); P(M(c, 0, E), M(6.15, s * 3.0, 0), 0.055, 6); }
    P(M(1.55, 0, H), M(c, 0, E + 0.08), 0.045);
    const d = a + q; P(at(d, 1.55, H), at(d, R, E), 0.045); for (const k of [-0.09, -0.03, 0.05]) P(at(d, R, E), at(d + k, R + 0.35, 0), 0.026); for (const k of [-0.27, 0.27]) P(at(d + k, R, E), at(d + k, R, 0), 0.024);
  }
  // the box within: four posts, a frame at their heads, another at the door's height
  const B = [[-5.6, -1.2], [-3.4, -1.2], [-3.4, 1.2], [-5.6, 1.2]]; for (let i = 0; i < 4; i++) { const [x, z] = B[i], [u, w] = B[(i + 1) % 4]; P([x, 0, z], [x, 2.75, z], 0.03); P([x, 2.75, z], [u, 2.75, w], 0.028); if (i !== 1) P([x, 1.0, z], [u, 1.0, w], 0.02); }
  return mergeGeometries(G);
}
// from far off: rings and legs only
export function tentFrameFar() {
  const G = [], R = 6.5, E = 3.45, c = 4.25, H = 4.95; G.push(new TorusGeometry(R, 0.05, 3, 20).rotateX(Math.PI / 2).translate(0, E, 0), new TorusGeometry(2.0, 0.07, 3, 10).rotateX(Math.PI / 2).translate(0, H + 0.2, 0));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, M = (u, v, y) => [Math.cos(a) * u - Math.sin(a) * v, y, Math.sin(a) * u + Math.cos(a) * v]; for (const s of [-1, 1]) G.push(pipe(M(c, 0, E), M(6.15, s * 3, 0), 0.055, 3)); G.push(pipe(M(1.55, 0, H), M(c, 0, E), 0.05, 3), pipe(at(a + 0.785, 1.55, H), at(a + 0.785, R, E), 0.05, 3), pipe(at(a + 0.785, R, E), at(a + 0.785, R + 0.2, 0), 0.05, 3), pipe([0, H + 1, 0], at(a + 0.785, 2.1, H + 0.36), 0.035, 3)); }
  return mergeGeometries(G);
}
// painted pipe, rust breaking through in patches and runs: paint and rust as colours, how much rust 0..1
export function pipeMaterial(paint = 0xc6c4ba, rust = 0.42, key = 'tent') {
  const m = new MeshStandardMaterial({ color: paint, roughness: 0.6, metalness: 0.05 }); void lampU;
  m.onBeforeCompile = (sh) => { sh.uniforms.nTex = { value: noiseTex() }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRw;').replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\n vRw = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#else\n vRw = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRw; uniform sampler2D nTex;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec4 a = texture2D(nTex, vRw.xz * 0.23 + vRw.y * vec2(0.31, 0.17)), b = texture2D(nTex, vRw.zy * 1.7 + vRw.x); float r9 = smoothstep(${(0.8 - rust * 0.4).toFixed(3)}, ${(0.9 - rust * 0.4).toFixed(3)}, a.r * 0.45 + b.g * 0.55); diffuseColor.rgb = mix(diffuseColor.rgb * (0.86 + 0.28 * a.b), mix(vec3(0.27, 0.13, 0.06), vec3(0.42, 0.21, 0.08), b.b), r9); }`); };
  m.customProgramCacheKey = () => 'pss-pipe-' + key; return m;
}
export const meta = {
  id: 'persepolis-site/tent-frame', name: { fa: 'اسکلت یک چادر', en: 'The frame of one tent' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 13.7, d: 13.7, h: 6.0 }, sources: ['places/persepolis-site/NOTES.md#today-the-tent-city-and-the-woods'], budget: { tris: 3200 },
};
export async function build() { const { Mesh } = await import('three'), m = new Mesh(tentFrame(), pipeMaterial()); m.castShadow = true; return m; }
