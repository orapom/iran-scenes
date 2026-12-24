// What lies round the statue: its first feet, still on their rock (the left shoe whole with its round toe cap and S-shaped
// laces, the right one a ruin), and six broken pieces of limbs and dress with deep pleats, on low plinths. Same frame as
// statue.js. Places read from the solved photos st-hk1 and st-hk3, the two pieces to his left estimated from st-hadi6.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { load, lod, show } from './models/load.js';

export const meta = {
  id: 'shapur-cave/fragments', name: { fa: 'پاهای نخستین و پاره‌های شکستهٔ تندیس', en: 'Original feet and broken pieces of the statue' }, kind: 'statue', place: 'shapur-cave',
  made: 'blender', generator: 'src/scenes/shapur-cave/blender/fragments.py', size: { w: 6.1, d: 5.2, h: 1.2 },
  sources: ['places/shapur-cave/NOTES.md#statue'], budget: { tris: 16000 },
};

// [model, x, y, z, turn]: y is the top of the plinth it lies on (0 = on the ground)
export const PLACES = [
  ['foot_left', 0.008, 0, 0.242, 0.16], ['foot_right', -0.71, 0, 0.229, -0.54],
  ['limb_pleated', -1.95, 0.32, 0.50, 1.50], ['cloth_round', -2.42, 0.32, -2.45, 0.5], ['cloth_pointed', -2.12, 0.32, -3.05, -0.4],
  ['block', 0.32, 0, -2.65, 0.25], ['sleeve', 3.0, 0.32, 0.35, 1.25], ['cloth_small', 3.1, 0.32, -1.15, 0.3],
];
// [x, z, width, depth, turn] of the rough plinths, 0.32 m high
export const PLINTHS = [[-1.95, 0.48, 1.0, 2.2, 0.06], [-2.27, -2.75, 0.95, 1.6, 0.1], [3.05, -0.35, 0.8, 2.5, -0.06]];

// `ctx.plinths: false` leaves the plinths out (when the scene makes its own)
export function build(ctx = {}) {
  const group = new Group(); group.name = 'fragments';
  if (ctx.plinths !== false) {
    const m = new MeshStandardMaterial({ color: 0x9b9182, roughness: 0.95 });
    for (const [x, z, w, d, a] of PLINTHS) { const b = new Mesh(new BoxGeometry(w, 0.32, d), m); b.position.set(x, 0.16, z); b.rotation.y = a; b.castShadow = b.receiveShadow = true; group.add(b); }
  }
  group.userData.ready = load('fragments').then(async ({ meshes, material }) => {
    const all = new Group();
    for (const [n, x, y, z, a] of PLACES) { const l = lod(meshes[n + '_lod0'], meshes[n + '_lod1'], material, 9); l.name = n; l.position.set(x, y - 0.01, z); l.rotation.y = a; all.add(l); }
    await show(ctx, group, all);
    return group;
  });
  group.userData.ready.catch((e) => console.error('fragments:', e));
  return group;
}
