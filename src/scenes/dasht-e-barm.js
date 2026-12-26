// Dasht-e Barm (دشت برم), the oak plain 20-30 km east of Kazerun in Fars (29.555 N, 51.888 E, ~1,600 m), in spring
// (April): the largest stand of Persian oak (Quercus brantii) in the Zagros. We stand in the poppy meadow of the open
// plain, as most photographs do: a big old oak close on the right, two more nearer the middle and left, a dozen
// further off across the plain, each with its shadow on the grass, and hundreds more crowding the stony foothills and
// thinning up the grey limestone ridge behind. The late-afternoon sun stands ahead to the left, so the light comes
// through the leaves and every shadow falls toward us. Modules live in ./dasht-e-barm/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, AdditiveBlending, BasicShadowMap } from 'three';
import { U } from './dasht-e-barm/shade.js';
import { makeLand, groundMeshSteps, bakeShadows } from './dasht-e-barm/land.js';
import { oakStandSteps } from './dasht-e-barm/oak.js';
import { meadowSteps } from './dasht-e-barm/meadow.js';
import { farOaks } from './dasht-e-barm/far.js';
import { rng } from '../tex.js';

const DEG = Math.PI / 180;
const SUN_NDC = [-0.62, 0.78];
const LIGHT = { az: -50, el: 27 };   // toward the sun: ahead and to the left (a little further round than the disc, so the crowns are lit from the side)
const CAM = { eye: 1.6, fov: 46, pitch: 1.5 };

// the oaks we model in full, by position (m; x right, z ahead negative) and form, from the photographs: short thick
// leaning trunks, low forks, crowns broader than tall
const NEAR = [
  { crown: true, x: 3.2, z: -17.0, h: 7.7, w: 10.4, base: 2.0, attract: 22, stems: 1, trunkH: 2.05, r0: 0.4, lean: 9, shift: 0.1, elMin: 38, elMax: 66, gnarl: 0.8, limbs: 3, clumps: 170, clumpR: [0.7, 1.2], sprigs: 1, fill: 58, coreShrink: 0.44, leafScale: 1.0, seed: 131 },
  { crown: true, x: -13.0, z: -26, h: 7.6, w: 9.6, base: 1.8, stems: 3, trunkH: 1.9, r0: 0.25, lean: 7, shift: 0.08, limbLen: 0.8, gnarl: 0.75, limbs: 3, clumps: 120, clumpR: [0.65, 1.1], sprigs: 1, fill: 52, coreShrink: 0.44, leafScale: 1.1, seed: 202 },
  { crown: true, x: 2.5, z: -48, h: 8.0, w: 10.0, base: 2.2, stems: 1, trunkH: 2.5, r0: 0.34, lean: 17, shift: 0.22, oneSided: true, gnarl: 0.65, limbs: 4, clumps: 120, clumpR: [0.7, 1.15], sprigs: 1, fill: 45, leafScale: 1.2, seed: 303 },
];

