// Small things every part of the tower uses: a mesh that casts and takes shadows, and the outside stains' place.
import { Mesh, Group } from 'three';
export function mesh(geo, mat, name, o = {}) {
  const m = new Mesh(geo.build(), mat); m.name = name; m.castShadow = o.cast !== false; m.receiveShadow = true; m.matrixAutoUpdate = false;
  if (o.noCollide) m.userData.noCollide = true; return m;
}
export const group = (name, ...kids) => { const g = new Group(); g.name = name; for (const k of kids) if (k) g.add(k); return g; };
export const where = (az, y) => [az / 360, y / 26];         // the place of a point in the outside stains' map
export const whereIn = (p) => [(p[0] + p[2] * 0.7) / 7, (p[1] + p[2] * 0.3) / 7];
export const tone = (r, k = 0.2) => { const v = 1 - k / 2 + r() * k, w = (r() - 0.5) * k * 0.5; return [v * (1 + w), v, v * (1 - w)]; };
