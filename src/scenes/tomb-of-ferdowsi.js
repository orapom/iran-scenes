// Tomb of Ferdowsi, Tus: the whole garden at its true plan (./tomb-of-ferdowsi/plan.js), opening on the visitors' view of
// the seated poet in his lily pond with the marble mausoleum rising on its terrace beyond the long pool. Walkable: the
// plaza, the terrace by its four stairs, the gallery inside the tomb by its west door, the hall under the terrace by
// the two sunken stairs. A clear Khorasan day, the sun high on the left; by night the tomb is floodlit gold and lies
// doubled in the dark water between the lamps. One part per file in ./tomb-of-ferdowsi/; places/tomb-of-ferdowsi/ has
// the measurements and sources.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, Group } from 'three';
import { sharedSteps, LIGHT_DIR } from './tomb-of-ferdowsi/context.js';
import { tombSteps } from './tomb-of-ferdowsi/tomb.js';
import { build as terrace } from './tomb-of-ferdowsi/terrace.js';
import { buildSteps as gardenSteps, plants } from './tomb-of-ferdowsi/garden.js';
import { build as fountains, CLUSTER } from './tomb-of-ferdowsi/fountain.js';
import { lamps } from './tomb-of-ferdowsi/lamps.js';
import { pool } from './tomb-of-ferdowsi/water.js';
import { trees3d } from './tomb-of-ferdowsi/trees.js';
import { statue } from './tomb-of-ferdowsi/statue.js';
import { pond, WATER } from './tomb-of-ferdowsi/pond.js';
import { visitors } from './tomb-of-ferdowsi/visitors.js';
import { build as hall } from './tomb-of-ferdowsi/hall.js';
import { POOL, POND, STATUE, LAMPS, TER } from './tomb-of-ferdowsi/plan.js';
import { ROOMS } from './tomb-of-ferdowsi/rooms.js';
import { sunLight } from '../lib/sun-light.js';

// the statue with the tomb behind it (r050 and many visitors' photos): standing at the south-west corner of his lily
// pond, ~10 m from the seated poet, who is seen ~50 degrees from his front on the right (face, both hands, the book);
// the whole tomb on its terrace on the left, 70 m off beyond the end of the long pool. The phone stands a little further
// back and east, where the two draw close enough together for its narrow frame.
const VIEW = {
  wide: { pos: new Vector3(32.4, 1.6, 65.3), look: new Vector3(32.0, 5.0, 45.0), fov: 58 },
  tall: { pos: new Vector3(35.4, 1.6, 72.5), look: new Vector3(30.2, 6.4, 45.0), fov: 60 },
};
const CAM = { pos: new Vector3(), look: new Vector3(), fov: 54 };
const SUN_NDC = [-0.12, 0.76];   // high on the left over the trees beside the tomb, the side the key light comes from

