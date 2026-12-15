// Taq-e Bostan (طاق بستان), Kermanshah: the classic view across the spring-fed pond to the two Sasanian iwans cut into
// the foot of the steep grey limestone cliff. The big iwan with its stepped merlons, tree-of-life pilasters, winged
// victories and the armoured horseman under the investiture inside; the small iwan to its right with the two kings;
// the open relief panel further right; the walk before them with its visitors, the two great plane trees on the left,
// the hill with pines on the right, the massif behind; the cliff, the arches and the trees doubled in the still water
// with its geese and a blue boat. By night warm floods light the iwans gold and orange, a cool wash greys the rock
// above, the relief panel is lit white and the lamps along the walk lie in the water as long streaks.
// Modules live in ./taq-e-bostan/.
import {
  Vector3, Color, Mesh, MeshStandardMaterial, Float32BufferAttribute, DirectionalLight, FogExp2, MathUtils, PCFShadowMap, PerspectiveCamera,
} from 'three';
import { land, SITE } from './taq-e-bostan/cliff.js';
import { rockDetail, noiseTexture } from './taq-e-bostan/tex.js';
import { iwans } from './taq-e-bostan/iwans.js';
import { pond } from './taq-e-bostan/water.js';
import { makeLights, addLamps, lightUniforms, patchNight } from './taq-e-bostan/light.js';
import { plants, stones, lamps, people, waterLife, hillTop } from './taq-e-bostan/park.js';
import { trees3d } from './taq-e-bostan/trees.js';

// standing on the near shore of the pond, a little right of the big iwan's axis
const CAM = { pos: new Vector3(5, 3.1, 84), look: new Vector3(5, 9.8, 0), fov: 44 };
// the sun (by night the moon) high on the right, over the hill where the cliff falls away
const SUN_NDC = [0.6, 0.87];

// the rock's fine detail, sampled in world space from three sides (triplanar), on top of its vertex colours
function rockMaterial(rock, U) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, map: rock.map, normalMap: rock.normalMap });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = (modelMatrix * vec4(position, 1.0)).xyz; vTN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;')
      .replace('#include <map_fragment>', `
        vec3 bw = pow(abs(vTN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 tp = vTP * 0.25, tq = vTP * 0.043;
        vec3 dA = texture2D(map, tp.zy).rgb * bw.x + texture2D(map, tp.xz).rgb * bw.y + texture2D(map, tp.xy).rgb * bw.z;
        vec3 dB = texture2D(map, tq.zy + 0.37).rgb * bw.x + texture2D(map, tq.xz + 0.37).rgb * bw.y + texture2D(map, tq.xy + 0.37).rgb * bw.z;
        diffuseColor.rgb *= dA * 1.25 * (0.55 + 0.75 * dB);`)
      .replace('#include <normal_fragment_maps>', `
        vec3 nA = (texture2D(normalMap, tp.zy).xyz * bw.x + texture2D(normalMap, tp.xz).xyz * bw.y + texture2D(normalMap, tp.xy).xyz * bw.z) * 2.0 - 1.0;
        vec3 nB = (texture2D(normalMap, tq.zy + 0.37).xyz * bw.x + texture2D(normalMap, tq.xz + 0.37).xyz * bw.y + texture2D(normalMap, tq.xy + 0.37).xyz * bw.z) * 2.0 - 1.0;
        vec3 nWd = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
        vec3 tgt = normalize(cross(abs(nWd.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), nWd)), btg = cross(nWd, tgt);
        vec3 pert = normalize(nWd + (tgt * (nA.x * 0.7 + nB.x * 1.1) + btg * (nA.y * 0.7 + nB.y * 1.1)) * 0.55);
        normal = normalize((viewMatrix * vec4(pert, 0.0)).xyz);`);
  };
  return patchNight(m, U, { key: 'rock' });
}

