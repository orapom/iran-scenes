// Takht-e Soleyman (Adur Gushnasp), Takab, West Azerbaijan: the sanctuary of the Sasanian kings' fire temple and the
// Ilkhanid summer palace on its platform of travertine, round a deep spring lake. The classic view from the raised
// ground on the south-south-east shore, across the still, deep blue lake to the north-west: on the far shore the
// broken piers of the Ilkhanid west iwan with the stepped steel scaffold against the tall north pier, the heaps of its
// fallen masonry, the line of pier stumps of the portico round the lake, the Sasanian compound's broken walls and
// gallery piers to the right; behind, the ring wall's stumps and round towers, the golden steppe hills, the hollow
// cone of Zendan-e Soleyman on the left and the long ranges far off, all standing on their reflections. In front the
// pale, porous travertine crust of the shore, dusty ground with steppe grass and the green strip of the outflow
// channel. The sun stands high on the left in the south-west; by night the moon, the stars and a few warm uplights at
// the foot of the iwan and the northern ruins, mirrored in the lake.
// Modules live in ./takht-e-soleyman/.
import { Vector3, Color, Group, Mesh, DirectionalLight, Fog, MathUtils, PCFSoftShadowMap, MeshStandardMaterial, Matrix4 } from 'three';
import { detailTextures, masonry, brick } from './takht-e-soleyman/textures.js';
import { CAM_SITE, LOOK_SITE, ROT, toWorld, groundY } from './takht-e-soleyman/geo.js';
import { ruinsGeometry, scaffold, IWAN } from './takht-e-soleyman/ruins.js';
import { stoneMaterial } from './takht-e-soleyman/stone.js';
import { terrain, groundMaterial, zendan, grass, reeds, pebbles, shoreRocks, HAZE, hazeFrag } from './takht-e-soleyman/land.js';
import { lake, channel } from './takht-e-soleyman/lake.js';
import { U } from './takht-e-soleyman/shade.js';

const EYE = 1.65;
const camGround = groundY(CAM_SITE.x, CAM_SITE.z);
const V = (sx, y, sz) => { const [x, z] = toWorld(sx, sz); return new Vector3(x, y, z); };
// desktop: the iwan a little left of the middle, Zendan near the left edge; the phone: closer on the iwan
const VIEW = {
  wide: { pos: V(CAM_SITE.x, camGround + EYE, CAM_SITE.z), look: V(LOOK_SITE.x, camGround + EYE + 0.6, LOOK_SITE.z), fov: 36 },
  tall: { pos: V(CAM_SITE.x - 5.5, camGround - 0.6 + EYE, CAM_SITE.z - 6), look: V(LOOK_SITE.x - 8, camGround + EYE - 0.8, LOOK_SITE.z + 4), fov: 44 },
};
const SUN_NDC = [-0.62, 0.72], KEY_AZ = 72, KEY_EL = 36;

