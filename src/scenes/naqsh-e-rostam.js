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
import { tombs } from './naqsh-e-rostam/tomb.js';
import { reliefs } from './naqsh-e-rostam/reliefs.js';
import { kaba, pit } from './naqsh-e-rostam/kaba.js';
import { makeLights, lightUniforms, patchNight } from './naqsh-e-rostam/light.js';
import { grass, shrubs, rubble, farTrees } from './naqsh-e-rostam/plants.js';
import { crowd } from './naqsh-e-rostam/crowd.js';
import { fittings } from './naqsh-e-rostam/fittings.js';
import { precinct } from './naqsh-e-rostam/precinct.js';
import { CAM as C0, KABA, TOMBS } from './naqsh-e-rostam/site.js';

// complete: the same spot, the eye 0.8 m higher, so the precinct wall in front does not cut the tower
const camFor = (today) => ({ pos: new Vector3(C0.x, C0.y + (today ? 0 : 0.8), C0.z), look: new Vector3(C0.lookX, C0.lookY, C0.lookZ), fov: C0.fov });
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
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15))), 0.04);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nA = (texture2D(normalMap, tp.zy).xyz * bw.x + texture2D(normalMap, tp.xz).xyz * bw.y + texture2D(normalMap, tp.xy).xyz * bw.z) * 2.0 - 1.0;
        vec3 nB = (texture2D(normalMap, tq.zy + 0.37).xyz * bw.x + texture2D(normalMap, tq.xz + 0.37).xyz * bw.y + texture2D(normalMap, tq.xy + 0.37).xyz * bw.z) * 2.0 - 1.0;
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 tgt = normalize(cross(abs(nWd.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), nWd)), btg = cross(nWd, tgt);
        vec3 pert = normalize(nWd + (tgt * (nA.x * 0.7 + nB.x * 1.2) + btg * (nA.y * 0.7 + nB.y * 1.2)) * 0.6);
        normal = normalize((viewMatrix * vec4(pert, 0.0)).xyz);`);
  };
  // the night floods baked per vertex (lights and rock never move): the per-pixel loop over the whole face was the
  // night frame's main cost
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); sh.uniforms.uNight = U.uNight;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 nightL; varying vec3 vNL;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNL = nightL;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight; varying vec3 vNL;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * vNL * uNight;`);
  };
  m.customProgramCacheKey = () => 'nr-rock-baked';
  return m;
}
// the same light as light.js's shader nightLight(), per vertex, with the foot darkened as before
function bakeNight(g, L, mw = null, foot = true) {
  const P = g.attributes.position, N = g.attributes.normal, out = new Float32Array(P.count * 3), v = new Vector3(), w = new Vector3(), nm = mw ? new Matrix3().getNormalMatrix(mw) : null;
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i); w.fromBufferAttribute(N, i); if (mw) { v.applyMatrix4(mw); w.applyMatrix3(nm).normalize(); }
    const px = v.x, py = v.y, pz = v.z, nx = w.x, ny = w.y, nz = w.z;
    let r = 0, gg = 0, b = 0;
    for (const l of L) {
      if (px < l.bmin.x || py < l.bmin.y || pz < l.bmin.z || px > l.bmax.x || py > l.bmax.y || pz > l.bmax.z) continue;
      const dx = l.p.x - px, dy = l.p.y - py, dz = l.p.z - pz, dist = Math.hypot(dx, dy, dz), lx = dx / dist, ly = dy / dist, lz = dz / dist;
      const att = 1 / (1 + dist * dist / (l.range * l.range) * 6) * sm(l.range, l.range * 0.6, dist);
      const cone = sm(l.cout, l.cin, -(lx * l.d.x + ly * l.d.y + lz * l.d.z));
      const e = Math.min(px - l.bmin.x, py - l.bmin.y, pz - l.bmin.z, l.bmax.x - px, l.bmax.y - py, l.bmax.z - pz), soft = sm(0, 1, Math.min(1, Math.max(0, e / l.soft)));
      const k = (Math.max(0, nx * lx + ny * ly + nz * lz) * 0.86 + 0.14) * att * cone * soft;   // the last share: light thrown back by the rock round it
      r += l.c.r * k; gg += l.c.g * k; b += l.c.b * k;
    }
    const f = foot ? 0.16 + 0.84 * sm(1.5, 10, py) : 1;
    out[i * 3] = r / (1 + 0.25 * r) * f; out[i * 3 + 1] = gg / (1 + 0.25 * gg) * f; out[i * 3 + 2] = b / (1 + 0.25 * b) * f;
  }
  g.setAttribute('nightL', new Float32BufferAttribute(out, 3));
}

