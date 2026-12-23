// The water places at the edge of the dome hall: two rock-cut cisterns joined by a channel, the larger with two steps, the smaller with one,
// about 81 m from the mouth (sizes from the sources; they differ), and a dry stone tank by the way north, 15 ft over the hall's floor.
import { BoxGeometry, Group, Mesh, MeshLambertMaterial, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { build as rock } from './rock.js';
import { LIGHT_GLSL } from './light.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/cisterns', name: { fa: 'دو آب‌انبار و حوض خشک', en: 'Two cisterns and the dry tank' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 32, d: 8, h: 6 }, sources: ['places/shapur-cave/NOTES.md#cave'], budget: { tris: 9000 },
};
export const CISTERN = [-14.2, -11.2, -83.5], TANK = [9.2, -7.4, -85.5];
function water(ctx) {      // still and black; it gives back the lamp one carries and the grey of the passage
  const { light } = shared(ctx), m = new MeshLambertMaterial({ color: 0x0b0d0b }); m.userData.caveLit = light;
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, light.U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + LIGHT_GLSL).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    { vec3 P = (cToCave * vec4(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, 1.0)).xyz, V = normalize(cEye - P), N = normalize(vec3(0.004 * sin(P.x * 9.0 + P.z * 4.0), 1.0, 0.004 * sin(P.z * 11.0))), R = reflect(-V, N); float f = 0.03 + 0.97 * pow(1.0 - max(0.0, V.y), 5.0);
      vec3 q = P + R * 5.0; reflectedLight.directDiffuse = vec3(0.0); reflectedLight.indirectDiffuse = diffuseColor.rgb * cProbe(P + vec3(0.0, 0.5, 0.0), vec3(0.0, 1.0, 0.0)) + f * (0.4 * cProbe(q, -R) + 0.35 * cTorchAt(q, -R)) + cTorch * vec3(1.0, 0.86, 0.66) * 1.5 * pow(max(0.0, dot(R, V)), 900.0); }`); };
  m.customProgramCacheKey = () => 'cave-water'; return m;
}
const rim = (w, d, x, z, y, t = 0.32, h = 0.5) => [new BoxGeometry(w + 2 * t, h, t, 10, 2, 2).translate(x, y, z - d / 2 - t / 2), new BoxGeometry(w + 2 * t, h, t, 10, 2, 2).translate(x, y, z + d / 2 + t / 2), new BoxGeometry(t, h, d, 2, 2, 8).translate(x - w / 2 - t / 2, y, z), new BoxGeometry(t, h, d, 2, 2, 8).translate(x + w / 2 + t / 2, y, z)];
export function build(ctx) {
  const g = new Group(), [x, y, z] = CISTERN, r = ctx.rng ? ctx.rng(81) : Math.random, B = []; g.name = 'cisterns';
  B.push(...rim(4, 3, x, z, y - 0.5, 0.34, 1.24), ...rim(2, 1.5, x + 4.6, z + 0.5, y - 0.5, 0.3, 1.24));      // lined edges, a hand's breadth over the floor
  for (const [w, u, v, k] of [[1.6, x, z + 1.28, 0], [1.6, x, z + 0.98, 1], [1, x + 4.6, z + 1.08, 0]]) B.push(new BoxGeometry(w, 0.3, 0.32, 5, 1, 2).translate(u, y - 0.36 - k * 0.24, v));      // the steps down into the water
  const [a, b, c] = TANK; B.push(...rim(6.1, 3, a, c, b - 0.9, 0.35, 1.8), new BoxGeometry(6.8, 0.3, 3.7, 6, 1, 4).translate(a, b - 1.85, c), new BoxGeometry(6.9, 3.6, 3.8, 9, 6, 6).translate(a, b - 3.6, c));
  const m = mergeGeometries(B), p = m.attributes.position; for (let i = 0; i < p.count; i++) { const u = Math.sin(p.getX(i) * 7.7 + p.getZ(i) * 5.3 + p.getY(i) * 3.1) * 0.03; p.setXYZ(i, p.getX(i) + u, p.getY(i) + (p.getY(i) > y + 0.1 ? -Math.abs(u) : 0), p.getZ(i) + u * 0.7 + (r() - 0.5) * 0.01); } m.computeVertexNormals();
  const stones = new Mesh(m, rock(ctx, { kind: 'stone', color: 0x6f6456 })); g.add(stones); const wm = water(ctx);
  for (const [w, d, u, v, h] of [[4, 3, x, z, y - 0.42], [2, 1.5, x + 4.6, z + 0.5, y - 0.46], [0.94, 0.16, x + 2.8, z + 0.3, y + 0.035]]) { const q = new Mesh(new PlaneGeometry(w + 0.1, d + 0.1).rotateX(-Math.PI / 2), wm); q.position.set(u, h, v); q.userData.noCollide = true; g.add(q); }
  return g;
}
