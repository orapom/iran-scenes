// Shazdeh Garden, Mahan: the classic view (r01, r02) from the gate's raised porch up the axis, ~330 m to the upper
// pavilion: the channel stepping down twelve cobble walls in cascades, each into a basin with its jet, the lower big
// pool with its row of tall jets and terracotta pots, paved walks, flower beds in low hedges, the steps either side;
// walls of tall planes, elms, pines and cypresses closing the view on both sides; at the top the white pavilion, a dead
// tree bare above it, and behind it the Jupar range from the elevation data. A clear spring day on the plateau, the sun
// high in the gap of sky above the axis; by night the cascades and basins lit from within, the trees washed green
// from below and the pavilion floodlit warm (r25, r26). Modules in ./shazdeh-garden/; plan in layout.js.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, Group } from 'three';
import { noiseTexture } from './shazdeh-garden/tex.js';
import { terraces } from './shazdeh-garden/terraces.js';
import { water } from './shazdeh-garden/water.js';
import { pavilion } from './shazdeh-garden/pavilion.js';
import { mountains } from './shazdeh-garden/mountains.js';
import { trees3d } from './shazdeh-garden/trees.js';
import { plantingList } from './shazdeh-garden/planting.js';
import { CAM, PAV, WALLS, BIG, UP, X, BASIN, level } from './shazdeh-garden/layout.js';
import { makePeople } from '../lib/people.js';

const VIEW = { pos: new Vector3(CAM.x, CAM.y, CAM.z), look: new Vector3(0, PAV.y + 4.0, PAV.z - 4), fov: 27 };
const SKY_NDC = [0.13, 0.83];

