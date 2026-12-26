// The Dome of Soltaniyeh (the mausoleum of Oljeitu, 1302-1312), Zanjan, and its citadel ground, walkable inside and out.
// The opening view is the classic one, through a long lens from outside the citadel's north wall: the wall's pale stone
// edge, a stand of dry grass, and over it the buff brick gallery storey with its pointed arches, the tiled cornice, the
// stumps of eight minarets and the great pointed turquoise dome ringed by scaffolding. By night (after photos) lamps
// inside the gallery light its bays unevenly, floods at the foot throw pools of amber up the walls, the piers and
// cornice stay dark, and cold lamps on the roof pick out patches of the dome behind the scaffold.
// One thing per file in ./soltaniyeh/ (each with `meta`); the plan and the site's frame are in plan.js.
import { Vector3, Color, Group, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera } from 'three';
import { ROT, EYE, NORTH, HR, HG, world } from './soltaniyeh/plan.js';
import { shared } from './soltaniyeh/shared.js';
import { build as body } from './soltaniyeh/body.js';
import { build as gallery } from './soltaniyeh/gallery.js';
import { build as cornice } from './soltaniyeh/cornice.js';
import { build as dome } from './soltaniyeh/dome.js';
import { build as minarets, MINARETS, minaretXZ } from './soltaniyeh/minarets.js';
import { build as scaffold } from './soltaniyeh/scaffold.js';
import { build as chapel } from './soltaniyeh/chapel.js';
import { build as hall } from './soltaniyeh/hall.js';
import { build as land, heightAt } from './soltaniyeh/land.js';
import { build as grass } from './soltaniyeh/grass.js';
import { build as citadelWall } from './soltaniyeh/citadel-wall.js';
import { build as site } from './soltaniyeh/site.js';
import { build as bath } from './soltaniyeh/bath.js';
import { build as town } from './soltaniyeh/town.js';
import { build as planting } from './soltaniyeh/planting.js';
import { groundWalls, tribuneWalls, galleryWalls } from './soltaniyeh/walk.js';
import { makePeople } from '../lib/people.js';
import { makeBirds } from '../lib/birds.js';
import { lampsOn } from '../lib/sky.js';

const CAM = { pos: new Vector3(...EYE), look: new Vector3(0, 28.4, 0), fov: 11.2 };
const LIGHT_DIR = new Vector3(-0.60, 0.60, 0.53).normalize();   // from the front-left, as in the classic photo

