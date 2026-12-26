// Birds for every scene, built once and reused: see src/lib/birds/README.md.
//   import { makeBirds, makeBirdPreset, skyFlock } from '../lib/birds.js';
import { makeBirds } from './birds/flock.js';
import { Group as _Group, Vector3 } from 'three';
import { bandAhead, BAND } from './birds/band.js';
import { SPECIES as _SPECIES } from './birds/species.js';
export { makeBirds, birdShapes, rngOf } from './birds/flock.js';
export { makeBirdPreset, PRESETS } from './birds/presets.js';
export { SPECIES, HABITATS } from './birds/species.js';
export { birdGeometry } from './birds/geometry.js';
export { birdMaterial } from './birds/material.js';

// A drop-in for the engine's own flock (src/engine.js): one species crossing the view now and then (every 25-70 s) in the
// same band of sky. `band` is the scene's `flock` ({ yMin, yMax, zMin, zMax }); `camera` its PerspectiveCamera. With `look`
// (the point the opening view looks at) the band lies across the view whichever way it looks (birds/band.js).
export function skyFlock({ band = {}, camera, look = null, species = 'rockPigeon', count = 24, seed = 1, still = false, interval = [25, 70] } = {}) {
  const fov = camera?.fov ?? 42, at = look && camera ? bandAhead(camera.position, look, fov, band) : { turn: 0, band: { ...BAND, ...band }, camZ: camera?.position?.z ?? 0 };
  const b = at.band, camZ = at.camZ;
  const half = Math.tan((fov / 2) * Math.PI / 180) * Math.max(10, camZ - b.zMin) * 2.2 + 10;   // wide screens included
  const F = makeBirds({ species, count, seed, still, mode: 'flock', path: 'cross', circle: false, interval, camera: at.turn ? undefined : camera,
    area: { x: [-half, half], y: [b.yMin, b.yMax], z: [b.zMin, b.zMax] } });
  if (!at.turn) return F;
  F.group.position.set(at.x, 0, at.z); F.group.rotation.y = at.turn; F.group.updateMatrixWorld();
  const update = F.update, eye = new Vector3();   // (the birds are drawn finer or coarser by their distance, in their own frame)
  F.update = (t, dt, cam) => { F.group.updateWorldMatrix(true, false); update.call(F, t, dt, cam && F.group.worldToLocal(cam.isCamera ? cam.getWorldPosition(eye) : eye.copy(cam))); };
  return F;
}

// The part (src/lib/README.md): one bird of each species, perched in a row on the ground, for the part viewer
export const meta = {
  id: 'shared/birds', name: { fa: 'پرندگان: همهٔ گونه‌ها', en: 'Birds: every species' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 23, d: 1, h: 1.3 },
  sources: ['src/lib/birds/README.md', 'src/lib/birds/species.js'],
  budget: { tris: 60000 },
};
export function build(ctx) {
  const names = Object.keys(_SPECIES), G = new _Group(); G.name = meta.id;
  const sets = names.map((species, i) => makeBirds({ species, mode: 'perch', count: 1, perches: [{ x: (i - (names.length - 1) / 2) * 1.0, y: 0, z: 0, dir: 0 }], still: true, always: true, seed: i + 1, lod: { fixed: 'near' } }));
  for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, camera) => { for (const s of sets) s.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => { for (const s of sets) s.applyColors(col, night); };
  return G;
}
