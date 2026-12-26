// The wild narcissus field of Jereh (نرگس‌زار جره), Kazerun, in late January: the natural, rain-fed field of
// Narcissus tazetta 'shahla' on an alluvial terrace at ~1030 m (29°14'21"N 51°57'54"E), seen from low among the
// flowers as the photographs from the field show it: clumps of white, gold-cupped flowers on glaucous strap leaves in
// the foreground, the field running back to a loose band of konar trees (Ziziphus spina-christi) with reddish
// leafless scrub under them, a pale stony rise beyond, and the folded grey limestone ridges of the southern Zagros
// closing the valley. The sun stands low in the south-west winter sky ahead and to the left, so the petals glow.
// Modules live in ./narges-plain/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, AdditiveBlending } from 'three';
import { U } from './narges-plain/shade.js';
import { makeLand, groundMesh, ridgeMesh } from './narges-plain/land.js';
import { narcissusField } from './narges-plain/narcissus.js';
import { konarTrees, scrubBand, rangeBushes } from './narges-plain/trees.js';
import { groundMist } from './narges-plain/mist.js';

const DEG = Math.PI / 180;
const SUN_NDC = [-0.5, 0.74];
const LIGHT = { az: -34, el: 22 };      // the light we shade with: from the sun's side, ahead and to the left
const CAM = { pos: new Vector3(0, 0.62, 0), fov: 44, pitch: -4.6 };

// the konar trees, by azimuth (degrees, + to the right) and distance (m), from the field photographs (p-004, k084,
// p-002): shrubby rounded trees 2-7.5 m tall of very different sizes, standing in loose groups at different depths
// (some well into the meadow, most 25-45 m out, more behind), with gaps where the low stony rise shows through, and
// a few single low konar bushes out in the flowers; one tree near on the left.
const TREES = [{ az: -47, d: 12.5, h: 6.2, spread: 0.85, bare: false }];
{ let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const size = () => { const k = rnd(); return k < 0.32 ? { h: 1.6 + rnd() * 1.6, kind: 'bush' } : k < 0.8 ? { h: 3.0 + rnd() * 2.2 } : { h: 5.2 + rnd() * 2.3 }; };
  // groups: a group every 7-16 degrees, 1-4 trees in it, its depth wandering between 24 and 50 m
  for (let az = -66; az < 66;) {
    const n = 1 + Math.floor(rnd() * 4.6), d0 = 25 + rnd() * 22;
    for (let k = 0; k < n; k++) {
      const t = size(); TREES.push({ az: az + k * (2 + rnd() * 2.5), d: d0 + (rnd() - 0.5) * 9, spread: 0.75 + rnd() * 0.55, ...t });
    }
    az += n * 3.2 + 1.5 + rnd() * 6;
    if (az > -26 && az < -14) az = -13 + rnd() * 2;   // the gap where the stony rise shows, left of centre
    if (az > 30 && az < 38) az = 38;
  }
  // single low konar bushes out in the meadow (k084, p-002)
  for (const [az, d] of [[-30, 19], [9, 23], [24, 17.5], [44, 21]]) TREES.push({ az: az + (rnd() - 0.5) * 3, d: d + rnd() * 3, h: 1.3 + rnd() * 1.1, kind: 'bush' });
  // behind them, more konar in a loose woodland at all depths
  for (let k = 0; k < 15; k++) { const az = -64 + k * 9 + (rnd() - 0.5) * 7; if (az > -27 && az < -12) continue; TREES.push({ az, d: 52 + rnd() * 34, h: 2.5 + rnd() * 4.5, kind: rnd() < 0.3 ? 'bush' : 'tree' }); }
}
for (const t of TREES) { t.x = Math.sin(t.az * DEG) * t.d; t.z = -Math.cos(t.az * DEG) * t.d; }

function* build(ctx) {
  const { scene, lights, renderer } = ctx; yield;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0002); // recoloured by the engine; our shaders use their own haze

  const look = new Vector3(0, CAM.pos.y + Math.tan(CAM.pitch * DEG) * 30, -30);
  const la = LIGHT.az * DEG, le = LIGHT.el * DEG;
  U.uSunDir.value.set(Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le));

  const L = makeLand();
  scene.add(groundMesh(L)); yield;
  scene.add(ridgeMesh(L, { r0: 560, r1: 760, seed: 301, crest: [2.6, 4.6, 1.0], base: -14, tone: '#ffffff', hazeMul: 4 })); yield;
  scene.add(ridgeMesh(L, { r0: 820, r1: 990, seed: 401, crest: [3.8, 5.6, 0.8], base: -20, tone: '#e4e6ea', hazeMul: 6.5 })); yield;
  const field = narcissusField(L); yield;
  scene.add(field);
  const mist = groundMist(L);
  scene.add(...konarTrees(L, TREES), scrubBand(L), rangeBushes(L), mist); yield;
  if (/[?&]debug=1/.test(location.search)) { window.__narg = { scene, L, field }; console.log('narcissus', JSON.stringify(field.userData.stats)); }

  const sun = new DirectionalLight(0xffffff, 3); sun.position.copy(U.uSunDir.value).multiplyScalar(100); scene.add(sun);
  const C = { sun: new Color('#fff0dc'), moon: new Color('#a9bde8'), skyDay: new Color('#cfdcec'), gDay: new Color('#7a6e55'), skyNight: new Color('#4a5f8c'), gNight: new Color('#0d120f') };
  const hz = new Color();
  // the engine's sun glare is wide and flat for this clear winter sky: tone its sprites down (only their tint)
  let glareDone = false;
  function dimGlare() {
    glareDone = true;
    for (const o of scene.children) if (o.isSprite && o.material.blending === AdditiveBlending && o.material.toneMapped === false) o.material.color.multiplyScalar(o.material.color.g > 0.9 ? 0.55 : 0.35);
  }

  return {
    camera: { pos: CAM.pos.clone(), look, fov: CAM.fov },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 10, yMax: 26, zMin: -120, zMax: -60 },
    update(t, dt, camera) {
      U.uTime.value = t;
      if (!glareDone) dimGlare();
      const cm = field.userData.cardMat;
      if (cm) cm.uniforms.uPix.value = renderer.domElement.height / (2 * Math.tan(camera.fov * DEG / 2));
    },
    applyColors(col, night) {
      U.uNight.value = night; mist.visible = night > 0.01;
      hz.copy(col.sky3).lerp(col.sky2, 0.25); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00016, 0.00022, night);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sun).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.2, 2.5, night);
      U.uSunCol.value.copy(sun.color).multiplyScalar(MathUtils.lerp(1.0, 0.45, night));
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.15, 0.55, night);
      back.intensity = MathUtils.lerp(0.35, 0.15, night); key.intensity = 0;
    },
  };
}

export default { id: 'narges-plain', label: { province: 'فارس', city: 'کازرون', place: 'دشت نرگس' }, build };