// the pools, the channel and the cascades' basins have low rims (lower than a step): explore mode keeps the visitor out of
// the water with a row of posts (discs, 0.3 m apart) round each, the walks beside them left open
function waterEdges() {
  const P = [], r = 0.22, ring = (x0, x1, z0, z1) => {
    for (let x = x0; x <= x1 + 1e-6; x += 0.3) P.push([x, z0, r], [x, z1, r]);
    for (let z = z1; z <= z0 + 1e-6; z += 0.3) P.push([x0, z, r], [x1, z, r]);
  };
  ring(-BIG.hw - 0.2, BIG.hw + 0.2, BIG.z0 + 0.2, BIG.z1 - 0.2);
  ring(-UP.hw - 0.2, UP.hw + 0.2, UP.z0 + 0.2, UP.z1 - 0.2);
  for (let z = BIG.z1; z >= UP.z0; z -= 0.3) P.push([-X.water - 0.3, z, r], [X.water + 0.3, z, r]);
  for (const w of WALLS) if (w < BIG.z1) ring(-BASIN.hw - 0.15, BASIN.hw + 0.15, w + BASIN.len + 0.1, w - 0.1);   // the basin at the foot of each cascade
  return P;
}

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0012);
  ctx.camera.near = 0.3; ctx.camera.far = 40000;

  const noise = noiseTexture(256);
  const U = { uLamp: { value: 0 }, uLampCol: { value: new Color(1.0, 0.8, 0.55) }, uWalls: { value: WALLS } };
  // the sun: high, from the right and a little behind the camera, so the faces up the axis are lit as at midday in
  // the photos while the disc stands in the sky over the axis, a little right
  const lightDir = new Vector3(0.34, 0.9, 0.26).normalize();

  const T = terraces(U); scene.add(T.group);
  const W = water(noise); for (const m of W.meshes) scene.add(m);
  const P = pavilion(U); scene.add(P.group);
  const M = mountains(noise); scene.add(M.mesh);
  const TR = trees3d();
  const trees = new Group(); scene.add(trees);
  const PL = plantingList();
  TR.plant(trees, PL, lightDir);

  // visitors on the walks and terraces, a few by the big pool (r01, r02, r16)
  const pts = [], rr = ctx.rng(77);
  for (let k = 0; k < 34; k++) {
    const z = -24 - Math.pow(rr(), 1.6) * 250, side = rr() < 0.5 ? -1 : 1, band = rr();
    let x = side * (band < 0.6 ? 2.2 + rr() * 1.8 : 7.5 + rr() * 2.8);
    if (z < BIG.z0 + 1 && z > BIG.z1 - 1) x = side * (9.9 + rr() * 0.6);   // round the big pool, not in it
    pts.push({ x, y: level(z) + 0.02, z, rot: rr() < 0.5 ? Math.PI + (rr() - 0.5) * 0.6 : (rr() - 0.5) * 0.6 });
  }
  const crowd = makePeople({ points: pts, palette: 'city', seed: 9, camera: VIEW.pos, still: ctx.STILL, lod: { near: 12, far: 45 }, ground: (x, z) => level(z) });
  scene.add(crowd.group);

  // sunlight with shadows over the near terraces (drawn once)
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 6, -62);
  sun.position.copy(mid).addScaledVector(lightDir, 160); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 72, bottom: -72, near: 80, far: 260 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  const tmp = new Vector3();
  // without the real sky (old pages): the body stands at SKY_NDC
  if (/[?&]debug=1/.test(location.search)) window.__shz = { buildMs: Math.round(performance.now() - t0), sun, T, TR, W, P, M, crowd, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  const C = {
    sunDay: new Color('#fff1dc'), moon: new Color('#8ea6d6'), skyDay: new Color('#c4d6ec'), gDay: new Color('#9c8a70'), skyNight: new Color('#1c2a44'), gNight: new Color('#0b0b0d'),
    haze: new Color(), hazeDay: new Color('#cfd6dc'), hazeNight: new Color('#141a28'), sunCol: new Color(), mHazeDay: new Color('#a9b8cc'), mHazeNight: new Color('#1a2234'),
    lamp: new Color(1.0, 0.8, 0.55),
  };
  return {
    camera: VIEW,
    sky: { ndc: SKY_NDC, heading: 214 },
    flock: { yMin: 30, yMax: 60, zMin: -260, zMax: -120 },
    // explore mode (src/explore.js): walk up the terraces from the forecourt to the upper pool, round the pavilion
    // (outside: its rooms are not built yet, see sitemap.js), fly over the garden; tree trunks are posts
    explore: {
      bounds: [[-58, 6], [58, 6], [58, -345], [-58, -345]],
      ground: [T.group, P.group], cell: 0.15,
      posts: [...PL.map((t) => [t.x, t.z, t.kind === 'cypress' ? 0.3 : 0.45]), ...waterEdges()],
      fly: { maxY: 70, up: 18 },
    },
    update(t, dt, camera) { W.update(t); TR.uniforms.uTime.value = t; crowd.update(t, dt, camera); },
    applyColors(col, night, sky) {
      if (sky) {
        // the light from the real sun (or moon) so the shading keeps its true side and height; the shadows are drawn
        // again when it has moved (the drawn body stays behind the crowns: they hide it as it rises and sets)
        const real = sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir;
        tmp.copy(real); if (tmp.y < 0.26) { tmp.y = 0.26; tmp.normalize(); }
        if (tmp.angleTo(lightDir) > 0.01) { lightDir.copy(tmp); sun.position.copy(mid).addScaledVector(lightDir, 160); renderer.shadowMap.needsUpdate = true; }
      }
      const lamp = MathUtils.smoothstep(night, 0.35, 0.95);
      U.uLamp.value = lamp; TR.uniforms.uLamp.value = lamp;
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.45 * (1 - night)).lerp(C.hazeNight, night);
      const k = MathUtils.lerp(0.0012, 0.0016, night);
      scene.fog.color.copy(C.haze); scene.fog.density = k;
      M.U.uHaze.value.copy(col.sky3).lerp(C.mHazeDay, 0.5 * (1 - night)).lerp(C.mHazeNight, night);
      M.U.uHazeK.value = MathUtils.lerp(0.000045, 0.00005, night);
      M.U.uSnow.value.set('#f4f3ef').multiplyScalar(1 - 0.55 * night);
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      W.colors(col, night, lamp, C.haze, k, lightDir, C.sunCol, C.lamp);
      P.setNight(lamp);
      crowd.applyColors(col, night);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(3.6, 0.16, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.45, 0.16, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'shazdeh-garden', sitemap: () => import('./shazdeh-garden/sitemap.js'), label: { province: 'کرمان', city: 'ماهان', place: 'باغ شازده' }, build };
