// The shrine of Imam Reza, Mashhad: the classic view across the Enghelab (Atiq) courtyard from its north side,
// looking south to the gold iwan with the gold minaret rising behind it, the gold dome over the tomb to the
// left, the two-storey tiled arcades either side and the golden Saqqakhaneh on the right, in front of the bay with the
// steel-lattice window. Measured from photos taken from this spot (camera 47 m from the iwan, eye height 1.5 m, looking up, so the iwan and minaret tower).
// By day: a clear Mashhad sky, the sun high in the south-east over the dome (the courtyard's north-facing front is in
// soft shade, the gold catches the sky). By night: the gold floodlit and glowing, the niches lit from inside, lamp
// strings on the minaret and the polished marble shining like water. Visitors are small and far off; no person is
// shown up close.
//
// This file only assembles the place: each thing is its own part in ./imam-reza-shrine/ (meta + build, see
// src/lib/README.md), shown alone in the part viewer (/parts/?part=imam-reza-shrine/<thing>). What the parts share
// (uniforms, environment maps, gold and marble textures) is context.js.
import { Color, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera, Vector3 } from 'three';
import { CAM, SUN_NDC, shared } from './imam-reza-shrine/context.js';
import * as sky from './imam-reza-shrine/sky.js';
import * as arcades from './imam-reza-shrine/arcades.js';
import * as sillPlants from './imam-reza-shrine/sill-plants.js';
import * as tombWindow from './imam-reza-shrine/tomb-window.js';
import * as portal from './imam-reza-shrine/portal.js';
import * as iwan from './imam-reza-shrine/iwan.js';
import * as lamps from './imam-reza-shrine/lamps.js';
import * as dome from './imam-reza-shrine/dome.js';
import * as lantern from './imam-reza-shrine/lantern.js';
import * as minaret from './imam-reza-shrine/minaret.js';
import * as farDomes from './imam-reza-shrine/far-domes.js';
import * as roofRooms from './imam-reza-shrine/roof-rooms.js';
import * as floodlights from './imam-reza-shrine/floodlights.js';
import * as saqqakhaneh from './imam-reza-shrine/saqqa.js';
import * as carpets from './imam-reza-shrine/carpets.js';
import * as visitors from './imam-reza-shrine/visitors.js';
import * as pigeons from './imam-reza-shrine/pigeons.js';
import * as floor from './imam-reza-shrine/floor.js';

// the parts, in the order they are built and drawn
export const PARTS = [arcades, sillPlants, tombWindow, portal, iwan, lamps, dome, lantern, minaret, farDomes, roofRooms, floodlights, saqqakhaneh, carpets, visitors, pigeons, floor];

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0022);
  ctx.camera.far = 2000;

  const S = shared(ctx);
  const T = [], mark = (k) => T.push([k, Math.round(performance.now() - t0)]);
  const SKY = sky.build(ctx); scene.add(SKY);
  void S.env; mark('env'); void S.goldTex; void S.marble; mark('tex');
  const objs = [];
  for (const P of PARTS) { const o = P.build(ctx); scene.add(o); objs.push(o); mark(P.meta.id.split('/')[1]); }
  const updates = [SKY, ...objs].map((o) => o.userData.update).filter(Boolean);
  const colours = objs.map((o) => o.userData.applyColors).filter(Boolean);

  // the sun with shadows, drawn once, fitted round the courtyard and what stands south of it
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(-5, 10, 10);
  sun.position.copy(mid).addScaledVector(S.sunDir, 160); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -80; sc.right = 80; sc.top = 70; sc.bottom = -70; sc.near = 60; sc.far = 300;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) window.__irs = { scene, T, buildMs: Math.round(performance.now() - t0), sun, U: S.U, env: S.env, tris: () => renderer.info.render.triangles, calls: () => renderer.info.render.calls };

  const C = {
    sunDay: new Color('#fff3e2'), moon: new Color('#8ea6d6'), skyDay: new Color('#c3cfdf'), gDay: new Color('#c9c2b2'), skyNight: new Color('#1a2440'), gNight: new Color('#2a2016'),
    haze: new Color(), hazeDay: new Color('#d3dde8'), hazeNight: new Color('#121a2a'), sunCol: new Color(),
  };
  let lastAspect = 0, sunTamed = false;
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    // the shared flock is sent under the paving, out of sight: the shrine's own pigeons (pigeons.js) fly here instead
    flock: { yMin: -60, yMax: -50, zMin: -70, zMax: -20 },
    update(t, dt, camera) {
      // the sky's own sun glow must sit where the engine puts the sun: it aims the sun through SUN_NDC from the base
      // view with its own lens (1.3x wider on narrow screens), so do the same whenever the shape of the screen changes
      if (camera.aspect !== lastAspect) {
        lastAspect = camera.aspect;
        const c = new PerspectiveCamera(CAM.fov * (camera.aspect < 0.8 ? 1.3 : 1), camera.aspect, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
        SKY.userData.setSun(new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize());
      }
      if (camera.aspect < 1) {
        // (REVIEW 6 / Codex 8): further back and a little west with a wider lens, aimed between the dome and the
        // Saqqakhaneh, so the dome, the iwan with its minaret and the pavilion all stand in the narrow frame as in c5
        camera.position.x -= 5.4; camera.position.z += 15; camera.rotateY(-0.13); camera.rotateX(0.05);
        if (camera.fov !== 86) { camera.fov = 86; camera.updateProjectionMatrix(); }
      }
      // the engine's sun glare is wide for this sky (REVIEW 5: a small bright disc): dim its two glare sprites once
      if (!sunTamed) { sunTamed = true; for (const o of scene.children) if (o.isSprite && o.renderOrder === -9 && o.material.blending === 2 && o.material.toneMapped === false) { const c = o.material.color; if (c.getHex() === 0xfff0cf) c.multiplyScalar(0.35); else if (c.getHex() === 0xffe2b0) c.multiplyScalar(0.3); } }
      for (const f of updates) f(t, dt, camera);
    },
    applyColors(col, night) {
      S.night(night);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - night)).lerp(C.hazeNight, night);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.0022, 0.0016, night);
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      for (const f of colours) f(col, night);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(3.6, 0.35, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.0, 0.35, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'imam-reza-shrine', label: { province: 'خراسان رضوی', city: 'مشهد', place: 'حرم امام رضا (ع)' }, build };
