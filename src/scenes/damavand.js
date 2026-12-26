// Mount Damavand (قله دماوند) seen from the Lar plain in early summer: the snow-streaked cone rising behind brown
// foothills, a meadow of mixed green, yellow-green and dry grass with drifts of flowers under the camera, the Lar river
// mirroring the sky and its banks, sheep grazing far off. The camera never moves far, so all the detail is spent on
// that one view. Modules live in ./damavand/.
import { Group, Vector3, Color, DirectionalLight, FogExp2, MathUtils, PerspectiveCamera, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { U } from './damavand/shade.js';
import { detailTextures } from './damavand/textures.js';
import { FRAME } from './damavand/data/dem.js';
import { makeLines } from './damavand/waters.js';
import { makeHeights } from './damavand/heights.js';
import { makeShadows } from './damavand/shadow.js';
import { landMesh } from './damavand/land.js';
import { landMaterial, yellowAt } from './damavand/material.js';
import { makeTurf } from './damavand/turf.js';
import { makeCamp } from './damavand/camp/index.js';
import { build as crag } from './damavand/crag.js';
import { build as fumaroles } from './damavand/fumaroles.js';
import { simplex2, fbm2 } from './damavand/noise.js';
import { grassField } from './damavand/grass.js';
import { flowerField } from './damavand/flowers.js';
import { cushions } from './damavand/cushions.js';
import { rocks, sheep } from './damavand/props.js';
import { cut } from '../lib/cells.js';

// We look east-north-east up the Lar valley. The sun stands high on the left, in clear sky (the engine's few clouds
// start on the right and drift right); the light we shade with comes from the same side, lower and further round, so
// it rakes across the cone and the hills and every rib, gully and cliff throws a shadow to the right.
const SUN_NDC = [-0.8, 0.86];
const LIGHT = { az: -62, el: 34 };
const CAM = { pos: new Vector3(0, 1.65, 0), look: new Vector3(0, 4.3, -100), fov: 40 };

// the sun's glare: bright right at the disc's rim (the disc covers the inner 22%), dropping steeply, then a faint bloom
function glareTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2);
    const a = Math.min(1, 0.6 * Math.exp(-Math.max(0, r - 0.22) / 0.035) + 0.16 * Math.exp(-r / 0.25)) * (1 - Math.min(1, r) ** 4);
    const i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

