// Soft dark patches where something stands on the ground: the light that does not get under a hoof or a chest. Flat pieces laid just over the ground,
// darkest in their middle; the sun's own shadow is the shadow map's.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';

export const meta = {
  id: 'bagh-e-nazar/contact', name: { fa: 'سایهٔ تماس', en: 'Contact shade' }, kind: 'prop', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1, d: 0, h: 1 }, sources: ['places/bagh-e-nazar/NOTES.md#the-beasts-of-burden-23-dec-2026-c-kitlv-81838'], budget: { tris: 60 },
};
// list: [x, z, half width, half depth, turn, darkness]
export function contact(list, y) {
  const P = [], U = [], C = [], I = []; for (const [x, z, a, b, q, k] of list) { const n = P.length / 3, c = Math.cos(q), s = Math.sin(q); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + u * a * c + v * b * s, y, z - u * a * s + v * b * c); U.push(u, v); C.push(k, k, k); } I.push(n, n + 2, n + 1, n, n + 3, n + 2); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 color; varying vec3 vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = vec3(uv, color.r);'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vK;').replace('#include <opaque_fragment>', 'float q = max(0.0, 1.0 - dot(vK.xy, vK.xy)); diffuseColor.a = vK.z * q * q * (3.0 - 2.0 * q);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'bnz-contact'; const o = new Mesh(g, m); o.name = 'contact-shade'; o.userData.noCollide = true; o.renderOrder = 1; return o;
}
export const build = () => contact([[0, 0, 0.5, 0.5, 0, 0.6]], 0.01);
