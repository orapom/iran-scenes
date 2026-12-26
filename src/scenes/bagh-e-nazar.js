// The Nazar Garden of Kazerun (not the one of the same name in Shiraz): the long avenue of bitter oranges, seen from it towards the
// star pool, the two old cypresses and the bare ridge in the south-west (commons-28, -30). The whole garden stands on its true plan and
// may be walked. Two states: today, and about 1891, from two photographs published that year: old oranges meeting over cobbled
// walks, the crossing with its white stones, date palms, the mansion. This file only puts the parts together.
import { Color, DirectionalLight, FogExp2, Group, MathUtils, PCFShadowMap, Vector3 } from 'three';
import { partHooks } from '../lib/part.js';
import { makePeople } from '../lib/people.js';
import { makeBirdPreset } from '../lib/birds.js';
import { shared } from './bagh-e-nazar/context.js';
import { BOUNDS_1891, CAM } from './bagh-e-nazar/layout.js';
import { Forest, season } from './bagh-e-nazar/forest.js';
import { plant } from './bagh-e-nazar/planting.js';
import { build as ground, heightAt } from './bagh-e-nazar/ground.js';
import { build as grass } from './bagh-e-nazar/grass.js';
import { build as mountains } from './bagh-e-nazar/mountains.js';
import { today, complete } from './bagh-e-nazar/states.js';
import { people, birds } from './bagh-e-nazar/life.js';
import { outlineOf } from './bagh-e-nazar/layout.js';

const HEADING = 232;                                             // the set view looks south-west down the avenue