function build(ctx) {
  const t0 = performance.now(), times = {}, T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  const { scene, renderer, lights, rng, camera } = ctx;
  const R = rng(4071);
  camera.near = 0.3; camera.far = 30000; camera.updateProjectionMatrix();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new Fog(ctx.col.sky3.clone(), 1e6, 2e6);   // only to switch fog on: our materials use their own haze

  const site = new Group(); site.rotation.y = ROT; scene.add(site); site.updateMatrixWorld();
  U.uRotM.value.setFromMatrix4(new Matrix4().makeRotationY(ROT));

  const tex = T('tex', () => ({ ...detailTextures(512), masonry: masonry(), brick: brick() }));

  // ------------------------------------------------------------------ ground, Zendan, grass, shore slabs
  const ground = T('terrain', () => new Mesh(terrain(), groundMaterial(tex)));
  ground.receiveShadow = true; site.add(ground);
  site.add(T('zendan', () => zendan(tex)));
  const grassMesh = T('grass', () => grass(R)); grassMesh.receiveShadow = false; site.add(grassMesh);
  const reedMesh = T('reeds', () => reeds(R)); site.add(reedMesh);
  const peb = T('pebbles', () => pebbles(R)); peb.receiveShadow = true; site.add(peb);
  const rocks = T('rocks', () => shoreRocks(R, tex)); rocks.castShadow = rocks.receiveShadow = true; site.add(rocks);

  // ------------------------------------------------------------------ the ruins and the scaffold
  const stone = stoneMaterial(tex);
  const ruins = T('ruins', () => new Mesh(ruinsGeometry(), stone));
  ruins.castShadow = ruins.receiveShadow = true; site.add(ruins);
  { const ob = stone.onBeforeCompile; stone.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uHazeK = HAZE.k; sh.fragmentShader = hazeFrag(sh.fragmentShader); }; }
  const steel = new MeshStandardMaterial({ color: 0xb9bcbd, roughness: 0.45, metalness: 0.55 });
  steel.onBeforeCompile = (sh) => { sh.uniforms.uHazeK = HAZE.k; sh.fragmentShader = hazeFrag(sh.fragmentShader); };
  const yI = groundY(IWAN.F.x, IWAN.F.z) - 0.2;
  for (const m of scaffold(steel, yI)) { m.castShadow = true; site.add(m); }

  // ------------------------------------------------------------------ the lake and the channel
  const water = T('lake', () => lake(renderer, tex.detail, () => [grassMesh, peb]));
  site.add(water.mesh);
  const ch = channel(tex.detail); site.add(ch.mesh);

  // ------------------------------------------------------------------ light: the sun (by night the moon), shadow-mapped
  const sun = new DirectionalLight(0xffffff, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2;
  const sc = sun.shadow.camera; sc.left = -120; sc.right = 120; sc.top = 120; sc.bottom = -120; sc.near = 1; sc.far = 800;
  sun.target.position.copy(V(-25, 0, -30)); scene.add(sun, sun.target);

  const sunDir = new Vector3(), sunLast = new Vector3(), camPos = VIEW.wide.pos.clone(), camLook = VIEW.wide.look.clone();
  let shadowFrames = 6, lastAspect = 0; const skyDir = new Vector3(), moonCol = new Color(0xdfe6ff);
  const hazeDay = new Color(0xbfcfdf), hazeNight = new Color(0x0d1726), sunCol = new Color(), black = new Color(0);

  if (/[?&]debug=1/.test(location.search)) window.__ts = { scene, sun, site, times: { ...times, total: Math.round(performance.now() - t0) } };

  return {
    camera: { pos: camPos, look: camLook, fov: VIEW.wide.fov },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 22, yMax: 42, zMin: -150, zMax: -60 },
    update(t, dt, cam) {
      U.uTime.value = t; water.update(t); ch.mat.uniforms.uTime.value = t;
      const a = cam.aspect, v = a < 0.8 ? VIEW.tall : VIEW.wide;
      camPos.copy(v.pos); camLook.copy(v.look);
      if (window.__ts?.cam) { camPos.fromArray(window.__ts.cam[0]); camLook.fromArray(window.__ts.cam[1]); }
      if (cam.fov !== v.fov) { cam.fov = v.fov; cam.updateProjectionMatrix(); }
      if (a !== lastAspect) {
        lastAspect = a;
        const f = camLook.clone().sub(camPos).normalize(), rt = new Vector3().crossVectors(f, new Vector3(0, 1, 0)).normalize(), up = new Vector3().crossVectors(rt, f);
        // where the moon (sun) stands on screen, as a direction: the water's glitter path lies under it
        const th = Math.tan(MathUtils.degToRad(v.fov / 2));
        skyDir.copy(f).addScaledVector(rt, SUN_NDC[0] * th * a).addScaledVector(up, SUN_NDC[1] * th).normalize();
        water.moon(skyDir, moonCol);
        // the sun stands on the left of the view (south-west): light from the left and a little from in front, so the
        // ruins' left faces are lit and their shadows fall to the right and toward us
        const fh = new Vector3(f.x, 0, f.z).normalize(), rh = new Vector3(rt.x, 0, rt.z).normalize(), az = MathUtils.degToRad(KEY_AZ), el = MathUtils.degToRad(KEY_EL);
        sunDir.copy(fh).multiplyScalar(Math.cos(az) * Math.cos(el)).addScaledVector(rh, -Math.sin(az) * Math.cos(el)).add(new Vector3(0, Math.sin(el), 0)).normalize();
        shadowFrames = 3;
      }
    },
    applyColors(col, night) {
      U.uNight.value = night;
      U.uLampOn.value = night * night;
      lights.hemi.color.copy(col.sky1).lerp(new Color(0xffffff), MathUtils.lerp(0.45, 0.2, night));
      lights.hemi.groundColor.set(night > 0.5 ? 0x0c0c10 : 0xb59a76);
      lights.hemi.intensity = MathUtils.lerp(1.25, 0.22, night);
      lights.back.intensity = MathUtils.lerp(0.25, 0.05, night);
      lights.key.intensity = 0;
      sun.position.copy(sun.target.position).addScaledVector(sunDir, 400);
      sun.color.set(0xfff0dc).lerp(new Color(0x9fb2d6), night);
      sun.intensity = MathUtils.lerp(3.4, 0.38, night);
      if (sunLast.distanceToSquared(sunDir) > 1e-6 || shadowFrames > 0) { sunLast.copy(sunDir); renderer.shadowMap.needsUpdate = true; shadowFrames--; }
      // the clear, thin air of the 2200 m plateau: a light blue-grey haze by day, deep blue by night
      scene.fog.color.copy(col.sky3).lerp(hazeDay, 0.4 * (1 - night)).lerp(hazeNight, night * 0.5);
      HAZE.k.value = MathUtils.lerp(0.00008, 0.00014, night);
      sunCol.set(0xfff2d8).multiplyScalar(1 - night).add(new Color(0xcfd8ff).multiplyScalar(0.25 * night));
      water.colors(night, scene.fog.color, HAZE.k.value, sunDir, sunCol);
      const cu = ch.mat.uniforms; cu.uSky.value.copy(col.sky2).lerp(col.sky3, 0.5); cu.uBed.value.set(0x4a5a3a).lerp(black, night * 0.9);
    },
  };
}

export default { id: 'takht-e-soleyman', label: { province: 'آذربایجان غربی', city: 'تکاب', place: 'تخت سلیمان' }, build };
