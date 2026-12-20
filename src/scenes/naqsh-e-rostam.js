// Naqsh-e Rostam (نقش رستم), Marvdasht, Fars: the classic view from the low mound across the plaza to the pale
// limestone cliff of Hosein Kuh. Left to right the cross-shaped rock tombs of Darius II, Artaxerxes I and Darius I,
// with Xerxes' tomb round the east corner where the face turns back; the Sasanian reliefs cut at the cliff's foot;
// the square stone tower, Ka'ba-ye Zartosht, in its pit 46 m out opposite Darius II's tomb. By night warm floods
// out in the plaza wash the face amber, the foot left in shadow.
// Two states: 'today' (as it stands) and 'complete' (400 BC, under Artaxerxes II: the four tombs fresh-cut with their
// doors, traces of paint, the tower whole with its stair on the Achaemenid ground, the mud-brick precinct wall with
// towers, no Sasanian reliefs yet; by night only fire). Modules live in ./naqsh-e-rostam/.
import {
  Vector3, Color, Mesh, MeshStandardMaterial, Float32BufferAttribute, DirectionalLight, FogExp2, MathUtils, PCFShadowMap,
} from 'three';
import { land, groundGeo, farRanges } from './naqsh-e-rostam/cliff.js';
import { rockDetail, dressedDetail, gravelDetail } from './naqsh-e-rostam/tex.js';
import { tombs } from './naqsh-e-rostam/tomb.js';
import { reliefs } from './naqsh-e-rostam/reliefs.js';
import { kaba, pit } from './naqsh-e-rostam/kaba.js';
import { makeLights, lightUniforms, patchNight } from './naqsh-e-rostam/light.js';
import { grass, rubble, farTrees, people, fittings, precinct } from './naqsh-e-rostam/life.js';
import { CAM as C0 } from './naqsh-e-rostam/site.js';

// complete: the same spot, the eye 2.2 m higher, so the precinct wall in front does not hide the tower
const camFor = (today) => ({ pos: new Vector3(C0.x, C0.y + (today ? 0 : 2.2), C0.z), look: new Vector3(C0.lookX, C0.lookY, C0.lookZ), fov: C0.fov });
// the sun (by night the moon) high on the left, over the cliff's lower west end
const SUN_NDC = [-0.66, 0.74];

