// The light and the stone of the Hall of a Hundred Columns, its court and the Unfinished Gate (part 5). The Tachara's stone (tachara-stone.js) is
// used as it is; what changes is its light: this module hands each of its materials another set of uniforms and other shapes
// of the shared functions (where the place is, its own sun shadow, the sky under its own roofs), so nothing is copied.
// Two lights, for the site's shadow box ends far west of here: HALL (the hall and its portico) and ROAD (the court, the gate, the Army Road);
// each draws a depth picture of its meshes from the sun once, and again when the sun or moon changes.
import { withRoomTorches } from './room-torches.js';
import { MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { lampU } from './stone.js';
import { TURN, toSite } from './frame.js';
import { taStone, TONE, taLight } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { HC, yF, FRAMES, KIND, COLS, G } from './hundred-plan.js';
import { cubeGLSL, setDoors, fromFrames, NO_DOORS } from './door-light.js';
import { cubeUniforms } from './hall-cube.js';
import { castersOf, addCaster } from './casters.js';

export const NLH = 10;   // lamps a light (the Tachara's shader loops over as many)
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
const COS = Math.cos(TURN).toFixed(6), SIN = Math.sin(TURN).toFixed(6), f = (x) => Number(x).toFixed(3);

export function makeLight(name, { centre, half, size, far = 420, sky, doors = NO_DOORS, cube = null, tone = null, nightSky = 0.3, torches = null }) {
  const u = {
    taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK,
    taLp: { value: Array.from({ length: NLH }, () => new Vector4(0, -999, 0, 0)) }, taLd: { value: Array.from({ length: NLH }, () => new Vector4(0, 1, 0, 0.5)) }, taLc: { value: new Color(1.0, 0.56, 0.25) },
  };
  const casters = new Set(), dir = new Vector3(), last = new Vector3(), bias = 0.05 / far;
  let RT = null, cam = null, count = -1, key = null, keyScene = null, dirty = false;
  const draw = (renderer, scene) => {
    if (keyScene !== scene) { keyScene = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); count = -1; }
    if (!key) return;
    dir.setFromMatrixPosition(key.matrixWorld).sub(new Vector3().setFromMatrixPosition(key.target.matrixWorld)).normalize();
    if (!dirty && count === casters.size && dir.dot(last) > 0.99998) return;
    const mine = castersOf(casters, scene);
    last.copy(dir); u.taSun.value.copy(dir); count = casters.size; dirty = false;
    if (!RT) {
      const depth = new DepthTexture(size, size, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
      RT = new WebGLRenderTarget(size, size, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-half, half, half, -half, 1, far);
    }
    const c = toSite(...centre); cam.position.copy(c).addScaledVector(dir, far / 2); cam.lookAt(c); cam.updateMatrixWorld();
    const mat = new MeshBasicMaterial({ side: DoubleSide }), sc = new Scene();
    for (const m of mine) { m.updateWorldMatrix(true, false); let q; if (m.isInstancedMesh) { q = m.clone(); q.geometry = m.userData.full || m.geometry; q.material = mat; q.count = m.count; q.onBeforeRender = () => {}; } else q = new Mesh(m.userData.full || m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
    const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(RT); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au;
    mat.dispose();
    u.taM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    u.taSh.value = RT.depthTexture; u.taOn.value = 1;
  };
  const GLSL = /* glsl */`
  uniform highp sampler2D taSh; uniform mat4 taM; uniform float taOn; uniform vec3 taSun; uniform float taNight; uniform vec4 taLp[${NLH}]; uniform vec4 taLd[${NLH}]; uniform vec3 taLc;
  vec3 taLoc(vec3 P) { return vec3(P.x * ${COS} - P.z * ${SIN} - ${f(HC.cx)}, P.y - ${f(yF)}, P.x * ${SIN} + P.z * ${COS} - ${f(HC.cz)}); }
  float taShadow(vec3 P, vec3 N) {
    if (taOn < 0.5) return 1.0;
    vec3 q = (taM * vec4(P + N * ${f(half / size * 3.4)}, 1.0)).xyz; if (min(q.x, q.y) < 0.002 || max(q.x, q.y) > 0.998) return 1.0;
    if (dot(N, taSun) < -0.05) return 1.0;
    float a = 0.0, t = ${(1 / size).toFixed(7)}; vec2 g = q.xy * ${size.toFixed(1)} - 1.0, f = fract(g), b = (floor(g) + 0.5) * t;
    for (int j = 0; j <= 2; j++) for (int i = 0; i <= 2; i++) {
      float wx = i == 0 ? 1.0 - f.x : (i == 2 ? f.x : 1.0), wy = j == 0 ? 1.0 - f.y : (j == 2 ? f.y : 1.0);
      a += wx * wy * step(q.z - ${bias.toFixed(7)}, texture2D(taSh, b + vec2(float(i), float(j)) * t).r); }
    return a / 4.0;
  }
  vec3 taLamps(vec3 P, vec3 N) {
    vec3 acc = vec3(0.0);
    for (int i = 0; i < ${NLH}; i++) {
      vec4 L = taLp[i]; if (L.w <= 0.0) continue;
      vec3 d = L.xyz - P; float r2 = max(dot(d, d), 0.4); vec3 l = d * inversesqrt(r2); float nl = max(dot(N, l), 0.0);
      if (taLd[i].w < -1.5) { acc += L.w * nl / (r2 + 0.8) * (1.0 - smoothstep(200.0, 700.0, r2)); continue; }
      acc += L.w * smoothstep(taLd[i].w, taLd[i].w + 0.3, dot(-l, taLd[i].xyz)) * nl / (r2 * 0.03 + 1.0) * (1.0 - smoothstep(900.0, 2600.0, r2));
    }
    return acc * taLc;
  }
  float taSky(vec3 P) {
    #ifdef TA_ROOF
      vec3 p = taLoc(P); ${sky}
    #endif
    return 1.0;
  }
`;
  // give a material made with taLight this light instead of the Tachara's
  const adopt = (m) => {
    const prev = m.onBeforeCompile, ck = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); Object.assign(sh.uniforms, u, cube || {});
      const a = sh.fragmentShader.indexOf('uniform highp sampler2D taSh;'), b = sh.fragmentShader.indexOf('return 1.0;\n    #endif', a);
      if (a < 0 || b < 0) throw new Error('hundred-stone: the shared light has changed its shape');
      // as built: this limestone dressed smooth and rubbed, less of a mirror than the Tachara's, its veins faint
      if (m.userData.fresh) sh.fragmentShader = sh.fragmentShader.replace('mix(0.16 + 0.06 * d.b, 0.85, rg)', 'mix(0.42 + 0.1 * d.b, 0.88, rg)').replace('c += 0.022 *', 'c += 0.006 *').replace('float fr = 0.035 + 0.6 *', 'float fr = 0.02 + 0.28 *');
      // under the roofs the moonlit sky the shared plaster adds at night does not reach
      sh.fragmentShader = sh.fragmentShader.replace('if (taNight > 0.001) reflectedLight.directDiffuse', `{ float sk9 = taSky(vWp); if (sk9 != 1.0) reflectedLight.indirectDiffuse *= mix(1.0, ${f(nightSky)}, clamp(taNight, 0.0, 1.0)); ${nightSky < 0.2 ? 'if (sk9 != 1.0) reflectedLight.indirectDiffuse += material.diffuseColor * vec3(0.085, 0.052, 0.028) * clamp(taNight, 0.0, 1.0);' : ''} }\n      if (taNight > 0.001) reflectedLight.directDiffuse`);
      // instanced stones (the columns): the world place takes the instance's own matrix too
      sh.vertexShader = sh.vertexShader.replace('vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);', `
        #ifdef USE_INSTANCING
          vWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
        #else
          vWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);
        #endif
`);
      sh.fragmentShader = sh.fragmentShader.slice(0, a) + GLSL + sh.fragmentShader.slice(sh.fragmentShader.indexOf('}', b) + 1);
      sh.fragmentShader = setDoors(sh.fragmentShader, doors);
    };
    m.customProgramCacheKey = () => ck.call(m) + '-' + name; return m;
  };
  const T9 = (m, wall) => (torches == null ? m : withRoomTorches(m, { floor: wall ? torches : null }));   // rooms whose wall torches light them (room-torches.js): torches is their floor's height
  return {
    u, adopt,
    stone: (o = {}) => { const m = adopt(taStone({ tone, ...o })); m.color.setRGB(...(o.fresh ? [2.75, 2.42, 2.02] : o.tint || [1.01, 0.98, 0.935])); if (o.fresh) m.userData.fresh = 1; return m; },
    ground: (mode, p) => T9(adopt(taLight(gateGroundMaterial(mode, p), { roof: true })), mode === 'plaster'),
    lit: (m, o) => (o?.roof ? T9(adopt(taLight(m, o)), false) : adopt(taLight(m, o))),
    casts: (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; },
    also: (o) => { o?.traverse((m) => { if (m.isMesh && m.castShadow) addCaster(casters, m); }); },   // what belongs to another light but shades this one's things
    touch: () => { dirty = true; },
    hook: (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; },
  };
}
// the sky a point sees under the roofs as built. The hall: from its seven windows and two doors in the north, and the openings over the
// niches; the portico by its open front; corridors and guardrooms dim (the eye is used to the room: not absolute light)
const HALLSKY = `
      float au = abs(p.x), h = p.y;
      if (au < 37.5 && abs(p.z) < 37.5 && h < 13.2) return (0.62 + 0.68 * smoothstep(10.0, -34.0, p.z) * (0.55 + 0.45 * smoothstep(9.0, 2.0, h)) + 0.22 * smoothstep(8.0, 12.6, h)) * (0.8 + 0.2 * smoothstep(0.0, 1.6, h));
      if (au < 31.2 && p.z < -37.4 && p.z > -54.8 && h < 13.2) return mix(0.86, 0.72, smoothstep(-43.0, -53.0, p.z));
      if (au < 40.3 && p.z > -49.1 && p.z < 40.2 && h < 11.1) return 0.55;`;
// the hall's openings: two doors and seven windows on the portico, and over every niche of the other three walls an opening above the corridors' roofs (hundred-hall.js)
const OPEN = [...fromFrames(FRAMES, KIND, /^(nw|ne|win-?\d)$/).map((o) => [...o, 0.62]), ...FRAMES.filter((q) => /^n[swe]-?\d/.test(q.id)).map((q) => [q.ax, q.c, Math.sign(q.t), 1.4, 11.75, 12.75, 1.5])];
const ROOM = { u: HC.h, v: HC.h, h: 13.2, step: G, r: 0.8, cols: COLS.filter((c) => c[2] === 'hall').map(([u, v]) => [u, v]) };
export const HALL = makeLight('hh', { centre: [HC.cx, 4, HC.cz - 5], half: 68, size: 4096, sky: HALLSKY, doors: cubeGLSL({ ...ROOM, gain: 3.0, share: 0.22 }), cube: cubeUniforms({ ...ROOM, r: 0.45 }, OPEN), tone: TONE.hundred });
export const ROAD = makeLight('hr', { centre: [153, 1, 48], half: 98, size: 4096, sky: 'if (abs(p.x) > 36.9 && abs(p.x) < 41.7 && p.z < -52.5 && p.y < 4.6 && p.y > 0.0) return 0.55;' });

export const meta = {
  id: 'persepolis-site/hundred-stone', name: { fa: 'سنگ تالار صدستون', en: 'The stone of the Hall of a Hundred Columns' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'],
};
export function build(ctx = {}) { return HALL.stone({ fresh: ctx.era === 'complete' }); }
