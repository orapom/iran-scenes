// The Kaluts (کلوت‌ها) of the Lut desert near Shahdad, Kerman: wind-carved yardangs. We stand low on the sand floor
// of a corridor between two rows of them, looking down-wind: on the left a big castle-headed kalut in its own shadow,
// on the right a taller one lit by the low sun, both fluted and layered in tan, ochre and pinkish beds on ramps of
// fallen silt; a lone stack in the corridor, and more rows of them running to a flat horizon under the hazy
// mountains. By night the moon lights the same faces from the same side, under the Lut's dark, starry sky.
// Modules live in ./lut-kaluts/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PCFSoftShadowMap, PerspectiveCamera } from 'three';
import { makeLand } from './lut-kaluts/kaluts.js';
import { landMaterial, landMesh, U } from './lut-kaluts/land.js';
import { detailTextures, crackTexture } from './lut-kaluts/textures.js';
import { shrubs } from './lut-kaluts/shrubs.js';
import { visitors } from './lut-kaluts/visitors.js';

const SUN_NDC = [-0.8, 0.76];

function build(ctx) {
  const { scene, lights, renderer } = ctx;
  const dbg = /[?&]debug=1/.test(location.search);
  const t0 = performance.now(), times = {};
  const T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0009);

  const tex = T('tex', () => ({ ...detailTextures(), crack: crackTexture() }));
  const L = T('layout', () => makeLand());
  const land = T('land', () => landMesh(L, landMaterial(tex)));
  scene.add(land, T('shrubs', () => shrubs(L)));
  // the rest of the circle, coarser, for walking and flying (explore mode): four sectors, so the ones out of view are culled
  const DEG = Math.PI / 180, mat = land.material;
  const around = T('around', () => [[49.5, 115], [115, 180], [180, 245], [245, 310.5]].map(([a, b]) => landMesh(L, mat, { az0: a * DEG, az1: b * DEG, nA: 220, coarse: true, sink: 0.04 })));
  scene.add(...around);
  const people = T('people', () => visitors(L, ctx));
  scene.add(people.group);

  // narrow (phone) screens turn right toward the tall lit kalut, so a kalut fills the frame rather than empty floor
  const narrow = (innerWidth / Math.max(1, innerHeight)) < 0.8, pan = narrow ? 17 * Math.PI / 180 : 0;
  const camPos = new Vector3(0, 1.7, 0), camLook = new Vector3(Math.sin(pan) * 100, 1.7 + Math.tan(4.2 * Math.PI / 180) * 100, -Math.cos(pan) * 100);

  // the sun (and by night the moon) stands where the engine draws it, so the shadows agree with it; it is low, as in
  // the photos everybody takes here, so the kaluts throw long shadows across the floor
  const sun = new DirectionalLight(0xffffff, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2;
  const sc = sun.shadow.camera; sc.left = -470; sc.right = 470; sc.top = 470; sc.bottom = -470; sc.near = 1; sc.far = 1600;
  sun.target.position.set(0, 0, -340);
  scene.add(sun, sun.target);
  const probe = new PerspectiveCamera(), tmpV = new Vector3();
  let aimed = '', real = false, skyS = null;
  const lastDir = new Vector3();
  function aimSun(camera) {
    // the real sky (src/lib/sky.js) aims this light from the drawn sun or moon each frame: redraw the shadows when it moves
    if (real) {
      // no sun and no moon up: the light stands in for the starlit sky overhead, never from under the ground
      if (skyS && skyS.sunAlt < -4 && skyS.moonAlt < 1) sun.position.copy(sun.target.position).addScaledVector(tmpV.set(-0.15, 1, 0.25).normalize(), 700);
      const d = tmpV.copy(sun.position).sub(sun.target.position).normalize();
      if (d.distanceToSquared(lastDir) > 1e-7) { lastDir.copy(d); sun.updateMatrixWorld(); renderer.shadowMap.needsUpdate = true; }
      return;
    }
    const k = camera.aspect.toFixed(3) + camera.fov;
    if (k === aimed) return; aimed = k;
    probe.fov = camera.fov; probe.aspect = camera.aspect; probe.near = 0.1; probe.far = 2000; probe.updateProjectionMatrix();
    probe.position.copy(camPos); probe.lookAt(camLook); probe.updateMatrixWorld();
    const dir = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(probe).sub(probe.position).normalize();
    sun.position.copy(sun.target.position).addScaledVector(dir, 700);
    sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    renderer.shadowMap.needsUpdate = true;
  }

  const P = {
    sunDay: new Color('#ffe9cf'), moon: new Color('#a4b8e6'),
    skyDay: new Color('#c3d6ee'), gDay: new Color('#b98f6a'), skyNight: new Color('#3f5a8c'), gNight: new Color('#100d0c'),
  };
  const hz = new Color();
  if (dbg) { window.__lut = { scene, L, land, sun, times }; console.log('lut-kaluts start-up', Math.round(performance.now() - t0), 'ms', JSON.stringify(times)); }

  return {
    camera: { pos: camPos, look: camLook, fov: 42 },
    // the real sky keeps this scene's own look (keep: its navy night, dense stars, Milky Way, pale sun glow); the view
    // looks down-wind to the SSE along the corridor (docs/scenes/lut-kaluts.md), and the sky aims `sun` from the real sun or moon
    sky: { ndc: SUN_NDC, keep: true, heading: 157, light: sun },
    flock: { yMin: 24, yMax: 44, zMin: -160, zMax: -90 },
    // explore mode (src/explore.js): walk the corridors and round the feet of the kaluts within ~360 m (true scale), or
    // fly over them; the walls stop a walker (climb them by flying)
    explore: {
      bounds: Array.from({ length: 32 }, (_, i) => [Math.sin(i / 32 * Math.PI * 2) * 360, -Math.cos(i / 32 * Math.PI * 2) * 360]),
      ground: [land, ...around], eye: 1.6, step: 0.5, head: 2.0, cell: 0.2,
      fly: { maxY: 160, up: 25 },
      debug: dbg,
    },
    update(t, dt, camera) { U.uTime.value = t; aimSun(camera); people.update(t, dt, camera); },
    applyColors(col, night, sky) {
      real = !!sky; skyS = sky; people.applyColors(col, night);
      U.uNight.value = night;
      hz.copy(col.sky3).lerp(col.sky2, 0.25).lerp(new Color('#d9cbb8'), 0.25 * (1 - night)); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00085, 0.0014, night);
      const { hemi, back, key } = lights;
      // with the real sky: the sun fades as it sets, the moon lights the land by its phase and height (a little starlight
      // stays on a moonless night); without it (?sky=0), the old fixed day and moonlit night
      const sunK = sky ? MathUtils.smoothstep(sky.sunAlt, -2, 4) : 1, moonK = sky ? 0.35 + 0.65 * Math.min(1, sky.moonlight * 1.6) : 1;
      sun.color.copy(P.sunDay).lerp(P.moon, night); sun.intensity = MathUtils.lerp(3.6 * sunK, 1.25 * moonK, night);
      hemi.color.copy(P.skyDay).lerp(P.skyNight, night); hemi.groundColor.copy(P.gDay).lerp(P.gNight, night);
      hemi.intensity = MathUtils.lerp(1.15, 1.15, night);   // moon- and starlit faces stay readable (w2)
      back.intensity = MathUtils.lerp(0.25, 0.12, night); key.intensity = 0;
    },
  };
}

export default { id: 'lut-kaluts', label: { province: 'کرمان', city: 'شهداد', place: 'کلوت‌های لوت' }, build };
