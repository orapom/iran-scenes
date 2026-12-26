// The Nasir al-Mulk Mosque, Shiraz (1876–1888), the whole mosque, opening on the classic morning view inside its west
// prayer hall (shabestan): from the west aisle the eye looks across the two rows of spiral-fluted stone columns to the
// seven orosi windows on the courtyard side and on to the tiled qibla wall; the low winter sun comes through the
// coloured glass and lays soft pools of red, blue, green and gold on the rugs, the columns and the walls. On a phone the
// view runs slantwise down the hall past one whole window. By night the glass is dark and the copper lamps light the vaults over the side aisles.
// Explore mode walks out through the middle orosi into the courtyard (the pool, the south iwan with its two lanterns, the
// great north iwan and its cross-shaped chamber, the east portico and the east prayer hall), out by the vaulted entrance
// bay, the vestibule and the portal into the alley, and flies over it all.
// One thing per file in ./nasir-al-mulk/ (each with `meta` and a `build`); materials in mat/, textures in tex/. The plan is
// a measured one (layout.js; +x is the qibla, -z the court); facts in places/nasir-al-mulk/NOTES.md, the parts in its README.md.
import { Vector3, Color, DirectionalLight, Group, Fog, PCFSoftShadowMap, MathUtils, Mesh, PlaneGeometry, CylinderGeometry, MeshBasicMaterial, Frustum, Plane, Box3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HALL, WIN, SITE } from './nasir-al-mulk/layout.js';
import { ROOMS } from './nasir-al-mulk/rooms.js';
import { SUN, lightUniforms, turnSun } from './nasir-al-mulk/light.js';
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
import * as northIwan from './nasir-al-mulk/north-iwan.js';
import * as southIwan from './nasir-al-mulk/south-iwan.js';
import * as eastWing from './nasir-al-mulk/east-wing.js';
import * as entrance from './nasir-al-mulk/entrance.js';
import * as stair from './nasir-al-mulk/stair.js';
import * as northEast from './nasir-al-mulk/north-east.js';
import { LS } from './nasir-al-mulk/lantern-stair.js';
import * as exhibits from './nasir-al-mulk/east-exhibits.js';
import * as furnishings from './nasir-al-mulk/hall-furnishings.js';
import * as roofMat from './nasir-al-mulk/mat/roof.js';
import * as upperRooms from './nasir-al-mulk/upper-rooms.js';
import * as visitors from './nasir-al-mulk/visitors.js';
import * as surroundings from './nasir-al-mulk/surroundings.js';
import * as stoneMat from './nasir-al-mulk/mat/stone.js';
import * as pavingMat from './nasir-al-mulk/mat/paving.js';
import { sunLight } from '../lib/sun-light.js';
import { windowTextures } from './nasir-al-mulk/tex/window.js';
import { beginDrawing, allDrawn } from './nasir-al-mulk/tex/drawn.js';

const CAM = { pos: new Vector3(-8.6, 1.55, 4.6), look: new Vector3(-1.0, 2.0, -6.0), fov: 62 };
// a phone: from the middle aisle slantwise down the hall: one window whole, a column beside it, and past it arch after arch (r11)
const PHONE = { pos: new Vector3(-9.5, 1.5, 1.5), look: new Vector3(-5.2, 1.95, -4.0), fov: 74 };
// inside the hall (for showing the rest only when it can be seen)
const inHall = (p) => Math.abs(p.x) < HALL.END_X + 0.05 && p.z > -WIN.y + 0.05 && p.z < HALL.WALL_Y + 0.05 && p.y < 5.6;

