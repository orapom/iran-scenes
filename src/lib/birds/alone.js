// One bird of a species standing alone, for the part viewer: birdAlone('rockNuthatch', meta.id)
import { makeBirds } from './flock.js';

export function birdAlone(name, id) {
  const F = makeBirds({ species: name, mode: 'perch', count: 1, perches: [{ x: 0, y: 0, z: 0, dir: 0 }], restless: 0, always: true, seed: 3, lod: { fixed: 'near' } });
  const G = F.group; G.name = id;
  G.userData.update = (t, dt, camera) => F.update(t, dt, camera); G.userData.applyColors = (col, night) => F.applyColors(col, night);
  return G;
}
