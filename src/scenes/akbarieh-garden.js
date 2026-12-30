// Looking south along the pine avenue at the garden-facing Qajar arcade.
import { isPhone } from '../fit.js'; import { duskShaders } from './akbarieh-garden/dusk-shaders.js';
import { BoxGeometry, Color, DirectionalLight, FogExp2, MathUtils, Matrix4, Mesh, PCFShadowMap, PerspectiveCamera, PointLight, Vector3 } from 'three';
import { peopleSteps } from '../lib/people.js';
import { mansionColliders } from './akbarieh-garden/colliders.js';
import { kitSteps } from './akbarieh-garden/kit.js';
import { BASIN_Z, BEDS, court, ridge } from './akbarieh-garden/court.js';
import { FRONT, mansion } from './akbarieh-garden/mansion.js';
import { nightWash } from './akbarieh-garden/materials.js';
import { build as buildStairs } from './akbarieh-garden/stairs.js';
import { build as buildMirrorHall } from './akbarieh-garden/mirror-hall.js';
import { build as buildDomeRoom } from './akbarieh-garden/dome-room.js';
import { build as buildBasinRoom } from './akbarieh-garden/basin-room.js';
import { gardenBeyondSteps } from './akbarieh-garden/garden.js';
import { level, NORTH, REAR, WALL, WEST } from './akbarieh-garden/layout.js';
import { planting } from './akbarieh-garden/planting.js';
import { basin } from './akbarieh-garden/water.js';
import { basinOutline } from './akbarieh-garden/court.js';
import { sunLight } from '../lib/sun-light.js';
const BASIN_OUTLINE = basinOutline().getPoints(12);