function* build(ctx) {
  const { scene, lights, renderer } = ctx; yield;
  ctx.camera.near = 0.3; ctx.camera.far = 90000; ctx.camera.updateProjectionMatrix();
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 1e-5); // main.js recolours it each frame; our shaders use their own haze

  // the sun's direction as the engine will draw it (desktop framing), and the light we shade with (same side)
  const sc = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 2000); sc.position.copy(CAM.pos); sc.lookAt(CAM.look); sc.updateMatrixWorld();
  const sunSeen = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sc).sub(CAM.pos).normalize();
  const la = LIGHT.az * Math.PI / 180, le = LIGHT.el * Math.PI / 180;
  U.uSunDir.value.set(Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le));
  U.uSunSeen.value.copy(sunSeen);

  const small = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 500;
  const tex = detailTextures(); yield; const lines = makeLines(); yield;
  const H = makeHeights(renderer, lines, small); yield; H.follow(0, 0);
  const shadows = makeShadows(renderer, H, small), mat = landMaterial(H, shadows, tex, small ? 40 : 48), land = landMesh(H, mat, small);
  const Y0 = H.height(0, 0); CAM.pos.set(0, Y0 + 1.65, 0); CAM.look.set(0, Y0 + 4.3, -100);
  scene.add(land.mesh);
  // what the plants ask of the land: its height, and how far the water is
  const nF = simplex2(77), L = {
    land(x, z, o) { if (o) { const w = lines.near(x, z); o.rd = w.d; o.rw = w.hw * 2; o.rl = w.y; } return H.height(x, z); },
    river: { dist: (x, z) => lines.near(x, z).d, width: (x, z) => lines.near(x, z).hw * 2 },
    flowers: (x, z) => MathUtils.clamp((fbm2(nF, x * 0.012, z * 0.012, 3) + 0.12) * 2.2, 0, 1), yellow: yellowAt(tex),
  }; yield;
  const grass = grassField(L); yield; const flowers = flowerField(L); yield;
  grass.renderOrder = -1; for (const f of flowers.children) f.renderOrder = -1; // drawn first, so the ground under them is skipped by the depth test
  const herd = sheep(L), stones = rocks(L, tex); yield;
  scene.add(cut(grass, { cells: 128 }), cut(flowers, { cells: 64 }), cut(stones, { pad: 0.1, least: 3000 }), cut(cushions(L, new Group()), { pad: 0.2 }), herd.mesh); yield;
  const turf = makeTurf(H, tex, small); scene.add(turf.group);
  const camp = makeCamp(H, scene); let vents = null;
  if (/[?&]debug=1/.test(location.search)) { window.__dmv = { ctx, scene, grass, flowers, L, H, land, tiles: 0 }; console.log('damavand land', Math.round(H.ms()), 'ms'); }
  // the land's squares are chosen for the camera that draws them (explore mode moves it after update)
  if (window.__dmv) Object.assign(window.__dmv, { U, shadows, mat, camp });
  scene.onBeforeRender = (r, s, cam) => {
    if (!cam.isPerspectiveCamera) return;
    if (H.follow(cam.position.x, cam.position.z)) land.moved();
    shadows.turn(U.uSunDir.value);   // (here, not in applyColors: the first frame's drawing is held back)
    turf.follow(cam.position, cam.position.y - H.height(cam.position.x, cam.position.z), cam);
    camp.follow(cam.position, U.uNight.value, U.uSkyHi.value);
    { const near = Math.hypot(cam.position.x - 2380, cam.position.z + 11980) < 640; if (near && !vents) { scene.add(vents = fumaroles({ height: H.height })); vents.add(crag({ height: H.height })); } if (vents) { vents.visible = near; vents.userData.size(renderer.domElement.height, cam.fov); } }
    const n = land.select(cam); if (window.__dmv) window.__dmv.tiles = n;
  };

  // the engine's sun glare is added after tone mapping and burns a flat white plate several degrees wide in this clear
  // mountain sky: tone its two glow sprites down (only their tint; the engine still places and fades them)
  // and hang our own glare on the disc instead: blinding at the rim, falling off steeply, then a faint bloom
  let glareDone = false;
  const glare = new Sprite(new SpriteMaterial({ map: glareTexture(), color: 0xfff6e8, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false }));
  glare.renderOrder = -9;
  function dimGlare() {
    glareDone = true;
    for (const o of scene.children) {
      const mt = o.material;
      if (o.isSprite && mt.blending === AdditiveBlending && mt.toneMapped === false) mt.color.multiplyScalar(mt.color.g > 0.82 ? 0.02 : 0.25); // (added after sRGB encoding: small tints already glow)
      else if (o.isMesh && mt.isMeshBasicMaterial && mt.toneMapped === false && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius < 40) { glare.scale.setScalar(o.geometry.parameters.radius * 9); o.add(glare); } // the sun's disc
    }
  }

  const sun = new DirectionalLight(0xffffff, 3); sun.position.copy(U.uSunDir.value).multiplyScalar(100); scene.add(sun);
  const day = { sun: new Color('#fff3e2'), moon: new Color('#b6c2dc'), skyDay: new Color('#dfe7ef'), gDay: new Color('#6f6a4a'), skyNight: new Color('#3e4a68'), gNight: new Color('#1c2016') };
  const hz = new Color(), lt = new Vector3();

  return {
    camera: { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov },
    sky: { ndc: SUN_NDC, heading: FRAME.heading },
    flock: { yMin: 12, yMax: 34, zMin: -140, zMax: -75 },
    // walk, climb and fly at true scale: the Lar plain, the hills, the whole mountain to its crater
    explore: {
      bounds: [[-8000, -19700], [10600, -19700], [10600, 6000], [-8000, 6000]],
      terrain: { height: camp.height, blocked: (x, z, h) => h < H.lake.y + 0.02 || camp.blocked(x, z) },
      levels: [camp.upper],
      step: 0.75,
      fly: { maxY: 4300, up: 30, speed: 60 },
      debug: /[?&]debug=1/.test(location.search),
    },
    update(t, dt, camera) {
      U.uTime.value = t; herd.place(t, dt);
      if (!glareDone) dimGlare();
      // narrow (phone) screens: turn a little toward the cone so its summit stays on screen
      const pan = MathUtils.clamp((1.05 - camera.aspect) / 0.6, 0, 1) * 10 * Math.PI / 180;
      if (pan > 0) camera.rotateY(-pan);
    },
    applyColors(col, night, sky) {
      // the light from the real sun (or the moon at night), as the shared sky places it, so the shading keeps its true
      // side and height; never lower than 14° (a raking light that low would black out the plain); the baked shadows
      // are worked out again when it has turned more than 1.5°
      if (sky && sky.realSunDir) {
        lt.copy(sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir);
        if (lt.y < 0.24) { const h = Math.hypot(lt.x, lt.z) || 1; lt.x *= 0.97 / h; lt.z *= 0.97 / h; lt.y = 0.24; lt.normalize(); }
        U.uSunDir.value.copy(lt); sun.position.copy(lt).multiplyScalar(100);
        U.uSunSeen.value.copy(sky.sunAlt > -4 ? sky.sunDir : sky.moonDir);
      }
      U.uNight.value = night; U.uSkyHi.value.copy(col.sky1); U.uSkyLo.value.copy(col.sky3); glare.material.opacity = 1 - night;
      hz.copy(col.sky3).lerp(col.sky2, 0.3); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(2.7e-5, 2e-5, night); // the clear air of a 2,500 m plateau, per metre
      const { hemi, back, key } = lights;
      sun.color.copy(day.sun).lerp(day.moon, night); sun.intensity = MathUtils.lerp(3.6, 1.6, night);
      hemi.color.copy(day.skyDay).lerp(day.skyNight, night); hemi.groundColor.copy(day.gDay).lerp(day.gNight, night);
      hemi.intensity = MathUtils.lerp(1.05, 0.75, night);
      back.intensity = MathUtils.lerp(0.55, 0.25, night); key.intensity = 0;
    },
  };
}

export default { id: 'damavand', label: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' }, build, sitemap: () => import('./damavand/sitemap.js') };
