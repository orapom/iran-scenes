// The cave's side of the world (../bishapur/world/world.js): Shapur Cave (غار شاپور), the limestone cave high over Tang-e Chogan, and in its mouth the
// colossal statue of Shapur I, cut from the cave's own rock about AD 270. Today: fallen once, set up again on two concrete legs in 1958, among the terraces of
// that year. Complete: whole, on its first feet, the terraces gone. The front hall is measured from photos, its light baked. Everything stands in one group
// in the cave's own frame (plan.js, PLAN.md), which the world sets on its place over the valley (bishapur/world/frame.js). It says what light it wants
// (`stage.cave`); the world mixes that with the city's and owns the sun.
import { BoxGeometry, Color, Frustum, Group, MathUtils, Matrix4, Mesh, PerspectiveCamera, Sphere, Vector3 } from 'three';
import { build as buildCisterns } from './cisterns.js';
import { build as buildCliff, slopeHeight } from './cliff.js';
import { build as buildFloor } from './floor.js';
import { build as buildFlowstone } from './flowstone.js';
import { build as buildFragments, PLINTHS } from './fragments.js';
import { skin } from './statue-skin.js';
import { build as buildBed } from './statue-bed.js';
import { build as buildHall } from './hall.js';
import { build as buildHorseshoe } from './horseshoe.js';
import { steps as landSteps } from './land.js';
import { build as buildMouth } from './mouth.js';
import { build as buildPanels } from './panels.js';
import { build as buildPedestal } from './pedestal.js';
import { build as buildPlants } from './plants.js';
import { lipZ, STATUE } from './plan.js';
import { build as buildRamp } from './ramp.js';
import { build as buildRing } from './ring.js';
import { build as rock } from './rock.js';
import { lit, shared } from './shared.js';
import { build as buildShell } from './shell.js';
import { build as buildStair } from './stair.js';
import { build as buildStatue } from './statue.js';
import { build as buildTerraces } from './terraces.js';
import { build as buildVisitors } from './visitors.js';
import { steps as walkSteps } from './walk.js';
import { caveGroup, MOUTH, toWorld, UP } from '../bishapur/world/frame.js';
import { REACH } from '../bishapur/world/seam.js';

const SET = { pos: new Vector3(1.15, 0.45, -11.9), look: new Vector3(0.2, -0.35, -32), fov: 45 };
// how far the eye opens: [z in the cave, exposure looking in, exposure looking out]
const EYE = [[6, 1, 0.95], [1, 1.6, 1], [-2, 3.5, 1.15], [-13, 3.8, 1.9], [-22, 4.3, 2.6], [-34, 6.5, 3.4], [-46, 9, 5], [-58, 22, 14], [-72, 30, 26]];
const eyeAt = (z, inward) => { let i = 1; while (i < EYE.length - 1 && EYE[i][0] > z) i++; const a = EYE[i - 1], b = EYE[i], t = MathUtils.clamp((z - a[0]) / (b[0] - a[0]), 0, 1), l = (k) => Math.log(a[k]) + (Math.log(b[k]) - Math.log(a[k])) * t; return Math.exp(l(2) + (l(1) - l(2)) * inward); };