function* build(ctx) {   // stops at each yield: the page goes on while the place is made
  const t0 = performance.now(), times = {}, T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0006); ctx.camera.near = 0.15; ctx.camera.far = 4200;
  const lightDir = LIGHT_DIR.clone(), C2 = { ...ctx, lightDir };
  const S = T('tex', () => shared(C2)), U = S.U; yield;

  // ---- the mausoleum, turned a little against the view
  const G = new Group(); G.rotation.y = ROT; scene.add(G);
  const P = {}; for (const [k, f] of Object.entries({ body, gallery, cornice, dome, minarets, scaffold, chapel, hall })) { G.add(P[k] = T(k, () => f(C2))); yield; }
  // ---- the citadel and the country round it
  for (const [k, f] of Object.entries({ land, citadelWall, site, bath, town, grass, planting })) { scene.add(P[k] = T(k, () => f(C2))); yield; }
  const parts = Object.values(P);

  // ---- people: visitors on the gravel, in the hall, on the bath's terrace; birds: swifts and pigeons at the dome
  const still = ctx.STILL, crowd = T('people', () => {
    const spots = (list, y) => list.map(([x, z, pose, rot, body, outfit]) => { const [a, b] = world(x, z); return { x: a, y, z: b, pose, rot, body, outfit }; });
    return [
      makePeople({ count: 16, palette: 'city', seed: 21, area: { x: [-26, 26], z: [27, 58] }, ground: heightAt, camera: ctx.camera.position, still }),
      makePeople({ palette: 'city', seed: 22, points: spots([[-1.6, 3.6, 'stand', 2.6, 'woman', 'manteau'], [-0.7, 3.3, 'phone', 2.9, 'man', 'jacket'], [0.6, -7.5, 'stand', 0.2, 'man', 'shirt'], [1.4, -7.9, 'stand', -0.5, 'woman', 'manteau'], [-0.2, 11.0, 'stand', 3.1, 'woman', 'chador'], [-5.4, -24.6, 'stand', 1.2, 'man', 'jacket']], 0.05), camera: ctx.camera.position, still }),
      makePeople({ palette: 'city', seed: 23, points: spots([[1.0, 17.0, 'stand', 0.3, 'woman', 'coatW'], [12.4, 12.6, 'phone', 0.9, 'man', 'jacket']], HG + 0.02), camera: ctx.camera.position, still }),
    ];
  });
  for (const c of crowd) scene.add(c.group);
  const birds = T('birds', () => {
    const perch = [2, 6, 0, 3].map((k) => { const [x, z] = world(...minaretXZ(k)); return [x, HR + MINARETS[k].h + (MINARETS[k].kind === 'cap' ? 0.05 : -0.1), z]; });
    return [makeBirds({ species: 'hoodedCrow', mode: 'perch', count: 4, perches: perch, camera: ctx.camera.position, still, sky: { x: [-40, 40], y: [36, 60], z: [-40, 40] } }),
      makeBirds({ species: 'commonSwift', mode: 'flock', count: 12, area: { x: [-45, 45], y: [26, 56], z: [-40, 45] }, around: [[0, 40, 0]], camera: ctx.camera.position, still })];
  });
  for (const b of birds) scene.add(b.group);

  // ---- the sun, its shadows fitted round the building
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 16, -3), aimed = new Vector3();
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 90, far: 320 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  sun.target.position.copy(mid); scene.add(sun, sun.target);
  const aim = (d) => { if (d.angleTo(aimed) < 0.012) return; aimed.copy(d); sun.position.copy(mid).addScaledVector(d, 200); renderer.shadowMap.needsUpdate = true; };
  aim(lightDir);

  // where the eye really is (explore mode moves the camera after update): read as each frame is drawn, and used to draw
  // the inside only from near enough to see in, and for the levels of detail
  const eye = new PerspectiveCamera(); eye.position.copy(CAM.pos); eye.fov = CAM.fov;
  const before = scene.onBeforeRender;
  scene.onBeforeRender = (r, sc, cam, ...a) => {
    before?.call(scene, r, sc, cam, ...a);
    if (cam.isOrthographicCamera) { P.site.visible = P.bath.visible = P.hall.visible = P.chapel.userData.inside.visible = P.planting.visible = P.grass.visible = true; for (const w of P.site.userData.rubble.children) w.visible = true; return; }   // explore's height fields
    if (!cam.isPerspectiveCamera) return;
    eye.position.copy(cam.position); eye.fov = cam.fov;
    const d = Math.hypot(eye.position.x, eye.position.z), y = eye.position.y, inn = d < 17.2 && y < 46;
    P.hall.visible = d < 60 && y < 48; P.chapel.userData.inside.visible = d < 60 && y < 30; P.chapel.userData.near = d < 38 && y < 17;
    P.planting.visible = P.grass.visible = !inn || y > 17;
    // through the long lens the standing grass hides the walks, the rubble walls, the bath and the people behind it
    const set = cam.fov < 32 && eye.position.z > 285; P.site.visible = P.bath.visible = !set; crowd[0].group.visible = crowd[1].group.visible = !set;
  };

  const debug = /[?&]debug=1/.test(location.search);
  if (debug) { window.__solt = { P, G, sun, times, crowd, birds, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls }; console.log('soltaniyeh start-up', Math.round(performance.now() - t0), 'ms', JSON.stringify(times)); }

  const C = { sunDay: new Color('#fff0da'), moon: new Color('#a9bce6'), skyDay: new Color('#ccd8e4'), gDay: new Color('#ab9674'), skyNight: new Color('#33476e'), gNight: new Color('#191613'), haze: new Color(), hazeDay: new Color('#e6dccb'), hazeNight: new Color('#121a2c'), rock: new Color('#a59784'), dk: new Color('#0b1120'), dayIn: new Color(1.9, 1.95, 2.0), nightIn: new Color(0.5, 0.33, 0.14) };
  const walls = groundWalls(), tribW = tribuneWalls(), galW = galleryWalls(), tmp = new Vector3();
  const oct = (r) => Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return world(Math.sin(t) * r, Math.cos(t) * r); });
  return {
    camera: CAM, sky: { ndc: [-0.8, 0.72], heading: NORTH }, flock: { yMin: 34, yMax: 56, zMin: 10, zMax: 80 },
    explore: {
      levelId: 'ground', cell: 0.16, step: 0.5,
      bounds: [[-150, 303], [150, 303], [138, -40], [66, -100], [-60, -84], [-95, -40], [-104, 60]],
      ground: [P.land.userData.near, P.citadelWall.children[0], P.site.userData.walk, P.hall.userData.floor, P.chapel.userData.floor, P.bath.userData.terrace, P.bath.userData.sides],
      solids: () => [walls, P.site.userData.blocks, P.site.userData.rubble, P.bath.userData.domes, P.town.userData.houses],
      levels: [
        { id: 'tribune', ground: [P.hall.userData.tribune], solids: () => [tribW], bounds: oct(19.2), cell: 0.08 },
        { id: 'gallery', ground: [P.gallery.userData.floor], solids: () => [galW], bounds: oct(20.6), cell: 0.08 },
      ],
      posts: [...P.hall.userData.posts.map(([x, z]) => [...world(x, z), 0.08]), ...P.planting.userData.list.filter((t) => t.kind !== 'bush' && Math.hypot(t.x, t.z) < 170).map((t) => [t.x, t.z, 0.3])],
      fly: { maxY: 90, up: 14 }, debug,
    },
    update(t, dt, camera) {
      U.uTime.value = t;
      for (const p of parts) p.userData.update?.(t, dt, eye);
      if (camera) {
        // a phone's tall frame: wide enough for the whole octagon, looking a little higher so the stone wall stays a strip
        const tall = camera.aspect < 0.8 && camera.fov < 45; CAM.look.y = camera.aspect < 0.8 ? 42 : 28.4;
        if (tall) { const fov = MathUtils.radToDeg(2 * Math.atan(0.083 / camera.aspect)); if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); } }
      }
      for (const c of crowd) c.update(t, dt, eye); for (const b of birds) b.update(t, dt, eye);
    },
    applyColors(col, night, sky) {
      const lamp = sky ? lampsOn(sky) : MathUtils.smoothstep(night, 0.35, 1);
      U.uNight.value = night; U.uLamp.value = lamp;
      // the light comes from the side the sun is on, always from in front, so the front and one side are lit
      if (sky) { const s = Math.tanh((night > 0.6 ? sky.moonDir : sky.sunDir).x * 9), alt = MathUtils.clamp(night > 0.6 ? 40 : sky.sunAlt, 14, 48) * Math.PI / 180; tmp.set((Math.abs(s) < 0.45 ? 0.45 * Math.sign(s || -1) : s) * 0.75, 0, 0.66).normalize().multiplyScalar(Math.cos(alt)); tmp.y = Math.sin(alt); aim(tmp); }
      // on a wide screen the sun and the moon are kept beside the building, not behind it: 6 to 7.5 degrees off the middle
      if (sky && ctx.camera.aspect > 1.2) for (const b of [sky.sunDir, sky.moonDir]) { const rel = Math.atan2(b.x, -b.z), h = Math.hypot(b.x, b.z), g = 0.124 * Math.tanh(rel / 0.02) + rel * 0.04; b.x = Math.sin(g) * h; b.z = -Math.cos(g) * h; }
      for (const p of parts) p.userData.applyColors?.(col, night, sky);
      S.mat.glow.color.copy(C.dayIn).multiplyScalar(1 - 0.9 * night).lerp(C.nightIn, lamp * 0.8);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.5 * (1 - night)).lerp(C.hazeNight, night * 0.7);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.00055, 0.0004, night);
      P.town.userData.hills.color.copy(C.rock).lerp(C.haze, 0.66).lerp(C.dk, night * 0.85);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunDay).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.7, 0.42, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night); hemi.intensity = MathUtils.lerp(1.45, 0.42, night);
      back.intensity = 0; key.intensity = 0;
      for (const c of crowd) { c.applyColors(col, night); c.setFill?.(0.35 * lamp, 0.27 * lamp, 0.16 * lamp); } for (const b of birds) b.applyColors(col, night);
    },
  };
}

export default { id: 'soltaniyeh', sitemap: () => import('./soltaniyeh/sitemap.js'), label: { province: 'زنجان', city: 'سلطانیه', place: 'گنبد سلطانیه' }, build };
