// The bronze boots by the entrance stair's south cheek wall: all that is left of a great standing statue, cut off above the
// knees; a dark patina, the toes rubbed bright, trouser cloth in folds over straight leather shafts (boots-statue-002, 015,
// 018, 027-030). ~2.65 m high, against visitors in 002 and the wall in white-palace-167; their place from 167's solved
// camera. The form is in boots-form.js, the patch of broken ground under them in boots-ground.js.
import { Mesh, MeshStandardMaterial, Group, Vector2, Vector3 } from 'three';
import { U } from './white-palace/stone.js';
import { placed, G_EAST } from './white-palace/plan.js';
import { bootGeometry, skin } from './boots-form.js';
import { ground, lip } from './boots-ground.js';

export const meta = {
  id: 'saadabad-palace/boots-statue', name: { fa: 'چکمه‌های برنزی', en: 'The bronze boots' },
  kind: 'statue', place: 'saadabad-palace', made: 'code', generator: 'src/scenes/saadabad-palace/boots-form.js', size: { w: 1.9, d: 1.9, h: 2.65 },
  sources: ['places/saadabad-palace/NOTES.md#the-boots-and-the-archer', 'places/saadabad-palace/refs/boots-statue'], budget: { tris: 40000, textures: 3 },
};
export const BOOTS = { x: 29.3, z: 11.0, face: 0.62 };   // the building's frame; facing east-south-east to south
export function build() {
  const g = placed('boots-statue'), s = new Group(), [normalMap, tone] = skin(), m = new MeshStandardMaterial({ vertexColors: true, map: tone, normalMap, normalScale: new Vector2(0.5, 0.5), roughnessMap: tone, roughness: 0.72, metalness: 0.2 });
  // at night the front's floodlight and the lamps reach it from before and above: shaded by the slope, tinted by the bronze itself
  const lamp = { value: new Vector3(0.62, 0.55, 0.45).normalize().applyQuaternion(g.quaternion) };
  m.onBeforeCompile = (q) => { q.uniforms.uLamp = lamp; q.fragmentShader = 'uniform vec3 uLamp;\n' + q.fragmentShader.replace('#include <emissivemap_fragment>', 'float lm = dot(normal, normalize((viewMatrix * vec4(uLamp, 0.0)).xyz)); totalEmissiveRadiance *= diffuseColor.rgb * (0.22 + 1.1 * pow(max(0.0, lm * 0.6 + 0.4), 1.6));'); };
  for (const [leg, z, turn, o] of [['left', -0.37, 0.12, -1], ['right', 0.37, -0.62, 1]]) { const b = new Mesh(bootGeometry(leg, o), m); b.position.set(0, 0.006, z); b.rotation.y = turn; b.castShadow = b.receiveShadow = true; b.name = `boot-${leg}`; s.add(b); }
  const pad = ground(); s.position.set(BOOTS.x, G_EAST + 0.02, BOOTS.z); s.rotation.y = pad.rotation.y = -BOOTS.face; pad.position.copy(s.position);
  const c = Math.cos(BOOTS.face), k = Math.sin(BOOTS.face), edge = lip((x, z) => [BOOTS.x + c * x - k * z, BOOTS.z + k * x + c * z], G_EAST + 0.02);
  g.add(s, pad, edge); g.userData.solids = [s];
  g.userData.applyColors = () => { m.emissive.copy(U.uFlood.value).multiplyScalar(0.75 * U.uNight.value); pad.material.emissive.copy(U.uFlood.value).multiplyScalar(0.3 * U.uNight.value); };   // the front's floodlight on the bronze and the ground
  return g;
}
