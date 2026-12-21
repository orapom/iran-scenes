// Golestan Palace, Tehran: the classic view from the south end of the long pool in the garden, looking north down the
// water and its row of fountain posts to the Takht-e Marmar, the Zand-era iwan of the Marble Throne with its two
// twisted stone columns and mirrored hall, between two-storey wings dressed in Qajar haft-rangi tile. Plane trees,
// pines and cypresses stand along both walks; green iron lantern standards line the walks; the pale bulk of an office
// block rises behind the palace roofs. A clear Tehran morning, the sun high on the right raking the tiles; by night
// the facade is washed warm from below, the mirror hall glows gold and the lanterns and the facade lie doubled in the
// still water. Modules live in ./golestan-palace/.
import { Mesh, BoxGeometry, MeshBasicMaterial, Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera } from 'three';
import { stoneTextures, noiseTexture } from './golestan-palace/tex.js';
import { palace } from './golestan-palace/palace.js';
import { garden, plants, POOL } from './golestan-palace/garden.js';
import { pool } from './golestan-palace/water.js';
import { trees3d } from './golestan-palace/trees.js';
import { basin } from './golestan-palace/basin.js';
import { litPatch } from './golestan-palace/palace.js';
import { makePeople } from '../lib/people.js';

const CAM = { pos: new Vector3(0, 1.75, 1.2), look: new Vector3(0, 5.2, -74), fov: 46 };
// high over the gap between the tree crowns, a little right of the iwan's axis (the morning sun over the east wing):
// in open sky on both a 16:10 desktop and a portrait phone
const SUN_NDC = [0.2, 0.8];
const PHONE_TILT = -0.02, PHONE_STEP = 9;

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.003);
  ctx.camera.far = 2000;

  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
    return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
  })();
  // the light: from the right (east), high, only just in front of the facade so it rakes the south-facing tile from
  // the same side as the sun in the frame
  const lightDir = new Vector3(0.8, 0.58, 0.2).normalize();
  const noise = noiseTexture(256);
  const U = {
    uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.7, 0.42) },
    uSky: { value: new Color() }, uGround: { value: new Color() }, noise,
  };
  const stone = stoneTextures(512);

  const P = palace(U, stone); scene.add(P.group);
  const G = garden(U, stone);
  for (const k of Object.keys(G.parts)) scene.add(G.parts[k]);

  // the oval basin before the iwan's carved base, on the paved crossing past the end of the pool
  const B = basin({ x: 0, z: -71.3, a: 5.6, b: 1.45 }, stone, (m) => litPatch(m, U, 'basin', 0.3)); scene.add(B.mesh);

  // visitors (src/lib/people.js, the city palette: manteaus and headscarves, a few chadors, men in shirts and jackets):
  // small groups on the crossing before the iwan and by the basin, a few walking the two walks, as in the photos
  const pr = (() => { let a = 99; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  const spots = [];
  for (const [gx, gz, n] of [[-7.2, -69.0, 3], [6.8, -69.4, 2], [-2.4, -68.6, 2], [3.2, -68.2, 3], [-8.2, -72.4, 2], [9.5, -72.6, 1]]) for (let k = 0; k < n; k++) spots.push({ x: gx + (pr() - 0.5) * 1.8, y: 0, z: gz + (pr() - 0.5) * 1.0, pose: pr() < 0.75 ? 'stand' : 'phone', rot: Math.PI + (pr() - 0.5) * 2.2 });
  for (const [x, z] of [[-6.2, -40], [-4.9, -22], [5.8, -47], [7.4, -30], [-8.3, -55]]) spots.push({ x, y: 0, z, pose: 'walk', rot: pr() < 0.5 ? 0 : Math.PI });
  const crowd = makePeople({ points: spots, palette: 'city', seed: 1401, camera: CAM.pos, move: false, still: ctx.STILL, mix: { manteau: 0.42, chador: 0.12, shirt: 0.18, jacket: 0.16, coatW: 0.06, girl: 0.06 } });
  scene.add(crowd.group);

  const T3 = trees3d();
  const PL = plants();
  T3.plant(scene, PL, lightDir);

  // explore mode: what is walked on. The garden's paving, lawns, the pool's kerb, the basin's rim and the stairs are
  // real meshes; the iwan's veranda base and the hall floor are given as a hidden slab (the facade mesh also carries
  // the cornice and roofs, which would hide the floor from above)
  const L = P.layout;
  const floorG = new BoxGeometry(2 * L.PIER + 0.2, L.PLAT, 9.0).translate(0, L.PLAT / 2, L.ZF - 3.6);
  const walkFloor = new Mesh(floorG, new MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  walkFloor.userData.noCollide = true; scene.add(walkFloor);

  const stars = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) stars.push(o); });
  stars.push(G.parts.glow);   // the lamps' glow sprites: in the mirror they make dull halos (the globes themselves reflect)
  const water = pool(renderer, noise, sunDir, { w: POOL.w, l: POOL.z0 - POOL.z1, cx: 0, cz: (POOL.z0 + POOL.z1) / 2, y: POOL.water, step: POOL.step, first: (POOL.z0 - POOL.step / 2) - (POOL.z0 + POOL.z1) / 2 }, (sc) => {
    // also keep the sun's wide glare sprites out of the mirror: the disc's reflection lies below the frame, but its halo
    // would whiten the near water
    if (!stars.sprites) stars.sprites = sc.children.filter((o) => o.isSprite);
    return stars.concat(stars.sprites);
  });
  scene.add(water.mesh);

  // sunlight with shadows, drawn once, fitted round the garden and the palace front
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 6, -40);
  sun.position.copy(mid).addScaledVector(lightDir, 150); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -60; sc.right = 60; sc.top = 55; sc.bottom = -55; sc.near = 40; sc.far = 300;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__golestan = { CAM, buildMs: Math.round(performance.now() - t0), sun, P, G, tris: () => renderer.info.render.triangles };

  const C = {
    sunDay: new Color('#fff0dc'), moon: new Color('#8ea6d6'), skyDay: new Color('#bcd2ea'), gDay: new Color('#8f8a78'), skyNight: new Color('#1f2c46'), gNight: new Color('#0b0c10'),
    haze: new Color(), hazeDay: new Color('#d6dde4'), hazeNight: new Color('#1a2030'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    // walk the garden: both walks, the lawns under the planes, the crossing, round the basin and up the door stairs;
    // fly in under the eave to the mirror hall and the throne (the hall's own doors are not built yet)
    explore: {
      bounds: [[-32, 14], [32, 14], [32, -73.7], [L.OPEN, -73.7], [L.OPEN, -83.2], [-L.OPEN, -83.2], [-L.OPEN, -73.7], [-32, -73.7]],
      ground: [G.parts.pave, G.parts.lawn, G.parts.cope, B.mesh, P.steps, walkFloor],
      solids: () => [P.group, G.parts.potsA, G.parts.potsB, G.parts.fence, G.parts.agave],
      posts: [...G.lampSpots.map(([x, z]) => [x, z, 0.25]), ...PL.filter((t) => t.kind !== 'bush').map((t) => [t.x, t.z, Math.max(0.2, t.h * 0.026)])],
      eye: 1.6, step: 0.45, head: 2.0, cell: 0.1,
      fly: { maxY: 40, up: 10 },
      debug: /[?&]debug=1/.test(location.search),
    },
    // central Tehran: city lights leave only the brighter stars (refs3/flickr_f72)
    sky: { ndc: SUN_NDC, lim: 3.2 },
    flock: { yMin: 22, yMax: 45, zMin: -140, zMax: -60 },
    update(t, dt, camera) {
      water.update(t); T3.uniforms.uTime.value = t; G.update(t); crowd.update(t, dt, camera);
      B.jetMat.opacity = 0.22 + 0.05 * Math.sin(t * 11);
      // a phone: the tall narrow frame would be half sky and half near kerb; step 9 m up the pool (the near kerb
      // leaves the frame and the palace fills more of the width) and tilt down a touch; the sun and moon stay in
      if (camera.aspect < 1) { camera.position.z -= PHONE_STEP; camera.rotateX(PHONE_TILT); }
    },
    applyColors(col, night) {
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.35 * (1 - night)).lerp(C.hazeNight, night);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.0032, 0.0022, night);
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      U.uSky.value.copy(C.skyDay).lerp(C.skyNight, night); U.uGround.value.copy(new Color('#7d8a62')).lerp(C.gNight, night);
      water.colors(night, C.haze, MathUtils.lerp(0.0032, 0.0022, night), C.sunCol);
      G.setNight(U.uLamp.value); crowd.applyColors(col, night); crowd.setFill(0.55 * U.uLamp.value, 0.47 * U.uLamp.value, 0.38 * U.uLamp.value);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.2, 0.45, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.35, 0.3, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'golestan-palace', label: { province: 'تهران', city: 'تهران', place: 'کاخ گلستان' }, build };