function build(ctx) {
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

  const rock = rockDetail(512), dressed = dressedDetail(512), gravel = gravelDetail(512); mark('tex');
  const LD = makeGround(era), CL = buildCliff({ era }); mark('cliff');

  const rockM = rockMaterial(rock, U), rockMesh = (g) => { bakeNight(g, L); const m = new Mesh(g, rockM); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  CL.sheets.forEach(rockMesh); rockMesh(CL.collars); mark('bake');
  { const g = hillMesh(); g.setAttribute('nightL', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); const m = new Mesh(g, rockM); m.receiveShadow = true; scene.add(m); }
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
  mark('meshes');

  const TB = tombs(era, dressed, U, patch); scene.add(TB.group); mark('tombs');
  if (today) { const RL = reliefs(dressed, patch); scene.add(RL.group); } mark('reliefs');
  scene.add(kaba(era, LD.groundY, dressed, patch)); if (today) scene.add(pit(LD.groundY, patch)); mark('kaba');
  const GR = grass(LD.groundY); scene.add(GR.mesh);
  scene.add(rubble(LD.groundY, patch), shrubs(LD.groundY), farTrees(LD.groundY, patch));
  const PP = crowd(era, LD.groundY, CAM.pos, ctx.STILL); scene.add(PP.group);
  let PR = null;
  if (today) scene.add(fittings(LD.groundY, patch)); else { PR = precinct(LD.groundY, patch); scene.add(PR.group); }
  mark('life');

  // bake the night floods into every static lit mesh that asked for it
  if (today) { scene.updateMatrixWorld(true); scene.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material && o.material.userData && o.material.userData.bakeNight) { if (o.geometry.userData.baked) o.geometry = o.geometry.clone(); bakeNight(o.geometry, L, o.matrixWorld, o.material.userData.foot); o.geometry.userData.baked = true; } }); }
  mark('bake2');
  // sunlight with shadows, drawn once, fitted round the cliff and the plaza
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 20, 40);
  sun.position.copy(mid).addScaledVector(lightDir, 300); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -215; sc.right = 190; sc.top = 130; sc.bottom = -120; sc.near = 50; sc.far = 700;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06;
  scene.add(sun, sun.target);
  mark('rest');

  if (/[?&]debug=1/.test(location.search)) window.__nr = { scene, CAM, TM, buildMs: Math.round(performance.now() - t0), sun, LD, U, T0: TOMBS[0], K: { ...KABA, ground: LD.groundY(KABA.x, KABA.z + KABA.pit.d / 2 + 2) }, tris: () => renderer.info.render.triangles };

  const K = {
    sunDay: new Color('#fff0d8'), moon: new Color('#8ea6d6'), skyDay: new Color('#b8cde4'), gDay: new Color('#c9bea8'), skyNight: new Color('#1f2c48'), gNight: new Color('#0c0b0a'),
    haze: new Color(), hazeDay: new Color('#d6dde3'), hazeNight: new Color('#141b2a'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 50, yMax: 85, zMin: 10, zMax: 80 },
    update(t, dt, camera) {
      GR.uniforms.uTime.value = t; PP.update(t, dt, camera); if (PR) PR.update(t);
      if (window.__nr) window.__nr.camera = camera;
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
      HZ.uHaze.value.copy(K.haze).multiplyScalar(MathUtils.lerp(0.92, 0.5, night)); HZ.uHk.value = MathUtils.lerp(0.00011, 0.00016, night); PP.applyColors(col, night);
      const { hemi, back, key } = lights;
      sun.color.copy(K.sunCol); sun.intensity = MathUtils.lerp(3.6, today ? 0.6 : 1.5, night);   // 400 BC: moonlight only, a little more of it
      hemi.color.copy(K.skyDay).lerp(K.skyNight, night); hemi.groundColor.copy(K.gDay).lerp(K.gNight, night);
      hemi.intensity = MathUtils.lerp(1.35, today ? 0.6 : 1.3, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'naqsh-e-rostam', eras: ['today', 'complete'], label: { province: 'فارس', city: 'مرودشت', place: 'نقش رستم' }, build };
