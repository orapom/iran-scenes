// Tomb of Ferdowsi, Tus: the classic view from the near end of the long pool, looking along the axis over the water
// and its grid of carved fountain posts to the white-cream marble mausoleum on its wide terrace: the flight of steps,
// the stepped tiers with the band of verse, the cube with its twelve bull-capital columns, the inscription panel and the
// winged emblem, the stepped attic. Walks of pale slabs, flower beds and globe lamps either side, then ash, elm, tall
// Eldar pines and cypresses. A clear Khorasan day, the sun high on the left raking the facade; by night the tomb is
// floodlit gold from below and lies doubled in the dark water between the white lamps. Modules in ./tomb-of-ferdowsi/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap } from 'three';
import { marbleTextures, noiseTexture } from './tomb-of-ferdowsi/tex.js';
import { tomb } from './tomb-of-ferdowsi/tomb.js';
import { garden, plants, POOL, POSTS } from './tomb-of-ferdowsi/garden.js';
import { pool } from './tomb-of-ferdowsi/water.js';
import { trees3d } from './tomb-of-ferdowsi/trees.js';

// at the pool's near end, eye height over the kerb, on the axis; looking a little up (the horizon sits below the
// middle of the frame, as in the photos)
const CAM = { pos: new Vector3(0, 1.65, 75.8), look: new Vector3(0, 5.9, 0), fov: 44 };
// high over the trees on the left of the tomb
const SUN_NDC = [-0.6, 0.74];

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0028);
  ctx.camera.far = 2000;

  // the light: from the left, high, a little in front of the facade so it rakes the columns from the sun's side
  const lightDir = new Vector3(-0.72, 0.62, 0.3).normalize();
  const noise = noiseTexture(256);
  const U = { uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.64, 0.33) }, noise };
  const marble = marbleTextures(1024);

  const TB = tomb(U, marble); scene.add(TB.group);
  const G = garden(U, marble);
  for (const k of Object.keys(G.parts)) scene.add(G.parts[k]);
  const T3 = trees3d();
  T3.plant(scene, plants(), lightDir);

  const skip = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) skip.push(o); });
  skip.push(G.parts.glow, G.parts.postGlow, G.parts.floodGlow);
  const posts = POSTS();
  const water = pool(renderer, noise, lightDir, {
    w: POOL.hw * 2, l: POOL.zNear - POOL.zFar, cx: 0, cz: (POOL.zNear + POOL.zFar) / 2, y: POOL.water, step: POOL.rowStep,
    first: posts[0][1] - (POOL.zNear + POOL.zFar) / 2, colStep: POOL.colStep, cols: 2,
  }, (sc) => { if (!skip.sprites) skip.sprites = sc.children.filter((o) => o.isSprite); return skip.concat(skip.sprites); });
  scene.add(water.mesh);

  // sunlight with shadows, drawn once, fitted round the tomb and the garden
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 6, 30);
  sun.position.copy(mid).addScaledVector(lightDir, 160); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -62; sc.right = 62; sc.top = 66; sc.bottom = -66; sc.near = 60; sc.far = 300;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__ferdowsi = { buildMs: Math.round(performance.now() - t0), sun, TB, G, tris: () => renderer.info.render.triangles };

  const C = {
    sunDay: new Color('#fff2de'), moon: new Color('#8ea6d6'), skyDay: new Color('#b9d0ea'), gDay: new Color('#9a927e'), skyNight: new Color('#1d2a44'), gNight: new Color('#0b0c10'),
    haze: new Color(), hazeDay: new Color('#d3dce6'), hazeNight: new Color('#18202e'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 24, yMax: 46, zMin: -60, zMax: 10 },
    update(t, dt, camera) {
      water.update(t); T3.uniforms.uTime.value = t;
    },
    applyColors(col, night) {
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.35 * (1 - night)).lerp(C.hazeNight, night);
      const fk = MathUtils.lerp(0.0028, 0.0022, night);
      scene.fog.color.copy(C.haze); scene.fog.density = fk;
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      water.colors(night, C.haze, fk, C.sunCol);
      G.setNight(U.uLamp.value);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.0, 0.4, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.4, 0.28, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'tomb-of-ferdowsi', label: { province: 'خراسان رضوی', city: 'توس', place: 'آرامگاه فردوسی' }, build };
