// The Dome of Soltaniyeh (the mausoleum of Oljeitu, 1302-1312), Zanjan: the classic view from the plain, about 140 m
// off over a low wall of dressed stone and a bank of tall dry grass, the building almost square on, its foot hidden
// in the grass (it stands in the excavated site, lower than the plain): the buff brick gallery storey with its pointed
// arches, the eroded muqarnas cornice, the stumps of the eight minarets and the great pointed turquoise dome ringed by
// restoration scaffolding. The flat plain, the low town's houses and tree groups, low mountains far off. Sun high on
// the left and a little behind us, lighting the front and left faces. By night the gallery glows bright warm yellow
// from inside its arches, lamps at the foot throw pools of light up the lower walls, the piers and cornice stay dark
// and the dome is a dim, cold, unevenly lit blue.
// Modules live in ./soltaniyeh/.
import { Vector3, Color, Group, Mesh, DirectionalLight, FogExp2, MathUtils, PCFSoftShadowMap, MeshStandardMaterial, DoubleSide } from 'three';
import { brickTextures, tileTextures, noiseTexture, BRICK_M, TILE_M } from './soltaniyeh/tex.js';
import { buildingGeometry, domeGeometry, finialGeometry, minaretGeometry, scaffolding, worldUV, DOME, HG, HC, HM, HR, A, AG, GT, SINK } from './soltaniyeh/building.js';
import { ground, grass, flowers, stoneWall, village, treeList, mountains, WALL_D } from './soltaniyeh/land.js';
import { trees3d } from './soltaniyeh/trees.js';

const ROT = -6 * Math.PI / 180;                  // the building's turn: face 0 looks back toward us, a little to the left
const CAM = { pos: new Vector3(0, 1.6, 140), look: new Vector3(0, 16.2, 0), fov: 23 };
const SUN_NDC = [-0.86, 0.8];
const LIGHT_DIR = new Vector3(-0.62, 0.64, 0.46).normalize();

// shared GLSL: the building-local position and normal (the meshes sit unmoved in the building's group)
const VARY_V = `varying vec3 vLp; varying vec3 vLn;`;
const VARY_SET = `{ vec4 lp4 = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    lp4 = instanceMatrix * lp4;
  #endif
  vLp = lp4.xyz; vLn = objectNormal; }`;
const F = (v) => v.toFixed(2);
const COMMON = `uniform float uLamp; uniform float uNight; uniform vec3 uLampCol; uniform sampler2D uNoise; varying vec3 vLp; varying vec3 vLn;
  float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // which face of the octagon, and where along it / how far out
  vec3 faceCoords(vec3 P) {
    float k = floor(atan(P.x, P.z) / 0.785398 + 0.5);
    float fa = k * 0.785398; vec2 fn = vec2(sin(fa), cos(fa));
    return vec3(k, dot(P.xz, vec2(fn.y, -fn.x)), dot(P.xz, fn));
  }
  // night: lamps on the ground at the foot of each face throw pools of warm light up the lower storey; the gallery's
  // own lamps light the arch reveals from inside; piers and cornice stay nearly dark
  float pools(vec3 P, vec3 N) {
    vec3 fc = faceCoords(P);
    float facing = 0.25 + 0.75 * clamp(dot(N.xz, vec2(sin(fc.x * 0.785398), cos(fc.x * 0.785398))), 0.0, 1.0);
    float s = 0.0;
    for (int i = 0; i < 3; i++) {
      float lx = (float(i) - 1.0) * 5.0 + (hsh(vec2(fc.x, float(i))) - 0.5) * 1.2;
      float pw = 0.55 + 0.7 * hsh(vec2(fc.x + 7.0, float(i))) - (i == 1 ? 0.0 : 0.15);
      float sg = 0.8 + 0.23 * max(P.y, 0.0);
      float d = fc.y - lx;
      s += pw * exp(-d * d / (2.0 * sg * sg)) * (0.45 + 0.55 * smoothstep(-0.5, 2.5, P.y)) * exp(-max(P.y, 0.0) / 7.5);
    }
    float low = s * facing * (1.0 - smoothstep(${F(HG - 1.2)}, ${F(HG + 0.2)}, P.y));
    float reveal = step(${F(AG - GT - 0.05)}, fc.z) * step(fc.z, ${F(AG - 0.04)}) * step(${F(HG)}, P.y) * step(P.y, ${F(HC)});
    float faint = 0.05 * smoothstep(${F(HG - 2.0)}, ${F(HG)}, P.y) * exp(-(P.y - ${F(HG)}) / 5.0);
    return low + reveal * 1.6 + faint;
  }`;

