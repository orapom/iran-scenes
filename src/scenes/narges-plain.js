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

// the konar trees, by azimuth (degrees, + to the right) and distance (m), from the field photographs
const TREES = [
  { az: -60, d: 31, h: 5.2 }, { az: -47, d: 37, h: 5.6 }, { az: -47, d: 12.5, h: 5.8, spread: 1.1 }, { az: -29, d: 40, h: 5.4 },
  { az: -21, d: 46, h: 3.0, kind: 'bush' }, { az: -15, d: 52, h: 3.4, kind: 'bush' }, { az: -9, d: 37, h: 5.0 }, { az: -1, d: 34, h: 6.9, spread: 1.1 },
  { az: 6, d: 45, h: 5.2 }, { az: 12, d: 38, h: 6.3, spread: 0.7 }, { az: 18, d: 43, h: 4.6 }, { az: 24, d: 51, h: 5.1 }, { az: 30, d: 34, h: 6.6 },
  { az: 41, d: 39, h: 5.6 }, { az: 53, d: 31, h: 5.0 }, { az: 3, d: 29, h: 2.4, kind: 'bush' }, { az: -33, d: 27, h: 2.2, kind: 'bush' },
];
// behind them, more konar in a loose woodland (the photographs show the band several trees deep)
{ let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 22; k++) { const az = -64 + k * 6 + (rnd() - 0.5) * 4; if (az > -26 && az < -12) continue; TREES.push({ az, d: 52 + rnd() * 22, h: 4.2 + rnd() * 2.4 }); } }
for (const t of TREES) { if (t.kind !== 'bush') t.h *= 1.25; t.x = Math.sin(t.az * DEG) * t.d; t.z = -Math.cos(t.az * DEG) * t.d; }

function build(ctx) {
  const { scene, lights, renderer } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0002); // recoloured by the engine; our shaders use their own haze

  const look = new Vector3(0, CAM.pos.y + Math.tan(CAM.pitch * DEG) * 30, -30);
  const la = LIGHT.az * DEG, le = LIGHT.el * DEG;
  U.uSunDir.value.set(Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le));

  const L = makeLand();
  scene.add(groundMesh(L));
  scene.add(ridgeMesh(L, { r0: 560, r1: 760, seed: 301, crest: [3.6, 5.8, 1.2], base: -14, tone: '#ffffff', hazeMul: 4 }));
  scene.add(ridgeMesh(L, { r0: 820, r1: 990, seed: 401, crest: [5.2, 7.2, 0.8], base: -20, tone: '#e4e6ea', hazeMul: 6.5 }));
  const field = narcissusField(L);
  scene.add(field);
  scene.add(...konarTrees(L, TREES), scrubBand(L), rangeBushes(L), groundMist(L));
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
      U.uNight.value = night;
      hz.copy(col.sky3).lerp(col.sky2, 0.25); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00016, 0.00022, night);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sun).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.2, 1.7, night);
      U.uSunCol.value.copy(sun.color).multiplyScalar(MathUtils.lerp(1.0, 0.45, night));
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.15, 0.95, night);
      back.intensity = MathUtils.lerp(0.35, 0.15, night); key.intensity = 0;
    },
  };
}

export default { id: 'narges-plain', label: { province: 'فارس', city: 'کازرون', place: 'دشت نرگس' }, build };
