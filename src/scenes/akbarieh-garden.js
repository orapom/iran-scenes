// Looking south along the pine avenue at the garden-facing Qajar arcade.
import { Color, DirectionalLight, FogExp2, MathUtils, Matrix4, PCFShadowMap, PerspectiveCamera, PointLight, Vector3 } from 'three';
import { court, ridge } from './akbarieh-garden/court.js';
import { FRONT, mansion } from './akbarieh-garden/mansion.js';
import { materials, nightWash } from './akbarieh-garden/materials.js';
import { planting } from './akbarieh-garden/planting.js';
import { basin } from './akbarieh-garden/water.js';

function build(ctx) {
  const { scene, renderer, camera, lights, noise2, fbm, rng } = ctx;
  const material = materials(ctx);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0016);
  camera.near = 0.2;
  camera.far = 1350;
  camera.layers.enable(1);
  const facade = mansion(material);
  const courtyard = court(material, rng);
  const plants = planting(material, rng);
  const water = basin();
  scene.add(facade, courtyard.group, plants.group, water.mesh);
  ridge(scene, material, noise2, fbm);

  const sun = new DirectionalLight(0xffe7cd, 2.4);
  sun.position.set(-26, 46, 5);
  sun.target.position.set(0, 0.4, -15);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 36, bottom: -28, near: 4, far: 115 });
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.037;
  sun.shadow.radius = 2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.add(sun, sun.target);

  // Gallery bulbs, the warm side reveals, and light falling beneath the two
  // globes at the courtyard threshold.
  const lamps = [
    [0.07, 7.62, FRONT - 0.9, 0xffe3be, 58, 14],
    [0, 2.99, FRONT - 0.67, 0xffe1b9, 25, 8],
    ...courtyard.lampPositions.slice(0, 2).map(([x, y, z]) => [x, y - 0.11, z, 0xffeacc, 12, 7]),
  ].map(([x, y, z, color, intensity, range]) => {
    const lamp = new PointLight(color, 0, range, 2);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    return { lamp, intensity };
  });

  // Keep the sun and moon clear: drop needle tufts lying on the line of sight to
  // the sky body from the landscape and portrait stops.
  const view = { pos: new Vector3(0, 3.42, 2.8), look: new Vector3(0, 3.98, FRONT), fov: 59 };
  const skyNdc = [-0.17, 0.78];
  const rays = [[1.6, 0, view.fov], [375 / 812, 11.5, view.fov * 1.3]].map(([aspect, back, fov]) => {
    const probe = new PerspectiveCamera(fov, aspect, 0.2, 1000);
    probe.position.copy(view.pos);
    probe.lookAt(view.look);
    probe.translateZ(back);
    probe.updateMatrixWorld();
    const dir = new Vector3(skyNdc[0], skyNdc[1], 0.5).unproject(probe).sub(probe.position).normalize();
    return [probe.position.clone(), dir];
  });
  const at = new Vector3(), m4 = new Matrix4(), zero = new Matrix4().makeScale(0, 0, 0);
  plants.group.traverse(o => {
    if (!o.isInstancedMesh) return;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m4);
      at.setFromMatrixPosition(m4);
      for (const [origin, dir] of rays) {
        const rel = at.clone().sub(origin);
        const along = rel.dot(dir);
        if (along > 0 && rel.addScaledVector(dir, -along).length() < 1.0 + along * 0.06) o.setMatrixAt(i, zero);
      }
    }
    o.instanceMatrix.needsUpdate = true;
  });

  const palette = {
    sun: new Color(0xffead7), moon: new Color(0x7f98c1),
    sky: new Color(0xcbd8ee), ground: new Color(0xa48666),
    nightSky: new Color(0x9eabc3), nightGround: new Color(0x4e4d44),
    nightWash: new Color(0xe6e4da), nightFog: new Color(0x243650),
  };
  // A clear desert night here keeps a little blue in the sky over the lit court
  // (ifilm-05). The engine eases its own palette; tint on top of whatever it set.
  const blueHour = { sky1: new Color(0x0d1834), sky2: new Color(0x1a2b52), sky3: new Color(0x2a3c62) };
  const base = {}, applied = {};
  for (const k of Object.keys(blueHour)) { base[k] = new Color(); applied[k] = null; }
  return {
    camera: view,
    sky: { ndc: skyNdc },
    flock: { yMin: 24, yMax: 48, zMin: -135, zMax: -70 },
    update(t, dt, frameCamera) {
      // In portrait, step back down the avenue so its trunks and clipped hedges
      // frame the front on both sides (img-05).
      frameCamera.translateZ(11.5 * (1 - MathUtils.smoothstep(frameCamera.aspect, 0.47, 0.68)));
      water.update(t);
      plants.update(t);
    },
    applyColors(col, night) {
      const { hemi, key, back } = lights;
      const lampLevel = MathUtils.smoothstep(night, 0.25, 0.97);
      for (const { lamp, intensity } of lamps) {
        lamp.visible = lampLevel > 0.001;
        lamp.intensity = intensity * lampLevel;
      }
      sun.color.copy(palette.sun).lerp(palette.moon, night);
      sun.intensity = MathUtils.lerp(2.33, 0.13, night);
      // The lamps dominate the paving after dark. Restore the static daytime
      // shadow map when the sun returns.
      const castShadows = night < 0.88;
      if (castShadows && !sun.castShadow) renderer.shadowMap.needsUpdate = true;
      sun.castShadow = castShadows;
      hemi.color.copy(palette.sky).lerp(palette.nightSky, night);
      hemi.groundColor.copy(palette.ground).lerp(palette.nightGround, night);
      hemi.intensity = MathUtils.lerp(1.83, 0.28, night);
      back.intensity = MathUtils.lerp(0.42, 0.12, night);
      key.position.set(-13, 12, 24);
      key.color.copy(palette.sun).lerp(palette.nightWash, night);
      key.intensity = MathUtils.lerp(0.62, 1.13, night);
      scene.fog.color.copy(col.sky3).lerp(palette.nightFog, 0.6 * night);
      scene.fog.density = MathUtils.lerp(0.00149, 0.00230, night);
      for (const [i, glass] of material.glass.entries()) glass.emissiveIntensity = lampLevel * (i === 0 ? 0.22 : 0.19);
      material.warmGlass.emissiveIntensity = lampLevel * 0.36;
      material.fixture.emissiveIntensity = lampLevel * 1.45;
      material.eaveLight.emissiveIntensity = lampLevel * 1.9;
      material.coolVault.emissiveIntensity = lampLevel * 0.58;
      material.warmVault.emissiveIntensity = lampLevel * 0.53;
      material.wingVault.emissiveIntensity = lampLevel * 0.76;
      courtyard.globeMat.emissiveIntensity = lampLevel * 0.91;
      water.colors(night);
      nightWash.value = lampLevel * 0.95;
      for (const k of Object.keys(blueHour)) {
        if (!applied[k] || !col[k].equals(applied[k])) base[k].copy(col[k]);
        col[k].copy(base[k]).lerp(blueHour[k], 0.55 * night);
        applied[k] = (applied[k] || new Color()).copy(col[k]);
      }
    },
  };
}

export default {
  id: 'akbarieh-garden',
  label: { province: 'خراسان جنوبی', city: 'بیرجند', place: 'باغ اکبریه' },
  build,
};
