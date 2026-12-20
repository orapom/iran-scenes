// The shrine of Imam Reza, Mashhad: the classic view across the Enghelab (Atiq) courtyard from its north side,
// looking south to the gold iwan with the gold minaret rising behind it, the gold dome over the tomb to the
// left, the two-storey tiled arcades either side and the golden Saqqakhaneh on the right, in front of the bay with the
// steel-lattice window. Measured from photos taken from this spot (camera 47 m from the iwan, eye height 1.5 m, looking up, so the iwan and minaret tower).
// By day: a clear Mashhad sky, the sun high in the south-east over the dome (the courtyard's north-facing front is in
// soft shade, the gold catches the sky). By night: the gold floodlit and glowing, the niches lit from inside, lamp
// strings on the minaret and the polished marble shining like water. Visitors are small and far off; no person is
// shown up close. Modules live in ./imam-reza-shrine/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera, Vector2 } from 'three';
import { glowTexture } from '../tex.js';
import { noiseTexture, marbleTextures, goldTextures } from './imam-reza-shrine/tex.js';
import { environments } from './imam-reza-shrine/gold.js';
import { arcade, HALF } from './imam-reza-shrine/arcade.js';
import { iwan } from './imam-reza-shrine/iwan.js';
import { domes } from './imam-reza-shrine/domes.js';
import { saqqakhaneh } from './imam-reza-shrine/saqqa.js';
import { floor, carpets, carpetRows } from './imam-reza-shrine/floor.js';
import { people } from './imam-reza-shrine/people.js';
import { shrineSky } from './imam-reza-shrine/sky.js';
import { pigeons } from './imam-reza-shrine/pigeons.js';
import { IWAN } from './imam-reza-shrine/iwan.js';
import { SAQQA } from './imam-reza-shrine/saqqa.js';
import { IW } from './imam-reza-shrine/arcade.js';