function* build(ctx) {
  const t0 = performance.now(); yield;
  const { scene, renderer, lights } = ctx; const S = yield* sharedSteps(ctx); yield; const { U, noise, marble } = S; const lightDir = LIGHT_DIR;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0028);
  ctx.camera.far = 2000;
  const out = new Group(); scene.add(out);   // everything under the sky (hidden while one is down in the hall)

  const TB = yield* tombSteps(U, marble); yield; out.add(TB.group);
  const TR = terrace(ctx); yield; const G = yield* gardenSteps(ctx); yield; const FT = fountains(ctx); const LM = lamps(ctx, LAMPS); out.add(TR, G, FT, LM);
  const ST = statue(U, { x: STATUE.x, z: STATUE.z, wy: WATER, yaw: STATUE.yaw, still: !!ctx.STILL }); out.add(ST.group);
  let statueDone = ctx.STILL ? ST.step(1e9) : false;   // a still picture renders once: carve it now
  let aspect0 = 0;
  const setView = (a, camera) => { const v = a < 0.8 ? VIEW.tall : VIEW.wide; CAM.pos.copy(v.pos); CAM.look.copy(v.look); CAM.fov = v.fov;
    if (camera && a !== aspect0) { aspect0 = a; camera.fov = v.fov * (a < 0.8 ? 1.3 : 1); camera.updateProjectionMatrix(); } };
  setView((renderer.domElement.parentElement?.clientWidth || innerWidth) / (renderer.domElement.parentElement?.clientHeight || innerHeight));
  const T3 = trees3d(undefined, U.uLamp), trees = plants(); yield; T3.plant(out, trees, lightDir); yield;
  const people = visitors(ctx, 'out', CAM.pos); yield; for (const c of people) out.add(c.group);

  // the two mirrors: the long pool and the statue's pond. Left out of them: halos, jets, people, the low garden (none of it stands high enough to be mirrored), and for the pond's
  // soft mirror the fine carving (its coarse one stands in)
  const glow = []; out.traverse((o) => { if (o.userData.glow) glow.push(o); });
  const skip = () => [...glow, FT, G, ...people.map((c) => c.group), ...(ST.mirror.fine ? [ST.mirror.fine] : [])], only = () => (ST.mirror.coarse ? [ST.mirror.coarse] : []);
  const water = pool(renderer, noise, lightDir, { w: POOL.hw * 2, l: POOL.zNear - POOL.zFar, cx: 0, cz: (POOL.zNear + POOL.zFar) / 2, y: POOL.water, step: CLUSTER.step, first: CLUSTER.first, ring: CLUSTER.ring }, skip, only);
  out.add(water.mesh);
  const PE = pond(ctx, { side: 1, mirror: { renderer, sunDir: lightDir, skip, only } }), PW = pond(ctx, { side: -1 }), pondW = PE.userData.water; yield; out.add(PE, PW, pondW.mesh);

  // the real sun, by night the moon, with shadows (src/lib/sun-light.js), fitted round the tomb, the plaza and the ponds
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.05;
  const light = sunLight(ctx, sun, { north: 44.9, box: [[-52, -3, -24], [60, 20, 90]], dir: lightDir, bias: 0.1 });
  scene.add(sun, sun.target);

  // the rooms inside: built on the first need (exploring, or a camera near a door), shown only from in or near them
  let HL = null, inPeople = null;
  const rooms = () => {
    if (!HL) { HL = hall(ctx); HL.visible = false; inPeople = visitors(ctx, 'hall', CAM.pos); for (const c of inPeople) HL.add(c.group); scene.add(HL); if (night0 >= 0) { HL.userData.applyColors(null, night0); for (const c of inPeople) { c.applyColors(null, 1); c.setFill(0.6, 0.55, 0.5); } } }
    return HL.userData;
  };
  // for the walking grids: everything shown while they are read (the next picture hides again what is out of sight)
  const open = () => { const r = rooms(); HL.visible = out.visible = true; return r; };
  let night0 = -1;

  // what is seen from where: down in the hall nothing under the sky, outside no room (settled as each picture is
  // drawn, from where the eye then is: exploring moves it after update())
  scene.onBeforeRender = (r, sc2, cam) => {
    if (cam !== ctx.camera) return;
    const e = cam.position, h = TER.half, x = Math.abs(e.x), z = Math.abs(e.z);
    const below = e.y < 0.6 && x < h - 0.35 && z < h - 0.35, inTomb = x < 6.2 && z < 6.2 && e.y > TER.h && e.y < 19;
    const near = below || inTomb || (e.x < -5 && e.x > -24 && z < 15 && e.y < 6);
    if (near) rooms(); if (HL) HL.visible = near;
    out.visible = !((below && e.x > -11.5) || (inTomb && e.x > -4));
  };

  if (/[?&]debug=1/.test(location.search)) window.__ferdowsi = { out, people, water, pondW, G, FT, buildMs: Math.round(performance.now() - t0), sun, TB, TR, ST, CAM, VIEW, rooms, tris: () => renderer.info.render.triangles };

  const C = {
    sunDay: new Color('#fff2de'), moon: new Color('#8ea6d6'), skyDay: new Color('#b9d0ea'), gDay: new Color('#9a927e'), skyNight: new Color('#1d2a44'), gNight: new Color('#0b0c10'),
    haze: new Color(), hazeDay: new Color('#d3dce6'), hazeNight: new Color('#18202e'), sunCol: new Color(),
  };
  // tree trunks, lamps, fountain basins and the statue as discs, for walking
  const posts = [...trees.filter((t) => t.kind !== 'bush').map((t) => [t.x, t.z, Math.max(0.15, t.h * 0.022)]), ...LAMPS.map(([x, z]) => [x, z, 0.18]), [0, -38, 2.6], [-35, 0, 2.6], [36.5, 0, 2.6]];
  const h = TER.half;
  return {
    camera: CAM,
    // The camera really looks north-east (NORTH + 0), where neither sun nor moon ever stands high: turned into the frame
    // from there they land behind the trees or on the frame's top edge. So the sky is hung as for a view to the south-
    // south-west: both stand in the open sky over the tomb, on the side the light comes from.
    sky: { ndc: SUN_NDC, heading: 200, rooms: ROOMS },
    flock: { yMin: 24, yMax: 46, zMin: -60, zMax: 10 },
    explore: {
      debug: /[?&]debug=1/.test(location.search),
      bounds: [[-112, -78], [110, -78], [110, 145], [-112, 145]],
      ground: () => [...G.userData.walk, ...TR.userData.walk, open().galFloor],
      solids: () => [TB.group, ...G.userData.solids, ...PE.userData.walls, ...PW.userData.walls, ...open().solidsUp],
      posts, cell: 0.125, fly: { maxY: 70, up: 18 },
      levels: [{ id: 'hall', cell: 0.1, bounds: [[-17.6, -14.6], [14.6, -14.6], [14.6, 14.6], [-17.6, 14.6]],
        ground: () => [open().floor, open().sill, TR.userData.wellStairs], solids: () => [TR.userData.walls, ...open().solidsLow] }],
    },
    update(t, dt, camera) {
      setView(camera.aspect, camera);
      const o = window.__ferdCam; if (o) { CAM.pos.set(...o.pos); CAM.look.set(...o.look); if (o.fov) { camera.fov = o.fov; camera.updateProjectionMatrix(); } }
      if (!statueDone) { const n0 = ST.group.children.length; statueDone = ST.step(t < 0.5 ? 12 : 7); if (statueDone || ST.group.children.length !== n0) renderer.shadowMap.needsUpdate = true; }
      water.update(t); T3.uniforms.uTime.value = t; FT.userData.update(t); PE.userData.update(t); PW.userData.update(t);
      for (const c of people) c.update(t, dt, camera);
      if (HL && HL.visible) for (const c of inPeople) c.update(t, dt, camera);
    },
    applyColors(col, night, sky) {
      light.follow(sky, night);
      S.setNight(night); night0 = night;
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.35 * (1 - night)).lerp(C.hazeNight, night);
      const fk = MathUtils.lerp(0.0028, 0.0022, night);
      scene.fog.color.copy(C.haze); scene.fog.density = fk;
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      water.colors(night, C.haze, fk, C.sunCol); pondW.colors(night, C.haze, fk, C.sunCol);
      for (const p of [TR, G, FT, LM, PE, PW]) p.userData.applyColors(col, night);
      if (HL) HL.userData.applyColors(col, night);
      for (const c of people) { c.applyColors(col, night); c.setFill(0.4 * U.uLamp.value, 0.34 * U.uLamp.value, 0.26 * U.uLamp.value); }
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.0, 0.4, night) * light.k;
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.4, 0.28, night) * light.open;
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'tomb-of-ferdowsi', label: { province: 'خراسان رضوی', city: 'توس', place: 'آرامگاه فردوسی' }, build,
  sky: { date: '2027-06-22', time: '16:00' },   // it opens near the hour it was composed for: the sun in the west, 32 degrees up
  sitemap: () => import('./tomb-of-ferdowsi/sitemap.js') };