// the rock's fine detail in world space from three sides (triplanar) on top of its vertex colours
function rockMaterial(rock, U) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, map: rock.map, normalMap: rock.normalMap });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = (modelMatrix * vec4(position, 1.0)).xyz; vTN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(vTN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 tp = vTP * 0.26, tq = vTP * 0.047;
        vec3 dA = texture2D(map, tp.zy).rgb * bw.x + texture2D(map, tp.xz).rgb * bw.y + texture2D(map, tp.xy).rgb * bw.z;
        vec3 dB = texture2D(map, tq.zy + 0.37).rgb * bw.x + texture2D(map, tq.xz + 0.37).rgb * bw.y + texture2D(map, tq.xy + 0.37).rgb * bw.z;
        diffuseColor.rgb *= dA * 2.25 * (0.62 + 0.6 * dB);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.18);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nA = (texture2D(normalMap, tp.zy).xyz * bw.x + texture2D(normalMap, tp.xz).xyz * bw.y + texture2D(normalMap, tp.xy).xyz * bw.z) * 2.0 - 1.0;
        vec3 nB = (texture2D(normalMap, tq.zy + 0.37).xyz * bw.x + texture2D(normalMap, tq.xz + 0.37).xyz * bw.y + texture2D(normalMap, tq.xy + 0.37).xyz * bw.z) * 2.0 - 1.0;
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 tgt = normalize(cross(abs(nWd.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), nWd)), btg = cross(nWd, tgt);
        vec3 pert = normalize(nWd + (tgt * (nA.x * 0.7 + nB.x * 1.2) + btg * (nA.y * 0.7 + nB.y * 1.2)) * 0.6);
        normal = normalize((viewMatrix * vec4(pert, 0.0)).xyz);`);
  };
  return patchNight(m, U, { key: 'rock', foot: true });
}

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  const era = ctx.era || 'today', today = era === 'today', CAM = camFor(today);
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0011);
  ctx.camera.near = 0.5; ctx.camera.far = 9000; ctx.camera.updateProjectionMatrix();
  const TM = {}; let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };

  // the light: from the upper left and in front, raking across the cliff so the carving reads (the sun stands left)
  const lightDir = new Vector3(-0.62, 0.62, 0.48).normalize();
  const L = makeLights(era), U = lightUniforms(L);
  const patch = (m, key) => patchNight(m, U, { key: key || m.uuid });

  const rock = rockDetail(512), dressed = dressedDetail(512), gravel = gravelDetail(512); mark('tex');
  const LD = land(era); mark('land');

  const rockM = rockMaterial(rock, U);
  const cliff = new Mesh(LD.cliff, rockM); cliff.castShadow = cliff.receiveShadow = true; scene.add(cliff);
  const gg = groundGeo(LD);
  { const p = gg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 5; uv[i * 2 + 1] = p.getZ(i) / 5; } gg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const groundM = new MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, map: gravel.map, normalMap: gravel.normalMap });
  groundM.normalScale.set(0.45, 0.45);
  // the gravel at two scales, so its 5 m tile does not repeat across the plaza
  groundM.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
      vec4 gA = texture2D(map, vMapUv), gB = texture2D(map, vMapUv * 0.27 + vec2(0.31, 0.57));
      diffuseColor.rgb *= mix(vec3(1.0), (gA.rgb * 0.5 + gB.rgb * 0.5) * 1.45, 0.55);`);
  };
  patch(groundM, 'ground');
  const ground = new Mesh(gg, groundM); ground.receiveShadow = true; scene.add(ground);
  const rangesM = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false });
  const ranges = new Mesh(farRanges(), rangesM); ranges.renderOrder = -1; scene.add(ranges);
  mark('meshes');

  const TB = tombs(era, dressed, U, patch); scene.add(TB.group); mark('tombs');
  if (today) { const RL = reliefs(dressed, patch); scene.add(RL.group); } mark('reliefs');
  scene.add(kaba(era, LD.groundY, dressed, patch)); if (today) scene.add(pit(LD.groundY, patch)); mark('kaba');
  const GR = grass(LD.groundY, LD.natural, U, patch); scene.add(GR.mesh);
  scene.add(rubble(LD.groundY, patch));
  scene.add(farTrees(LD.groundY, LD.ridge, LD.natural, patch));
  scene.add(people(era, LD.groundY, patch));
  let PR = null;
  if (today) scene.add(fittings(LD.groundY, patch)); else { PR = precinct(LD.groundY, patch); scene.add(PR.group); }
  mark('life');

  // sunlight with shadows, drawn once, fitted round the cliff and the plaza
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 20, 40);
  sun.position.copy(mid).addScaledVector(lightDir, 300); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -170; sc.right = 170; sc.top = 120; sc.bottom = -120; sc.near = 50; sc.far = 700;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);
  mark('rest');

  if (/[?&]debug=1/.test(location.search)) window.__nr = { scene, CAM, TM, buildMs: Math.round(performance.now() - t0), sun, LD, U, tris: () => renderer.info.render.triangles };

  const K = {
    sunDay: new Color('#fff0d8'), moon: new Color('#8ea6d6'), skyDay: new Color('#b8cde4'), gDay: new Color('#c9bea8'), skyNight: new Color('#1f2c48'), gNight: new Color('#0c0b0a'),
    haze: new Color(), hazeDay: new Color('#d6dde3'), hazeNight: new Color('#141b2a'), sunCol: new Color(), rangeDay: new Color(0.72, 0.72, 0.76), rangeNight: new Color(0.16, 0.19, 0.28),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 50, yMax: 85, zMin: 10, zMax: 80 },
    update(t, dt, camera) {
      GR.uniforms.uTime.value = t; if (PR) PR.update(t);
      // a phone: the tall frame closes on Artaxerxes I and Darius I with the reliefs below them (Shapur I's triumph,
      // the jousts), stepping 20 m in and 28 m to the right, the heading kept so the sun stays in frame
      if (camera.aspect < 1) { camera.position.x += 28; camera.position.z -= 20; camera.lookAt(camera.position.x - 12, 25, 0); }
    },
    applyColors(col, night) {
      U.uNight.value = night;
      K.haze.copy(col.sky3).lerp(K.hazeDay, 0.45 * (1 - night)).lerp(K.hazeNight, night);
      const fogK = MathUtils.lerp(0.0011, 0.0008, night);
      scene.fog.color.copy(K.haze); scene.fog.density = fogK;
      K.sunCol.copy(K.sunDay).lerp(K.moon, night);
      rangesM.color.copy(K.rangeDay).lerp(K.rangeNight, night); rangesM.emissive.copy(K.haze).multiplyScalar(0.62 * (1 - night) + 0.1 * night);
      const { hemi, back, key } = lights;
      sun.color.copy(K.sunCol); sun.intensity = MathUtils.lerp(3.6, today ? 0.55 : 0.9, night);   // 400 BC: moonlight only, a little more of it
      hemi.color.copy(K.skyDay).lerp(K.skyNight, night); hemi.groundColor.copy(K.gDay).lerp(K.gNight, night);
      hemi.intensity = MathUtils.lerp(1.35, today ? 0.5 : 0.85, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'naqsh-e-rostam', eras: ['today', 'complete'], label: { province: 'فارس', city: 'مرودشت', place: 'نقش رستم' }, build };