function* build(ctx) {
  const { scene, renderer, camera, lights, noise2, fbm, rng } = ctx; yield;
  const material = (yield* kitSteps(ctx)).m; yield;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0016);
  camera.near = 0.2;
  camera.far = 1350;
  camera.layers.enable(1);
  const facade = mansion(material); yield;
  const courtyard = court(material, rng); yield;
  // Keep the sun and moon clear: drop needle tufts lying on the line of sight to
  // the sky body from the landscape and portrait stops.
  const view = { pos: new Vector3(0, 3.42, 2.8), look: new Vector3(0, 3.45, FRONT), fov: 47 };
  const skyNdc = [-0.17, 0.78];
  // (the sun, then the moon, as the shared sky places them in each frame)
  const rays = [[1.6, 0, view.fov, [[0.197, 0.776], [-0.505, 0.82]]], [375 / 812, 11.5, view.fov * 1.3, [[0.33, 0.805], [-0.335, 0.815]]]].flatMap(([aspect, back, fov, spots]) => {
    const probe = new PerspectiveCamera(fov, aspect, 0.2, 1000);
    probe.position.copy(view.pos);
    probe.lookAt(view.look);
    probe.translateZ(back);
    probe.updateMatrixWorld();
    return spots.map(([x, y]) => [probe.position.clone(), new Vector3(x, y, 0.5).unproject(probe).sub(probe.position).normalize()]);
  });
  const skyClear = (p, pad = 1.0) => rays.some(([origin, dir]) => {
    const rel = p.clone().sub(origin);
    const along = rel.dot(dir);
    return along > 0 && rel.addScaledVector(dir, -along).length() < pad * 0.5 + along * 0.05;
  });
  const clock = { value: 0 };
  const plants = planting(material, rng, skyClear, clock); yield;
  const beyond = yield* gardenBeyondSteps(ctx, material, clock); yield;
  const water = basin();
  // The rooms behind the upper gallery are shown only to a visitor who is near them.
  const stairs = buildStairs(ctx); yield; const mirrorHall = buildMirrorHall(ctx); yield; const domeRoom = buildDomeRoom(ctx); yield; const basinRoom = buildBasinRoom(ctx); yield;
  scene.add(beyond.group, facade, courtyard.group, plants.group, water.mesh, stairs, mirrorHall, domeRoom, basinRoom);

  // Visitors in the court and on the entrance steps, in everyday city dress
  // (lastsecond-07 shows a few people standing and walking in front of the pool).
  const visitors = yield* peopleSteps({
    palette: 'city', seed: 1371, camera: new Vector3(0, 3.42, 2.8), move: false, still: ctx.STILL,
    lod: { near: 18, far: 45 },
    points: [
      { x: -3.6, y: 0, z: -20.4, rot: 0.4, pose: 'stand' }, { x: -3.0, y: 0, z: -20.1, rot: -2.4, pose: 'stand' },
      { x: 4.4, y: 0, z: -21.2, rot: 2.9, pose: 'phone' }, { x: 1.05, y: 0.583, z: -23.7, rot: 0.1, pose: 'stand' },
      { x: -9.6, y: 0, z: -14.6, rot: 1.2, pose: 'walk' }, { x: 9.3, y: 0, z: -15.4, rot: -2.0, pose: 'walk' },
      { x: 9.9, y: 0, z: -20.6, rot: 3.0, pose: 'stand' }, { x: -10.8, y: 0.46, z: -20.65, rot: 0, pose: 'sitLedge' },
    ],
  });
  scene.add(visitors.group);

  const floors = mansionColliders();
  scene.add(floors.walk, floors.walls, floors.walkUp, floors.wallsUp);
  const basinPosts = [];
  for (let i = 0; i < 64; i++) {
    const p = BASIN_OUTLINE[Math.floor(i * BASIN_OUTLINE.length / 64)];
    basinPosts.push([p.x, BASIN_Z - p.y, 0.32]);
  }
  const bedPosts = BEDS.flatMap(bd => [-0.55, 0, 0.55].map(u => [bd.x + u * bd.rx, bd.z, Math.min(bd.rz, bd.rx * 0.5) + 0.05])); yield;
  ridge(scene, material, noise2, fbm); yield;

  const sun = new DirectionalLight(0xffe7cd, 2.4);
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.037;
  sun.shadow.radius = 2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.add(sun, sun.target);
  // the real sun, by night the moon (src/lib/sun-light.js); its shadows lie round the court, or go with the visitor
  const area = (x, y, z) => [[x - 27, y - 1.5, z - 27], [x + 27, y + 14, z + 27]];
  const light = sunLight(ctx, sun, { north: NORTH, box: area(0, 0.4, -15), dir: new Vector3(-26, 45.6, 20), bias: 0.04 });

  // Gallery bulbs, the warm side reveals, and light falling beneath the two
  // globes at the courtyard threshold.
  const lamps = [
    [0.05, 5.92, FRONT - 0.7, 0xf4eee0, 10, 11],
    [0, 2.32, FRONT - 0.52, 0xe8eef6, 5.5, 6.5],
    ...courtyard.lampPositions.slice(0, 2).map(([x, y, z]) => [x, y - 0.11, z, 0xffeacc, 12, 7]),
  ].map(([x, y, z, color, intensity, range]) => {
    const lamp = new PointLight(color, 0, range, 2);
    lamp.position.set(x, y, z);
    scene.add(lamp);
    return { lamp, intensity };
  });

  // On phones the lamps (dark by day) and the sun's shadow (none by night) stay in the shaders: one light more or less and every lit shader is made anew, 1.1 and 1.7 s of standstill
  // at the first dusk. That costs 0.2 ms a picture there; on a large screen 3 ms, so there they come and go, their shaders asked for ahead (dusk-shaders.js).
  const steady = isPhone(), set = (on, cast) => { const was = [lamps[0].lamp.visible, sun.castShadow]; const put = (a, b) => { for (const { lamp } of lamps) lamp.visible = a; sun.castShadow = b; }; put(on, cast); return () => put(...was); };
  if (!steady) duskShaders(ctx, [() => set(true, false), () => set(true, true)]);
  // The sun's shadows and the two real lamps go with a visitor who walks down the garden.
  const home = lamps.slice(2).map(({ lamp }) => lamp.position.clone()), spot = { z: -15, x: 0 };
  const follow = (p) => {
    const away = p.z > 20 || Math.abs(p.x) > 28 || p.z < -36, x = away ? Math.round(p.x / 10) * 10 : 0, z = away ? Math.round((p.z + 4) / 10) * 10 : -15;
    if (x !== spot.x || z !== spot.z) {
      spot.x = x; spot.z = z;
      const y = away ? level(z) : 0.4;
      light.fit(area(x, y, z));
    }
    const near = p.z > 20 || p.x > 28 ? beyond.lamps.slice().sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p)) : home;
    lamps.slice(2).forEach(({ lamp }, i) => lamp.position.copy(near[i]));
  };

  const at = new Vector3(), m4 = new Matrix4(), zero = new Matrix4().makeScale(0, 0, 0);
  plants.group.traverse(o => {
    if (!o.isInstancedMesh) return;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m4);
      at.setFromMatrixPosition(m4);
      for (const [origin, dir] of rays) {
        const rel = at.clone().sub(origin);
        const along = rel.dot(dir);
        if (along > 0 && rel.addScaledVector(dir, -along).length() < 0.45 + along * 0.05) o.setMatrixAt(i, zero);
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
  const eye = view.pos.clone(), scout = new Mesh(new BoxGeometry(0.01, 0.01, 0.01), material.dark);
  scout.position.set(0, -3, 0);
  scout.frustumCulled = false;
  scout.onBeforeRender = (r, s, cam) => { if (cam === camera) eye.setFromMatrixPosition(cam.matrixWorld); };
  scene.add(scout);
  const base = {}, applied = {};
  for (const k of Object.keys(blueHour)) { base[k] = new Color(); applied[k] = null; }
  return {
    camera: view,
    explore: {
      bounds: [[WALL.east + 0.3, REAR.way.z0], [REAR.x0, REAR.way.z0], [REAR.x0, REAR.south], [REAR.x1, REAR.south], [REAR.x1, -31], [91, -31], [91, WEST.court.north], [WEST.gate.x, WEST.court.north], [WEST.gate.x, -2.6], [WALL.west - 0.3, -2.6], [WALL.west - 0.3, WALL.north], [WALL.east + 0.3, WALL.north]],
      ground: [courtyard.group, floors.walk, ...beyond.walks],
      solids: () => [floors.walls, ...beyond.solids],
      posts: [...plants.trunks, ...beyond.posts, ...basinPosts, ...bedPosts],
      eye: 1.6, step: 0.3, head: 2.0, cell: 0.125,
      levels: [{ id: 'upper', ground: [floors.walkUp], solids: () => [floors.wallsUp], posts: floors.postsUp, bounds: floors.boundsUp }],
      fly: { maxY: 32, up: 9 },
      debug: /[?&]debug=1/.test(location.search),
    },
    sky: { ndc: skyNdc, heading: NORTH },
    flock: { yMin: 24, yMax: 48, zMin: -135, zMax: -70 },
    update(t, dt, frameCamera) {
      // In portrait, step back down the avenue so its trunks and clipped hedges
      // frame the front on both sides (img-05).
      if (!frameCamera.userData.visitor) frameCamera.translateZ(11.5 * (1 - MathUtils.smoothstep(frameCamera.aspect, 0.47, 0.68)));
      water.update(t);
      plants.update(t);
      visitors.update(t, dt, frameCamera);
      const p = eye;   // where the last frame was drawn from: explore mode moves the camera after this hook
      beyond.update(t, p);
      follow(p);
      facade.userData.update(t, dt, p);
      const inside = p.y > 1.2 && Math.abs(p.x) < 8 && p.z < FRONT + 1.5 && p.z > FRONT - 15;
      stairs.visible = Math.abs(p.x) < 14 && p.z < FRONT + 32;
      mirrorHall.visible = domeRoom.visible = inside;
        basinRoom.visible = p.y < 4 && Math.abs(p.x) < 9 && p.z < FRONT - 2.2 && p.z > -48;
    },
    applyColors(col, night, sky) {
      const { hemi, key, back } = lights;
      const lampLevel = MathUtils.smoothstep(night, 0.25, 0.97);
      for (const { lamp, intensity } of lamps) {
        lamp.visible = steady || lampLevel > 0.001;
        lamp.intensity = intensity * lampLevel;
      }
      sun.color.copy(palette.sun).lerp(palette.moon, night);
      light.follow(sky, night); sun.intensity = MathUtils.lerp(2.33, 0.13, night) * light.k;
      // The lamps dominate the paving after dark. Restore the static daytime
      // shadow map when the sun returns.
      const castShadows = night < 0.88;
      if (castShadows && !(sun.castShadow && sun.shadow.intensity)) renderer.shadowMap.needsUpdate = true;
      sun.shadow.intensity = castShadows ? 1 : 0; sun.castShadow = steady || castShadows;
      hemi.color.copy(palette.sky).lerp(palette.nightSky, night);
      hemi.groundColor.copy(palette.ground).lerp(palette.nightGround, night);
      hemi.intensity = MathUtils.lerp(1.83, 0.28, night) * light.open;
      back.intensity = MathUtils.lerp(0.42, 0.12, night);
      key.position.set(-13, 12, 24);
      key.color.copy(palette.sun).lerp(palette.nightWash, night);
      key.intensity = MathUtils.lerp(0.62, 1.13, night);
      scene.fog.color.copy(col.sky3).lerp(palette.nightFog, 0.6 * night);
      scene.fog.density = MathUtils.lerp(0.00149, 0.00230, night);
      for (const [i, glass] of material.glass.entries()) glass.emissiveIntensity = lampLevel * (i === 0 ? 0.85 : i === 1 ? 0.6 : 0.25);
      material.warmGlass.emissiveIntensity = lampLevel * 0.36;
      material.fixture.emissiveIntensity = lampLevel * 1.45;
      material.eaveLight.emissiveIntensity = lampLevel * 1.9;
      material.coolVault.emissiveIntensity = lampLevel * 0.58;
      material.warmVault.emissiveIntensity = lampLevel * 0.53;
      material.galleryVault.emissiveIntensity = lampLevel * 0.54;
      material.wingVault.emissiveIntensity = lampLevel * 0.76;
      courtyard.globeMat.emissiveIntensity = lampLevel * 0.91;
      for (const part of [stairs, mirrorHall, domeRoom, basinRoom]) part.userData.applyColors(col, night, sky);
      water.colors(night);
      beyond.colors(lampLevel, night);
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
  sky: { date: '2027-06-22', time: '08:40' },   // it opens near the hour it was composed for: the front looks north, and only a summer morning's or evening's sun reaches it
  build,
  sitemap: () => import('./akbarieh-garden/sitemap.js'),
};
