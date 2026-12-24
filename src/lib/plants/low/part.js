// One plant of a kind alone, for the part viewer.
import { PerspectiveCamera, Vector3 } from 'three';
import { makeShrubs } from './shrubs.js';
export function lowPart(ctx, species) {
  const T = makeShrubs(ctx, { plants: [{ species, x: 0, z: 0, kind: 0, rot: 0, straight: true }], feet: false, date: '2026-05-20' }); T.sunFrom(new Vector3(0.5, 0.75, 0.45));
  const c = new PerspectiveCamera(45, 1, 0.1, 100); c.position.set(0, 1, 6); T.update(0, 0, c);   // (filled once, so that the viewer can measure it)
  T.group.userData.update = (t, dt, camera) => T.update(t, dt, camera); T.group.userData.applyColors = (c, n) => T.applyColors(c, n); return T.group;
}
