// Mount Sabalan (کوه سبلان) from the Shahsevan summer pastures on its north side, as most photos take it: the wide,
// many-summited massif with its snowfields and dark lava ribs, the main summit left of centre, the twin summits on the
// right, the dark green foothill that hides its base; in front, the high pasture with yellow flower drifts, grey
// boulder fields, a snow-melt stream, a nomad camp of round felt tents (alachigh) with its flock, and on the right the
// wind-carved rock figures that stand at the mouth of Shirvan-Darreh. At night the tents glow faintly under the stars.
// Modules live in ./sabalan/.
import { Vector3, Color, Group, DirectionalLight, FogExp2, MathUtils, PerspectiveCamera, WebGLRenderTarget, HalfFloatType, LinearFilter, Matrix4, AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { U } from './sabalan/shade.js';
import { detailTextures } from './sabalan/textures.js';
import { massifDetail } from './sabalan/massif-detail.js';
import { makeLand, landMaterial, landMesh, CAM_Y } from './sabalan/terrain.js';
import { grassField } from './sabalan/grass.js';
import { flowerField } from './sabalan/flowers.js';
import { riverMesh } from './sabalan/water.js';
import { rocks, cushions } from './sabalan/props.js';
import { flock } from './sabalan/sheep.js';
import { ravine } from './sabalan/ravine.js';
import { camp } from './sabalan/camp.js';
import { backLand, roamTurf } from './sabalan/roam.js';

// We look south up the pastures to the massif. The sun stands high on the left (the morning side); the light we shade
// with comes from the same side, further round in the east (a summer morning),
// so it rakes across the face and every rib casts a shadow, as in the photos.
const SUN_NDC = [-0.66, 0.74];
const LIGHT = { az: -106, el: 36 };
const CAM = { pos: new Vector3(0, CAM_Y, 0), look: new Vector3(0, CAM_Y + 7.6, -100), fov: 38 };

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

function* build(ctx) {   // stops at each yield: the page goes on while the land is made
  const { scene, lights, renderer } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0009);
  ctx.camera.far = 2600; ctx.camera.updateProjectionMatrix();

  const sc = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 2000); sc.position.copy(CAM.pos); sc.lookAt(CAM.look); sc.updateMatrixWorld();
  const sunSeen = new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(sc).sub(CAM.pos).normalize();
  const la = LIGHT.az * Math.PI / 180, le = LIGHT.el * Math.PI / 180;
  U.uSunDir.value.set(Math.sin(la) * Math.cos(le), Math.sin(le), -Math.cos(la) * Math.cos(le));
  U.uSunSeen.value.copy(sunSeen);

  const tex = detailTextures(); yield;
  tex.massif = massifDetail(renderer); yield;
  const L = makeLand(); yield;
  const landMat = landMaterial(tex), front = landMesh(L, landMat);
  scene.add(front); yield;
  const grass = grassField(L); yield; const flowers = flowerField(L); yield;
  for (const g of [grass, flowers]) g.traverse((o) => { o.renderOrder = -1; });
  scene.add(grass, flowers);
  const river = riverMesh(L, tex), herd = flock(L, [{ x: 22, z: -89, rx: 6, rz: 3.5, n: 34, lie: true }, { x: 20, z: -118, rx: 15, rz: 7, n: 62 }, { x: -14, z: -138, rx: 13, rz: 7, n: 40 }, { x: 47, z: -140, rx: 6, rz: 8, n: 16 }]); yield;
  const tents = camp(L, tex, { still: ctx.STILL }), stones = rocks(L, tex), wall = ravine(L, tex);
  scene.add(river.mesh, stones.group, cushions(L), herd.group, wall, tents.group); yield;
  const eye = new PerspectiveCamera(); eye.position.copy(CAM.pos);
  for (const m of front.children) m.onBeforeRender = (_r, _s, cam) => { if (cam !== mcam) eye.position.copy(cam.position); };
  let roam = null;
  scene.onBeforeRender = (_r, _s, cam) => { if (roam?.visible) roam.children[1].userData.look(cam); };
  const roamGround = () => { if (!roam) { roam = new Group(); roam.add(backLand(L, landMat), roamTurf(L)); scene.add(roam); } roam.visible = true; return [front, roam.children[0], tents.deck]; };
  if (/[?&]debug=1/.test(location.search)) window.__sab = { scene, grass, flowers, L };

  const rt = new WebGLRenderTarget(1024, 320, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true });
  const mcam = new PerspectiveCamera(30, 1, 1, 3000), mvp = new Matrix4();
  let lastNight = -1, lastT = -99;
  river.reflect(rt.texture, mvp);
  function drawMirror(camera) {
    const lv = river.level;
    mcam.position.set(camera.position.x, 2 * lv - camera.position.y, camera.position.z);
    mcam.fov = 40; mcam.aspect = 4.4; mcam.updateProjectionMatrix();
    mcam.lookAt(mcam.position.x, mcam.position.y + Math.tan(9 * Math.PI / 180) * 100, mcam.position.z - 100);
    mcam.updateMatrixWorld();
    mvp.multiplyMatrices(mcam.projectionMatrix, mcam.matrixWorldInverse);
    river.mesh.visible = false;
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, mcam); renderer.setRenderTarget(null);
    river.mesh.visible = true;
  }

  // the engine's sun glare burns a flat white plate in this clear mountain air: tone its glow sprites down and hang
  // our own glare on the disc (blinding at the rim, falling off steeply, then a faint bloom)
  let glareDone = false;
  const glare = new Sprite(new SpriteMaterial({ map: glareTexture(), color: 0xfff6e8, transparent: true, depthWrite: false, fog: false, blending: AdditiveBlending, toneMapped: false }));
  glare.renderOrder = -9;
  function dimGlare() {
    glareDone = true;
    for (const o of scene.children) {
      const mt = o.material;
      if (o.isSprite && mt.blending === AdditiveBlending && mt.toneMapped === false) mt.color.multiplyScalar(mt.color.g > 0.82 ? 0.02 : 0.25);
      else if (o.isMesh && mt.isMeshBasicMaterial && mt.toneMapped === false && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius < 40) { glare.scale.setScalar(o.geometry.parameters.radius * 9); o.add(glare); }
    }
  }

  const sun = new DirectionalLight(0xffffff, 3); sun.position.copy(U.uSunDir.value).multiplyScalar(100); scene.add(sun);
  const day = { sun: new Color('#fff4e4'), moon: new Color('#9fb6e8'), skyDay: new Color('#dce6f2'), gDay: new Color('#5d6a44'), skyNight: new Color('#3a4c74'), gNight: new Color('#10160f') };
  const hz = new Color(), blue = new Color('#6f97cf');

  return {
    camera: { pos: CAM.pos.clone(), look: CAM.look.clone(), fov: CAM.fov },
    sky: { ndc: SUN_NDC },
    // walk from the knoll down to the stream, over the footbridge into the camp and the open tent, out to the flock and
    // the foot of the ravine wall; fly over all of it. What lies behind the opening view is made on the first step in
    explore: {
      bounds: [[-40, 60], [40, 60], [95, 0], [172, -120], [150, -226], [66, -240], [20, -238], [-70, -232], [-150, -190], [-172, -90], [-95, 0]],
      ground: roamGround,                                      // a function: read when the visitor first steps in
      solids: () => [wall],
      posts: [...tents.posts, ...stones.posts],
      cell: 0.25, fly: { maxY: 95, up: 20 }, debug: /[?&]debug=1/.test(location.search),
    },
    flock: { yMin: 16, yMax: 40, zMin: -160, zMax: -80 },
    update(t, dt, camera) {
      U.uTime.value = t; herd.place(t); tents.update(t, dt, eye);
      // where the picture was really taken from (explore mode moves the camera after this hook)
      const away = Math.hypot(eye.position.x - CAM.pos.x, eye.position.z - CAM.pos.z) > 1.5 || eye.position.y > CAM.pos.y + 1.5;
      if (roam) roam.visible = away;
      river.mirror(!away);
      if (!glareDone) dimGlare();
      const nt = U.uNight.value;
      if (Math.abs(nt - lastNight) > 0.004 || t - lastT > 4 || t < lastT) { camera.updateMatrixWorld(); drawMirror(camera); lastNight = nt; lastT = t; }
    },
    applyColors(col, night) {
      U.uNight.value = night; river.colors(col); tents.colors(col, night); glare.material.opacity = 1 - night;
      hz.copy(col.sky3).lerp(col.sky2, 0.35); U.uHaze.value.copy(hz);
      U.uHaze.value.lerp(blue, 0.45 * (1 - night)); U.uHazeK.value = MathUtils.lerp(0.00078, 0.0005, night);
      const { hemi, back, key } = lights;
      sun.color.copy(day.sun).lerp(day.moon, night); sun.intensity = MathUtils.lerp(3.5, 1.75, night);
      hemi.color.copy(day.skyDay).lerp(day.skyNight, night); hemi.groundColor.copy(day.gDay).lerp(day.gNight, night);
      hemi.intensity = MathUtils.lerp(1.05, 1.25, night);
      back.intensity = MathUtils.lerp(0.5, 0.22, night); key.intensity = 0;
    },
  };
}

export default { id: 'sabalan', label: { province: 'اردبیل', city: 'مشکین‌شهر', place: 'کوه سبلان' }, build, sitemap: () => import('./sabalan/sitemap.js') };
