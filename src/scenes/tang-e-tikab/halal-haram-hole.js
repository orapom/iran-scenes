// «سوراخ حلال حروم»: the hole through the west jamb of Tikab cave's mouth that people creep through. Outside a pale recess and, at waist height in its back, a hollow into which one
// goes feet first; then a bend as narrow as a body; inside a bright slanting lens beside the head of a standing person, its lower edge rubbed smooth and brown (cave.jpg,
// frames hh-a to hh-j). The shape is hole-field.js, cut out of the gorge's solid and meshed at 3 cm (bake/bake-rock.mjs hole); the main rock leaves this place open.
import { CustomBlending, OneFactor, OneMinusSrcAlphaFactor, BufferAttribute, BufferGeometry, Group, Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import * as HOLE from './hole-data.js';
import * as FAR from './hole-far.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { unpack, bytes } from './rock.js';
import { build as rockMaterial } from './rock-material.js';
import { U } from './light.js';
import { holeXZ } from './hole-field.js';
export const meta = {
  id: 'tang-e-tikab/halal-haram-hole', name: { fa: 'سوراخ حلال حروم', en: 'Halal-Haram Hole' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 9.2, d: 8.2, h: 5 }, sources: ['places/tang-e-tikab/NOTES.md#halal-haram-hole', 'cave.jpg'], budget: { tris: 70000 },
};
// An eye used to the dark of the cave sees the daylight in the hole far too bright: a pale veil across the passage, seen from inside only, gone when one comes close to it; by night the same veil is dark, for the lamps light the far slope and the opening should only glimmer
const [VX, VZ] = holeXZ(-15.95, 5.13), [IX, IZ] = holeXZ(-14.95, 5.60);
function glare() {
  const m = new Mesh(new PlaneGeometry(1.6, 1.2), new ShaderMaterial({ transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, uniforms: { uNight: U.uNight, uSunCol: U.uSunCol },
    vertexShader: 'varying vec2 vP; varying float vK; void main() { vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0)); vK = smoothstep(0.7, 1.7, dot(cameraPosition - (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, n)); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uNight; uniform vec3 uSunCol; varying vec2 vP; varying float vK; void main() { float e = length(vP * vec2(1.0, 1.7)); gl_FragColor = vec4(vec3(1.0, 0.985, 0.93) * vK * (1.0 - uNight) * (0.34 + 0.40 * smoothstep(0.05, 0.42, e)), vK * uNight * 0.80); }' }));
  m.position.set(VX, 44.5, VZ); m.lookAt(IX, 44.52, IZ); m.renderOrder = 5; m.userData.noCollide = true; m.name = 'glare'; return m;
}
export function build(ctx) {
  const g = new Group(); unpack(HOLE, rockMaterial(ctx), g, []); const m = g.children[0], near = m.geometry; m.userData.noCollide = true; if (ctx.standalone) return g;
  // from further off, as from the opening view, a tenth of the triangles over the same points
  const I = new Uint8Array(FAR.N * 4); MeshoptDecoder.decodeIndexBuffer(I, FAR.N, 4, bytes(FAR.DATA)); const far = new BufferGeometry(); for (const k in near.attributes) far.setAttribute(k, near.attributes[k]); far.setIndex(new BufferAttribute(new Uint32Array(I.buffer), 1)); far.boundingSphere = near.boundingSphere;
  const veil = glare(); g.add(veil); m.geometry = far;
  g.userData.update = (t, dt, cam) => { const d = cam.position.distanceTo(veil.position), k = d < (m.geometry === near ? 13 : 12); m.geometry = k ? near : far; veil.visible = k; };
  return g;
}
