// The opening view of about 1910, kept apart from the world so that a switch of state has its camera at once. `?cam=` picks
// another: `panorama` (the place of old-commons-before) and `photo` (of old-commons-khalili) stand where those two pictures were taken.
import { Vector3 } from 'three';
import { height, rad } from './plan.js';
const UP = new Vector3(0, 1, 0);
export const CAMS = {
  open: { pos: [346, height(346, 19) + 1.6, 19], heading: 280, pitch: 6, fov: 41 },
  panorama: { pos: [233, 15.3, 19], heading: 77, pitch: -1.65, fov: 35.3 },
  photo: { pos: [244.5, height(244.5, -9.2) + 1.6, -9.2], heading: 129.7, pitch: 7.5, fov: 27.4 },
};
export function view() {
  const q = new URLSearchParams(location.search).get('cam'), id = q in CAMS ? q : 'open', c = CAMS[id], h = rad(c.heading), p = rad(c.pitch), pos = new Vector3(...c.pos);
  return { id, camera: { pos, look: new Vector3(Math.sin(h) * Math.cos(p), Math.sin(p), -Math.cos(h) * Math.cos(p)).multiplyScalar(60).add(pos), fov: c.fov }, sky: { heading: c.heading, bortle: 2, dry: true }, flock: { yMin: 20, yMax: 42, zMin: -70, zMax: 40 },
    phone(camera) { if (id === 'open') { camera.rotateOnWorldAxis(UP, 0.155); camera.rotateX(0.015); if (camera.fov !== 62) { camera.fov = 62; camera.updateProjectionMatrix(); } } } };
}
