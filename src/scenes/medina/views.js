// The two opening views of the one world: from the mosque's south court, and from Uthman's grave in Al-Baqi.
import { Vector3, MathUtils } from 'three';
import { CAM as C0, HEADING } from '../prophets-mosque/plan.js';
import { CAMS } from '../baqi/plan.js';

const UP = new Vector3(0, 1, 0), view = (c) => { const h = MathUtils.degToRad(c.heading), p = MathUtils.degToRad(c.pitch), pos = new Vector3(...c.pos); return { pos, look: new Vector3(Math.sin(h) * Math.cos(p), Math.sin(p), -Math.cos(h) * Math.cos(p)).multiplyScalar(60).add(pos), fov: c.fov }; };

export const VIEWS = {
  mosque: () => ({
    id: 'mosque', camera: { pos: new Vector3(...C0.pos), look: new Vector3(...C0.look), fov: C0.fov }, sky: { heading: HEADING, lim: 3.2 },
    flock: { yMin: 22, yMax: 48, zMin: -120, zMax: -30 },
    phone(camera) {
      // a portrait phone: the classic upright photo (tasnim15, tasnim17): a little further back, aimed
      // between the White Dome and the main minaret so both domes and the minaret stand in the narrow frame
      camera.position.x += 5; camera.position.z += 18; camera.rotateOnWorldAxis(UP, -0.087); camera.rotateX(0.075);
      if (camera.fov !== 54) { camera.fov = 54; camera.updateProjectionMatrix(); }
    },
  }),
  baqi: () => {
    const q = new URLSearchParams(location.search).get('cam'), c = CAMS[q in CAMS ? q : 'east'];
    return { id: 'baqi', camera: view(c), sky: { heading: c.heading, lim: 3.5 }, flock: { yMin: 14, yMax: 40, zMin: -60, zMax: 60 },
      phone(camera) {   // to the edge of the paving and a little left and up: the visitors' path in the picture, less paving before it
        if (q && q !== 'east') return; camera.position.x -= 1.9; camera.position.z += 0.4; camera.rotateOnWorldAxis(UP, 0.07); camera.rotateX(0.075);
      } };
  },
};
