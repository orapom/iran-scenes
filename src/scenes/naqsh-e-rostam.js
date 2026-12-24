// Naqsh-e Rostam (نقش رستم), Marvdasht, Fars: the classic view from the low mound across the plaza to the pale
// limestone cliff of Hosein Kuh. Left to right the cross-shaped rock tombs of Darius II, Artaxerxes I and Darius I,
// with Xerxes' tomb round the east corner where the face turns back; the Sasanian reliefs cut at the cliff's foot;
// the square stone tower, Ka'ba-ye Zartosht, in its pit 46 m out opposite Darius II's tomb. By night warm floods
// out in the plaza wash the face amber, the foot left in shadow.
// Two states: 'today' (as it stands) and 'complete' (400 BC, under Artaxerxes II: the four tombs fresh-cut with their
// doors, traces of paint, the tower whole with its stair on the Achaemenid ground, the mud-brick precinct wall with
// towers, no Sasanian reliefs yet; by night only fire). Modules live in ./naqsh-e-rostam/.
import {
  Vector3, Matrix3, Color, Mesh, MeshStandardMaterial, Float32BufferAttribute, DirectionalLight, FogExp2, MathUtils, PCFShadowMap,
} from 'three';
import { build as buildCliff } from './naqsh-e-rostam/cliff.js';
import { makeGround, groundMesh, hillMesh, farMesh } from './naqsh-e-rostam/ground.js';
import { rockDetail, dressedDetail, gravelDetail } from './naqsh-e-rostam/tex.js';
import { rockMaterial, bakeNight } from './naqsh-e-rostam/material.js';
import { tombs } from './naqsh-e-rostam/tomb.js';
import { reliefs } from './naqsh-e-rostam/reliefs.js';
import { kaba } from './naqsh-e-rostam/kaba.js';
import { pit } from './naqsh-e-rostam/pit.js';
import { makeLights, lightUniforms, patchNight } from './naqsh-e-rostam/light.js';
import { grass, shrubs, rubble, farTrees } from './naqsh-e-rostam/plants.js';
import { crowd } from './naqsh-e-rostam/crowd.js';
import { fittings } from './naqsh-e-rostam/fittings.js';
import { fireAltars } from './naqsh-e-rostam/fire-altars.js';
import { insides } from './naqsh-e-rostam/inside.js';
import { precinct } from './naqsh-e-rostam/precinct.js';
import { CAM as C0, KABA, TOMBS } from './naqsh-e-rostam/site.js';
import { sunLight } from '../lib/sun-light.js';

// complete: the same spot, the eye 0.8 m higher, so the precinct wall in front does not cut the tower
const camFor = (today) => ({ pos: new Vector3(C0.x, C0.y + (today ? 0 : 0.8), C0.z), look: new Vector3(C0.lookX, C0.lookY, C0.lookZ), fov: C0.fov });
// the sun (by night the moon) high on the left, over the cliff's lower west end
const DUSK = new Vector3(0.2, 0.15, 0.1);   // inside by night: what the floods throw in
const SUN_NDC = [-0.66, 0.74];

