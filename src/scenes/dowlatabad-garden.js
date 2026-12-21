// Dowlatabad Garden, Yazd: the classic view from the near end of the pool, looking along the water to the octagonal
// hashti pavilion and its windcatcher, at 33.8 m the tallest in the world: buff kahgel walls with pointed recesses and
// lattice balustrades, the great orsi of wooden star lattice and coloured glass in the middle arch, the slender tower
// with its tall slots and wooden poles, two old Eldar pines framing it, cypresses either side, hedges and pale stone
// walks. A clear Yazd morning, the sun high on the right beside the tower; by night the pavilion is floodlit gold, the
// orsi glows red, blue and amber, the tower is washed blue-violet, lanterns light the walks and all of it lies doubled
// in the still pool (night photos w46/w47). Modules live in ./dowlatabad-garden/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera } from 'three';
import { noiseTexture, stoneTextures } from './dowlatabad-garden/tex.js';
import { pavilion, ZF } from './dowlatabad-garden/pavilion.js';
import { garden, plants, POOL, WALK } from './dowlatabad-garden/garden.js';
import { pool } from './dowlatabad-garden/water.js';
import { trees3d } from './dowlatabad-garden/trees.js';
import { makePeople } from '../lib/people.js';
import { rng } from '../tex.js';

const CAM = { pos: new Vector3(0, 1.65, 6), look: new Vector3(0, 12.3, -46), fov: 43 };
// the sun high on the right, in the open sky between the tower and the right pines (desktop and phone)
const PHONE = typeof innerWidth !== 'undefined' && innerWidth / Math.max(1, innerHeight) < 0.8;
const SUN_NDC = PHONE ? [0.3, 0.86] : [0.2, 0.84];

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.003);
  ctx.camera.far = 2000;

  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
    return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
  })();
  // the light: from the right (the sun's side), high, a little in front of the pavilion so its front is lit and the right
  // chamfer bright, the left one in shade, as in the morning photos (c27)
  const lightDir = new Vector3(0.62, 0.62, 0.5).normalize();
  const noise = noiseTexture(256);
  const U = { uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.84, 0.62) } };
  const stone = stoneTextures(512);

  const P = pavilion(U, noise); scene.add(P.group);
  const G = garden(U, stone);
  for (const k of Object.keys(G.parts)) scene.add(G.parts[k]);

  // a few visitors (x01, c37 show only a handful): on the forecourt before the pavilion, along both walks; Yazd
  // wardrobe: more chador and manteau, men in shirts and jackets
  const pr = rng(3301), spots = [];
  for (const [gx, gz, n] of [[-6.5, -42.5, 2], [5.2, -41.8, 3], [-1.8, -43.4, 1], [11, -43, 2]]) for (let k = 0; k < n; k++) spots.push({ x: gx + (pr() - 0.5) * 1.6, y: 0, z: gz + (pr() - 0.5) * 1.0, pose: pr() < 0.7 ? 'stand' : 'phone', rot: Math.PI + (pr() - 0.5) * 2.4 });
  for (const [x, z] of [[-6.0, -30], [5.6, -22], [6.6, -35], [-5.2, -14]]) spots.push({ x, y: 0, z, pose: 'walk', rot: pr() < 0.5 ? 0 : Math.PI });
  const crowd = makePeople({ points: spots, palette: 'city', seed: 1402, camera: CAM.pos, move: false, still: ctx.STILL, mix: { manteau: 0.32, chador: 0.26, shirt: 0.2, jacket: 0.14, girl: 0.08 } });
  scene.add(crowd.group);

  const T3 = trees3d();
  const PL = plants();
  const TP = T3.plant(scene, PL, lightDir);

  const skip = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) skip.push(o); });
  // the shrubs and broadleaf trees stay out of the mirror (their reflections fall outside the narrow pool from here)
  skip.push(G.parts.glow, G.parts.lightPools, G.parts.drops, TP.meshes.broad);
  const W = POOL.hw * 2, Lp = POOL.z0 - POOL.z1, cz = (POOL.z0 + POOL.z1) / 2;
  const water = pool(renderer, noise, sunDir, { w: W, l: Lp, cx: 0, cz, y: POOL.water, step: POOL.step, first: POOL.first - cz }, (sc) => {
    if (!skip.sprites) skip.sprites = sc.children.filter((o) => o.isSprite);
    return skip.concat(skip.sprites);
  });
  scene.add(water.mesh);

  // sunlight with shadows, drawn once, fitted round the garden and the pavilion
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 10, -32);
  sun.position.copy(mid).addScaledVector(lightDir, 150); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -48; sc.right = 48; sc.top = 52; sc.bottom = -45; sc.near = 60; sc.far = 300;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__dowlat = { buildMs: Math.round(performance.now() - t0), at: Math.round(t0), sun, P, G, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  const C = {
    sunDay: new Color('#fff0da'), moon: new Color('#8ea6d6'), skyDay: new Color('#bcd2ea'), gDay: new Color('#a8957a'), skyNight: new Color('#1f2c46'), gNight: new Color('#0b0b0d'),
    haze: new Color(), hazeDay: new Color('#dcd9d0'), hazeNight: new Color('#191d2a'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    // explore mode (src/explore.js): the walks, both beds, the forecourt and round the pavilion; in through the orsi's
    // middle sash to the talar and the octagonal hall under the windcatcher; fly over the garden. The pavilion's
    // walls, the pool's kerb and the hedges stop the walker; trees and lamp posts are posts.
    explore: {
      bounds: [[-30, 16], [30, 16], [30, -66], [-30, -66]],
      ground: [G.parts.pave, G.parts.soil, G.parts.cope, P.plinth, P.interior.floor, P.interior.pool],
      solids: () => [P.group, G.parts.benches, G.parts.lamps],
      posts: [...PL.filter((t) => t.kind !== 'bush').map((t) => [t.x, t.z, Math.max(0.2, t.h * 0.02)]), ...PL.filter((t) => t.kind === 'bush' && Math.abs(t.x) < WALK + 1.2).map((t) => [t.x, t.z, 0.45])],
      eye: 1.6, step: 0.45, head: 2.0, cell: 0.1,
      fly: { maxY: 60, up: 14 },
      debug: /[?&]debug=1/.test(location.search),
    },
    // the view's bearing: a little east of south, so the real sun (noon) stands clear right of the tower, fully in frame
    sky: { ndc: SUN_NDC, heading: 172 },
    flock: { yMin: 26, yMax: 50, zMin: -150, zMax: -70 },
    update(t, dt, camera) {
      water.update(t); T3.uniforms.uTime.value = t; G.update(t); crowd.update(t, dt, camera);
    },
    applyColors(col, night) {
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - night)).lerp(C.hazeNight, night);
      const k = MathUtils.lerp(0.0034, 0.0024, night);
      scene.fog.color.copy(C.haze); scene.fog.density = k;
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      water.colors(night, C.haze, k, C.sunCol);
      G.setNight(U.uLamp.value); crowd.applyColors(col, night); crowd.setFill(0.55 * U.uLamp.value, 0.5 * U.uLamp.value, 0.4 * U.uLamp.value);
      P.orsiMat.emissiveIntensity = MathUtils.lerp(0.0, 0.8, U.uLamp.value);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.0, 0.4, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.3, 0.28, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'dowlatabad-garden', label: { province: 'یزد', city: 'یزد', place: 'باغ دولت‌آباد' }, build };
