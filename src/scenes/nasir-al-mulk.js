// The Nasir al-Mulk Mosque, Shiraz (1876–1888), the whole mosque, opening on the classic morning view inside its
// west prayer hall (shabestan): from the west aisle the eye looks east-north-east across the two rows of
// spiral-fluted stone columns to the seven orosi windows on the courtyard side; the low morning sun comes through
// their coloured glass and lays pools of red, blue, yellow and green on the rugs and up the columns. On a phone the
// view runs down the east aisle (as ref r11). By night the glass is dark and the brass lamps light the hall.
// Explore mode walks out through the middle orosi into the courtyard (the pool, the north iwan with its rose-pink
// muqarnas, the south iwan with its two turrets, the east portico and the east prayer hall, the passage, the
// vestibule and the entrance portal on the street) and flies over it all.
// One thing per file in ./nasir-al-mulk/ (each with `meta` and a `build`): the light (light.js), the hall's shell,
// columns, floor, rugs, windows, beams and lamps; the courtyard, pool, ranges, iwans, muqarnas, turrets, east wing,
// entrance and surroundings; materials in mat/, textures in tex/. Plan numbers in layout.js; facts in
// places/nasir-al-mulk/NOTES.md, the parts table in its README.md.
import { Vector3, Color, DirectionalLight, Group, Fog, PCFSoftShadowMap, MathUtils } from 'three';
import { HALL, WIN, SITE } from './nasir-al-mulk/layout.js';
import { SUN, lightUniforms } from './nasir-al-mulk/light.js';
import * as hall from './nasir-al-mulk/hall.js';
import * as columns from './nasir-al-mulk/columns.js';
import * as floor from './nasir-al-mulk/floor.js';
import * as rugs from './nasir-al-mulk/rugs.js';
import * as windows from './nasir-al-mulk/windows.js';
import * as beams from './nasir-al-mulk/beams.js';
import * as lamps from './nasir-al-mulk/lamps.js';
import * as hallFacade from './nasir-al-mulk/hall-facade.js';
import * as courtyard from './nasir-al-mulk/courtyard.js';
import * as pool from './nasir-al-mulk/pool.js';
import * as range from './nasir-al-mulk/range.js';
import * as northIwan from './nasir-al-mulk/north-iwan.js';
import * as southIwan from './nasir-al-mulk/south-iwan.js';
import * as eastWing from './nasir-al-mulk/east-wing.js';
import * as entrance from './nasir-al-mulk/entrance.js';
import * as surroundings from './nasir-al-mulk/surroundings.js';
import * as stoneMat from './nasir-al-mulk/mat/stone.js';

const CAM = { pos: new Vector3(-7.6, 1.55, 4.3), look: new Vector3(-1.0, 2.5, -6.0), fov: 62 };
// a phone: down the east aisle from its south end, the windows on the left (ref r11)
const PHONE = { pos: new Vector3(-12.0, 1.5, -3.0), look: new Vector3(2.0, 2.75, -3.9), fov: 74 };
// inside the hall (for showing the rest only when it can be seen)
const inHall = (p) => Math.abs(p.x) < HALL.END_X + 0.05 && p.z > -WIN.y + 0.05 && p.z < HALL.WALL_Y + 0.05 && p.y < 8.3;

