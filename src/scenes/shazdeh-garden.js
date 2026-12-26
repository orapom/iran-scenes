// Shazdeh Garden, Mahan: the classic view (r01, r02, r09) from the gate up the axis, ~320 m to the pavilion: the channel
// stepping down eleven walls of field stone in cascades, the big pool with its row of jets and pots, paved walks, flower
// beds, brick steps and ramps either side, clipped hedges on the side walls; rows of old planes and dark cypresses closing
// the view; at the top the white pavilion with a dead tree bare above it, and the Jupar range from the elevation data.
// By night little lamps along the walls, lit cascades, trees lit from their feet and the pavilion's arches glowing
// (r25-r28, r42). The plan is in ./shazdeh-garden/layout.js, one thing per file beside it; this file only assembles.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap } from 'three';
import { shared, setEnv } from './shazdeh-garden/context.js';
import * as terraces from './shazdeh-garden/terraces.js';
import * as water from './shazdeh-garden/water.js';
import * as jets from './shazdeh-garden/jets.js';
import * as beds from './shazdeh-garden/beds.js';
import * as pots from './shazdeh-garden/pots.js';
import * as lamps from './shazdeh-garden/lamps.js';
import * as boundary from './shazdeh-garden/boundary.js';
import * as trees from './shazdeh-garden/trees.js';
import * as pavilion from './shazdeh-garden/pavilion.js';
import * as gatehouse from './shazdeh-garden/gatehouse.js';
import * as front from './shazdeh-garden/front.js';
import { mountains } from './shazdeh-garden/mountains.js';
import { plantingList } from './shazdeh-garden/planting.js';
import { CAM, PAV, NB, WALLS, X, BIG, UP, COURT, bay, bayAt, sideX, level } from './shazdeh-garden/layout.js';
import { POSTS } from './shazdeh-garden/lamps.js';
import { POOL, CT } from './shazdeh-garden/gate-plan.js';
import { makePeople, peopleSteps } from '../lib/people.js';
import { partHooks } from '../lib/part.js';

// from r01: 4 m over the forecourt, looking 4 degrees up, 43 degrees across
const VIEW = { pos: new Vector3(CAM.x, CAM.y, CAM.z), look: new Vector3(0, CAM.y + 100 * Math.tan(0.068), CAM.z - 100), fov: 29.4 };
const SKY_NDC = [0.0, 0.8], GAP = 0.05;

// the water has low rims (lower than a step): explore mode keeps the visitor out of it with rows of posts, open walks beside
function waterEdges() {
  const P = [], r = 0.22;
  const line = (x, z0, z1) => { for (let z = z0; z >= z1 - 1e-6; z -= 0.3) P.push([x, z, r], [-x, z, r]); };
  const across = (z, x0, x1) => { for (let x = x0; x <= x1 + 1e-6; x += 0.3) P.push([x, z, r], [-x, z, r]); };
  line(X.water, -8.1, BIG.out.z0); line(BIG.out.hw, BIG.out.z0, BIG.out.z1); across(BIG.out.z0, X.water, BIG.out.hw); across(BIG.out.z1, X.water, BIG.out.hw);
  line(X.water, BIG.out.z1, UP.z0); line(UP.hw, UP.z0, UP.z1); across(UP.z0, X.water, UP.hw); across(UP.z1, X.water, UP.hw); line(X.water, UP.z1, -318.6); across(-318.6, 0, X.water);
  for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2; P.push([Math.cos(a) * POOL.rx, POOL.z + Math.sin(a) * POOL.rz, 0.25]); }   // the oval pool before the gate
  return P;
}

