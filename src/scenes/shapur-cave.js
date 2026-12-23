// Shapur Cave (غار شاپور): the limestone cave high over Tang-e Chogan near Bishapur, and in its mouth the colossal statue of Shapur I, cut from the
// cave's own rock about AD 270. Today: fallen once, set up again on two concrete legs in 1958, among the terraces of that year. Complete: whole, on
// its pedestal, the terraces gone. The front hall is measured from photos, its light baked. Everything stands in one group in the cave's own
// frame (shapur-cave/plan.js, PLAN.md), so that it can later join Bishapur's world. The parts are in ./shapur-cave/.
import { BoxGeometry, Color, DirectionalLight, FogExp2, Group, MathUtils, Mesh, PCFShadowMap, Vector3 } from 'three';
import { build as buildCisterns } from './shapur-cave/cisterns.js';
import { build as buildCliff } from './shapur-cave/cliff.js';
import { build as buildFloor } from './shapur-cave/floor.js';
import { build as buildFlowstone } from './shapur-cave/flowstone.js';
import { build as buildFragments, PLINTHS } from './shapur-cave/fragments.js';
import { build as buildHall } from './shapur-cave/hall.js';
import { steps as landSteps } from './shapur-cave/land.js';
import { build as buildMouth } from './shapur-cave/mouth.js';
import { build as buildPanels } from './shapur-cave/panels.js';
import { build as buildPedestal } from './shapur-cave/pedestal.js';
import { build as buildPlants } from './shapur-cave/plants.js';
import { STATUE } from './shapur-cave/plan.js';
import { build as buildRing } from './shapur-cave/ring.js';
import { build as rock } from './shapur-cave/rock.js';
import { lit, shared } from './shapur-cave/shared.js';
import { build as buildShell } from './shapur-cave/shell.js';
import { build as buildStair } from './shapur-cave/stair.js';
import { build as buildStatue } from './shapur-cave/statue.js';
import { build as buildTerraces } from './shapur-cave/terraces.js';
import { build as buildVisitors } from './shapur-cave/visitors.js';

const SET = { pos: new Vector3(1.15, 0.45, -11.9), look: new Vector3(0.2, -0.35, -32), fov: 45 };
// how far the eye opens: [z in the cave, exposure looking in, exposure looking out]
const EYE = [[6, 1, 0.95], [1, 1.6, 1], [-2, 3.5, 1.15], [-13, 3.8, 1.9], [-22, 4.3, 2.6], [-34, 6.5, 3.4], [-46, 9, 5], [-58, 22, 14], [-72, 30, 26]];
const eyeAt = (z, inward) => { let i = 1; while (i < EYE.length - 1 && EYE[i][0] > z) i++; const a = EYE[i - 1], b = EYE[i], t = MathUtils.clamp((z - a[0]) / (b[0] - a[0]), 0, 1), l = (k) => Math.log(a[k]) + (Math.log(b[k]) - Math.log(a[k])) * t; return Math.exp(l(2) + (l(1) - l(2)) * inward); };