function masonry(tex, U, { inner = false, tint = 1, minaret = false } = {}) {
  const m = new MeshStandardMaterial({ map: tex.brick.map, normalMap: tex.brick.normalMap, roughness: 0.92, metalness: 0, color: new Color(tint, tint, tint), side: inner ? DoubleSide : 0 });
  m.normalScale.set(1.2, 1.2);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VARY_V + (minaret ? '\nattribute float aTile; varying float vTile;' : ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + VARY_SET + (minaret ? '\nvTile = aTile;' : ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + (minaret ? '\nvarying float vTile;' : '') + '\nfloat gRough = 0.92;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec2 mu = vMapUv * ${F(BRICK_M)};                                     // metres along the wall and up
          float ang = atan(vLp.x, vLp.z);
          vec4 nb = texture2D(uNoise, vec2(ang * 4.0, vLp.y / 30.0));
          vec4 nf = texture2D(uNoise, mu / 9.0);
          vec4 nm = texture2D(uNoise, mu / 23.0 + 0.37);
          // rain streaks run down from the cornice, the sills and the ledge
          float streak = smoothstep(0.52, 0.8, texture2D(uNoise, vec2(mu.x / 1.7, vLp.y / 70.0)).g);
          float below = smoothstep(${F(HC - 6)}, ${F(HC)}, vLp.y) * (1.0 - smoothstep(${F(HM)}, ${F(HM + 0.4)}, vLp.y)) + smoothstep(${F(HG - 7)}, ${F(HG - 1)}, vLp.y) * (1.0 - smoothstep(${F(HG - 0.4)}, ${F(HG)}, vLp.y));
          float k = 0.9 + 0.18 * nb.r + 0.08 * (nf.b - 0.5);
          k *= 1.0 - 0.2 * streak * below;
          // patches of repair: newer, pinker, more even brick with blocky (brick-sized) edges
          vec2 bq = floor(mu / vec2(0.23, 0.065)) * vec2(0.23, 0.065);
          float rep = step(0.64, texture2D(uNoise, bq / 7.0 + 0.11).r * 0.75 + texture2D(uNoise, bq / 1.9).a * 0.25);
          vec3 c = diffuseColor.rgb * k * vec3(1.04, 0.98, 0.86);
          c = mix(c, c * vec3(1.06, 0.93, 0.86) * 0.98, rep * 0.75);
          // erosion: the skin of brick gone, rounded, a mud-coloured crust, worst near the cornice and the corners
          float er = smoothstep(0.6, 0.74, nm.g * 0.7 + nf.r * 0.3 + 0.12 * smoothstep(${F(HC - 3)}, ${F(HR)}, vLp.y));
          c = mix(c, vec3(0.56, 0.46, 0.36) * (0.85 + 0.3 * nf.a), er * 0.65);
          gRough = mix(0.9, 1.0, er);
          // putlog holes: small square sockets in rows, not every one open
          vec2 pc = vec2(1.32, 1.12), id = floor(mu / pc), f = fract(mu / pc) - vec2(0.5, 0.5);
          float ph = step(hsh(id), 0.3) * step(max(abs(f.x * pc.x), abs(f.y * pc.y)), 0.06);
          c *= 1.0 - 0.75 * ph;
          // damp and salt near the ground
          float damp = 1.0 - smoothstep(0.0, 1.6 + nf.g * 1.5, vLp.y);
          c *= mix(vec3(1.0), vec3(0.78, 0.74, 0.7), damp * 0.7);
          ${inner ? `// the vaulted corridor: darker the deeper and higher in, a warm reflected glow off the floor
          c *= 0.72;` : ''}
          ${minaret ? `{ // surviving glaze: turquoise and cobalt bands winding round the shaft, in patches
            float pat = step(0.5, fract((mu.x * 0.7 + mu.y) * 1.4));
            vec3 g = mix(vec3(0.09, 0.42, 0.48), vec3(0.04, 0.12, 0.38), pat);
            float tp = smoothstep(0.6, 0.66, texture2D(uNoise, mu / 3.0 + 0.6).b * 0.8 + vTile * 0.3);
            c = mix(c, g * (0.85 + 0.3 * nf.a), tp);
            gRough = mix(gRough, 0.4, tp);
          }` : ''}
          diffuseColor.rgb = c;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gRough;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        ${inner
          ? `{ // the gallery's own lamps: bright warm yellow inside, brightest on the vault and the back wall
             float g = 0.8 + 0.6 * smoothstep(${F(HG)}, ${F(HG + 5)}, vLp.y);
             reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.74, 0.12) * uLamp * 3.4 * g; }`
          : `reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * uLamp * 2.6 * pools(vLp, normalize(vLn));`}`);
  };
  m.customProgramCacheKey = () => 'solt-mas-' + inner + minaret;
  return m;
}

function tiles(tex, U, dark = false) {
  const m = new MeshStandardMaterial({ map: tex.tile.map, normalMap: tex.tile.normalMap, roughness: 0.4, metalness: 0, color: dark ? new Color(0.42, 0.5, 0.72) : new Color(0.95, 1, 1) });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VARY_V).replace('#include <project_vertex>', '#include <project_vertex>\n' + VARY_SET);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { // losses down to the brick and plaster bed, bigger than the texture's own
          vec2 mu = vMapUv * ${F(TILE_M)};
          float l = smoothstep(0.6, 0.66, texture2D(uNoise, mu / 3.1 + vLp.y * 0.05).g * 0.7 + texture2D(uNoise, mu / 0.9).a * 0.3);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.52, 0.41), l);
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol * uLamp * 2.0 * pools(vLp, normalize(vLn));`);
  };
  m.customProgramCacheKey = () => 'solt-tile' + dark;
  return m;
}

