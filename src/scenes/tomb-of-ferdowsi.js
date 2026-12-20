// Tomb of Ferdowsi, Tus: the classic view from the near end of the long pool, looking along the axis over the water
// and its grid of carved fountain posts to the white-cream marble mausoleum on its wide terrace: the flight of steps,
// the stepped tiers with the band of verse, the cube with its twelve bull-capital columns, the inscription panel and the
// winged emblem, the stepped attic. Walks of pale slabs, flower beds and globe lamps either side, then ash, elm, tall
// Eldar pines and cypresses. A clear Khorasan day, the sun high on the left raking the facade; by night the tomb is
// floodlit gold from below and lies doubled in the dark water between the white lamps. Modules in ./tomb-of-ferdowsi/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, Mesh, PlaneGeometry, MeshStandardMaterial } from 'three';
import { marbleTextures, noiseTexture } from './tomb-of-ferdowsi/tex.js';
import { tomb } from './tomb-of-ferdowsi/tomb.js';
import { garden, plants, POOL, POSTS } from './tomb-of-ferdowsi/garden.js';
import { pool } from './tomb-of-ferdowsi/water.js';
import { trees3d } from './tomb-of-ferdowsi/trees.js';
import { statue } from './tomb-of-ferdowsi/statue.js';
import { pond, pondPlants, PD } from './tomb-of-ferdowsi/pond.js';

