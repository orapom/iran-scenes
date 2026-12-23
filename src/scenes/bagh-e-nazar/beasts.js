// The pack animals before the mansion's door in 1891 (kitlv-81838): three at rest, all seen from the side. The left one looks away to the left under a
// wooden pack saddle and a pale cloth; the middle one, under a heap of blankets with a dark cloth hanging at its haunch, stretches its head to the
// right one, which stands towards it with its head low between two striped bags; on the ground a pale sack and a small ironbound chest. Sculpted by script
// (sculpt/beasts.py). Whether they are mules or ponies the print does not tell; colours are guesses.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould } from './geom.js';
import { sculpted } from './sculpted.js';
import { contact } from './contact.js';
import { LAWN, MANSION, PRINT } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/beasts', name: { fa: 'چارپایان باربر جلوی کوشک', en: 'Pack animals before the mansion' }, kind: 'animal', place: 'bagh-e-nazar', made: 'blender', generator: 'sculpt/beasts.py',
  size: { w: 5.6, d: 1.2, h: 1.6 }, sources: ['places/bagh-e-nazar/NOTES.md#the-beasts-of-burden-23-dec-2026-c-kitlv-81838'], budget: { tris: 30000 },
};
// coat, muzzle, blankets, -, dark cloth, leather, hoof and mane, sheepskin, then the five bands of the bags
const TONES = [[0.135, 0.088, 0.058], [0.36, 0.3, 0.235], [0.52, 0.46, 0.36], [0.3, 0.1, 0.07], [0.06, 0.048, 0.038], [0.2, 0.125, 0.07], [0.045, 0.035, 0.03], [0.3, 0.225, 0.15], [0.235, 0.085, 0.06], [0.36, 0.31, 0.225], [0.085, 0.07, 0.07], [0.25, 0.15, 0.085], [0.14, 0.055, 0.045]];
// where the middle one stands: on the print's line of sight, 39 m from the camera, 0.65 m right of its axis
export const PLACE = (() => { const dx = MANSION.x - PRINT[0], dz = MANSION.z - PRINT[1], l = Math.hypot(dx, dz), D = 39, e = 0.65; return { x: PRINT[0] + (dx * D - dz * e) / l, z: PRINT[1] + (dz * D + dx * e) / l, rot: Math.PI + Math.atan2(dx, dz) }; })();
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould();
  const B = sculpted(S, import('./sculpt/beasts-mesh.js'), matt(S, 'beasts', { grain: 0.34, size: 0.12, map: '{ float d = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) * 1.7).r; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.21, 0.145), 0.3 * smoothstep(0.55, 0.05, vWp.y) + 0.12 * smoothstep(0.5, 0.7, d)); }' }), (a, t) => { const k = TONES[t] || TONES[0], q = 0.22 + 0.78 * a; return [k[0] * q, k[1] * q, k[2] * q]; }, [0, 15], { name: 'beasts', room: [-3.1, 3.5, 0, 1.6, -0.6, 0.6] });
  // the chest between the middle one's forefeet and the third: dark boards, iron bands, a pale clasp, things laid on its lid
  M.box(0.62, 1.32, 0, 0.36, -0.62, -0.2, '#3a2a1d').box(0.6, 1.34, 0.36, 0.42, -0.64, -0.18, '#4a3625', { bottom: true }); for (const x of [0.7, 0.95, 1.22]) M.box(x - 0.022, x + 0.022, 0, 0.43, -0.65, -0.17, '#1f1c1a'); M.box(1.04, 1.12, 0.2, 0.31, -0.2, -0.165, '#8d8672').box(0.7, 1.0, 0.42, 0.5, -0.56, -0.28, '#8b7c62').box(1.06, 1.24, 0.42, 0.48, -0.5, -0.3, '#5e4a36');
  const c = M.mesh(matt(S, 'chest', { grain: 0.35, size: 0.3 }), { name: 'chest' }); // the ground is level there (ground.js: LAWN + 0.072); the cobbles lie 1.5 cm over it, the hooves sink into both by about 1 cm
  const feet = [[0, 0, 1, 0.06], [2.42, 0.25, -1, -0.12], [-1.95, -0.35, -1, 0.1]].flatMap(([x, z, f, q]) => { const k = Math.cos(q), s = Math.sin(q), at = (a, b) => [x + (a * k + b * s) * f, z + (-a * s + b * k) * f]; return [[...at(-0.05, 0), 0.95, 0.42, q, 0.5], ...[[0.53, 0.12], [0.53, -0.12], [-0.55, 0.13], [-0.55, -0.13]].map(([a, b]) => [...at(a, b), 0.17, 0.13, q, 0.75])]; });
  // too far to be told apart they are left out: from the crossing the end of the avenue shows the house's door, as light and dark, not three brown spots
  G.userData.update = (t, dt, camera) => { G.visible = Math.hypot(camera.position.x - PLACE.x, camera.position.z - PLACE.z) < 72; };
  G.add(B, c, contact([...feet, [0.97, -0.41, 0.55, 0.38, 0, 0.8], [-1.2, -0.62, 0.52, 0.36, 0.3, 0.7]], 0.026)); G.position.set(PLACE.x, LAWN + 0.075, PLACE.z); G.rotation.y = PLACE.rot; G.userData.solids = [c]; G.userData.posts = [[0, 0, 0.55], [-1.95, -0.35, 0.55], [2.42, 0.25, 0.6], [0.5, 0, 0.4], [1.9, 0.25, 0.4], [-2.5, -0.35, 0.4]].map(([a, b, r]) => { const k = Math.cos(PLACE.rot), s = Math.sin(PLACE.rot); return [PLACE.x + a * k + b * s, PLACE.z - a * s + b * k, r]; }); return G;
}
