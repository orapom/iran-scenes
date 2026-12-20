// Si-o-se-pol (the Allahverdi Khan bridge, 1602), Isfahan: the classic view from the river at the foot of the upstream
// (west) face, the bridge receding to the left at a steep angle: the three wide end spans and their round stone tower close on the right,
// then the long line of 33 arches and the double row of upper niches running off toward the south bank, all of it
// standing on its reflection in the calm Zayandeh. Late-afternoon sun from the west, on the left, rakes the honey brick, so every
// niche holds a deep shadow; plane trees line the far bank, the city and Kuh-e Soffeh lie beyond in the dusty air.
// By night the vaults and niches glow orange from their floodlights and the river doubles them.
// Modules live in ./si-o-se-pol/.
import { Vector3, Color, Group, Mesh, DirectionalLight, FogExp2, MathUtils, PCFSoftShadowMap, PerspectiveCamera, Matrix3, PlaneGeometry, MeshStandardMaterial } from 'three';
import { stoneTextures, noiseTexture, brickToneTexture } from './si-o-se-pol/tex.js';
import { bridgeGeometry, masonryMaterial, grilleWindows, W, TOP } from './si-o-se-pol/bridge.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { water } from './si-o-se-pol/water.js';
import { trees3d } from './si-o-se-pol/trees.js';
import { banks, treeList, city, lamps, mountains } from './si-o-se-pol/city.js';
import { people } from './si-o-se-pol/people.js';
import { cloudLayer } from './si-o-se-pol/clouds.js';