function* build(ctx) {
  const { scene, lights, renderer } = ctx; yield;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0002);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = BasicShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  let frameNo = 0;

  const L = makeLand();
  const y0 = L.height(0, 0);
  // a phone held upright sees a narrow slice: step back 8 m and turn a little right, so the whole crown of the big oak
  // fits beside the sun (the meadow and ground are laid out round wherever the camera stands)
  const portrait = (innerWidth || 1) / (innerHeight || 1) < 0.8;
  const camZ = portrait ? 8 : 0;
  const camPos = new Vector3(0, L.height(0, camZ) + CAM.eye, camZ);
  const look = new Vector3(portrait ? Math.tan(7 * DEG) * 40 : 0, camPos.y + Math.tan(CAM.pitch * DEG) * 40, camZ - 40);
  const la = LIGHT.az * DEG, le = LIGHT.el * DEG;
  U.uSunDir.value.set(Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le));

  // the oaks: three near, a dozen across the plain, thirty more far out on it (fewer, bigger sprigs the further)
  const r = rng(77);
  const specs = NEAR.map((s) => ({ ...s, y: L.height(s.x, s.z), shadow: true, rot: r() * 6.28 }));
  const MID = [[-34, -58], [22, -52], [48, -70], [-58, -84], [8, -92], [-22, -104], [36, -112], [70, -98], [-80, -66], [-46, -126], [16, -138], [92, -136]];
  MID.forEach(([x, z], i) => {
    const h = 6 + r() * 3;
    const form = r(), st = form < 0.55 ? 1 : form < 0.8 ? 2 : 3;   // singles, forks and clusters of slender stems (a/049)
    specs.push({ crown: true, x, z, y: L.height(x, z), h, w: h * (1.1 + r() * 0.45), base: 1.6 + r() * 0.9, stems: st, trunkH: 1.2 + r() * 1.4, r0: (0.3 + r() * 0.1) / Math.sqrt(st), lean: 3 + r() * 18,
      shift: r() * 0.25, oneSided: r() < 0.35, limbLen: 0.75 + r() * 0.5,
      gnarl: 0.55 + r() * 0.3, limbs: 2 + Math.floor(r() * 3), clumps: 40 + Math.floor(r() * 16), clumpR: [0.8, 1.35], attract: 8, fill: 18, sprayScale: 1.85, coreShrink: 0.62, coreCap: 0.84, sprigs: 0, lod: 1, seed: 400 + i, rot: r() * 6.28, shadow: false, minWood: 0.03, step: 0.3 });
  });
  for (let i = 0; i < 58; i++) {
    // thin on the open plain, closer together where the foothills begin
    const az = (-64 + r() * 128) * DEG, d = i < 26 ? 150 + r() * 130 : 270 + r() * 90, x = Math.sin(az) * d, z = -Math.cos(az) * d, h = 5.5 + r() * 3.5;
    specs.push({ crown: true, x, z, y: L.height(x, z), h, w: h * (1.15 + r() * 0.35), base: 1.5 + r() * 0.8, stems: r() < 0.35 ? 2 : 1, trunkH: 1.2 + r() * 1.2, r0: 0.25 + r() * 0.1, lean: 3 + r() * 16, shift: r() * 0.25, oneSided: r() < 0.3,
      gnarl: 0.5, limbs: 3, clumps: 16 + Math.floor(r() * 8), clumpR: [1.1, 1.7], attract: 5, fill: 3.6, sprayScale: 3.6, coreShrink: 0.7, coreCap: 0.86, sprigs: 0, lod: 2, seed: 600 + i, rot: r() * 6.28, shadow: false, minWood: 0.09, step: 0.45 });
  }
  const oaks = yield* oakStandSteps(specs); yield;
  scene.add(...oaks.meshes);
  const far = farOaks(L); yield;
  scene.add(...far);

  // shadows: the near and middle oaks into a shadow map (leaf by leaf, moving with the wind); every other tree baked
  const baked = oaks.trees.filter((t, i) => !specs[i].shadow).map((t) => ({ ...t }));
  for (const fm of far) {
    const m4 = fm.instanceMatrix.array;
    for (let i = 0; i < fm.count; i++) { const k = i * 16, sy = m4[k + 5], sx = Math.hypot(m4[k], m4[k + 2]); baked.push({ x: m4[k + 12], z: m4[k + 14], cy: sy * 0.6, ry: sy * 0.35, w: sx * 0.85, dense: 0.9 }); }
  }
  bakeShadows(baked, U.uSunDir.value, { x0: -400, z0: -720, size: 800 });

  scene.add(yield* groundMeshSteps(L, camZ)); yield;
  const mead = yield* meadowSteps(L, { oz: camZ }); yield; scene.add(mead);

  const sun = new DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  const sc = sun.shadow.camera; sc.left = -40; sc.right = 40; sc.top = 40; sc.bottom = -40; sc.near = 1; sc.far = 300;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 1.5;
  const centre = new Vector3(-3, 0, -30);
  sun.target.position.copy(centre); sun.position.copy(U.uSunDir.value).multiplyScalar(180).add(centre);
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) { window.__barm = { scene, L, oaks, far, specs, U, sun, camPos, look }; console.log('oaks', JSON.stringify({ near: oaks.trees.slice(0, 3), sprigs: Object.fromEntries(Object.entries(oaks).filter(([k]) => k.startsWith('sprigs'))), far: far.map((f) => f.count) })); }

  const C = { sun: new Color('#fff0d8'), moon: new Color('#b4c6ec'), skyDay: new Color('#c9d9ec'), gDay: new Color('#5d6338'), skyNight: new Color('#5a74a8'), gNight: new Color('#0c110c') };
  const hz = new Color();
  // the engine's sun glare is wide and flat; tone its sprites down a little (only their tint)
  let glareDone = false;
  function dimGlare() {
    glareDone = true;
    for (const o of scene.children) if (o.isSprite && o.material.blending === AdditiveBlending && o.material.toneMapped === false) o.material.color.multiplyScalar(o.material.color.g > 0.9 ? 0.6 : 0.4);
  }

  return {
    camera: { pos: camPos, look, fov: CAM.fov },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 14, yMax: 34, zMin: -140, zMax: -70 },
    update(t) {
      U.uTime.value = t;
      // the shadow map (three near oaks, leaf by leaf)
      if (frameNo < 3) renderer.shadowMap.needsUpdate = true;
      else if (frameNo === 3) for (const m of oaks.shadowOnly) m.visible = false;   // back-of-crown sprays: only for the shadow
      frameNo++;   // drawn once: the crowns sway too little to see it in their shadows
      if (!glareDone) dimGlare();
    },
    applyColors(col, night) {
      U.uNight.value = night;
      // under the moon the outer grass is lost in the dark: draw the nearer two thirds of it
      for (const [m, n] of mead.userData.far || []) m.count = Math.round(n * (1 - 0.4 * night));
      hz.copy(col.sky3).lerp(col.sky2, 0.2); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.0006, 0.0009, night);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sun).lerp(C.moon, night); sun.intensity = MathUtils.lerp(6.0, 5.2, night);
      U.uSunCol.value.copy(sun.color).multiplyScalar(MathUtils.lerp(1.6, 0.8, night));
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(0.42, 1.15, night);
      back.intensity = 0; key.intensity = 0;
      back.visible = key.visible = false;   // our sun (or moon) and the sky light do it all: two lights fewer in every shader
    },
  };
}

export default { id: 'dasht-e-barm', label: { province: 'فارس', city: 'کازرون', place: 'دشت برم' }, build };
