// Fish and sea life for every water scene, built once and reused: see src/lib/fish/README.md.
//   import { makeFish, makeFishPreset } from '../lib/fish.js';
export { makeFish, WATERS } from './fish/school.js';
export { makeFishPreset, PRESETS } from './fish/presets.js';
export { SPECIES, HABITATS } from './fish/species.js';
export { fishGeometry } from './fish/geometry.js';
export { fishMaterial, WATER } from './fish/material.js';
export { makeSurface } from './fish/surface.js';
export { skinTexture } from './fish/paint.js';

// The part (src/lib/README.md): one of each animal, side by side in clear water, for the part viewer
import { Group as _Group } from 'three';
import { makeFish as _makeFish } from './fish/school.js';
import { SPECIES as _SPECIES } from './fish/species.js';
export const meta = {
  id: 'shared/fish', name: { fa: 'ماهی‌ها و جانوران دریا', en: 'Fish and sea life: every species' },
  kind: 'animal', place: 'shared', made: 'code',
  size: { w: 40, d: 4, h: 3 },
  sources: ['src/lib/fish/README.md', 'src/lib/fish/species.js'],
  budget: { tris: 80000 },
};
export function build(ctx) {
  const names = Object.keys(_SPECIES), G = new _Group(); G.name = meta.id;
  const sets = names.map((species, i) => _makeFish({ species, count: 1, mode: 'single', water: false, still: true, seed: i + 1, lod: { fixed: 'near' },
    area: { center: [(i - (names.length - 1) / 2) * 2.0, 0], r: 0.01 }, depth: [1.5, 1.5] }));
  for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, camera) => { for (const s of sets) s.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => { for (const s of sets) s.applyColors(col, night); };
  return G;
}
