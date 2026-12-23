// The seminary's garden by night (photo ap-seminary-1 shows its lamps: a bulb hung in the vault of each bay, and a floodlight on an arm
// at the roof's edge): light worked out by place in the shader, so that it falls on walls, trunks and leaves alike and dies
// away from each lamp, without a lamp added to the scene.
//   const L = gardenLight(ctx); L.M.brick     the shrine's own material, lit by these lamps instead of its even glow
//   L.patch(material, key)                    the same light on a material of one's own
import { Vector4 } from 'three';
import { RANGE } from './rooms-plan.js';
import { WEST } from './plan.js';
import { CUT } from './seminary-corner.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/garden-light', name: { fa: 'نور شب باغچهٔ مدرسه', en: "The night light of the seminary's garden" },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1, d: 1, h: 0 }, sources: ['reference photos ap-seminary-1, ap-seminary-2 (SOURCES.md)'], budget: { tris: 12, textures: 0 },
};
const [CX0, CX1, CZ0, CZ1] = WEST.court, Y = RANGE.court;
export const BAYS = { long: 5, short: 3 };
// the bulbs, one in each vault, 0.75 m behind the face; and the floodlight
export const BULBS = [...Array.from({ length: BAYS.long }, (_, i) => CZ0 + (i + 0.5) * (CZ1 - CZ0) / BAYS.long).flatMap((z) => [[CX0 - 0.75, z], [CX1 + 0.75, CZ0 + (z - CZ0) * (1 - CUT / (CZ1 - CZ0))]]), ...Array.from({ length: BAYS.short }, (_, i) => CX0 + (i + 0.5) * (CX1 - CX0) / BAYS.short).flatMap((x) => [[x, CZ0 - 0.75], [CX0 + (x - CX0) * (1 - CUT / (CX1 - CX0)), CZ1 + 0.75]])].map(([x, z]) => [x, Y + 3.15, z]);
export const FLOOD = [CX1 - 0.7, 6.55, CZ1 - 1.2];
const KEPT = new WeakMap();
export function gardenLight(ctx) {
  let L = KEPT.get(ctx); if (L) return L; const { M, U, plainOf } = shared(ctx), n = BULBS.length + 1, uL = { value: [...BULBS.map((p) => new Vector4(...p, 1)), new Vector4(...FLOOD, 0)] };
  const patch = (m, key = '') => { const f = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.uniforms.uGLamp = uL; sh.uniforms.uGOn = U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 gp = vec4(position, 1.0);\n#ifdef USE_INSTANCING\ngp = instanceMatrix * gp;\n#endif\nvGp = (modelMatrix * gp).xyz; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vGp; uniform vec4 uGLamp[${n}]; uniform float uGOn;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if (uGOn > 0.01) { vec3 gn = normalize((vec4(normal, 0.0) * viewMatrix).xyz), ge = vec3(0.0); for (int i = 0; i < ${n}; i++) { vec3 d = uGLamp[i].xyz - vGp; float q = dot(d, d), c = clamp(dot(normalize(d), gn) * 0.8 + 0.2, 0.0, 1.0); ge += uGLamp[i].w > 0.5 ? vec3(1.0, 0.83, 0.58) * 1.05 * c / (1.0 + q * 0.75) : vec3(0.92, 0.96, 1.0) * 2.6 * c / (1.0 + q * 0.05); } totalEmissiveRadiance += diffuseColor.rgb * ge * uGOn; }
    if (uGOn < 0.99) { vec3 gn = normalize((vec4(normal, 0.0) * viewMatrix).xyz); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.97, 0.9) * (1.0 - uGOn) * ${/leaf|core|bark/.test(key) ? '0.07' : '0.3'} * (0.8 + 0.2 * gn.y); }   // by day what sky and pale paving throw into the bays (ap-seminary-1: soft light on pale plaster)`); }; m.customProgramCacheKey = () => `${k}-garden2${key}`; return m; };
  const own = {}; L = { patch, M: new Proxy(own, { get(o, name) { if (!o[name]) { const b = M[name], m = b.clone(); [m.onBeforeCompile, m.customProgramCacheKey] = plainOf.get(name); m.name = `${name}-garden`; m.emissiveIntensity = 0; if (b.emissiveMap) m.emissiveMap = b.emissiveMap; o[name] = patch(m); } return o[name]; } }) };
  KEPT.set(ctx, L); return L;
}
export function build(ctx) { return gardenLight(ctx).M.brick; }
