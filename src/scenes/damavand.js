// Mount Damavand (قله دماوند) seen from the Lar plain in early summer: the snow-streaked cone rising behind brown
// foothills, a meadow of mixed green, yellow-green and dry grass with drifts of flowers under the camera, the Lar river
// mirroring the sky and its banks, sheep grazing far off. The camera never moves far, so all the detail is spent on
// that one view. Modules live in ./damavand/.
import { Vector3, Color, DirectionalLight, FogExp2, MathUtils, PerspectiveCamera, WebGLRenderTarget, HalfFloatType, LinearFilter, Matrix4, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { U } from './damavand/shade.js';
import { detailTextures } from './damavand/textures.js';
import { makeLand, landMaterial, landMesh, damavandMesh, KNOLL } from './damavand/terrain.js';
import { grassField } from './damavand/grass.js';
import { flowerField } from './damavand/flowers.js';
import { riverMesh } from './damavand/water.js';
import { rocks, cushions, sheep } from './damavand/props.js';

// We look east-north-east up the Lar valley. On an early-summer morning the sun stands ahead of us, a little left
// of the cone and ~19° up: placed there it also sits in clear sky, left of where the engine's few clouds start.
const SUN_NDC = [-0.3, 0.88];
const CAM = { pos: new Vector3(0, KNOLL + 1.65, 0), look: new Vector3(0, KNOLL + 4.3, -100), fov: 40 };

// the sun's glare: bright right at the disc's rim (the disc covers the inner ~23%), dropping steeply, then a faint bloom
function glareTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2);
    const a = Math.min(1, 0.55 * Math.exp(-Math.max(0, r - 0.22) / 0.03) + 0.2 * Math.exp(-r / 0.22)) * (1 - Math.min(1, r) ** 4);
    const i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

function build(ctx) {
  const { scene, lights, renderer } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0009); // main.js recolours it each frame; our shaders use their own haze

  // the sun's direction as the engine will draw it (desktop framing), and the light we shade with: the same bearing,
  // a little higher, so the cone's left flank is lit and its right falls into soft shade, as in morning photos
  const sc = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 2000); sc.position.copy(CAM.pos); sc.lookAt(CAM.look); sc.updateMatrixWorld();
  const sunSeen = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sc).sub(CAM.pos).normalize();
  const flat = Math.hypot(sunSeen.x, sunSeen.z), lift = 40 * Math.PI / 180;
  U.uSunDir.value.set(sunSeen.x / flat * Math.cos(lift), Math.sin(lift), sunSeen.z / flat * Math.cos(lift));
  U.uSunSeen.value.copy(sunSeen);

  const tex = detailTextures();
  const L = makeLand();
  const mat = landMaterial(tex);
  scene.add(landMesh(L, mat));
  scene.add(damavandMesh(mat));
  const grass = grassField(L), flowers = flowerField(L);
  grass.renderOrder = flowers.renderOrder = -1; // drawn first, so the ground under them is skipped by the depth test
  scene.add(grass, flowers);
  const river = riverMesh(L, tex), herd = sheep(L);
  scene.add(river.mesh, rocks(L, tex), cushions(L), herd.mesh);
  if (/[?&]debug=1/.test(location.search)) window.__dmv = { scene, grass, flowers, L };

  // the river's mirror: the scene seen from below the water plane, drawn into a small texture now and then (the view
  // hardly changes), which the water samples where each reflected ray would land
  const rt = new WebGLRenderTarget(1024, 320, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true });
  const mcam = new PerspectiveCamera(30, 1, 1, 3000), mvp = new Matrix4();
  let lastNight = -1, lastT = -99;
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

  // the engine's sun glare is tuned for hazier skies: in this clear mountain air it burns a flat white plate several
  // degrees wide. Tone its two glow sprites down (only their tint; the engine still places and fades them) and hang our
  // own glare on the disc instead: a blinding rim that falls off steeply, then a faint wide bloom, as a camera sees it
  let glareDone = false;
  const glare = new Sprite(new SpriteMaterial({ map: glareTexture(), color: 0xfff6e8, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false }));
  glare.scale.setScalar(150); glare.renderOrder = -9;
  function dimGlare() {
    glareDone = true;
    for (const o of scene.children) {
      const mt = o.material;
      if (o.isSprite && mt.blending === AdditiveBlending && mt.toneMapped === false) mt.color.multiplyScalar(mt.color.g > 0.82 ? 0.02 : 0.08); // (added after sRGB encoding: small tints already glow)
      else if (o.isMesh && mt.isMeshBasicMaterial && mt.toneMapped === false && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius < 40) o.add(glare); // the sun's disc
    }
  }

  const sun = new DirectionalLight(0xffffff, 3); sun.position.copy(U.uSunDir.value).multiplyScalar(100); scene.add(sun);
  const day = { sun: new Color('#fff3e2'), moon: new Color('#9fb6e8'), skyDay: new Color('#dfe7ef'), gDay: new Color('#6f6a4a'), skyNight: new Color('#33476e'), gNight: new Color('#0c121c') };
  const hz = new Color();

  return {
    camera: { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov },
    sky: { ndc: SUN_NDC },
    flock: { yMin: 12, yMax: 34, zMin: -140, zMax: -75 },
    update(t, dt, camera) {
      U.uTime.value = t; herd.place(t, dt);
      if (!glareDone) dimGlare();
      // narrow (phone) screens: turn a little toward the cone so its summit stays on screen
      const pan = MathUtils.clamp((1.05 - camera.aspect) / 0.6, 0, 1) * 6.5 * Math.PI / 180;
      if (pan > 0) camera.rotateY(-pan);
      // redraw the mirror when the light changes (day/night easing) and every few seconds for the drifting clouds
      const nt = U.uNight.value;
      if (Math.abs(nt - lastNight) > 0.004 || t - lastT > 4 || t < lastT) { camera.updateMatrixWorld(); drawMirror(camera); lastNight = nt; lastT = t; }
    },
    applyColors(col, night) {
      U.uNight.value = night; river.colors(col); glare.material.opacity = 1 - night;
      hz.copy(col.sky3).lerp(col.sky2, 0.3); U.uHaze.value.copy(hz);
      U.uHazeK.value = MathUtils.lerp(0.00068, 0.0006, night); // the clear air of a 2,500 m plateau
      const { hemi, back, key } = lights;
      sun.color.copy(day.sun).lerp(day.moon, night); sun.intensity = MathUtils.lerp(3.6, 1.0, night);
      hemi.color.copy(day.skyDay).lerp(day.skyNight, night); hemi.groundColor.copy(day.gDay).lerp(day.gNight, night);
      hemi.intensity = MathUtils.lerp(1.05, 0.4, night);
      back.intensity = MathUtils.lerp(0.55, 0.25, night); key.intensity = 0;
    },
  };
}

export default { id: 'damavand', label: { province: 'مازندران', city: 'آمل', place: 'قله دماوند' }, build };