// the dome's glaze: small pale turquoise tiles in courses, every tile its own shade, horizontal bands of lighter worn
// and darker glaze, patches where tiles are lost; at its foot a band of lattice tile and above it a row of pointed,
// lobed medallions (lattice-filled, outlined in white and cobalt)
function domeMaterial(U) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0 });
  const y0 = DOME.y0, y1 = DOME.y1;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VARY_V + '\nvarying vec2 vDUv;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + VARY_SET + '\nvDUv = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      ${COMMON}
      varying vec2 vDUv; float vRough = 0.3;
      // a pointed arch of half-width 1 springing at y = 0 (apex near 1.45), with two cusps on each side
      float archIn(vec2 p) {
        float e = 0.5, R = 1.0 + e; vec2 q = vec2(abs(p.x), p.y);
        float lobe = 0.09 * max(0.0, sin(clamp(q.y / 1.4, 0.0, 1.0) * 9.42));
        return q.y < 0.0 ? step(q.x, 1.0) : step(length(q - vec2(-e, 0.0)), R - lobe);
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          float y = vLp.y, u = vDUv.x;
          float course = floor((y - ${F(y1)}) / 0.2), col = floor(u * 420.0 + hsh(vec2(course, 3.0)) * 0.5);
          float h = hsh(vec2(col, course));
          vec4 nb = texture2D(uNoise, vec2(u * 0.7, y / 2.4));               // the glaze varies course by course
          vec4 ns = texture2D(uNoise, vec2(u * 1.3, y / 18.0));
          vec3 turq = vec3(0.17, 0.58, 0.60), light = vec3(0.40, 0.72, 0.68), dark = vec3(0.08, 0.38, 0.46);
          vec3 c = mix(turq, dark, smoothstep(0.55, 0.85, nb.r) * 0.55);
          // lighter, worn courses: thin horizontal streaks that run part way round
          float worn = step(0.78, hsh(vec2(course, 9.0))) * smoothstep(0.35, 0.6, texture2D(uNoise, vec2(u * 2.0, course * 0.137)).g);
          c = mix(c, light, max(worn * 0.8, smoothstep(0.5, 0.8, nb.g) * 0.45));
          c *= 0.88 + 0.22 * h;
          vec2 f = vec2(fract(u * 420.0), fract((y - ${F(y1)}) / 0.2));
          float grout = max(smoothstep(0.08, 0.0, min(f.x, 1.0 - f.x)), smoothstep(0.1, 0.0, min(f.y, 1.0 - f.y)));
          c = mix(c, vec3(0.5, 0.52, 0.47), grout * 0.3);
          float loss = smoothstep(0.7, 0.75, texture2D(uNoise, vec2(u * 7.0 + 0.3, y / 4.0)).a * 0.7 + ns.r * 0.3);
          c = mix(c, vec3(0.5, 0.42, 0.33) * (0.8 + 0.4 * h), loss);
          float rough = mix(0.42, 0.95, loss);
          // the medallions: 16 round, from the band's top up 2.3 m
          float mh = 2.3;
          vec2 p = vec2((fract(u * 16.0) - 0.5) * 2.0 * 1.12, (y - ${F(y1)}) / mh * 1.45);
          float inA = archIn(p), inB = archIn(p * vec2(1.13, 1.1) + vec2(0.0, 0.08));
          float edge = inA - inB;
          vec3 lattice = mix(vec3(0.30, 0.60, 0.64), vec3(0.08, 0.24, 0.55), step(0.5, fract((p.x + p.y) * 3.2)) * step(0.5, fract((p.x - p.y) * 3.2)));
          vec3 cm = mix(c, lattice * (0.9 + 0.2 * h), inB);
          cm = mix(cm, vec3(0.06, 0.14, 0.44), edge);
          c = mix(c, cm * (1.0 - 0.25 * loss), step(${F(y1)}, y));
          // the lattice band at the foot (y0..y1), a cobalt stripe at its top and bottom
          vec2 q = vec2(u * 160.0, (y - ${F(y0)}) * 2.6);
          vec3 band = mix(vec3(0.12, 0.44, 0.52), vec3(0.06, 0.16, 0.45), step(0.5, fract(q.x + q.y)) * step(0.5, fract(q.x - q.y)));
          band = mix(band, vec3(0.06, 0.12, 0.40), step(${F(y1 - 0.18)}, y) + step(y, ${F(y0 + 0.18)}));
          band = mix(band, vec3(0.58, 0.48, 0.38), smoothstep(0.62, 0.66, ns.g * 0.8 + nb.a * 0.3));   // much of it gone
          c = mix(c, band * (0.9 + 0.2 * h), step(y, ${F(y1)}));
          diffuseColor.rgb = c;
          vRough = rough;
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = vRough;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { // by night: a dim, cold blue, lit unevenly from lamps on the roof, brightest in patches near the foot
          float t = clamp((vLp.y - ${F(y0)}) / ${F(DOME.top - y0)}, 0.0, 1.0);
          float pat = 0.35 + 0.9 * smoothstep(0.35, 0.75, texture2D(uNoise, vec2(atan(vLp.x, vLp.z) * 0.5, vLp.y / 30.0)).r);
          float f = pat * (1.1 - 0.85 * t) * (0.5 + 0.5 * max(dot(normalize(vLn).xz, normalize(vLp.xz + 1e-4)), 0.0));
          reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.35, 0.5, 1.0) * uLamp * 0.45 * f; }`);
  };
  m.customProgramCacheKey = () => 'solt-dome';
  return m;
}

function build(ctx) {
  const t0 = performance.now(), times = {}, T = (k, f) => { const a = performance.now(), r = f(); times[k] = Math.round(performance.now() - a); return r; };
  const { scene, renderer, lights } = ctx;
  scene.fog = new FogExp2(ctx.col.sky3.clone(), 0.0012);
  ctx.camera.far = 4000;

  const tex = T('tex', () => ({ brick: brickTextures(1024), tile: tileTextures(512), noise: noiseTexture(256) }));
  const U = { uLamp: { value: 0 }, uNight: { value: 0 }, uTime: { value: 0 }, uLampCol: { value: new Color(1.0, 0.66, 0.32) }, uNoise: { value: tex.noise } };

  // ---------------------------------------------------------------- the mausoleum, sunk in its excavated site
  const G = new Group(); G.rotation.y = ROT; G.position.y = -SINK; scene.add(G);
  const B = T('geo', () => buildingGeometry());
  for (const g of [B.brick, B.inner]) worldUV(g, 1 / BRICK_M);
  for (const g of [B.tile, B.tileDark]) worldUV(g, 1 / TILE_M);
  const brick = new Mesh(B.brick, masonry(tex, U)), inner = new Mesh(B.inner, masonry(tex, U, { inner: true }));
  const tile = new Mesh(B.tile, tiles(tex, U)), tileDark = new Mesh(B.tileDark, tiles(tex, U, true));
  const glowMat = new MeshStandardMaterial({ color: 0x2a241e, roughness: 0.9, emissive: 0x000000 });
  const glow = new Mesh(B.glow, glowMat);
  const minarets = new Mesh(T('minarets', () => minaretGeometry()), masonry(tex, U, { minaret: true, tint: 0.98 }));
  const dome = new Mesh(T('dome', () => domeGeometry()), domeMaterial(U));
  const finial = new Mesh(finialGeometry(), new MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.45, metalness: 0.8 }));
  const scaf = scaffolding();
  for (const m of [brick, inner, tile, tileDark, minarets, dome]) { m.castShadow = m.receiveShadow = true; }
  G.add(brick, inner, tile, tileDark, glow, minarets, dome, finial, scaf);

  // ---------------------------------------------------------------- the land
  const land = T('ground', () => ground(U, tex.noise, CAM.pos)); scene.add(land);
  scene.add(T('grass', () => grass(U, CAM.pos)), flowers(U, CAM.pos));
  scene.add(T('wall', () => stoneWall(CAM.pos, tex.noise)));
  const vil = T('village', () => village(U, CAM.pos)); scene.add(vil);
  const T3 = trees3d(); T('trees', () => T3.plant(scene, treeList(CAM.pos), LIGHT_DIR));
  const mtn = mountains(CAM.pos, 2600); scene.add(mtn.mesh);

  // ---------------------------------------------------------------- the sun, with shadows fitted round the building
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
  const sun = new DirectionalLight(0xffffff, 3);
  sun.position.copy(LIGHT_DIR).multiplyScalar(200).add(new Vector3(0, 14, 0)); sun.target.position.set(0, 14, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 120; sc.far = 290;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  if (/[?&]debug=1/.test(location.search)) { window.__solt = { G, sun, times, tris: () => renderer.info.render.triangles }; console.log('soltaniyeh start-up', Math.round(performance.now() - t0), 'ms', JSON.stringify(times)); }

  const C = {
    sunDay: new Color('#fff0da'), moon: new Color('#a9bce6'), skyDay: new Color('#c8d6e6'), gDay: new Color('#a08a66'), skyNight: new Color('#33476e'), gNight: new Color('#191613'),
    haze: new Color(), hazeDay: new Color('#e6dccb'), hazeNight: new Color('#18213a'), rock: new Color('#a59784'),
  };
  return {
    camera: CAM,
    sky: { ndc: SUN_NDC },
    flock: { yMin: 30, yMax: 52, zMin: 10, zMax: 80 },
    update(t, dt, camera) {
      U.uTime.value = t; T3.uniforms.uTime.value = t;
      // a tall phone screen: widen the view just enough to keep the whole octagon in frame
      if (camera && camera.aspect < 0.8) {
        const fov = Math.max(CAM.fov * 1.3, 2 * MathUtils.radToDeg(Math.atan(0.17 / camera.aspect)));
        if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
      }
    },
    applyColors(col, night) {
      U.uNight.value = night; U.uLamp.value = MathUtils.smoothstep(night, 0.35, 1.0);
      C.haze.copy(col.sky3).lerp(C.hazeDay, 0.5 * (1 - night)).lerp(C.hazeNight, night);
      scene.fog.color.copy(C.haze); scene.fog.density = MathUtils.lerp(0.0011, 0.0008, night);
      mtn.mat.color.copy(C.rock).lerp(C.haze, 0.6).lerp(new Color('#0b1120'), night * 0.85);
      glowMat.emissive.setRGB(1.0, 0.7, 0.32).multiplyScalar(U.uLamp.value * 1.6);
      const { hemi, back, key } = lights;
      sun.color.copy(C.sunDay).lerp(C.moon, night); sun.intensity = MathUtils.lerp(3.4, 0.7, night);
      hemi.color.copy(C.skyDay).lerp(C.skyNight, night); hemi.groundColor.copy(C.gDay).lerp(C.gNight, night);
      hemi.intensity = MathUtils.lerp(1.3, 0.55, night);
      back.intensity = 0; key.intensity = 0;
    },
  };
}

void A; void WALL_D;
export default { id: 'soltaniyeh', label: { province: 'زنجان', city: 'سلطانیه', place: 'گنبد سلطانیه' }, build };