function build(ctx) {
  const t0 = performance.now();
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0011);
  ctx.camera.near = 0.3; ctx.camera.far = 3000; ctx.camera.updateProjectionMatrix();

  const sunDir = (() => {
    const c = new PerspectiveCamera(CAM.fov, 1.6, 0.1, 100); c.position.copy(CAM.pos); c.lookAt(CAM.look); c.updateMatrixWorld();
    return new Vector3(SUN_NDC[0], SUN_NDC[1], 0.5).unproject(c).sub(c.position).normalize();
  })();
  // the light: from the right and high, a little in front of the cliff, raking its facets and the carved fronts
  const lightDir = new Vector3(0.62, 0.6, 0.5).normalize();

  const L = makeLights();
  const LAMPS = { list: null };
  const rock = rockDetail(512), noise = noiseTexture(256);
  const TM = {}; let tl = performance.now(); const mark = (k) => { const n = performance.now(); TM[k] = Math.round(n - tl); tl = n; };
  mark('tex');

  const LD = land(); mark('land');
  const lampSet = lamps(LD.groundY);
  addLamps(L, lampSet.list); LAMPS.list = lampSet.list;
  const U = lightUniforms(L);
  const patch = (m, key) => patchNight(m, U, { key: key || m.uuid });

  const rockM = rockMaterial(rock, U);
  const cliff = new Mesh(LD.cliff, rockM); cliff.castShadow = cliff.receiveShadow = true; scene.add(cliff);
  const cliffLo = new Mesh(LD.cliffLo, rockM); cliffLo.receiveShadow = true; cliffLo.visible = false; scene.add(cliffLo);
  const groundMat = patch(new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, map: rock.map, normalMap: rock.normalMap }), 'ground');
  // the ground's uv: metres / 3 in plan
  { const p = LD.ground.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 3; uv[i * 2 + 1] = p.getZ(i) / 3; } LD.ground.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const ground = new Mesh(LD.ground, groundMat); ground.receiveShadow = true; scene.add(ground);
  const massifMat = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false, map: rock.map });
  { const p = LD.massif.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 60; uv[i * 2 + 1] = p.getY(i) / 45; } LD.massif.setAttribute('uv', new Float32BufferAttribute(uv, 2)); }
  const massif = new Mesh(LD.massif, massifMat); massif.renderOrder = -1; scene.add(massif);
  mark('meshes');

  const IW = iwans(rock, patch); scene.add(IW.group); mark('iwans');

  const T3 = trees3d();
  patchNight(T3.leafMat, U, { key: 'leaf', gain: 0.8 }); patchNight(T3.woodMat, U, { key: 'wood' });
  T3.plant(scene, plants(L, LD.groundY, LD.surf), lightDir);
  mark('trees');

  scene.add(stones(LD.pondD, LD.groundY, patch));
  scene.add(lampSet.group);
  scene.add(people(patch));
  scene.add(hillTop(LD.groundY, patch));
  const WL = waterLife(patch, SITE.pond.water); scene.add(WL.group);
  const bankU = { uTime: { value: 0 } };
  mark('park');

  // the mirror: keep the stars and the sun's glare sprites out of it
  const skip = [];
  scene.traverse((o) => { if (o.isPoints && o.geometry.attributes.position.count > 5000) skip.push(o); });
  const water = pond(renderer, noise, sunDir, { ...SITE.pond, y: SITE.pond.water }, (sc) => {
    if (!skip.sprites) skip.sprites = sc.children.filter((o) => o.isSprite);
    return skip.concat(skip.sprites);
  }, [[cliff], [cliffLo]]);
  scene.add(water.mesh);

  // sunlight with shadows, drawn once, fitted round the cliff and the park
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  const mid = new Vector3(0, 40, -10);
  sun.position.copy(mid).addScaledVector(lightDir, 300); sun.target.position.copy(mid);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -150; sc.right = 150; sc.top = 120; sc.bottom = -110; sc.near = 50; sc.far = 650;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.08;
  scene.add(sun, sun.target);
  mark('rest');

  if (/[?&]debug=1/.test(location.search)) window.__taq = { water, CAM, TM, buildMs: Math.round(performance.now() - t0), sun, LD, IW, U, tris: () => renderer.info.render.triangles };

  const C = {
    sunDay: new Color('#fff1de'), moon: new Color('#8ea6d6'), skyDay: new Color('#b9cfe6'), gDay: new Color('#8f8676'), skyNight: new Color('#22304c'), gNight: new Color('#0b0c10'),
    haze: new Color(), hazeDay: new Color('#cdd6de'), hazeNight: new Color('#18202e'), sunCol: new Color(),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 40, yMax: 80, zMin: -60, zMax: 10 },
    update(t, dt, camera) {
      water.update(t); T3.uniforms.uTime.value = t; bankU.uTime.value = t; WL.update(t);
      // a phone: step 24 m nearer along the shore so the arches are not lost in the tall frame
      if (camera.aspect < 1) { camera.position.z -= 12; camera.position.x += 2; camera.rotateX(-0.02); }
    },
    applyColors(col, night) {
      U.uNight.value = night;
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.4 * (1 - night)).lerp(C.hazeNight, night);
      const fogK = MathUtils.lerp(0.0011, 0.0009, night);
      scene.fog.color.copy(C.haze); scene.fog.density = fogK;
      C.sunCol.copy(C.sunDay).lerp(C.moon, night);
      water.colors(night, C.haze, fogK, C.sunCol);
      lampSet.setNight(MathUtils.smoothstep(night, 0.3, 1));
      massifMat.color.setRGB(0.78, 0.74, 0.7).lerp(new Color(0.22, 0.25, 0.36), night);
      massifMat.emissive.copy(C.haze).multiplyScalar(0.16 * (1 - night));
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunCol); sun.intensity = MathUtils.lerp(4.0, 0.9, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.3, 0.75, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

export default { id: 'taq-e-bostan', label: { province: 'کرمانشاه', city: 'کرمانشاه', place: 'طاق بستان' }, build };
