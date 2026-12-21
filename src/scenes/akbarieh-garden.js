// Looking south along the pine avenue at the garden-facing Qajar arcade.
import { BoxGeometry, Color, DirectionalLight, FogExp2, Group, MathUtils, Matrix4, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PointLight, Vector3 } from 'three';
import { makePeople } from '../lib/people.js';
import { build as buildHall, HALL } from './akbarieh-garden/hall.js';
import { BASIN_Z, BEDS, court, ridge } from './akbarieh-garden/court.js';
import { FRONT, mansion } from './akbarieh-garden/mansion.js';
import { materials, nightWash } from './akbarieh-garden/materials.js';
import { planting } from './akbarieh-garden/planting.js';
import { basin } from './akbarieh-garden/water.js';
import { basinOutline } from './akbarieh-garden/court.js';
const BASIN_OUTLINE = basinOutline().getPoints(12);

function build(ctx) {
  const { scene, renderer, camera, lights, noise2, fbm, rng } = ctx;
  const material = materials(ctx);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0016);
  camera.near = 0.2;
  camera.far = 1350;
  camera.layers.enable(1);
  const facade = mansion(material);
  const courtyard = court(material, rng);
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
  const skyClear = (p, pad = 1.0) => rays.some(([origin, dir]) => {
    const rel = p.clone().sub(origin);
    const along = rel.dot(dir);
    return along > 0 && rel.addScaledVector(dir, -along).length() < pad + along * 0.06;
  });
  const plants = planting(material, rng, skyClear);
  const water = basin();
  const hall = buildHall(material);
  scene.add(facade, courtyard.group, plants.group, water.mesh, hall.group);

  // Visitors in the court and on the entrance steps, in everyday city dress
  // (lastsecond-07 shows a few people standing and walking in front of the pool).
  const visitors = makePeople({
    palette: 'city', seed: 1371, camera: new Vector3(0, 3.42, 2.8), move: false, still: ctx.STILL,
    lod: { near: 18, far: 45 },
    points: [
      { x: -3.6, y: 0, z: -20.4, rot: 0.4, pose: 'stand' }, { x: -3.0, y: 0, z: -20.1, rot: -2.4, pose: 'stand' },
      { x: 4.4, y: 0, z: -21.2, rot: 2.9, pose: 'phone' }, { x: 1.9, y: 0.6, z: -23.9, rot: 0.1, pose: 'stand' },
      { x: -9.6, y: 0, z: -14.6, rot: 1.2, pose: 'walk' }, { x: 10.8, y: 0, z: -12.2, rot: -2.0, pose: 'walk' },
      { x: 9.9, y: 0, z: -20.6, rot: 3.0, pose: 'stand' }, { x: -12.4, y: 0.46, z: -19.4, rot: 0, pose: 'sitLedge' },
    ],
  });
  scene.add(visitors.group);

  // Explore: what is walked on, and invisible colliders for the walls (the
  // facade's own triangles would block the arch openings). They sit on a layer
  // no camera draws, so they cost nothing to render.
  const walk = new Group(), walls = new Group();
  walk.name = 'Explore floors'; walls.name = 'Explore colliders';
  const hidden = new MeshBasicMaterial();
  const solid = (parent, w, h, d, x, y, z, turn = 0, origin = null) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), hidden);
    mesh.position.set(x, y, z); mesh.rotation.y = turn;
    if (origin) { mesh.applyMatrix4(origin); }
    mesh.layers.set(5);
    parent.add(mesh);
  };
  for (let n = 0; n < 5; n++) solid(walk, 3.1 - n * 0.035, 0.15 * (n + 1), 0.4, 0, 0.075 * (n + 1), FRONT + 0.16 - n * 0.34);
  solid(walk, 3.6, HALL.floor, 0.8, 0, HALL.floor / 2, FRONT - 1.79);
  solid(walk, HALL.x * 2, 0.2, HALL.front - HALL.back, 0, HALL.floor - 0.1, (HALL.front + HALL.back) / 2);
  const F = FRONT, wallZ = F - 0.3;
  for (const [x0, x1] of [[-8.5, -7.22], [-5.06, -1.95], [1.95, 5.06], [7.22, 8.5]]) solid(walls, x1 - x0, 3, 0.6, (x0 + x1) / 2, 1.5, wallZ);
  for (const s of [-1, 1]) {
    for (const x of [6.14 - 1.12, 6.14 + 1.12]) solid(walls, 0.1, 3, 3.2, s * x, 1.5, F - 1.6);
    solid(walls, 2.4, 3, 0.2, s * 6.14, 1.5, F - 3.25);
    solid(walls, 0.1, 4, 2.2, s * 1.97, 2, F - 1.1);
    solid(walls, HALL.x - HALL.door, 4, 0.3, s * (HALL.door + HALL.x) / 2, 2, HALL.front);
    solid(walls, 0.3, 4.5, HALL.front - HALL.back, s * (HALL.x + 0.1), 2.5, (HALL.front + HALL.back) / 2);
    // Angled returns, wings with their end bays, and the far corner ranges.
    solid(walls, 3.2, 4, 0.5, 0, 2, 0, 0, new Matrix4().makeRotationY(s * -0.67).setPosition(s * 9.43, 0, F + 0.9 - 0.25));
    solid(walls, 11.3, 4, 0.5, 0, 2, -0.25, 0, new Matrix4().makeRotationY(s * -0.079).setPosition(s * 16.16, 0, F + 2.27));
    solid(walls, 3.6, 4, 3.4, s * 7.32, 2, -1.0, 0, new Matrix4().makeRotationY(s * -0.079).setPosition(s * 16.16, 0, F + 2.27));
  }
  solid(walls, HALL.x * 2, 4.5, 0.3, 0, 2.5, HALL.back - 0.15);
  for (const [x, z] of [[-28.8, F + 3.3], [28.3, F + 1.9]]) solid(walls, 8.6, 4, 0.6, x, 2, z - 0.3);
  scene.add(walk, walls);
  const basinPosts = [];
  for (let i = 0; i < 64; i++) {
    const p = BASIN_OUTLINE[Math.floor(i * BASIN_OUTLINE.length / 64)];
    basinPosts.push([p.x, BASIN_Z - p.y, 0.32]);
  }
  const bedPosts = BEDS.flatMap(bd => [-0.55, 0, 0.55].map(u => [bd.x + u * bd.rx, bd.z, Math.min(bd.rz, bd.rx * 0.5) + 0.05]));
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
    [0.07, 7.62, FRONT - 0.9, 0xffe3be, 40, 14],
    [0, 2.99, FRONT - 0.67, 0xffe1b9, 25, 8],
    ...courtyard.lampPositions.slice(0, 2).map(([x, y, z]) => [x, y - 0.11, z, 0xffeacc, 12, 7]),
  ].map(([x, y, z, color, intensity, range]) => {
    const lamp = new PointLight(color, 0, range, 2);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    return { lamp, intensity };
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
  const blueHour = { sky1: new Color(0x0c2160), sky2: new Color(0x1c3d86), sky3: new Color(0x34599c) };
  const base = {}, applied = {};
  for (const k of Object.keys(blueHour)) { base[k] = new Color(); applied[k] = null; }
  return {
    camera: view,
    explore: {
      bounds: [[-2.05, 40], [2.05, 40], [2.05, -4.3], [30, -4.3], [30, -25], [HALL.x, -25], [HALL.x, HALL.back],
        [-HALL.x, HALL.back], [-HALL.x, -25], [-30, -25], [-30, -4.3], [-2.05, -4.3]],
      ground: [courtyard.group, walk],
      solids: () => [walls, hall.furniture],
      posts: [...plants.trunks, ...basinPosts, ...bedPosts],
      eye: 1.6, step: 0.3, head: 2.0, cell: 0.1,
      fly: { maxY: 32, up: 9 },
      debug: /[?&]debug=1/.test(location.search),
    },
    sky: { ndc: skyNdc },
    flock: { yMin: 24, yMax: 48, zMin: -135, zMax: -70 },
    update(t, dt, frameCamera) {
      // In portrait, step back down the avenue so its trunks and clipped hedges
      // frame the front on both sides (img-05).
      frameCamera.translateZ(11.5 * (1 - MathUtils.smoothstep(frameCamera.aspect, 0.47, 0.68)));
      water.update(t);
      plants.update(t);
      visitors.update(t, dt, frameCamera);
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
      visitors.applyColors(col, night);
      visitors.setFill(0.5 * lampLevel, 0.42 * lampLevel, 0.32 * lampLevel);
      nightWash.value = lampLevel * 0.95;
      for (const k of Object.keys(blueHour)) {
        if (!applied[k] || !col[k].equals(applied[k])) base[k].copy(col[k]);
        col[k].copy(base[k]).lerp(blueHour[k], 0.82 * night);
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