function* build(ctx) {
  const t0 = performance.now(); yield; const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0012); ctx.camera.near = 0.3; ctx.camera.far = 40000;
  const S = shared(ctx); yield; const lightDir = S.env.sunDir; const PL = plantingList();
  const T = yield* terraces.buildSteps(ctx); yield; const TR = yield* trees.buildSteps(ctx, PL); yield; const P = pavilion.build(ctx); yield; const Gt = gatehouse.build(ctx); yield; const Fr = front.build(ctx); yield; const M = mountains(S.noise); yield;
  const parts = [T, water.build(ctx), jets.build(ctx), beds.build(ctx), pots.build(ctx), lamps.build(ctx), boundary.build(ctx), TR, P, Gt, Fr]; yield;
  const WALL = parts[6];
  scene.add(...parts, M.mesh);

  // visitors on the walks, by the pool and before the pavilion (r14, r16, r22, r28, r41)
  const pts = [], rr = ctx.rng(77);
  for (let i = 0; i < 38; i++) {
    const z = i < 7 ? -316 - rr() * 3 : -24 - Math.pow(rr(), 1.3) * 262, k = bayAt(z), [zf, zb] = bay(k), s = rr() < 0.5 ? -1 : 1;
    if (i >= 7 && (z > zf - 3 && k > 0 || z < zb + 6)) continue;
    const x = i < 7 ? s * (3 + rr() * 18) : s * (k === 1 || k === NB ? 14.3 + rr() * 3 : rr() < 0.3 ? 2.9 + rr() * 0.8 : 7 + rr() * 3);
    pts.push({ x, y: level(z) + 0.01, z, rot: rr() < 0.5 ? Math.PI + (rr() - 0.5) * 0.7 : (rr() - 0.5) * 0.7 });
  }
  const crowd = yield* peopleSteps({ points: pts, palette: 'city', seed: 9, camera: VIEW.pos, still: ctx.STILL, lod: { near: 12, far: 45 }, ground: (x, z) => level(z) });
  // and a few standing before the gate (r86)
  const by = Array.from({ length: 9 }, (_, i) => ({ x: (rr() - 0.5) * 17, y: i < 5 ? 0.01 : CT.y1 + 0.01, z: i < 5 ? 20 + rr() * 5 : 38.4 + rr() * 1.6, rot: rr() * 6.28 })); yield;
  const callers = makePeople({ points: by, palette: 'city', seed: 21, move: false, camera: VIEW.pos, still: ctx.STILL, lod: { near: 12, far: 45 }, ground: (x, z) => (z > CT.z0 ? CT.y1 : 0) });
  scene.add(crowd.group, callers.group);

  // sunlight with shadows over the near terraces (drawn when the sun has moved)
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3), mid = new Vector3(0, 6, -70);
  sun.position.copy(mid).addScaledVector(lightDir, 160); sun.target.position.copy(mid); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 85, bottom: -85, near: 40, far: 290 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  const hooks = partHooks({ traverse: (f) => parts.forEach((p) => p.traverse(f)) }), tmp = new Vector3(), aimed = new Vector3().copy(lightDir);
  if (/[?&]debug=1/.test(location.search)) window.__shz = { buildMs: Math.round(performance.now() - t0), sun, T: { group: T }, parts, TR, P: { group: P }, M, crowd, counts: TR.userData.counts, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  const C = {
    skyDay: new Color('#c9d8ea'), gDay: new Color('#8f8a66'), skyNight: new Color('#1c2a44'), gNight: new Color('#4a3420'),
    mHazeDay: new Color('#8fa6cc'), mHazeNight: new Color('#1a2234'),
  };
  return {
    camera: VIEW, sky: { ndc: SKY_NDC, heading: 215 }, flock: { yMin: 34, yMax: 60, zMin: -260, zMax: -120 },
    explore: {
      bounds: [[-58, 14], [-12.5, 14], [-12.5, 63.5], [12.5, 63.5], [12.5, 14], [58, 14], [58, -345], [-58, -345]], ground: [T, ...P.userData.ground, ...Gt.userData.ground, ...Fr.userData.ground], solids: () => [WALL, ...P.userData.solids, ...Gt.userData.solids, ...Fr.userData.solids], cell: 0.12, levelId: 'garden',
      levels: [{ id: 'pavilion-upper', ground: P.userData.upper, solids: () => P.userData.solids, bounds: [[-5.7, PAV.z - 2.7], [5.7, PAV.z - 2.7], [5.7, PAV.z - 12.5], [-5.7, PAV.z - 12.5]], cell: 0.06 },
        { id: 'gate-upper', ground: Gt.userData.upper, solids: () => Gt.userData.solids, bounds: [[-10.9, 18.75], [10.9, 18.75], [10.9, 2.6], [-10.9, 2.6]], cell: 0.06 }],
      posts: [...PL.filter((t) => t.kind !== 'bush').map((t) => [t.x, t.z, t.kind === 'plane' ? 0.5 : 0.3]), ...waterEdges(), ...POSTS.map((p) => [p[0], p[2], 0.1])],
      fly: { maxY: 80, up: 18 }, debug: /[?&]debug=1/.test(location.search),
    },
    update(t, dt, camera) { hooks.update?.(t, dt, camera); crowd.update(t, dt, camera); callers.update(t, dt, camera); },
    applyColors(col, night, sky) {
      if (sky) {
        const real = sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir;
        tmp.copy(real); if (tmp.y < 0.26) { tmp.y = 0.26; tmp.normalize(); }
        if (tmp.angleTo(aimed) > 0.01) { aimed.copy(tmp); lightDir.copy(tmp); sun.position.copy(mid).addScaledVector(lightDir, 160); renderer.shadowMap.needsUpdate = true; }
      }
      // the strip of sky over the axis is ~12 degrees wide: the drawn sun and moon are kept in it, so they are seen from here
      if (sky) for (const b of [sky.sunDir, sky.moonDir]) {
        const rel = Math.atan2(b.x, -b.z), h = Math.hypot(b.x, b.z), g = GAP * Math.tanh(rel / GAP); b.x = Math.sin(g) * h; b.z = -Math.cos(g) * h;
      }
      const e = setEnv(S, col, night);
      hooks.applyColors?.(col, night); crowd.applyColors(col, night); callers.applyColors(col, night);
      scene.fog.color.copy(e.haze); scene.fog.density = e.hazeK;
      M.U.uHaze.value.copy(col.sky3).lerp(C.mHazeDay, 0.6 * (1 - night)).lerp(C.mHazeNight, night); M.U.uHazeK.value = MathUtils.lerp(0.00005, 0.00005, night);
      M.U.uSnow.value.set('#f4f3ef').multiplyScalar(1 - 0.55 * night);
      const { hemi, back, key } = lights;
      sun.color.copy(e.sunCol); sun.intensity = MathUtils.lerp(3.9, 0.16, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night); hemi.intensity = MathUtils.lerp(2.5, 0.42, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}
void PAV; void NB; void WALLS; void COURT; void sideX;

export default { id: 'shazdeh-garden', sitemap: () => import('./shazdeh-garden/sitemap.js'), label: { province: 'کرمان', city: 'ماهان', place: 'باغ شازده' }, build };