// the statue with the tomb behind it (r050, r082 and many visitors' photos): standing on the paving at the south
// coping of the statue's lily pond, ~7.8 m from the seated poet (whole, with his plinth, about a fifth to a quarter of the frame), who is seen from his left front (the turban's
// knot, the face, the pen hand and the book), the tomb rising beyond the pond on the left, its pool face and east side.
// The phone, narrower, keeps him whole on the right and the tomb's near corner on the left.
const VIEW = {
  // round 7: 2 m further west along the pond's south coping, as r050 (IRNA) was taken: he is seen at ~35 deg from his
  // front (chest, both hands, the book and the face three-quarter), the tomb whole at the far left
  wide: { pos: new Vector3(42.5, 1.6, 39.5), look: new Vector3(38.0, 3.2, 20.0), fov: 60 },
  // the phone, too narrow for both at once from there, stands 2 m further east on the same coping: the statue three-quarter
  // on the right, the tomb's pool face and east side on the left edge
  tall: { pos: new Vector3(48.5, 1.6, 42), look: new Vector3(39.1, 4.6, 24.3), fov: 66 },
};
const CAM = { pos: new Vector3(), look: new Vector3(), fov: 54 };
export const STATUE = { x: 46.2, z: 30 };
// he faces west-south-west across his pond toward the main walk: r050, taken from the pond's south-west corner with the
// tomb at the far left, shows his chest and knees at ~45 deg to the lens, not near profile (was turned 20 deg further west)
// high on the left over the trees beside the tomb, the side the key light comes from
const SUN_NDC = [-0.12, 0.76];

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0028);
  ctx.camera.far = 2000;

  // the light: from the left, high, a little in front of the facade so it rakes the columns from the sun's side
  const lightDir = new Vector3(-0.72, 0.62, 0.3).normalize();
  const noise = noiseTexture(256);
  const U = { uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.74, 0.5) }, noise };
  const marble = marbleTextures(1024);

  const TB = tomb(U, marble); scene.add(TB.group);
  const ST = statue(U, { x: STATUE.x, z: STATUE.z, wy: PD.water, yaw: -Math.PI / 2 + 0.6, still: !!ctx.STILL }); scene.add(ST.group);
  let statueDone = ctx.STILL ? ST.step(1e9) : false;   // a still picture renders once: carve it now
  const PN = pond(U, marble); for (const k of Object.keys(PN.parts)) scene.add(PN.parts[k]);
  let aspect0 = 0;
  const setView = (a, camera) => { const v = a < 0.8 ? VIEW.tall : VIEW.wide; CAM.pos.copy(v.pos); CAM.look.copy(v.look); CAM.fov = v.fov;
    if (camera && a !== aspect0) { aspect0 = a; camera.fov = v.fov * (a < 0.8 ? 1.3 : 1); camera.updateProjectionMatrix(); } };
  setView((ctx.renderer.domElement.parentElement?.clientWidth || innerWidth) / (ctx.renderer.domElement.parentElement?.clientHeight || innerHeight));
  const G = garden(U, marble);
  for (const k of Object.keys(G.parts)) scene.add(G.parts[k]);
  const T3 = trees3d();
  T3.plant(scene, plants().filter((p) => !(p.x > PD.pave[0] - 1 && p.x < PD.pave[1] + 0.5 && p.z > PD.pave[2] - 3 && p.z < PD.pave[3] + 1)).concat(pondPlants()), lightDir);

  const skip = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) skip.push(o); });
  skip.push(G.parts.glow, G.parts.postGlow, G.parts.floodGlow, PN.parts.glow);
  const posts = POSTS();
  const water = pool(renderer, noise, lightDir, {
    w: POOL.hw * 2, l: POOL.zNear - POOL.zFar, cx: 0, cz: (POOL.zNear + POOL.zFar) / 2, y: POOL.water, step: POOL.rowStep,
    first: posts[0][1] - (POOL.zNear + POOL.zFar) / 2, colStep: POOL.colStep, cols: 2,
  }, (sc) => { if (!skip.sprites) skip.sprites = sc.children.filter((o) => o.isSprite); return ST.mirror.fine ? skip.concat(skip.sprites, [ST.mirror.fine]) : skip.concat(skip.sprites); },
  () => (ST.mirror.coarse ? [ST.mirror.coarse] : []));
  scene.add(water.mesh);
  // the pond's own mirror: dark olive water over a dark floor
  const pondW = pool(renderer, noise, lightDir, { w: PD.x1 - PD.x0, l: PD.z1 - PD.z0, cx: (PD.x0 + PD.x1) / 2, cz: (PD.z0 + PD.z1) / 2, y: PD.water, step: 1000, first: 500, colStep: 1, cols: 0, floor: '#5d6446', deep: '#2b3326', res: 0.32 },
    (sc) => (ST.mirror.fine ? skip.concat(skip.sprites || [], [ST.mirror.fine]) : skip.concat(skip.sprites || [])), () => (ST.mirror.coarse ? [ST.mirror.coarse] : []));
  scene.add(pondW.mesh);

  // sunlight with shadows, drawn once, fitted round the tomb and the garden
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 6, 30);
  sun.position.copy(mid).addScaledVector(lightDir, 160); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -62; sc.right = 62; sc.top = 66; sc.bottom = -66; sc.near = 60; sc.far = 300;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__ferdowsi = { buildMs: Math.round(performance.now() - t0), sun, TB, G, ST, CAM, VIEW, tris: () => renderer.info.render.triangles };

  const C = {
    sunDay: new Color('#fff2de'), moon: new Color('#8ea6d6'), skyDay: new Color('#b9d0ea'), gDay: new Color('#9a927e'), skyNight: new Color('#1d2a44'), gNight: new Color('#0b0c10'),
    haze: new Color(), hazeDay: new Color('#d3dce6'), hazeNight: new Color('#18202e'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 24, yMax: 46, zMin: -60, zMax: 10 },
    update(t, dt, camera) {
      setView(camera.aspect, camera);
      const o = window.__ferdCam; if (o) { CAM.pos.set(...o.pos); CAM.look.set(...o.look); if (o.fov) { camera.fov = o.fov; camera.updateProjectionMatrix(); } }
      if (!statueDone) { const n0 = ST.group.children.length; statueDone = ST.step(t < 0.5 ? 12 : 7); if (statueDone || ST.group.children.length !== n0) renderer.shadowMap.needsUpdate = true; }
      water.update(t); pondW.update(t); PN.update(t); T3.uniforms.uTime.value = t; G.update(t);
    },
    applyColors(col, night) {
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.35 * (1 - night)).lerp(C.hazeNight, night);
      const fk = MathUtils.lerp(0.0028, 0.0022, night);
      scene.fog.color.copy(C.haze); scene.fog.density = fk;
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      water.colors(night, C.haze, fk, C.sunCol); pondW.colors(night, C.haze, fk, C.sunCol);
      G.setNight(U.uLamp.value); PN.setNight(U.uLamp.value);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.0, 0.4, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.4, 0.28, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'tomb-of-ferdowsi', label: { province: 'خراسان رضوی', city: 'توس', place: 'آرامگاه فردوسی' }, build };
