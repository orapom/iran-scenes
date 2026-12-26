// Chogha Zanbil (Dur-Untash), near Shush, Khuzestan: the ziggurat and holy city of the Elamite king Untash-Napirisha, about
// 1250 BC, whole and walkable, in two states: 'today', the ruin as the photographs show it, and 'complete', the city as it was
// built and planned (README.md says what is proven and what is inferred). Both open on the classic view from the south corner,
// looking due north, with the south-west face on the left and the south-east face on the right.
// Scene frame: metres, the ziggurat's centre at 0,0, y 0 its paved court; +x south-east, +z south-west.
import { beginMaking, askCore, allMade, endMaking } from './chogha-zanbil/made.js';
import { Vector3, Color, DirectionalLight, FogExp2, PCFShadowMap, MathUtils } from 'three';
import { U } from './chogha-zanbil/shade.js';
import { masonry } from './chogha-zanbil/masonry-material.js';
import { groundMaterial } from './chogha-zanbil/ground-material.js';
import { makeLand, landMeshes } from './chogha-zanbil/land.js';
import { makeToday } from './chogha-zanbil/ziggurat-today.js';
import { makeComplete } from './chogha-zanbil/ziggurat-complete.js';
import { makeEnclosures } from './chogha-zanbil/enclosures.js';
import { makeTemples } from './chogha-zanbil/temples.js';
import { makePalaces } from './chogha-zanbil/palaces.js';
import { makeCourts } from './chogha-zanbil/courts.js';
import { makeCourtRubble } from './chogha-zanbil/court-rubble.js';
import { makeGuardHut } from './chogha-zanbil/guard-hut.js';
import { makeScrub } from './chogha-zanbil/scrub.js';
import { makeFolk } from './chogha-zanbil/folk.js';
import { makeRiver } from './chogha-zanbil/river.js';
import { makeFires } from './chogha-zanbil/fires.js';
import { fields } from './chogha-zanbil/loose-bricks.js';
import { makeCamp } from './chogha-zanbil/camp.js';
import { makeGuardians } from './chogha-zanbil/guardians.js';
import { sunLight } from '../lib/sun-light.js';
import { aimLamps } from './chogha-zanbil/lamps.js';
import { Footing } from './chogha-zanbil/footing.js';
import { OUTER } from './chogha-zanbil/plan.js';

// what stands in each state, in the order it is built: name, maker (city) => object
const BOTH = [['courts', makeCourts], ['enclosures', makeEnclosures], ['temples', makeTemples], ['palaces', makePalaces], ['camp', makeCamp], ['river', makeRiver], ['scrub', makeScrub], ['fires', makeFires], ['folk', makeFolk]];
const NOW = [['ziggurat', Object.assign((c) => makeToday(c.feet, c.brick), { steps: (c) => makeToday.steps(c.feet, c.brick) })], ['fields', fields], ...BOTH, ['rubble', makeCourtRubble], ['hut', makeGuardHut]];
const OLD = [['ziggurat', makeComplete], ['guardians', makeGuardians], ...BOTH];

const ERA = { value: 'today' };
// the camera of the classic photograph (NOTES.md#camera): 240 m from the centre, the eye 3.2 m over the court
const VIEW = { wide: { pos: [157, 3.3, 160], look: [0, 13.2, 1.5], fov: 25.4 }, tall: { pos: [157, 3.3, 160], look: [0, 30, 0.5], fov: 62 } };
const KEY = { az: 252, el: 44 };   // the afternoon sun: the south-west face lit, the south-east one in its own shade (r51)
const bearing = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180, E = Math.sin(a), N = Math.cos(a), k = Math.SQRT1_2; return new Vector3(k * (E - N) * Math.cos(e), Math.sin(e), -k * (E + N) * Math.cos(e)); };