function* build(ctx) {
  const { scene, lights, renderer } = ctx, era = ctx.era === 'complete' ? 'complete' : 'today', today = era === 'today', dbg = /[?&]debug=1/.test(location.search);
  const CAM = { pos: SET.pos.clone(), look: SET.look.clone(), fov: SET.fov };
  // (debug) ?cv=x,y,z,yaw,pitch,fov looks from another place: the fixed spots of the reviews (places/shapur-cave/REVIEW-SPOTS.md)
  const cv = (dbg && new URLSearchParams(location.search).get('cv') || '').split(',').map(Number); if (cv.length === 6) { CAM.pos.set(cv[0], cv[1], cv[2]); CAM.look.set(cv[0] - Math.sin(cv[3]) * Math.cos(cv[4]) * 20, cv[1] + Math.sin(cv[4]) * 20, cv[2] - Math.cos(cv[3]) * Math.cos(cv[4]) * 20); CAM.fov = cv[5]; }
  scene.userData.cave = true; const S = shared(ctx), { light } = S, U = light.U;
  const cave = new Group(); cave.name = 'shapur-cave'; scene.add(cave);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.00016); ctx.camera.near = 0.12; ctx.camera.far = 9000; ctx.camera.updateProjectionMatrix();
  yield;
  const shell = buildShell(ctx); cave.add(shell); yield;
  const env = { ...ctx, era, wallX: shell.userData.wallX, plinths: false };
  const floor = buildFloor(env); cave.add(floor); yield;
  const cliff = buildCliff(env); cave.add(cliff); yield;
  const slopeY = sampler(cliff.userData.slope); env.ground = slopeY;
  const at = (o) => { o.position.set(...STATUE); cave.add(o); return o; };
  const statue = at(buildStatue(env)); statue.userData.ready.then(() => own(ctx, statue));
  let pieces = null; if (today) { pieces = at(buildFragments(env)); pieces.userData.ready.then(() => own(ctx, pieces)); }
  cave.add(buildPedestal(env)); yield;
  const walk = [floor, cliff.userData.slope], solids = [shell.userData.solid], posts = [], live = [];
  const hall = buildHall(ctx); cave.add(hall); solids.push(hall); yield;
  const pools = buildCisterns(env); cave.add(pools); solids.push(pools); const drip = buildFlowstone(env); cave.add(drip); solids.push(drip); yield;
  if (today) {
    const ter = buildTerraces(env); cave.add(ter); walk.push(...ter.userData.walk); solids.push(ter.children[0]); yield;
    const ring = buildRing(env); cave.add(ring); posts.push(...ring.userData.posts); yield;
    const plinths = PLINTHS.map(([x, z, w, d]) => [STATUE[0] + x, STATUE[2] + z, Math.max(w, d) / 2]); posts.push(...plinths, [STATUE[0], STATUE[2], 0.9]); cave.add(lit(ctx, makePlinths(env)));
    cave.add(buildPanels(env)); yield;
    const stair = buildStair(env); cave.add(stair); walk.push(...stair.userData.walk); yield;
  } else posts.push([STATUE[0], STATUE[2], 1.1]);
  const mouth = buildMouth(env); cave.add(mouth); solids.push(mouth); live.push(mouth); if (mouth.userData.posts) posts.push(...mouth.userData.posts); yield;
  const plants = buildPlants(env); plants.traverse((o) => { o.userData.noCollide = true; }); cave.add(plants); yield;
  const land = yield* landSteps(ctx); cave.add(land); yield;
  const folk = buildVisitors(env); cave.add(folk); live.push(folk); yield;

  // the sun outside; its shadow falls on the cliff, the slope and the stair only (inside, the light is baked and the beam worked out in light.js)
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.15; const sc = sun.shadow.camera; sc.left = -80; sc.right = 80; sc.bottom = -70; sc.top = 70; sc.near = 1; sc.far = 420; sun.target.position.set(10, -6, 14); cave.add(sun, sun.target);
  const dir = new Vector3(0.4, 0.7, 0.6).normalize(), last = new Vector3(), eye = new Vector3(), tmp = new Vector3(), P = { sun: new Color('#fff1dc'), moon: new Color('#a9b9dc'), sky: new Color('#cfdcea'), ground: new Color('#a48c6b'), nsky: new Color('#2c3a55'), ng: new Color('#0c0d10'), lamp: new Color(1.0, 0.86, 0.25) };
  S.ready.then(() => { if (ctx.STILL) document.dispatchEvent(new Event('visibilitychange')); });
  const setEye = CAM.pos.clone(); let far = 0, exposure = 0;
  if (dbg) window.__cave = { scene, cave, light, S, sun, slopeY, CAM, renderer };
  return {
    camera: { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov }, sky: { heading: 20, lim: 6.2 },
    flock: { yMin: 20, yMax: 46, zMin: -30, zMax: 60 },
    explore: {
      bounds: [[-22, -96], [21, -96], [22, -60], [24, -8], [56, -6], [58, 54], [-36, 54], [-34, 2], [-17, -2], [-19, -60]],
      ground: walk, solids: () => solids, posts, eye: 1.6, step: 0.5, cell: 0.14, fly: { maxY: 120, up: 1.5, speed: 9 }, debug: dbg,
    },
    update(t, dt, camera) {
      cave.updateWorldMatrix(true, false); U.cToCave.value.copy(cave.matrixWorld).invert(); eye.copy(camera.position).applyMatrix4(U.cToCave.value); U.cEye.value.copy(eye);
      far = tmp.copy(eye).distanceTo(setEye); camera.getWorldDirection(tmp).transformDirection(U.cToCave.value); const want = eyeAt(eye.z, MathUtils.smoothstep(-tmp.z, -0.35, 0.45)); exposure = exposure && far > 1.5 ? exposure + (want - exposure) * (1 - Math.exp(-dt * 1.8)) : want;
      for (const o of live) o.userData.update?.(t, dt, camera);
    },
    applyColors(col, night, sky) {
      const alt = sky ? sky.sunAlt : night ? -30 : 45, low = MathUtils.smoothstep(alt, -3, 10), { hemi, back, key } = lights; back.intensity = key.intensity = 0;
      if (sky) dir.copy(alt > -4 ? sky.realSunDir : sky.moonDir); else dir.set(0.4, 0.7, 0.6); dir.y = Math.max(dir.y, 0.05); dir.normalize();
      U.cSunDir.value.copy(dir).transformDirection(U.cToCave.value); const moon = sky && alt <= -4 ? 0.3 + 0.7 * (sky.moonlight ?? 1) : 1;
      // deep in the cave the eye is wide open: the day outside burns out, but not wholly
      const ex = exposure || eyeAt(CAM.pos.z, 1), out = Math.pow(ex, -0.62), nx = 1 + (ex - 1) * (1 - 0.82 * night); renderer.toneMappingExposure = nx;
      sun.color.copy(P.sun).lerp(P.moon, night); sun.intensity = MathUtils.lerp(3.4 * low, 0.5 * moon, night) * out; U.cEx.value = nx; U.cSun.value.copy(sun.color).multiplyScalar(MathUtils.lerp(0.95 * low, 0.05 * moon, night) * Math.pow(ex, -0.85));
      if (last.distanceToSquared(dir) > 4e-5) { last.copy(dir); sun.position.copy(sun.target.position).addScaledVector(dir, 200); renderer.shadowMap.needsUpdate = true; }
      hemi.color.copy(P.sky).lerp(P.nsky, night); hemi.groundColor.copy(P.ground).lerp(P.ng, night); hemi.intensity = MathUtils.lerp(0.45 + 0.85 * low, 0.35, night) * out;
      U.cDay.value.setRGB(1.0, 1.0, 1.0).lerp(tmpC.setRGB(0.012, 0.016, 0.026), night).multiplyScalar(MathUtils.lerp(0.35 + 0.65 * low, 1, night));
      const on = MathUtils.smoothstep(night, 0.25, 0.9) * (today ? 1 : 0); U.cLamp.value.copy(P.lamp).multiplyScalar(1.0 * on);
      // the light one carries: comes on where it is too dark to walk
      const dark = Math.max(MathUtils.smoothstep(-eye.z, 47, 60), night * MathUtils.smoothstep(far, 2, 6) * 0.35, night * (today ? 0 : 5)); U.cTorch.value = dark * 3 / nx;
      scene.fog.color.copy(col.sky3); scene.fog.density = MathUtils.lerp(0.00016, 0.00022, night);
      for (const o of live) o.userData.applyColors?.(o === mouth ? on : col, night);
    },
  };
}
const tmpC = new Color();
// the models' material is kept between two views of the scene (models/load.js): each view lights a copy of its own
function own(ctx, g) { const seen = new Map(); g.traverse((o) => { if (o.isMesh) { if (!seen.has(o.material)) seen.set(o.material, o.material.clone()); o.material = seen.get(o.material); } }); lit(ctx, g); }

