// Al-Baqi's half of the world. Its ground, paths and wall are there from the start (walking reads them); the graves, the
// enclosures and the visitors too when the scene opens in it, else one at a time after the first frame.
import { Group, Vector3, Mesh, Shape, ShapeGeometry } from 'three';
import { inside } from '../baqi/plan.js';
import { shared } from '../baqi/soil.js';
import { STREET } from './court-plan.js';
import { build as terrain } from '../baqi/terrain.js';
import { build as paths } from '../baqi/paths.js';
import { build as wall } from '../baqi/wall-today.js';
import { build as graves } from '../baqi/graves-today.js';
import { build as enclosure } from '../baqi/imams-enclosure.js';
import { build as life } from '../baqi/life.js';

export function baqi(ctx, V) {
  const root = new Group(), inner = new Group(), M = shared(ctx), T = terrain(ctx), P = paths(ctx), W = wall(ctx), here = V.id === 'baqi';
  root.userData.noReflect = true; const street = new Mesh(new ShapeGeometry(new Shape(STREET.map(([x, z]) => ({ x, y: -z })))).rotateX(-Math.PI / 2).translate(0, -0.03, 0), M.paving); street.receiveShadow = true;
  root.add(T, P, W, inner, street); ctx.scene.add(root);
  let G = null, E = null, L = null, changed = false, shown = null;
  const todo = [() => inner.add(E = enclosure(ctx)), () => inner.add(G = here ? graves(ctx) : graves(ctx, todo)), () => inner.add(L = life(ctx, here ? V.camera.pos : new Vector3(1e4, 0, 0)))];
  if (here) { for (const f of todo) f(); todo.length = 0; }
  const times = []; let wait = 8;   // frames before the first late part, and between two
  return {
    land: T.userData.land, pave: P.userData.pave, solids: () => [W, E], late: todo, times,
    cull(cam) {   // from the ground outside, the wall hides everything within
      const p = cam.position, on = p.y > 5 || inside(p.x, p.z) || Math.hypot(p.x - 241.7, p.z - 3.8) < 60; if (on === shown) return 0; shown = on;
      inner.traverse((o) => { if (on) o.layers.enable(0); else o.layers.disable(0); }); return on ? 1 : 0;
    },
    update(t, dt, camera, look) {
      if (todo.length && --wait <= 0) { const t0 = performance.now(); todo.shift()(); times.push(Math.round(performance.now() - t0)); wait = 2; shown = null; if (L && look && L.userData.applyColors) L.userData.applyColors(look[0], look[1]); }
      changed = W.userData.update(camera); if (G) { G.userData.update(t, dt, camera); changed = G.userData.changed || changed; } if (L) L.userData.update(t, dt, camera); return changed;
    },
    applyColors(col, night, lamp) { M.U.uLamp.value = lamp; W.userData.applyColors(col, night); if (L) L.userData.applyColors(col, night); },
  };
}