export function* build(ctx, stage) {
  const { scene } = ctx, OUT = stage.cave, era = ctx.era === 'complete' ? 'complete' : 'today', today = era === 'today', dbg = /[?&]debug=1/.test(location.search);
  const CAM = { pos: SET.pos.clone(), look: SET.look.clone(), fov: SET.fov };
  // (debug) ?cv=x,y,z,yaw,pitch,fov looks from another place: the fixed spots of the reviews (places/shapur-cave/REVIEW-SPOTS.md)
  const cv = (dbg && new URLSearchParams(location.search).get('cv') || '').split(',').map(Number); if (cv.length === 6) { CAM.pos.set(cv[0], cv[1], cv[2]); CAM.look.set(cv[0] - Math.sin(cv[3]) * Math.cos(cv[4]) * 20, cv[1] + Math.sin(cv[4]) * 20, cv[2] - Math.cos(cv[3]) * Math.cos(cv[4]) * 20); CAM.fov = cv[5]; }
  scene.userData.cave = true; const S = shared(ctx), { light } = S, U = light.U;
  const cave = caveGroup(), inner = new Group(); cave.add(inner); stage.root.add(cave);
  yield;
  const shell = buildShell(ctx); cave.add(shell); yield;
  const env = { ...ctx, era, wallX: shell.userData.wallX, skin: shell.userData.skin, plinths: false };
  const floor = buildFloor(env); cave.add(floor); yield;
  const cliff = buildCliff(env); cave.add(cliff); yield;
  const slopeY = slopeHeight(cliff.userData.slope.geometry); env.ground = slopeY;
  const at = (o) => { o.position.set(...STATUE); inner.add(o); return o; };
  const statue = at(buildStatue(env)); statue.userData.ready.then(() => own(ctx, statue));
  let pieces = null; if (today) { pieces = at(buildFragments(env)); pieces.userData.ready.then(() => own(ctx, pieces)); }
  inner.add(buildPedestal(env)); const bed = at(buildBed(env)); yield;
  const walk = [floor, bed, cliff.userData.slope], solids = [shell.userData.solid], posts = [], live = [];
  const hall = buildHall(ctx); cave.add(hall); solids.push(hall); yield;
  const deep = new Group(); deep.name = 'deep'; inner.add(deep); env.floor = floor; env.phoneSheets = S.phone;      // what stands in the dark, 45 m and more behind the statue: not seen from before him
  // made once the first picture stands, one part at a time; at once when one is there already, or asks for the floor deep inside
  const todo = [buildCisterns, buildHorseshoe, buildFlowstone];
  const dig = () => { const make = todo.shift(), o = make(env); deep.add(o); solids.push(o); walk.push(...o.userData.walk || []); return o; }, digAll = () => { while (todo.length) dig(); };
  const inside = CAM.pos.z < -36; if (inside) while (todo.length) { dig(); yield; }
  if (today) {
    const ter = buildTerraces(env); inner.add(ter); walk.push(...ter.userData.walk); solids.push(ter.children[0]); yield;
    const ring = buildRing(env); inner.add(ring); posts.push(...ring.userData.posts); yield;
    const plinths = PLINTHS.map(([x, z, w, d]) => [STATUE[0] + x, STATUE[2] + z, Math.max(w, d) / 2]); posts.push(...plinths, [STATUE[0], STATUE[2], 0.9]); inner.add(lit(ctx, makePlinths(env)));
    inner.add(buildPanels(env)); yield;
    const stair = buildStair(env); cave.add(stair); walk.push(...stair.userData.walk); yield;
  } else { posts.push([STATUE[0], STATUE[2], 1.1]); const ramp = buildRamp(env); cave.add(ramp); walk.push(ramp); }
  const mouth = buildMouth(env); cave.add(mouth); solids.push(mouth); live.push(mouth); if (mouth.userData.posts) posts.push(...mouth.userData.posts); yield;
  const plants = buildPlants(env); plants.traverse((o) => { o.userData.noCollide = true; }); cave.add(plants); yield;
  const land = yield* landSteps({ ...env, sheets: [cliff.userData.face, cliff.userData.slope] }); cave.add(land); yield;
  const folk = buildVisitors(env); inner.add(folk); live.push(folk); yield;

  // the sun outside; its shadow falls on the cliff, the slope and the stair only (inside, the light is baked and the beam worked out in light.js)
  const sun = stage.sun; let lead = false; const [tx, tz] = toWorld(10, 14);
  const take = () => { lead = true; stage.map(2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.15; const sc = sun.shadow.camera; sc.left = -80; sc.right = 80; sc.bottom = -70; sc.top = 70; sc.near = 1; sc.far = 420; sc.updateProjectionMatrix(); sun.target.position.set(tx, UP - 6, tz); sun.target.updateMatrixWorld(); last.set(0, 0, 0); };
  const dir = new Vector3(0.4, 0.7, 0.6).normalize(), last = new Vector3(), eye = new Vector3(), tmp = new Vector3(), P = { sun: new Color('#fff1dc'), moon: new Color('#a9b9dc'), sky: new Color('#cfdcea'), ground: new Color('#a48c6b'), nsky: new Color('#2c3a55'), ng: new Color('#0c0d10'), lamp: new Color(1.0, 0.84, 0.36) };
  S.ready.then(() => { if (ctx.STILL) document.dispatchEvent(new Event('visibilitychange')); });
  const setEye = CAM.pos.clone(); let far = 0, under = 6, exposure = 0, grid = null, gridWork = null, gridAt = -1;
  // the walking grid: made in slices, again when the hall and the statue have come
  let parts = 0; if (!inside) (async () => { await ctx.shown; while (todo.length) { await new Promise((r) => setTimeout(r, 120)); if (!todo.length) break; const o = dig(); if (ctx.warm) { o.visible = false; ctx.warm(o).then(() => { o.visible = true; }); } } parts++; })();
  for (const o of [hall, statue, pieces]) o?.userData.ready?.then(() => { parts++; });
  const gridSteps = () => walkSteps({ root: cave, walk, solids, posts }), local = new PerspectiveCamera();
  if (dbg) window.__cave = { scene, cave, light, S, sun, slopeY, CAM, renderer: ctx.renderer, grid: () => grid };
  const sees = { out: true, in: true }, outer = [cliff, plants, land, ...cave.children.filter((o) => o.name === 'stair')], rooms = [shell, floor, hall], view = new Frustum(), m4 = new Matrix4(), gate = new Sphere(new Vector3(...toWorld(8.5, -6), 0), 26); gate.center.set(gate.center.x, UP + 5, gate.center.y);
  return {
    cave, sees, take, leave() { lead = false; }, dir, land: land.userData, slopeY,
    camera: { pos: new Vector3(CAM.pos.x, CAM.pos.y, CAM.pos.z).applyMatrix4(cave.matrixWorld), look: CAM.look.clone().applyMatrix4(cave.matrixWorld), fov: CAM.fov }, sky: { heading: 20, lim: 6.2 },
    flock: { yMin: 20, yMax: 46, zMin: -30, zMax: 60 },
    walk: {
      bounds: [[-22, -96], [21, -96], [22, -60], [24, -8], [56, -6], [58, 54], [-36, 54], [-34, 2], [-17, -2], [-19, -60]].map(([x, z]) => toWorld(x, z)),
      // (asked for before it is made: made at once)
      grid() { if (!grid) { const it = gridWork || gridSteps(); for (;;) { const r = it.next(); if (r.done) { grid = r.value; gridWork = null; gridAt = parts; break; } } } return grid; },
      work(ms) { if (!gridWork) { if (grid && gridAt === parts) return true; gridAt = parts; gridWork = gridSteps(); } const t = performance.now(); do { const r = gridWork.next(); if (r.done) { grid = r.value; gridWork = null; return true; } } while (performance.now() - t < ms); return false; },
    },
    update(t, dt, camera) {
      const off = Math.hypot(camera.position.x - MOUTH[0], camera.position.y - UP, camera.position.z - MOUTH[1]);       camera.updateMatrixWorld(); cave.updateWorldMatrix(true, false); U.cToCave.value.copy(cave.matrixWorld).invert(); eye.copy(camera.position).applyMatrix4(U.cToCave.value); U.cEye.value.copy(eye);
      far = tmp.copy(eye).distanceTo(setEye); camera.getWorldDirection(tmp).transformDirection(U.cToCave.value); under = off > 900 ? 6 : MathUtils.lerp(eye.z, 6, MathUtils.smoothstep(eye.y - (eye.z < -50 ? 10 : 0), 13, 21)); const want = eyeAt(under, MathUtils.smoothstep(-tmp.z, -0.35, 0.45)); exposure = exposure && far > 1.5 ? exposure + (want - exposure) * (1 - Math.exp(-dt * 1.8)) : want;
      // (what looks to the camera itself, people and birds, sees it where it stands in the cave's own frame)
      local.copy(camera, false); local.matrixWorld.multiplyMatrices(U.cToCave.value, camera.matrixWorld); local.matrixWorld.decompose(local.position, local.quaternion, local.scale); local.matrixWorldInverse.copy(local.matrixWorld).invert();
      // the mouth is the one opening: with it out of the picture, nothing outside is seen from within, and nothing within from outside
      const within = eye.z < lipZ(eye.x) - 3 && under < 6, door = view.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsSphere(gate);
      sees.out = !within || door; sees.in = within || door || eye.z < 4; for (const o of outer) o.visible = sees.out; for (const o of rooms) o.visible = sees.in; inner.visible = sees.in && off < REACH.near; deep.visible = eye.z < -36 && under < 6; if (deep.visible && todo.length) digAll();
      if (inner.visible) for (const o of live) o.userData.update?.(t, dt, local);
    },
    applyColors(col, night, sky) {
      const alt = sky ? sky.sunAlt : night ? -30 : 45, low = MathUtils.smoothstep(alt, -3, 10), { sun: light1, hemi } = OUT;
      if (sky) dir.copy(alt > -4 ? sky.realSunDir : sky.moonDir); else dir.set(0.4, 0.7, 0.6); dir.y = Math.max(dir.y, 0.05); dir.normalize();
      U.cSunDir.value.copy(dir).transformDirection(U.cToCave.value); const moon = sky && alt <= -4 ? 0.3 + 0.7 * (sky.moonlight ?? 1) : 1;
      // deep in the cave the eye is wide open: the day outside burns out, but not wholly
      const ex = exposure || eyeAt(CAM.pos.z, 1), out = Math.pow(ex, -0.62), nx = 1 + (ex - 1) * (1 - 0.82 * night); OUT.exposure = nx;
      light1.color.copy(P.sun).lerp(P.moon, night); light1.intensity = MathUtils.lerp(3.4 * low, 0.5 * moon, night) * out; U.cEx.value = nx; U.cSun.value.copy(light1.color).multiplyScalar(MathUtils.lerp(0.95 * low, 0.05 * moon, night) * Math.pow(ex, -0.85));
      if (lead && last.distanceToSquared(stage.dir) > 4e-5) { last.copy(stage.dir); sun.position.copy(sun.target.position).addScaledVector(stage.dir, 200); ctx.renderer.shadowMap.needsUpdate = true; }
      hemi.color.copy(P.sky).lerp(P.nsky, night); hemi.groundColor.copy(P.ground).lerp(P.ng, night); hemi.intensity = MathUtils.lerp(0.45 + 0.85 * low, 0.35, night) * out;
      U.cDay.value.setRGB(1.0, 1.0, 1.0).lerp(tmpC.setRGB(0.012, 0.016, 0.026), night).multiplyScalar(MathUtils.lerp(0.35 + 0.65 * low, 1, night));
      const on = MathUtils.smoothstep(night, 0.25, 0.9) * (today ? 1 : 0); U.cLamp.value.copy(P.lamp).multiplyScalar(0.21 * on);
      // the light one carries: comes on where it is too dark to walk
      const dark = Math.max(MathUtils.smoothstep(-under, 47, 60), under < 6 ? night * MathUtils.smoothstep(far, 2, 6) * 0.35 : 0, night * (today ? 0 : 2.2)); U.cTorch.value = dark * 3 / nx;
      OUT.fog.copy(col.sky3); OUT.density = MathUtils.lerp(0.00016, 0.00022, night);
      for (const o of live) o.userData.applyColors?.(o === mouth ? on : col, night);
    },
  };
}
const tmpC = new Color();
// the models' material is kept between two views of the scene (models/load.js): each view lights a copy of its own
function own(ctx, g) { const seen = new Map(); g.traverse((o) => { if (o.isMesh) { if (!seen.has(o.material)) { const c = o.material.clone(); if (o.material.userData.skin) skin(c, o.material.userData.skin); seen.set(o.material, c); } o.material = seen.get(o.material); } }); lit(ctx, g); }

// the low rough plinths the broken pieces lie on
function makePlinths(ctx) {
  const g = new Group(), m = rock(ctx, { kind: 'stone', color: 0xa3a098, bump: 0.6, tone: 0.4 });
  for (const [x, z, w, d, a] of PLINTHS) { const q = new BoxGeometry(w, 0.75, d, 8, 5, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 11 + p.getZ(i) * 7) * 0.02; p.setXYZ(i, p.getX(i) + n, p.getY(i) + (p.getY(i) > 0.3 ? n * 0.4 : 0), p.getZ(i) - n); } q.computeVertexNormals(); const b = new Mesh(q, m); b.position.set(STATUE[0] + x, STATUE[1] + 0.32 - 0.375, STATUE[2] + z); b.rotation.y = a; g.add(b); }
  return g;
}