// two views: the desktop one, and for a tall phone screen one a little further back and turned toward the middle of the
// crossing, so the near spans, the far landing and the sun or moon all fit. The engine reads these as it needs them.
const VIEWS = {
  wide: { pos: new Vector3(0, 1.7, 0), look: new Vector3(-3, 3.2, -40), sun: [-0.78, 0.8] },
  tall: { pos: bridgeToWorld(2.5, 1.9, 15.5), look: bridgeToWorld(-50, 6.2, 0), sun: [-0.5, 0.78] },
};
// a point given in the bridge's frame (see bridge.js) in world coordinates: the bridge group is turned -63 deg and
// moved to (24.3, 0, -26.7) in build()
function bridgeToWorld(x, y, z) { const c = Math.cos(-63 * Math.PI / 180), s = Math.sin(-63 * Math.PI / 180); return new Vector3(24.3 + x * c + z * s, y, -26.7 - x * s + z * c); }
let viewCam = null;   // the engine's camera: its aspect picks the view
const pick = () => (viewCam && viewCam.aspect < 0.8 ? VIEWS.tall : VIEWS.wide);
const live = (key) => { const v = new Vector3(); for (const a of ['x', 'y', 'z']) Object.defineProperty(v, a, { get: () => pick()[key][a], set() {} }); return v; };
const CAM = { pos: live('pos'), look: live('look'), fov: 44 };
const SUN_NDC = []; for (const i of [0, 1]) Object.defineProperty(SUN_NDC, i, { get: () => pick().sun[i] });

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  viewCam = ctx.camera;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0016);
  ctx.camera.far = 2600;

  // the sun's direction: through its point on screen from our view (the engine draws the disc there)
  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(VIEWS.wide.pos); c.lookAt(VIEWS.wide.look); c.updateMatrixWorld();
    return new Vector3(VIEWS.wide.sun[0], VIEWS.wide.sun[1], 0.5).unproject(c).sub(c.position).normalize();
  })();
  // on a phone the sun stands where that same direction falls in the phone's own view, kept inside the frame
  {
    const c = new PerspectiveCamera(CAM.fov * 1.3, 0.46, 0.1, 100); c.position.copy(VIEWS.tall.pos); c.lookAt(VIEWS.tall.look); c.updateMatrixWorld();
    const q = c.position.clone().addScaledVector(sunDir, 50).project(c);
    VIEWS.tall.sun = [MathUtils.clamp(q.x, -0.7, 0.7), MathUtils.clamp(q.y, 0.45, 0.85)];
  }
  // the light itself comes from the same side but further round to the left (the disc sits at the frame's edge)
  const lightDir = new Vector3(-0.807, 0.407, -0.429).normalize();
  const U = { uCheap: { value: 0 }, uLamp: { value: 0 }, uNight: { value: 0 }, uLampCol: { value: new Color(1.0, 0.52, 0.2) }, uBridgeRot: { value: new Matrix3() }, sunDir };

  const tex = { stone: stoneTextures(512), noise: noiseTexture(256), tone: brickToneTexture() };

  // the bridge's frame in the world: north end just off the right of the view, running away to the left
  const G = new Group();
  G.rotation.y = -63 * Math.PI / 180;
  G.position.set(24.3, 0, -26.7);
  scene.add(G); G.updateMatrixWorld();
  U.uBridgeRot.value.setFromMatrix4(G.matrixWorld);

  const B = bridgeGeometry();
  const gw = grilleWindows(B.grilles, U);
  B.brick = mergeGeometries([B.brick, gw.reveal]); G.add(gw.glass);
  const towerX = [-3.5, B.L.piers[2].c];
  // the slit in each tower faces a little to the left of us, as in the photos
  const camL = G.worldToLocal(VIEWS.wide.pos.clone()), slitAng = towerX.map((x) => Math.atan2(camL.z - 0.95, camL.x - x) - 0.35);
  const brick = new Mesh(B.brick, masonryMaterial(tex, U, { L: B.L, bays: B.bays }));
  const tower = new Mesh(B.tower, masonryMaterial(tex, U, { tower: true, towerX, slitAng }));
  for (const m of [brick, tower]) { m.castShadow = m.receiveShadow = true; G.add(m); }

  // the riverside around it
  const bk = banks(tex, B.L.end, U); bk.mesh.receiveShadow = true; G.add(bk.mesh);
  G.add(city(bk.SB, bk.NB, U));
  const lp = lamps(bk.SB, bk.NB); G.add(lp.pts, lp.poles);
  const T3 = trees3d();
  const treeGroup = new Group(); G.add(treeGroup);
  const localSun = lightDir.clone().applyMatrix3(new Matrix3().setFromMatrix4(G.matrixWorld).transpose());
  T3.plant(treeGroup, treeList(bk.NB, bk.SB), localSun);
  const folk = people(G, B.L, U);

  // Kuh-e Soffeh and the hills, far to the south (behind the far end of the bridge) and round to the west
  const mtn = mountains(CAM.pos, -62, 32, 2200, U); scene.add(mtn.mesh);

  // the river: a real mirror
  const stars = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) stars.push(o); });
  const river = water(renderer, tex.noise, U, () => stars, G.matrixWorld.clone().invert()); scene.add(river.mesh);

  // a broken cloud layer, as in most photos of the bridge
  const sky = cloudLayer(tex.noise, sunDir); scene.add(sky.mesh);
  let sunShrunk = false;

  // sunlight with shadows (static, drawn once): fitted around the bridge
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(-150, 6, -W / 2).applyMatrix4(G.matrixWorld);
  sun.position.copy(mid).addScaledVector(lightDir, 400); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -170; sc.right = 170; sc.top = 40; sc.bottom = -40; sc.near = 200; sc.far = 620;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  // tighten the box to the bridge in the light's view
  {
    sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); sc.updateMatrixWorld();
    const lookM = sc.matrixWorldInverse, P = new Vector3(), lo = new Vector3(1e9, 1e9, 1e9), hi = new Vector3(-1e9, -1e9, -1e9);
    for (const x of [0, B.L.end]) for (const y of [-1, TOP + 2]) for (const z of [2.8, -W - 1.2]) {
      P.set(x, y, z).applyMatrix4(G.matrixWorld).applyMatrix4(lookM); lo.min(P); hi.max(P);
    }
    sc.left = lo.x - 2; sc.right = hi.x + 2; sc.bottom = lo.y - 2; sc.top = hi.y + 2; sc.near = -hi.z - 20; sc.far = -lo.z + 20; sc.updateProjectionMatrix();
  }

  if (/[?&]debug=1/.test(location.search)) window.__sosp = { buildMs: Math.round(performance.now() - t0), G, B, sun, tris: () => renderer.info.render.triangles };

  const C = {
    sunDay: new Color('#ffd9a8'), moon: new Color('#8ea6d6'), skyDay: new Color('#c9d7e6'), gDay: new Color('#8a7556'), skyNight: new Color('#26385a'), gNight: new Color('#0b0d12'),
    haze: new Color(), hazeNight: new Color('#1a2234'), rock: new Color('#9a8f80'), sunCol: new Color(), tmp: new Color(),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 18, yMax: 40, zMin: -150, zMax: -70 },
    update(t, dt, camera) {
      river.update(t); T3.uniforms.uTime.value = t; folk.update(t); sky.update(t, camera);
      if (!sunShrunk) { // the engine's sun disc reads too large against this soft sky: draw it at about the sun's real size
        sunShrunk = true;
        scene.traverse((o) => { const r = o.isMesh && o.geometry.parameters && o.geometry.parameters.radius; if (r && Math.abs(r - 700 * Math.tan(0.6 * Math.PI / 180)) < 0.01) o.geometry.scale(0.62, 0.62, 0.62);
          if (o.isSprite && o.material.color.getHex() === 0xfff0cf) o.material.color.setHex(0x8a7a60); }); // and its glare softer
      }
    },
    applyColors(col, night) {
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(new Color('#e7d9bf'), 0.25 * (1 - night)).lerp(C.hazeNight, night);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.0021, 0.0014, night);
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      river.colors(col, night, C.haze, MathUtils.lerp(0.0021, 0.0014, night), C.sunCol);
      lp.set(U.uLamp.value); sky.colors(night, C.haze);
      mtn.mat.color.copy(C.rock).lerp(C.haze, 0.62).lerp(new Color('#0c1220'), night * 0.85);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.6, 0.55, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.25, 0.35, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'si-o-se-pol', label: { province: 'اصفهان', city: 'اصفهان', place: 'سی‌وسه‌پل' }, build };
