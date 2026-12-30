// The door to the plain's better plants: the bushes (shrubs.js) are made once the opening view stands, a few milliseconds at a time, and take the place of
// landscape.js's plain crowns; the grass, weeds and stones underfoot (meadow.js) come when the visitor sets out from the set view.
import { shaders } from '../share.js';
import { CAM, groundY } from '../site.js';
import { grows } from './where.js';

export function plain({ era, trees, list, camera, land, far }, { scene, real, renderer, shown }) {
  let S = null, M = null, asked = 0; const whole = era === 'complete', wait = () => new Promise((r) => setTimeout(r, 4));
  const run = async (g) => { let t = performance.now(); for (;;) { const q = g.next(); if (q.done) return q.value; if (performance.now() - t > 6) { await wait(); t = performance.now(); } } };
  async function load() {
    await shown;   // (the bushes are photographed on a canvas of their own (gorge/impostor.js), and opening one waits for every shader still in the card's queue: 3.1 s in one go after a change of state in the air over the gorge, when the first picture needs 27, 29 Dec 2026)
    const [a, b] = await Promise.all([import('./shrubs.js'), import('./meadow.js')]), g = await run(a.steps(list, land.lift)); await wait();
    await shaders(renderer, g); scene.add(g); for (const m of trees) m.visible = false; S = g;
    if (!whole) { await wait(); const w = grows(land); M = b.build({ ...w, far }); M.visible = false; await shaders(renderer, M); scene.add(M); }
    asked = 3;
  }
  return {
    get busy() { return asked < 3 || !!(M?.visible && M.userData.busy); },
    update(cam, beyond = false) {   // (beyond: on the way to a place that is still being made: no grass is planted under the flight, 3 ms a picture)
      if (!asked) { asked = 1; setTimeout(() => { asked = 2; load().catch((e) => { asked = 3; console.error(e); }); }, 400); }
      S?.userData.near(cam); if (!M) return;
      const p = cam.position, on = Math.hypot(p.x - CAM.x, p.y - CAM.y, p.z - CAM.z) > 7 && p.y - groundY(p.x, p.z) < 26 && p.x > -900 && p.x < 1100 && p.z > -620 && p.z < 1100; M.visible = on; if (on && !beyond) M.userData.near(cam);
    },
  };
}