// the ranges round the courtyard (range.js): north and south, either side of the iwans
function ranges(ctx) {
  const C = SITE.CY, g = new Group(); g.name = 'ranges';
  const nw = SITE.NI.w / 2, sw = SITE.SI.w / 2;
  // north side (face at x = +13.85, depth +x, u runs -z): NW cell from z = -6.85, NE cell (the passage) to z = -26.85
  g.add(range.build(ctx, { x: C.x1, z: C.z1, dd: [1, 0], bays: [C.zc + nw - C.z1 < 0 ? -(C.zc + nw - C.z1) : 3], pier: 0.9, spring: 3.3, crown: 5.0 }));
  g.add(range.build(ctx, { x: C.x1, z: C.zc - nw, dd: [1, 0], bays: [-(C.z0 - (C.zc - nw))], pier: 0.9, spring: 3.3, crown: 5.0, open: [0], doors: false }));
  // south side (face at x = -13.85, depth -x, u runs +z): two cells each side of the south iwan
  const s1 = (C.z1 - (C.zc + sw)) / 2, s0 = ((C.zc - sw) - C.z0) / 2;
  g.add(range.build(ctx, { x: C.x0, z: C.z0, dd: [-1, 0], bays: [s0, s0], pier: 0.7, spring: 3.0, crown: 4.6 }));
  g.add(range.build(ctx, { x: C.x0, z: C.zc + sw, dd: [-1, 0], bays: [s1, s1], pier: 0.7, spring: 3.0, crown: 4.6 }));
  return g;
}

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new Fog(0x000000, 200, 400);
  ctx.camera.near = 0.05; ctx.camera.far = 400;
  const U = lightUniforms(true), pctx = { U };

  // ---- the prayer hall (the opening view)
  const IN = new Group(); IN.name = 'prayer-hall'; scene.add(IN);
  const hallG = hall.build(pctx), colG = columns.build(pctx), floorG = floor.build(pctx), rugG = rugs.build(pctx);
  const winG = windows.build(pctx), beamM = beams.build(pctx), lampG = lamps.build(pctx);
  IN.add(hallG, colG, floorG, rugG, winG, beamM, lampG);
  const { inMat, outMat, haloMat, halo } = winG.userData;

  // ---- the rest of the mosque and round it
  const OUT = new Group(); OUT.name = 'mosque'; scene.add(OUT);
  const facade = hallFacade.build(pctx), court = courtyard.build(pctx), poolG = pool.build(pctx), rangeG = ranges(pctx);
  const north = northIwan.build(pctx), south = southIwan.build(pctx), east = eastWing.build(pctx), entry = entrance.build(pctx), round = surroundings.build(pctx);
  OUT.add(facade, court, poolG, rangeG, north, south, east, entry, round);
  // the east and south buildings cast no sun shadow: the low morning sun (14°) over them would put the hall's glass in
  // their shade, and the hall's coloured light is the point of the place (a stated compromise, README "Known gaps")
  for (const o of [east, south, ...rangeG.children.slice(2)]) o.traverse((m) => { if (m.isMesh) m.castShadow = false; });

  // ---- the sun: one directional light, its shadows drawn once, fitted round the whole site
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xfff1dc, 9);
  sun.position.copy(SUN).multiplyScalar(80).add(new Vector3(6, 0, -14)); sun.target.position.set(6, 0, -14);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -36; sc.right = 36; sc.top = 34; sc.bottom = -34; sc.near = 30; sc.far = 150;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  // ---- showing only what can be seen: from inside the hall (not exploring) the rest of the mosque is left out of the
  // picture (layer 0 off; it stays in the scene for walking and for the shadow map, drawn in the first frames)
  const outMeshes = []; OUT.traverse((m) => { if (m.isMesh) outMeshes.push(m); });
  let outShown = true, frames = 0;
  const showOut = (on) => { if (on === outShown) return; outShown = on; for (const m of outMeshes) on ? m.layers.enable(0) : m.layers.disable(0); };

  // ---- explore: walk and fly through the whole mosque
  // what is walked on: the floors (the hall's tiles and sills, the paving, the walks, the street and the land) and
  // every stone floor of the ranges, iwans, east wing and entrance (one shared stone material, mat/stone.js)
  const stoneM = stoneMat.build(), floors = [floorG.getObjectByName('floor'), floorG.getObjectByName('sills'), court.userData.ground, ...round.userData.ground];
  OUT.traverse((m) => { if (m.isMesh && m.material === stoneM) floors.push(m); });
  const explore = {
    bounds: [[-20.5, 8.8], [44, 8.8], [44, -43], [-20.5, -43]],
    ground: floors.filter(Boolean),
    solids: () => [IN, OUT],
    eye: 1.6, step: 0.42, head: 2.0, radius: 0.3, cell: 0.1,
    fly: { maxY: 48, up: 16 },
    debug: /[?&]debug=1/.test(location.search),
  };

  const buildMs = Math.round(performance.now() - t0);
  const dbg = /[?&]debug=1/.test(location.search), camQ = dbg && new URLSearchParams(location.search).get('cam');
  if (dbg) window.__nasir = { scene, sun, U, buildMs, IN, OUT, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  // the light from above inside is the dimmer one (the vaults); from below a neutral grey-buff (the rugs' red is
  // carried by the bounce map only where the pools are, light.js)
  const C = { skyDay: new Color('#aab0b8'), gDay: new Color('#9c958c'), skyNight: new Color('#6c7080'), gNight: new Color('#4a4440') };
  const phoneView = { pos: PHONE.pos, look: PHONE.look };
  let beamK = 0, night = 0;
  if (camQ) { const v = camQ.split(',').map(Number); phoneView.pos = new Vector3(v[0], v[1], v[2]); phoneView.look = new Vector3(v[3], v[4], v[5]); }
  const turretLamps = south.userData.turrets.map((t) => t.userData.lamp);
  // decided as each picture is drawn (the explorer moves the camera after the scene's update): from inside the hall
  // at its set view only the hall is drawn; elsewhere (exploring, the mirror's camera) everything
  const prevBR = scene.onBeforeRender;
  scene.onBeforeRender = function (r, sc, cam, rt) {
    if (prevBR) prevBR.call(this, r, sc, cam, rt);
    if (!cam?.isPerspectiveCamera) return;
    const inside = inHall(cam.position), set = cam.position.distanceTo(CAM.pos) < 0.6 || cam.position.distanceTo(phoneView.pos) < 0.6;
    showOut(frames < 3 || !inside || !set);
    halo.visible = haloMat.opacity > 0.01 && inside; beamM.visible = beamK > 0 && inside;
    if (dbg) window.__nasir.state = { inside, set, frames, outShown, cam: cam.position.toArray().map((v) => +v.toFixed(2)) };
  };
  return {
    camera: CAM,
    sky: { ndc: [0.9, 0.9] },
    flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 },   // the shared flock is sent out of sight
    explore,
    update(t, dt, camera) {
      const set = camera.position.distanceTo(CAM.pos) < 0.6 || camera.position.distanceTo(phoneView.pos) < 0.6;
      beamM.material.uniforms.uBeamK.value = beamK * (camera.aspect < 0.8 ? 0.45 : 1);
      if ((camera.aspect < 0.8 || camQ) && (set || frames < 3)) {
        const fov = camQ ? CAM.fov : PHONE.fov; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
        camera.position.copy(phoneView.pos); camera.position.y += Math.sin(t * 0.13) * 0.04; camera.lookAt(phoneView.look);
      }
      frames++;
    },
    applyColors(col, n) {
      night = n; const day = 1 - n, lamp = MathUtils.smoothstep(n, 0.3, 1.0);
      U.uSunOn.value = n > 0.98 ? 0 : 1;
      // a dim hall (r05, r06, r07): the glass is the brightest thing, the only strong light the coloured sun
      sun.intensity = 26 * day; U.uGlassK.value = 1;
      U.uBounceK.value = 11 * day; U.uFillK.value = 0.1 * day + 0.02 * (1 - lamp);
      inMat.color.setRGB(1, 1, 1).multiplyScalar(MathUtils.lerp(3.4, 0.02, n));
      haloMat.opacity = 0.32 * day;
      beamK = 0.005 * day;
      // outside: the sun scaled to the same exposure, the sky by day; by night floodlights and a little moonlight,
      // the hall's glass glowing from the lamps behind it (r27, r28, r29), the turrets lit in colour (r28)
      U.uOutSun.value = 0.11; U.uSkyK.value = MathUtils.lerp(1.15, 0.06, n); U.uSkyCol.value.set(n > 0.5 ? '#8090b8' : '#c8d4e4');
      U.uFloodK.value = 0.55 * lamp;
      outMat.emissive.setRGB(1, 0.85, 0.7).multiplyScalar(0.9 * lamp); outMat.color.setRGB(0.42, 0.36, 0.32).multiplyScalar(1 - 0.7 * lamp);
      for (const l of turretLamps) l.visible = lamp > 0.3;
      poolG.userData.water.material.uniforms.uDeep.value.setRGB(0.16, 0.22, 0.17).multiplyScalar(1 - 0.85 * n);
      const { hemi, back, key } = lights;
      hemi.color.copy(C.skyDay).lerp(C.skyNight, n); hemi.groundColor.copy(C.gDay).lerp(C.gNight, n);
      hemi.intensity = MathUtils.lerp(0.17, 0.035, n);
      back.intensity = 0; key.intensity = 0;
      // the lamps: warm, strong near, falling off (light.js); their glass glows, the brass catches it
      U.uLampK.value = 6.5 * lamp;
      lampG.userData.brass.emissive.setRGB(0.5, 0.3, 0.12).multiplyScalar(0.35 * lamp);
      lampG.userData.glow.color.setRGB(1, 0.82, 0.55).multiplyScalar(0.2 + 3.2 * lamp);
    },
  };
}

export default { id: 'nasir-al-mulk', label: { province: 'فارس', city: 'شیراز', place: 'مسجد نصیرالملک' }, build };