// the height of a sheet of ground at (x, z), from its points
function sampler(mesh) {
  const p = mesh.geometry.attributes.position, G = new Map(), k = (a, b) => a * 4096 + b; for (let i = 0; i < p.count; i++) { const q = k(Math.round(p.getX(i) / 1.5) + 200, Math.round(p.getZ(i) / 1.5) + 200); (G.get(q) ?? G.set(q, []).get(q)).push(i); }
  return (x, z) => { let s = 0, w = 0; const a = Math.round(x / 1.5) + 200, b = Math.round(z / 1.5) + 200; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of G.get(k(a + i, b + j)) || []) { const e = 1 / (0.02 + (p.getX(q) - x) ** 2 + (p.getZ(q) - z) ** 2) ** 2; s += e * p.getY(q); w += e; } return w ? s / w : null; };
}
// the low rough plinths the broken pieces lie on
function makePlinths(ctx) {
  const g = new Group(), m = rock(ctx, { kind: 'stone', color: 0xa89e8d, bump: 0.5, tone: 0.3 });
  for (const [x, z, w, d, a] of PLINTHS) { const q = new BoxGeometry(w, 0.75, d, 8, 5, 14), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const n = Math.sin(p.getX(i) * 11 + p.getZ(i) * 7) * 0.02; p.setXYZ(i, p.getX(i) + n, p.getY(i) + (p.getY(i) > 0.3 ? n * 0.4 : 0), p.getZ(i) - n); } q.computeVertexNormals(); const b = new Mesh(q, m); b.position.set(STATUE[0] + x, STATUE[1] + 0.32 - 0.375, STATUE[2] + z); b.rotation.y = a; g.add(b); }
  return g;
}

export default {
  id: 'shapur-cave', eras: ['today', 'complete'], shared: [], label: { province: 'فارس', city: 'کازرون', place: 'غار شاپور' }, build,
  sitemap: (era) => import('./shapur-cave/sitemap.js').then((m) => ({ sitemap: m.make(era) })),
};