const CAM = { pos: new Vector3(-1.4, 1.5, 47), look: new Vector3(-1.4, 1.5 + Math.tan(MathUtils.degToRad(19.5)) * 47, 0), fov: 50 };
// the sun (and by night the moon) high on the left, over the roofs beside the gold dome: in open sky on a 16:10
// desktop and on a portrait phone
const SUN_NDC = [-0.62, 0.8];

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0022);
  ctx.camera.far = 2000;

  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
    return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
  })();

  const U = {
    uLamp: { value: 0 }, uNight: { value: 0 }, noise: noiseTexture(256), glowTex: glowTexture(),
    uNicheCol: { value: new Color(1.0, 0.84, 0.64) }, uGoldGlow: { value: new Color(1.0, 0.86, 0.62) }, uWashCol: { value: new Color(0.9, 0.75, 0.55) },
    uGoldFlood: { value: new Color(1.3, 0.98, 0.46) }, uReflK: { value: new Vector2(0.4, 0.8) },
  };
  const SKY = shrineSky(sunDir, new Vector3(0, 0, -1), U.noise); for (const m of SKY.meshes) scene.add(m);
  const T = [], mark = (k) => T.push([k, Math.round(performance.now() - t0)]);
  const env = environments(renderer, sunDir); mark('env');
  const goldTex = goldTextures(1536);
  const marble = marbleTextures(1024); mark('tex');

  const A = arcade(U, env); scene.add(A.group); mark('arcade');
  const I = iwan(U, env, goldTex); scene.add(I.group); mark('iwan');
  const D = domes(U, env, goldTex); scene.add(D.group);
  const S = saqqakhaneh(U, env, goldTex); scene.add(S.group); mark('domes+saqqa');
  const rugs = carpetRows(), rugMesh = carpets(rugs); scene.add(rugMesh);
  const PP = people(scene, CAM.pos.z, rugs);
  const PG = pigeons(scene, { HALF, IW, H: IWAN.H, SAQ: SAQQA });
  const F = floor(renderer, U, marble, { x0: -HALF, x1: HALF, z0: -1, z1: 72 }, (sc) => sc.children.filter((o) => o.isSprite && o.renderOrder === -9));
  scene.add(F.mesh);

  // the sun with shadows, drawn once, fitted round the courtyard and what stands south of it
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(-5, 10, 10);
  sun.position.copy(mid).addScaledVector(sunDir, 160); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -80; sc.right = 80; sc.top = 70; sc.bottom = -70; sc.near = 60; sc.far = 300;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__irs = { scene, T, buildMs: Math.round(performance.now() - t0), sun, U, env, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  const golds = [];
  scene.traverse((o) => { if (o.material && o.material.envMap === env.day && o.material.metalness === 1) golds.push(o.material); });
  const tiles = [];
  scene.traverse((o) => { if (o.material && o.material.customProgramCacheKey && /irs-facade/.test(o.material.customProgramCacheKey())) tiles.push(o.material); });
  for (const m of tiles) { m.envMap = env.day; }
  const C = {
    sunDay: new Color('#fff3e2'), moon: new Color('#8ea6d6'), skyDay: new Color('#c3cfdf'), gDay: new Color('#c9c2b2'), skyNight: new Color('#1a2440'), gNight: new Color('#2a2016'),
    haze: new Color(), hazeDay: new Color('#d3dde8'), hazeNight: new Color('#121a2a'), sunCol: new Color(),
  };
  let envNight = -1, lastAspect = 0, sunTamed = false;
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    // the shared flock is sent under the paving, out of sight: the shrine's own pigeons (pigeons.js) fly here instead
    flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 },
    update(t, dt, camera) {
            // the sky's own sun glow must sit where the engine puts the sun: it aims the sun through SUN_NDC from the base
      // view with its own lens (1.3x wider on narrow screens), so do the same whenever the shape of the screen changes
      if (camera.aspect !== lastAspect) {
        lastAspect = camera.aspect;
        const c = new PerspectiveCamera(CAM.fov * (camera.aspect < 0.8 ? 1.3 : 1), camera.aspect, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
        SKY.setSun(new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize());
      }
      if (camera.aspect < 1) {
        // (REVIEW 6 / Codex 8): further back and a little west with a wider lens, aimed between the dome and the
        // Saqqakhaneh, so the dome, the iwan with its minaret and the pavilion all stand in the narrow frame as in c5
        camera.position.x -= 5.4; camera.position.z += 15; camera.rotateY(-0.13); camera.rotateX(0.05);
        if (camera.fov !== 86) { camera.fov = 86; camera.updateProjectionMatrix(); }
      }
      // the engine's sun glare is wide for this sky (REVIEW 5: a small bright disc): dim its two glare sprites once
      if (!sunTamed) { sunTamed = true; for (const o of scene.children) if (o.isSprite && o.renderOrder === -9 && o.material.blending === 2 && o.material.toneMapped === false) { const c = o.material.color; if (c.getHex() === 0xfff0cf) c.multiplyScalar(0.35); else if (c.getHex() === 0xffe2b0) c.multiplyScalar(0.3); } }
      F.update(); D.update(t); SKY.update(t, camera, U.uNight.value, renderer.getPixelRatio()); PG.update(t);
    },
    applyColors(col, night) {
      const lamp = MathUtils.smoothstep(night, 0.3, 1.0);
      U.uNight.value = night; U.uLamp.value = lamp;
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - night)).lerp(C.hazeNight, night);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.0022, 0.0016, night);
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      const isN = night > 0.5 ? 1 : 0;
      if (isN !== envNight) { envNight = isN; for (const m of golds) m.envMap = isN ? env.night : env.day; for (const m of tiles) m.envMap = isN ? env.night : env.day; }
      for (const m of golds) m.envMapIntensity = MathUtils.lerp(1.15, 0.9, night);
      I.setNight(lamp); PG.setNight(lamp); D.setNight(lamp); S.setNight(lamp); PP.setNight(lamp);
      rugMesh.material.emissive.setRGB(0.32, 0.26, 0.2).multiplyScalar(lamp);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(3.6, 0.35, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.0, 0.35, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'imam-reza-shrine', label: { province: 'خراسان رضوی', city: 'مشهد', place: 'حرم امام رضا (ع)' }, build };