function* build(ctx) {   // stops at each yield: the page goes on while the mosque is made
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new Fog(0x000000, 200, 400);
  ctx.camera.near = 0.05; ctx.camera.far = 400;
  beginDrawing(ctx); const glass = windowTextures(); yield; const U = lightUniforms(true, glass); yield; const pctx = { U };

  // ---- the prayer hall (the opening view)
  const IN = new Group(); IN.name = 'prayer-hall'; scene.add(IN);
  const hallG = hall.build(pctx); yield; const colG = columns.build(pctx); yield; const floorG = floor.build(pctx); yield; const rugG = rugs.build(pctx); yield;
  const winG = windows.build(pctx); yield; const beamM = beams.build(pctx); yield; const lampG = lamps.build(pctx); yield; const furnG = furnishings.build(pctx); yield;
  IN.add(furnG, hallG, colG, floorG, rugG, winG, beamM, lampG);
  // drawn from the near to the costly: the columns hide much of the rest, the vaults' long shader runs last, only where it is seen
  colG.traverse((m) => { m.renderOrder = -2; }); floorG.traverse((m) => { m.renderOrder = -1; }); hallG.getObjectByName('vault').renderOrder = 1;
  const { inMat, outMat, haloMat, halo } = winG.userData;

  // ---- the rest of the mosque and round it
  const OUT = new Group(); OUT.name = 'mosque'; scene.add(OUT);
  const facade = hallFacade.build(pctx); yield; const court = courtyard.build(pctx); yield; const poolG = pool.build(pctx); yield; const upper = upperRooms.build(pctx); yield;
  const north = northIwan.build(pctx); yield; const south = southIwan.build(pctx); yield; const east = eastWing.build(pctx); yield; const entry = entrance.build(pctx); yield; const round = surroundings.build(pctx); yield; const stairG = stair.build(pctx); yield; const show = exhibits.build(pctx); yield; const neG = northEast.build(pctx); yield;
  OUT.add(stairG, neG, show, facade, court, poolG, upper, north, south, east, entry, round);
  const folk = visitors.build({ ...pctx, STILL: ctx.STILL }); scene.add(folk); yield; yield* allDrawn();   // (not among the solids: nobody bars the way)
  // ---- the sun: one directional light where the real sun stands (src/lib/sun-light.js), its shadows fitted round the whole site; the glass's colours on the floor, their glow and the beams go with it
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xfff1dc, 9);
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  const light = sunLight(ctx, sun, { north: 142, box: [[-30, -1, -46], [17, 14, 8]], dir: SUN.clone(), bias: 0.04, onTurn: (d) => { if (d.angleTo(SUN) > 1e-3) { turnSun(U, d); beamM.userData.turn(); } } });
  scene.add(sun, sun.target);

  // ---- showing only what can be seen: from inside the hall (not exploring) the rest of the mosque is left out of the
  // picture (layer 0 off; it stays in the scene for walking and for the shadow map, drawn in the first frames)
  // (through the open middle door a little of the courtyard and the south front is seen: of those only what the pyramid from the eye
  // through the doorway touches stays drawn; the pool is out of that line, and its mirror would draw everything twice)
  const box = (m) => { if (m.isInstancedMesh) { m.computeBoundingBox(); return m.boundingBox.clone().applyMatrix4(m.matrixWorld); } return new Box3().setFromObject(m); };
  OUT.updateMatrixWorld(true);
  const doorway = new Map(); for (const o of [court, south]) o.traverse((m) => { if (m.isMesh && m.layers.mask) doorway.set(m, box(m)); });
  const outMeshes = []; OUT.traverse((m) => { if (m.isMesh && m.layers.mask) outMeshes.push(m); });
  const throughDoor = (eye) => {
    const z = -WIN.y, w = WIN.w / 2 + 0.1, c = [[-w, -0.1], [w, -0.1], [w, 2.2], [-w, 2.2]].map(([x, y]) => new Vector3(x, y, z)), heart = new Vector3(0, 1, z);
    const planes = c.map((q, i) => { const P = new Plane().setFromCoplanarPoints(eye, q, c[(i + 1) % 4]); return P.distanceToPoint(heart) < 0 ? P.negate() : P; });   // each facing the doorway's middle
    const F = new Frustum(...planes, new Plane(new Vector3(0, 0, -1), z), new Plane(new Vector3(0, 0, 1), 400)); return (m) => doorway.has(m) && F.intersectsBox(doorway.get(m));
  };
  let outShown = true, frames = 0;
  const showOut = (on, eye) => { if (on === outShown) return; outShown = on; const seen = on ? null : throughDoor(eye); folk.userData.court.visible = on; for (const m of outMeshes) on || seen(m) ? m.layers.enable(0) : m.layers.disable(0); };

  // ---- explore: walk and fly through the whole mosque
  // what is walked on: the floors (the hall's tiles and sills, the paving, the walks, the street and the land) and
  // every stone and slab floor of the iwans, east wing and entrance (shared materials, mat/stone.js, mat/paving.js)
  const stoneM = stoneMat.underfoot(), pavingM = pavingMat.build(), floors = [floorG.getObjectByName('floor'), floorG.getObjectByName('sills'), court.userData.ground, ...round.userData.ground];
  OUT.traverse((m) => { if (m.isMesh && (m.material === stoneM || m.material === pavingM)) floors.push(m); });
  floors.push(stairG.userData.ground, neG.userData.steps);
  // the upper floor: the stair again, its passage, the rooms and gallery on the north-west, the prayer hall's roof
  const roofM = roofMat.build(), upperFloors = [stairG.userData.ground, ...upper.userData.ground]; facade.traverse((m) => { if (m.isMesh && m.material === roofM) upperFloors.push(m); });
  // far under the upper floor a sheet seen only by the explorer's height map: without it the great roof triangles, whose
  // middles lie over no floor, would count as low ground and lift the rooms under them
  const sunk = new Mesh(new PlaneGeometry(60, 80).rotateX(-Math.PI / 2).translate(-6, -20, -18), new MeshBasicMaterial()); sunk.layers.disableAll(); sunk.name = 'upper-floor-base'; scene.add(sunk); upperFloors.push(sunk);
  // and nobody may be set down on it (a jump or a landing where this floor has nothing): unseen sheets a metre over it bar the open
  // places of the plan, the vestibule and the alley, and the court; not the thresholds, whose floors have hair gaps
  const sheet = (x0, x1, z0, z1) => new PlaneGeometry(x1 - x0, z1 - z0, Math.ceil(x1 - x0), Math.ceil(z1 - z0)).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, -19, (z0 + z1) / 2);
  const bar = new Mesh(mergeGeometries([sheet(-27, -15.2, -1.2, 7), sheet(-17.6, 13.8, -30.6, -8.2)]), new MeshBasicMaterial({ visible: false })); bar.name = 'upper-floor-base-keep-out'; scene.add(bar);
  // the north-east upper floor (its stair, the room and gallery, the room over the portico, the east roofs), and the spiral to the
  // lanterns: a floor to each run of less than a turn, the last with the pishtaq's roof
  const eastFloors = [neG.userData.steps, ...upper.userData.groundEast, sunk]; east.traverse((m) => { if (m.isMesh && m.material === roofM) eastFloors.push(m); });
  const { stair: lantern, roof: southRoof } = south.userData, Y = SITE.CY, lx = Y.x1 - 0.12 + LS.v, lz = Y.zc - LS.u, rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const spiral = lantern.runs.map((run, i, a) => ({ id: 's' + (i + 1), ground: i === 0 ? [...run, lantern.foot] : i === a.length - 1 ? [...run, southRoof] : run, solids: () => [south], cell: 0.07,
    bounds: i === 0 ? rect(Y.x1 + 0.1, lx + 1.7, lz - 1.7, lz + 1.7) : i === a.length - 1 ? rect(Y.x1 - 0.1, lx + 1.7, Y.zc - 5.6, Y.zc + 5.6) : rect(lx - 1.7, lx + 1.7, lz - 1.7, lz + 1.7) }));
  // on the ground floor the shaft beyond the stair's foot is shut (unseen, not a part of `south`, so it does not stop the spiral's own floors)
  const shaft = new Mesh(new CylinderGeometry(1.2, 1.2, 1.2, 24, 1, false, -Math.PI / 2 + 0.55, Math.PI * 2 - 1.1).translate(lx, 0.4, lz), new MeshBasicMaterial({ visible: false })); shaft.name = 'lantern-shaft-keep-out'; OUT.add(shaft);
  const explore = {
    bounds: [[-46, 16], [22, 16], [22, -56], [-46, -56]],
    ground: floors.filter(Boolean),
    solids: () => [IN, OUT],
    levels: [{ id: 'u', ground: upperFloors, solids: () => [IN, OUT, bar], bounds: [[-27, 7], [16, 7], [16, -16], [-27, -16]] },
      { id: 'e', ground: eastFloors, solids: () => [OUT, bar], bounds: rect(-28, 15.5, Y.z0 - 15.6, Y.z0 + 8.6) }, ...spiral],
    eye: 1.6, step: 0.42, head: 2.0, radius: 0.3, cell: 0.12,
    fly: { maxY: 48, up: 14 },
    debug: /[?&]debug=1/.test(location.search),
  };

  const buildMs = Math.round(performance.now() - t0);
  const dbg = /[?&]debug=1/.test(location.search), camQ = dbg && new URLSearchParams(location.search).get('cam');
  if (dbg) window.__nasir = { scene, folk, sun, U, buildMs, IN, OUT, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  // the light from above inside is the dimmer one (the vaults); from below a neutral grey-buff (the rugs' red is
  // carried by the bounce map only where the pools are, light.js)
  const C = { skyDay: new Color('#b9bcc0'), gDay: new Color('#b3a08c'), skyNight: new Color('#a39d9f'), gNight: new Color('#86706c') };
  const phoneView = { pos: PHONE.pos, look: PHONE.look };
  const fwd = new Vector3(); let beamK = 0, night = 0;
  if (camQ) { const v = camQ.split(',').map(Number); phoneView.pos = new Vector3(v[0], v[1], v[2]); phoneView.look = new Vector3(v[3], v[4], v[5]); window.__nasir.view = phoneView; }
  const hills = round.getObjectByName('hills'), HILLS_NIGHT = new Color('#070a12');
  const turretLamps = south.userData.turrets.map((t) => t.userData.lamp);
  // decided as each picture is drawn (the explorer moves the camera after the scene's update): from inside the hall
  // at its set view only the hall is drawn; elsewhere (exploring, the mirror's camera) everything
  const prevBR = scene.onBeforeRender;
  scene.onBeforeRender = function (r, sc, cam, rt) {
    if (prevBR) prevBR.call(this, r, sc, cam, rt);
    if (!cam?.isPerspectiveCamera) return;
    const inside = inHall(cam.position), set = cam.position.distanceTo(CAM.pos) < 0.6 || cam.position.distanceTo(phoneView.pos) < 0.6;
    showOut(frames < 3 || !inside || !set, cam.position);
    halo.visible = haloMat.opacity > 0.01 && inside; beamM.visible = beamK > 0 && inside;
    if (dbg) window.__nasir.state = { inside, set, frames, outShown, cam: cam.position.toArray().map((v) => +v.toFixed(2)) };
  };
  return {
    camera: CAM,
    sky: { ndc: [0.9, 0.9], bortle: 4, rooms: ROOMS },   // (over the lit courtyard the night sky reads deep blue-violet, r28, not the city's brown glow)
    flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 },   // the shared flock is sent out of sight
    explore,
    update(t, dt, camera) {
      const set = camera.position.distanceTo(CAM.pos) < 0.6 || camera.position.distanceTo(phoneView.pos) < 0.6;
      beamM.material.uniforms.uBeamK.value = beamK;
      if (camQ || (camera.aspect < 0.8 && (set || frames < 3))) {
        const fov = camQ ? CAM.fov : PHONE.fov; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
        camera.position.copy(phoneView.pos); camera.position.y += Math.sin(t * 0.13) * 0.04; camera.lookAt(phoneView.look);
      }
      frames++; colG.userData.lod(camera.position, frames > 3 ? camera.getWorldDirection(fwd) : null); folk.userData.update(t, dt, camera);
    },
    applyColors(col, n, sky) {
      light.follow(sky, n);
      folk.userData.applyColors(col, n); night = n; const day = 1 - n, lamp = MathUtils.smoothstep(n, 0.3, 1.0);
      U.uSunOn.value = n > 0.98 ? 0 : 1;
      // the glass is the brightest thing, the coloured sun the only hard light; the hall round it stands in soft daylight
      // from the windows and the rugs, light enough to read the vaults (r04, r07, r11)
      const shade = 1 + 0.7 * (1 - light.k * MathUtils.smoothstep(-SUN.z, 0.3, 0.8));   // no sun on the rugs: the eye opens to the glass's own light
      sun.intensity = 62 * day * light.k; U.uGlassK.value = 1; U.uBounceK.value = 17 * day; U.uFillK.value = 0.72 * day * shade;
      inMat.color.setRGB(1, 1, 1).multiplyScalar(MathUtils.lerp(3.7, 0.17, n));
      haloMat.opacity = 0.26 * day; winG.userData.blow.value = day; beamK = 0.0015 * day;
      // outside: the sun scaled to the same exposure, the sky by day; by night floodlights and a little moonlight,
      // the hall's glass glowing from the lamps behind it (r27, r28, r29), the turrets lit in colour (r28)
      U.uOutSun.value = 0.075; U.uSkyK.value = MathUtils.lerp(2.3, 0.1, n); U.uSkyCol.value.set(n > 0.5 ? '#7a86d0' : '#c8d4e4');
      U.uFloodK.value = 1.0 * lamp;
      hills.material.color.set('#a9a7a8').lerp(HILLS_NIGHT, n);
      outMat.emissive.setRGB(1, 0.85, 0.7).multiplyScalar(0.9 * lamp); outMat.color.setScalar(1 - 0.75 * lamp);
      for (const l of turretLamps) l.visible = lamp > 0.3;
      poolG.userData.water.material.uniforms.uDeep.value.setRGB(0.16, 0.22, 0.17).multiplyScalar(1 - 0.85 * n);
      const { hemi, back, key } = lights;
      hemi.color.copy(C.skyDay).lerp(C.skyNight, n); hemi.groundColor.copy(C.gDay).lerp(C.gNight, n);
      hemi.intensity = MathUtils.lerp(0.72, 0.8, n) * (1 + (shade - 1) * day);
      back.intensity = 0; key.intensity = 0; back.visible = key.visible = false;   // (unlit lights still cost every pixel)
      // the lamps: neutral white, mostly up (r39) onto the vault over each, falling off (light.js); points of light through the pierced rim
      U.uLampK.value = 26 * lamp;
      lampG.userData.brass.emissive.setRGB(0.34, 0.12, 0.05).multiplyScalar(0.1 * lamp);
      show.userData.bulb.color.setRGB(1, 0.8, 0.5).multiplyScalar(0.8 + 4 * lamp);
      lampG.userData.glow.color.setRGB(1, 0.98, 0.95).multiplyScalar(0.15 + 7 * lamp);
    },
  };
}

export default { id: 'nasir-al-mulk', label: { province: 'فارس', city: 'شیراز', place: 'مسجد نصیرالملک' }, build,
  sky: { date: '2026-12-24', time: '08:20' },   // it opens on the hour it was composed for: a winter morning, the sun 15 degrees up before the windows
 
  sitemap: () => import('./nasir-al-mulk/sitemap.js') };