function* build(ctx) {
  const t0 = performance.now(), times = {}, dbg = /[?&]debug=1/.test(location.search);
  const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round((times[k] || 0) + performance.now() - a); return r; };
  const { scene, renderer, lights } = ctx, era = ctx.era || 'today', old = era === 'complete'; ERA.value = era;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0005);

  beginMaking(ctx); if (!old) askCore();
  const L = T('land', () => makeLand(era)), feet = { g: new Footing(L.height), t1: new Footing(), t2: new Footing(), t3: new Footing(), t4: new Footing(), tomb: new Footing() };
  const brick = T('brick', () => masonry({ age: old ? 0 : 1 })); yield;
  const earth = T('earth', () => groundMaterial({ era })); yield;
  { const it = landMeshes(L, earth); for (;;) { const r = T('ground', () => it.next()); if (r.done) { scene.add(r.value); break; } yield; } }
  // what stands on it, one thing after another
  const parts = [], city = { ctx, era, L, feet, brick, eye: new Vector3(...VIEW.wide.pos), R: ctx.rng(1250), night: { value: 0 }, lamps: [] };
  const mods = []; yield* allMade(); endMaking();
  for (const [k, f] of old ? OLD : NOW) { if (f.steps) { const it = f.steps(city); for (;;) { const r = T(k, () => it.next()); if (r.done) { mods.push(r.value); break; } yield; } } else mods.push(T(k, () => f(city))); yield; }
  for (const o of mods) if (o) { scene.add(o); parts.push(o); }

  const sun = new DirectionalLight(0xffffff, 3);
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.06; sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  const focus = new Vector3(20, 0, 20), want = new Vector3(); let half = 130;
  const area = () => [[focus.x - half, -8, focus.z - half], [focus.x + half, 46, focus.z + half]];   // what the shadow picture holds
  const light = sunLight(ctx, sun, { north: 45, box: area(), dir: bearing(KEY.az, KEY.el), nightDir: bearing(318, 38), bias: 0.28 });   // the real sun, by night the moon (src/lib/sun-light.js)
  const cam = { pos: new Vector3(...VIEW.wide.pos), look: new Vector3(...VIEW.wide.look), fov: VIEW.wide.fov };
  let stale = 6, last = -1; const hazeDay = new Color(0xd3cdc2), warm = new Color(0xfff1dc), moon = new Color(0xa9bbdc);
  if (dbg) window.__cz = { scene, sun, L, feet, times, era };
  times.total = Math.round(performance.now() - t0);

  return {
    camera: cam, sky: { heading: 0, ndc: [-0.66, 0.74] },
    flock: { yMin: 34, yMax: 62, zMin: -60, zMax: 60 },
    explore: {
      bounds: OUTER.map(([x, z]) => [x * 1.35, z * 1.35]), levelId: 'g', terrain: feet.g, eye: 1.6, step: 0.45, head: 1.95, radius: 0.3,
      levels: old ? ['t1', 't2', 't3', 't4', 'tomb'].filter((k) => feet[k].n).map((id) => ({ id, terrain: feet[id] })) : [...(feet.tomb.n ? [{ id: 'tomb', terrain: feet.tomb }] : [])],
      fly: { maxY: 420, up: 28, speed: 16 }, debug: dbg,
    },
    update(t, dt, camera) {
      U.uTime.value = t; const tall = camera.aspect < 0.85, v = tall ? VIEW.tall : VIEW.wide; cam.pos.set(...v.pos); cam.look.set(...v.look);
      let fov = tall ? MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(16)) / camera.aspect)) : camera.aspect < 1.5 ? v.fov * 1.5 / camera.aspect : v.fov;
      if (window.__cz?.cam) { cam.pos.fromArray(window.__cz.cam[0]); cam.look.fromArray(window.__cz.cam[1]); fov = window.__cz.cam[2] || 60; camera.position.copy(cam.pos); }
      if (Math.abs(camera.fov - fov) > 0.01 || camera.far < 9000) { camera.far = 9000;   // (the plain beyond the river)
        camera.fov = fov; camera.updateProjectionMatrix(); }
      for (const p of parts) p.userData.update?.(t, dt, camera); aimLamps(city.lamps, camera.position);
      // the shadows follow the visitor; from the set view they lie on the ziggurat
      if (camera.position.distanceTo(cam.pos) < 3 && !window.__cz?.cam) want.set(20, 0, 20); else { camera.getWorldDirection(want).setY(0).normalize().multiplyScalar(70).add(camera.position).setY(0); if (Math.max(Math.abs(camera.position.x), Math.abs(camera.position.z)) < 75) want.multiplyScalar(0.3); }
      if (want.distanceTo(focus) > 28) { focus.copy(want); light.fit(area()); }
      { const e = camera.position.y > 60 ? Math.min(420, 130 + (camera.position.y - 60) * 0.9) : 130; if (Math.abs(e - half) > 25) { half = e; light.fit(area()); } }   // seen from high up, the shadows reach over the whole city
      if (city.redraw) { stale = Math.max(stale, city.redraw); city.redraw = 0; }
      if (stale > 0) { renderer.shadowMap.needsUpdate = true; stale--; }
    },
    applyColors(col, night, sky) {
      U.uNight.value = night; city.night.value = night; for (const p of parts) p.userData.applyColors?.(col, night);
      light.follow(sky, night); if (Math.abs(night - last) > 0.02) { last = night; stale = Math.max(stale, 1); }
      sun.color.copy(warm).lerp(moon, night); sun.intensity = MathUtils.lerp(4.1, era === 'complete' ? 0.6 : 0.95, night) * light.k;
      lights.hemi.color.copy(col.sky1).lerp(new Color(0xffffff), MathUtils.lerp(0.42, 0.15, night)); lights.hemi.groundColor.set(night > 0.5 ? 0x3a2c22 : 0xb98d66);
      lights.hemi.intensity = MathUtils.lerp(1.45, 0.75, night); lights.back.intensity = MathUtils.lerp(0.25, 0.05, night); lights.key.intensity = 0;
      U.uHaze.value.copy(col.sky3).lerp(hazeDay, 0.3 * (1 - night)).multiplyScalar(1 + 0.28 * (1 - night)); U.uHazeK.value = MathUtils.lerp(0.00062, 0.0004, night); scene.fog.density = MathUtils.lerp(0.0004, 0.0004, night);
    },
  };
}

export default {
  id: 'chogha-zanbil', eras: ['today', 'complete'], label: { province: 'خوزستان', city: 'شوش', place: 'چغازنبیل' }, build,
  shared: [ERA, U],
  sky: { date: '2027-04-08', time: '16:20' },
  sitemap: () => import('./chogha-zanbil/sitemap.js'),
};