function* build(ctx) {   // stops at each yield: the page goes on while the garden is made
  const t0 = performance.now(), ms = {}, lap = (k) => { ms[k] = Math.round(performance.now() - t0); }, { scene, renderer, lights } = ctx, S = shared(ctx), old = S.era === 'complete';
  scene.fog = new FogExp2(0xffffff, 0.00014); ctx.camera.near = 0.12; ctx.camera.far = 60000;
  const F = new Forest(S); yield* plant(F, S.era); lap('trees'); const G = ground(ctx); yield; const gr = grass(ctx); yield; const hills = mountains(ctx); lap('land'); yield;
  const st = yield* (old ? complete : today)({ ...ctx, slow: true }); lap('state'); S.drawPlan(); yield;
  const life = new Group(), P = makePeople(people(S, st, heightAt)); yield; const B = makeBirdPreset('city', birds(S, ctx)); life.add(P.group, B.group); lap('life');
  const parts = [hills, G, F.group, gr, ...st.parts]; scene.add(...parts, life); S.noMirror = [gr, G.userData.plain, ...st.parts.map((p) => p.userData.halo).filter(Boolean), ...F.group.children.filter((m) => m.userData.k === 'fill' || m.userData.k === 'fruit')];
  const hooks = parts.map(partHooks), works = st.parts.map((p) => p.userData.work).filter(Boolean);

  // the sun, aimed by the sky, its shadows drawn round the eye and only when it or the eye has moved
  const R = S.phone ? 27 : 42, sun = new DirectionalLight(0xffffff, 4), at = new Vector3(0, 0, -6), dir = S.sun = new Vector3(0.4, 0.8, 0.3), was = new Vector3(), c = sun.shadow.camera;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; sun.castShadow = true; sun.shadow.mapSize.setScalar(S.phone ? 2048 : 4096); c.left = c.bottom = -R; c.right = c.top = R; c.near = 10; c.far = 260; c.updateProjectionMatrix(); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.target.position.copy(at); sun.position.copy(at).addScaledVector(dir, 130); scene.add(sun, sun.target); S.sunDir = dir;
  const shadow = (camera) => {
    dir.subVectors(sun.position, sun.target.position).normalize(); const e = camera.matrixWorld.elements, x = Math.round((camera.position.x - e[8] * 13) / 9) * 9, z = Math.round((camera.position.z - e[10] * 13) / 9) * 9;
    if (Math.abs(x - at.x) + Math.abs(z - at.z) < 10 && was.distanceTo(dir) < 0.006 && !S.shadowDirty) return; S.shadowDirty = false;
    if (Math.abs(x - at.x) + Math.abs(z - at.z) >= 10) at.set(x, 0, z); was.copy(dir); sun.target.position.copy(at); sun.position.copy(at).addScaledVector(dir, 130); sun.target.updateMatrixWorld(); S.U.uShadow.value.set(at.x, at.z, R); F.shadows(at.x, at.z, R); renderer.shadowMap.needsUpdate = true;
  };
  const C = { day: new Color('#fff0d8'), moon: new Color(old ? '#b6bccb' : '#8ea6d6'), sky: new Color('#bcd2ee'), skyN: new Color(old ? '#2b2f39' : '#25304a'), ground: new Color('#8d8a62'), groundN: new Color('#0d0d10'), haze: new Color('#d5dbe0') };
  lap('done'); if (/[?&]debug=1/.test(location.search)) window.__nazar = { ms, S, F, st, P, B, sun };
  return {
    camera: { pos: new Vector3(CAM.x, CAM.y, CAM.z), look: new Vector3(0.1, CAM.y + 4.3, CAM.z + 20), fov: 50 },
    sky: { heading: HEADING, light: sun, bortle: old ? 2 : 5, cloudFloor: 9 },
    flock: { yMin: 20, yMax: 40, zMin: 60, zMax: 120 },
    explore: {
      bounds: old ? BOUNDS_1891 : outlineOf(S.era).map(([x, z]) => [x * 0.985, z * 0.99]), ground: [G.userData.floor, ...st.floors], solids: () => st.solids, posts: [...F.posts.filter(([x, z]) => Math.abs(x) < (old ? 122 : 110) && Math.abs(z - 27) < (old ? 135 : 125)), ...st.posts],
      eye: 1.6, step: 0.42, head: 1.9, radius: 0.3, cell: 0.15, fly: { maxY: 90, up: 16 }, ...(st.levels.length ? { levelId: 'garden', levels: st.levels } : {}),
    },
    update(t, dt, camera) {
      // a tall screen steps back up the avenue, so that the oranges still frame the pool
      if (camera.aspect < 0.8 && Math.hypot(camera.position.x - CAM.x, camera.position.z - CAM.z) < 1.6 && camera.position.y < 2.4 && camera.matrixWorld.elements[10] < -0.9) { camera.position.z -= 6; camera.updateMatrixWorld(); }
      S.U.uTime.value = t; S.eye.copy(camera.position); F.update(camera); shadow(camera); for (const h of hooks) h.update(t, dt, camera); P.update(t, dt, camera); B.update(t, dt, camera);
      if (works.length && works[0]()) works.shift();
    },
    applyColors(col, night, sky) {
      const U = S.U, moon = sky?.moonlight ?? 0.6; season(S, sky?.date); U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.25, 0.8); U.uSky.value.copy(col.sky2);
      scene.fog.color.copy(col.sky3).lerp(C.haze, 0.3 * (1 - night)); scene.fog.density = 0.00014 + 0.0002 * night;
      sun.color.copy(C.day).lerp(C.moon, night); sun.intensity = MathUtils.lerp(4.3, 0.15 + (old ? 3.9 : 0.6) * moon, night);
      const { hemi, back, key } = lights; hemi.color.copy(C.sky).lerp(C.skyN, night); hemi.groundColor.copy(C.ground).lerp(C.groundN, night); hemi.intensity = MathUtils.lerp(old ? 1.95 : 2.15, old ? 14 : 0.8, night); back.intensity = key.intensity = 0;
      for (const h of hooks) h.applyColors(col, night, sky); P.applyColors(col, night); const l = U.uLamp.value * (old ? 0.12 : 0.5); P.setFill(0.5 * l, 0.4 * l, 0.28 * l); B.applyColors(col, night);
    },
  };
}

export default { id: 'bagh-e-nazar', eras: ['today', 'complete'], eraNames: { complete: { fa: 'حدود ۱۸۹۱', en: 'c. 1891' } }, label: { province: 'فارس', city: 'کازرون', place: 'باغ نظر کازرون' }, build, sitemap: () => import('./bagh-e-nazar/sitemap.js') };