function* build(ctx) {   // (pauses between its parts, so that the other era can be made beside the one shown)
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  const era = ctx.era || 'today', today = era === 'today', CAM = camFor(today);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0011);
  ctx.camera.near = 0.5; ctx.camera.far = 24000; ctx.camera.updateProjectionMatrix();
  const TM = {}; let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };

  // the light: from the upper left and in front, raking across the cliff so the carving reads (the sun stands left)
  const lightDir = new Vector3(-0.62, 0.62, 0.48).normalize();
  const L = makeLights(era), U = lightUniforms(L);
  const BAKE = new Set(today ? ['ground', 'tomb', 'relief', 'kaba'] : []);
  const patch = (m, key) => patchNight(m, U, { key: key || m.uuid, baked: BAKE.has(key) });

  const rock = rockDetail(512), dressed = dressedDetail(512), gravel = gravelDetail(512); mark('tex'); yield;
  const LD = makeGround(era), CL = buildCliff({ era }); mark('cliff'); yield;

  const rockM = rockMaterial(rock, U), rockMesh = (g) => { bakeNight(g, L); const m = new Mesh(g, rockM); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const SOLID = CL.sheets.map(rockMesh); SOLID.push(rockMesh(CL.collars)); mark('bake'); yield;
  let hill; { const g = hillMesh(); g.setAttribute('nightL', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); const m = new Mesh(g, rockM); m.receiveShadow = true; scene.add(m); hill = m; }
  const FA = fireAltars(LD.groundY, rockMaterial(rock, U, ['0.7', '0.19']), rockMaterial(dressed, U, ['0.5', '0.21'])); scene.add(FA.group); SOLID.push(FA.solid);
  const gg = groundMesh(LD);
  { const p = gg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 2.6; uv[i * 2 + 1] = p.getZ(i) / 2.6; } gg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const groundM = new MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, map: gravel.map, normalMap: gravel.normalMap });
  groundM.normalScale.set(0.3, 0.3);
  // the gravel at two scales, so its 5 m tile does not repeat across the plaza
  groundM.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
      vec4 gA = texture2D(map, vMapUv), gB = texture2D(map, vMapUv * 0.27 + vec2(0.31, 0.57));
      diffuseColor.rgb *= (gA.rgb * 0.7 + gB.rgb * 0.45) * 1.62;`);
  };
  patch(groundM, 'ground');
  const ground = new Mesh(gg, groundM); ground.receiveShadow = true; scene.add(ground);
  // the ranges, fading into the haze with distance
  const rangesM = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false }), HZ = { uHaze: { value: new Color() }, uHk: { value: 0.0001 } };
  rangesM.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, HZ);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze; uniform float uHk;').replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, uHaze, 1.0 - exp(-length(vViewPosition) * uHk));\n#include <opaque_fragment>'); };
  const ranges = new Mesh(farMesh(), rangesM); ranges.renderOrder = -1; scene.add(ranges);
  mark('meshes'); yield;

  const TB = tombs(era, dressed, U, patch); scene.add(TB.group); SOLID.push(TB.group); mark('tombs'); yield;
  if (today) { const RL = reliefs(dressed, patch); scene.add(RL.group); SOLID.push(RL.group); } mark('reliefs'); yield;
  const KB = kaba(era, LD.groundY, dressed, patch), FLOOR = [ground, hill, KB, FA.floor]; scene.add(KB); if (today) { const p = pit(LD.groundY, patch); scene.add(p); FLOOR.push(p); } mark('kaba'); yield;
  const GR = grass(LD.groundY); scene.add(GR.mesh);
  scene.add(rubble(LD.groundY, patch), shrubs(LD.groundY), farTrees(LD.groundY, patch));
  const PP = crowd(era, LD.groundY, CAM.pos, ctx.STILL); scene.add(PP.group);
  let PR = null;
  if (today) { const f = fittings(LD.groundY, patch); scene.add(f); SOLID.push(f); } else { PR = precinct(LD.groundY, patch); scene.add(PR.group); SOLID.push(PR.group); }
  const IN = insides(scene, era, KB.position.y); let frames = 0, walking = false;
  mark('life'); yield;

  // bake the night floods into every static lit mesh that asked for it
  const bake = (root) => { if (!today) return; root.updateMatrixWorld(true); root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material && o.material.userData && o.material.userData.bakeNight) { if (o.geometry.userData.baked) o.geometry = o.geometry.clone(); bakeNight(o.geometry, L, o.matrixWorld, o.material.userData.foot); o.geometry.userData.baked = true; } }); };
  scene.updateMatrixWorld(true); bake(scene);
  const later = KB.userData.later, rest = () => { const f = later.shift(); if (!f) return false; bake(f()); renderer.shadowMap.needsUpdate = true; return true; };
  mark('bake2'); yield;
  // the real sun, by night the moon, with shadows (src/lib/sun-light.js), fitted round the cliff and the plaza
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.normalBias = 0.06;
  const light = sunLight(ctx, sun, { north: 342, box: [[-200, -5, -55], [185, 72, 110]], dir: lightDir, bias: 0.26, ...(today ? {} : { dark: 0.85 }) });
  scene.add(sun, sun.target);
  mark('rest');

  if (/[?&]debug=1/.test(location.search)) window.__nr = { scene, CAM, TM, buildMs: Math.round(performance.now() - t0), sun, LD, U, T0: TOMBS[0], K: { ...KABA, ground: LD.groundY(KABA.x, KABA.z + KABA.pit.d / 2 + 2) }, tris: () => renderer.info.render.triangles };

  const K = {
    sunDay: new Color('#fff0d8'), moon: new Color('#8ea6d6'), skyDay: new Color('#b8cde4'), gDay: new Color('#c9bea8'), skyNight: new Color('#1f2c48'), gNight: new Color('#0c0b0a'),
    haze: new Color(), hazeDay: new Color('#d6dde3'), hazeNight: new Color('#141b2a'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC, heading: (342 + MathUtils.radToDeg(Math.atan2(CAM.look.x - CAM.pos.x, CAM.pos.z - CAM.look.z)) + 360) % 360, exact: 'sun' },   // (the view looks north at the cliff: the sun at its true place behind the eye)
    flock: { yMin: 50, yMax: 85, zMin: 10, zMax: 80 },
    // walk the whole site, climb the bank and the hill, go down to the tower, into the tombs; fly to 150 m
    explore: {
      bounds: [[-285, -100], [-285, 205], [262, 205], [262, -150], [120, -230], [-285, -230]], cell: 0.14, levelId: 'g', levels: IN.levels,
      ground: () => { walking = true; while (rest()); IN.all(); return FLOOR; }, solids: () => SOLID, fly: { maxY: 150, up: 14 }, debug: /[?&]debug=1/.test(location.search),
    },
    update(t, dt, camera) {
      if (++frames > 4 && !rest()) IN.step();
      const nr = walking ? 0.12 : 0.5; if (camera.near !== nr) { camera.near = nr; camera.updateProjectionMatrix(); }
      GR.uniforms.uTime.value = t; PP.update(t, dt, camera); if (PR) PR.update(t);
      if (window.__nr) window.__nr.camera = camera;
      // a phone: the tall frame closes on Artaxerxes I and Darius I with the reliefs below them (Shapur I's triumph,
      // the jousts), stepping 20 m in and 28 m to the right, the heading kept so the sun stays in frame
      if (camera.aspect < 1) { camera.position.x += 28; camera.position.z -= 20; camera.lookAt(camera.position.x - 12, 25, 0); }
    },
    applyColors(col, night, sky) {
      light.follow(sky, night); U.uNight.value = night; IN.dim.value.set(1, 1, 1).multiplyScalar(0.85 * (1 - night)).add(DUSK.clone().multiplyScalar(night));
      K.haze.copy(col.sky3).lerp(K.hazeDay, 0.45 * (1 - night)).lerp(K.hazeNight, night);
      const fogK = MathUtils.lerp(0.0011, 0.0008, night);
      scene.fog.color.copy(K.haze); scene.fog.density = fogK;
      K.sunCol.copy(K.sunDay).lerp(K.moon, night);
      HZ.uHaze.value.copy(K.haze).multiplyScalar(MathUtils.lerp(0.92, 0.5, night)); HZ.uHk.value = MathUtils.lerp(0.00011, 0.00016, night); PP.applyColors(col, night);
      const { hemi, back, key } = lights;
      sun.color.copy(K.sunCol); sun.intensity = MathUtils.lerp(3.6, today ? 0.6 : 1.5, night) * light.k;   // 400 BC: moonlight only, a little more of it
      hemi.color.copy(K.skyDay).lerp(K.skyNight, night); hemi.groundColor.copy(K.gDay).lerp(K.gNight, night);
      hemi.intensity = MathUtils.lerp(1.35, today ? 0.6 : 1.3, night) * light.open;
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'naqsh-e-rostam', eras: ['today', 'complete'], shared: [], label: { province: 'فارس', city: 'مرودشت', place: 'نقش رستم' }, build,
  sky: { date: '2027-11-01', time: '13:30' },   // it opens on the hour it was composed for: the sun in the south-south-west, 39 degrees up
  sitemap: () => import('./naqsh-e-rostam/sitemap.js') };
