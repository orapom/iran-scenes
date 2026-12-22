// Medina: the Prophet's Mosque with its courts and the city, and Al-Baqi beside it, as one world at true scale. Both scenes
// (prophets-mosque.js, baqi.js) build it and differ only in where they open (views.js). What is built when, and what is
// drawn from where: PLAN.md.
import { MathUtils } from 'three';
import { VIEWS } from './views.js';
import { light } from './light.js';
import { build as ridge } from './ridge.js';
import { MARBLE, COURT_BOUNDS, BAQI_BOUNDS, COURT_UMBRELLAS } from './court-plan.js';
import { mosque } from './mosque.js';
import { baqi } from './baqi.js';
import { slices } from './slices.js';
import { firstShaders } from './shaders.js';

export function world(ctx, which) {
  const t0 = performance.now(), V = VIEWS[which](), { scene, renderer, STILL } = ctx, debug = /[?&]debug=1/.test(location.search);
  ctx.camera.far = 3000; const before = new Set(scene.children);
  const late = slices([]), Q = mosque(ctx, V, MARBLE, COURT_UMBRELLAS, late), B = baqi(ctx, V, late), H = ridge(), S = light(ctx, V.camera.pos, V.camera.look);
  scene.add(H);
  const { U } = Q;
  let open = 1, openTo = 1, first = true, frames = 0, asked = 0;
  // read as the frame is drawn, not in update(): on the flights to and from the set view the eye is only known here
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = (r, sc, cam, ...a) => { if (prev) prev.call(scene, r, sc, cam, ...a); if (cam !== ctx.camera) return; const c = Q.cull(cam) | B.cull(cam); if (c) renderer.shadowMap.needsUpdate = true; };
  if (STILL) late.finish();
  const made = (list) => () => { late.finish(); return list(); };   // explore mode asks for the ground: what is still to be made is made now
  const own = scene.children.filter((o) => !before.has(o));
  if (debug) { window.__medina = { scene, U, Q, B, S, late, view: V.id }; console.log('medina build ms', Math.round(performance.now() - t0), V.id); }
  return {
    camera: V.camera, sky: V.sky, flock: V.flock,
    update(t, dt, camera) {
      U.uTime.value = t; if (late.left && ++frames > 6) late.run(8);
      // the umbrellas open and fold slowly (a few minutes in reality; ~20 s here)
      open += Math.sign(openTo - open) * Math.min(Math.abs(openTo - open), dt * 0.05); U.uOpen.value = open * open * (3 - 2 * open);
      if (Math.abs(openTo - open) > 1e-4) renderer.shadowMap.needsUpdate = true;
      S.update(camera); Q.update(t, dt, camera); if (B.update(t, dt, camera)) renderer.shadowMap.needsUpdate = true;
      if (V.phone && camera.aspect < 0.8 && camera.position.distanceTo(V.camera.pos) < 12) V.phone(camera);   // last: a visitor's own eye is left alone
      if (asked < 2) { if (!asked++) { Q.cull(camera); B.cull(camera); firstShaders(ctx, camera, own, Q.mirror); } else firstShaders(ctx, camera, scene.children, Q.mirror); }
    },
    applyColors(col, night, sky) {
      const alt = sky && sky.sunAlt !== undefined ? sky.sunAlt : null, lamp = alt !== null ? MathUtils.smoothstep(-alt, -4, 4) : MathUtils.smoothstep(night, 0.3, 1);
      U.uNight.value = night; U.uLamp.value = lamp;
      openTo = (alt ?? (night > 0.5 ? -20 : 40)) > 8 ? 1 : 0;   // open once the sun is ~8 deg up, folded in the evening and at night
      if (STILL || first) { open = openTo; first = false; }
      S.applyColors(night, sky); Q.applyColors(col, night); B.applyColors(col, night, lamp); H.userData.applyColors(col, night, S.dir);
    },
    explore: {
      bounds: COURT_BOUNDS, ground: made(() => [Q.floor, B.pave]), solids: Q.solids, posts: Q.posts, cell: 0.2,
      levels: [Q.roofLevel, { id: 'baqi', ground: made(() => [B.land, B.pave]), solids: B.solids, cell: 0.25, bounds: BAQI_BOUNDS }],
      fly: { maxY: 140, up: 30 },
    },
  };
}
