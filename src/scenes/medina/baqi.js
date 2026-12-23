// Al-Baqi's half of the world. All of it is there from the start when the scene opens in it; opening at the mosque, only the
// wall is, and the rest is made in slices after the first frame (`late`), or at once when explore mode asks for the ground.
import { Group, Vector3, Mesh, Shape, ShapeGeometry } from 'three';
import { inside } from '../baqi/plan.js';
import { shared, material } from '../baqi/soil.js';
import { STREET } from './court-plan.js';
import { steps as terrain } from '../baqi/terrain.js';
import { steps as paths } from '../baqi/paths.js';
import { slices } from './slices.js';
import { build as wall } from '../baqi/wall-today.js';
import { build as lampPoles } from '../baqi/lamp-poles.js';
import { build as graves } from '../baqi/graves-today.js';
import { build as enclosure } from '../baqi/imams-enclosure.js';
import { build as life } from '../baqi/life.js';
import { build as entrance } from '../baqi/entrance.js';
import { build as yard } from '../baqi/yard.js';

export function baqi(ctx, V, late) {
  const root = new Group(), inner = new Group(), M = shared(ctx), W = wall(ctx), here = V.id === 'baqi'; let N = null, T = null, P = null, G = null, E = null, L = null, changed = false, shown = null;
  root.userData.noReflect = true; const street = new Mesh(new ShapeGeometry(new Shape(STREET.map(([x, z]) => ({ x, y: -z })))).rotateX(-Math.PI / 2).translate(0, -0.03, 0), material('stone', { color: '#8b8b8e' })); street.receiveShadow = true;
  const LP = lampPoles(); root.add(W, inner, street, LP); ctx.scene.add(root);
  const cam = here ? V.camera.pos : new Vector3(1e4, 0, 0), put = (o) => { inner.add(o); shown = null; }, field = function* () { const parts = []; put(G = graves(ctx, parts)); while (parts.length) { yield; parts.shift()(); shown = null; } };
  const all = [[() => terrain(ctx), (o) => root.add(T = o)], [() => paths(ctx), (o) => root.add(P = o)], [function* () { return entrance(ctx); }, (o) => root.add(N = o)], [function* () { return yard(ctx); }, (o) => root.add(o)], [function* () { put(E = enclosure(ctx)); }], [field], [function* () { put(L = life(ctx, cam)); }]];
  if (here) slices(all).finish(); else late.push(...all);
  return {
    get land() { return T.userData.land; }, get pave() { return P.userData.pave; }, get ground() { return N.userData.ground; }, solids: () => [W, E, N],
    cull(cam) {   // from the ground outside, the wall hides everything within
      const p = cam.position, on = p.y > 5 || inside(p.x, p.z) || Math.hypot(p.x - 241.7, p.z - 3.8) < 60; if (on === shown) return 0; shown = on;
      inner.traverse((o) => { if (on) o.layers.enable(0); else o.layers.disable(0); }); return on ? 1 : 0;
    },
    update(t, dt, camera) {
      changed = W.userData.update(camera); if (N) changed = N.userData.update(camera) || changed; if (E) changed = E.userData.update(camera) || changed; if (G) { G.userData.update(t, dt, camera); changed = G.userData.changed || changed; } if (L) L.userData.update(t, dt, camera); return changed;
    },
    applyColors(col, night, lamp) { M.U.uLamp.value = lamp; W.userData.applyColors(col, night); LP.userData.applyColors(col, night, lamp); if (L) L.userData.applyColors(col, night); },
  };
}
