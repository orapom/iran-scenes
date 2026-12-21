// Mount Damavand (قله دماوند) seen from the Lar plain in early summer: the snow-streaked cone rising behind brown
// foothills, a meadow of mixed green, yellow-green and dry grass with drifts of flowers under the camera, the Lar river
// mirroring the sky and its banks, sheep grazing far off. The camera never moves far, so all the detail is spent on
// that one view. Modules live in ./damavand/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PerspectiveCamera, WebGLRenderTarget, HalfFloatType, LinearFilter, Matrix4, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { U } from './damavand/shade.js';
import { detailTextures } from './damavand/textures.js';
import { makeLand, landMaterial, landMesh, backLandMesh, damavandMesh, KNOLL } from './damavand/terrain.js';
import { grassField } from './damavand/grass.js';
import { flowerField } from './damavand/flowers.js';
import { riverMesh } from './damavand/water.js';
import { rocks, cushions, sheep } from './damavand/props.js';

// We look east-north-east up the Lar valley. The sun stands high on the left, in clear sky (the engine's few clouds
// start on the right and drift right); the light we shade with comes from the same side, lower and further round, so
// it rakes across the cone and the hills and every rib, gully and cliff throws a shadow to the right.
const SUN_NDC = [-0.8, 0.86];
const LIGHT = { az: -62, el: 34 };
const CAM = { pos: new Vector3(0, KNOLL + 1.65, 0), look: new Vector3(0, KNOLL + 4.3, -100), fov: 40 };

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

function build(ctx) {
  const { scene, lights, renderer } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0009); // main.js recolours it each frame; our shaders use their own haze

  // the sun's direction as the engine will draw it (desktop framing), and the light we shade with (same side)
  const sc = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 2000); sc.position.copy(CAM.pos); sc.lookAt(CAM.look); sc.updateMatrixWorld();
  const sunSeen = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sc).sub(CAM.pos).normalize();
  const la = LIGHT.az * Math.PI / 180, le = LIGHT.el * Math.PI / 180;
  U.uSunDir.value.set(Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le));
  U.uSunSeen.value.copy(sunSeen);

  const tex = detailTextures();
  const L = makeLand();
  const mat = landMaterial(tex);
  const land = landMesh(L, mat), back = backLandMesh(L, mat), cone = damavandMesh(tex);
  scene.add(land, back, cone);
  const grass = grassField(L), flowers = flowerField(L);
  grass.renderOrder = -1; for (const f of flowers.children) f.renderOrder = -1; // drawn first, so the ground under them is skipped by the depth test
  scene.add(grass, flowers);
  const river = riverMesh(L, tex), herd = sheep(L);
  const stones = rocks(L, tex);
  scene.add(river.mesh, stones, cushions(L), herd.mesh);
  if (/[?&]debug=1/.test(location.search)) window.__dmv = { scene, grass, flowers, L };

  // the river's mirror: the scene seen from below the water plane, drawn into a small texture now and then (the view
  // hardly changes), which the water samples where each reflected ray would land
  const rt = new WebGLRenderTarget(1024, 320, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true });
  const mcam = new PerspectiveCamera(30, 1, 1, 3000), mvp = new Matrix4();
  let lastNight = -1, lastT = -99; const lastP = new Vector3();
  river.reflect(rt.texture, mvp);
  function drawMirror(camera) {
    const lv = river.level;
    mcam.position.set(camera.position.x, 2 * lv - camera.position.y, camera.position.z);
    // aimed a little upward (the reflected rays leave the water at 2-15° above the horizon), wide enough sideways to
    // cover the whole river in frame
    mcam.fov = 34; mcam.aspect = 5.2; mcam.updateProjectionMatrix();
    mcam.lookAt(mcam.position.x, mcam.position.y + Math.tan(8 * Math.PI / 180) * 100, mcam.position.z - 100);
    mcam.updateMatrixWorld();
    mvp.multiplyMatrices(mcam.projectionMatrix, mcam.matrixWorldInverse);
    river.mesh.visible = false;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, mcam); renderer.setRenderTarget(null);
    river.mesh.visible = true;
  }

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
    sky: { ndc: SUN_NDC },
    flock: { yMin: 12, yMax: 34, zMin: -140, zMax: -75 },
    // walk the Lar plain from the viewpoint: down to the river (it is shallow: one wades), over the meadow and up the
    // foothills, about 600 m round; fly over it (the cone and the far Alborz stay a backdrop: they are drawn
    // miniaturised, see terrain.js)
    explore: {
      bounds: Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2, r = 600; return [Math.sin(a) * r, -Math.cos(a) * r]; }),
      ground: [land, back],
      solids: () => [stones],
      step: 0.6, cell: 0.25,
      fly: { maxY: 140, up: 25 },
      debug: /[?&]debug=1/.test(location.search),
    },
    update(t, dt, camera) {
      U.uTime.value = t; herd.place(t, dt);
      if (!glareDone) dimGlare();
      // narrow (phone) screens: turn a little toward the cone so its summit stays on screen
      const pan = MathUtils.clamp((1.05 - camera.aspect) / 0.6, 0, 1) * 10 * Math.PI / 180;
      if (pan > 0) camera.rotateY(-pan);
      // redraw the mirror when the light changes (day/night easing) and every few seconds for the drifting clouds
      const nt = U.uNight.value;
      camera.updateMatrixWorld();
      // (and when the eye has moved: walking or flying in explore mode; the explorer sets the camera after this)
      if (Math.abs(nt - lastNight) > 0.004 || t - lastT > 4 || t < lastT || (camera.position.distanceToSquared(lastP) > 0.25 && t - lastT > 0.1)) { drawMirror(camera); lastNight = nt; lastT = t; lastP.copy(camera.position); }
    },
    applyColors(col, night, sky) {
      // the light from the real sun (or the moon at night), as the shared sky places it, so the shading keeps its true
      // side and height; never lower than 14° (a raking light that low would black out the plain); the baked shadows
      // are worked out again when it has turned more than 4°
      if (sky && sky.realSunDir) {
        lt.copy(sky.sunAlt > -4 ? sky.realSunDir : sky.realMoonDir);
        if (lt.y < 0.24) { const h = Math.hypot(lt.x, lt.z) || 1; lt.x *= 0.97 / h; lt.z *= 0.97 / h; lt.y = 0.24; lt.normalize(); }
        if (lt.angleTo(U.uSunDir.value) > 4 * Math.PI / 180) {
          const t0 = performance.now();
          U.uSunDir.value.copy(lt); sun.position.copy(lt).multiplyScalar(100);
          land.geometry.userData.rebake(); cone.geometry.userData.rebake();
          if (window.__dmv) window.__dmv.bakeMs = performance.now() - t0;
        }
        U.uSunSeen.value.copy(sky.sunAlt > -4 ? sky.sunDir : sky.moonDir);
      }
      U.uNight.value = night; river.colors(col); glare.material.opacity = 1 - night;
      hz.copy(col.sky3).lerp(col.sky2, 0.3); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00068, 0.0006, night); // the clear air of a 2,500 m plateau
      const { hemi, back, key } = lights;
      sun.color.copy(day.sun).lerp(day.moon, night); sun.intensity = MathUtils.lerp(3.6, 1.6, night);
      hemi.color.copy(day.skyDay).lerp(day.skyNight, night); hemi.groundColor.copy(day.gDay).lerp(day.gNight, night);
      hemi.intensity = MathUtils.lerp(1.05, 0.75, night);
      back.intensity = MathUtils.lerp(0.55, 0.25, night); key.intensity = 0;
    },
  };
}

export default { id: 'damavand', label: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' }, build };
