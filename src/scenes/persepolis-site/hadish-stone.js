// The light and the stone of the Hadish and the palaces D, G and H (part 6). The stone is the Tachara's shader as the Hall of a Hundred Columns
// uses it (tachara-stone.js, hundred-stone.js); what changes is where it stands: this module hands each material its own place, its own sun shadow
// (the site's shadow box ends far to the north; a depth picture of these palaces drawn from the sun once, and again when the sun or moon changes),
// its own ten lamps and the sky under its own roofs.
import { MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { lampU } from './stone.js';
import { toSite } from './frame.js';
import { taStone, TONE, taLight } from './tachara-stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { taGround } from './tachara-ground.js';
import { HALL } from './hundred-stone.js';
import { HC, yF as yH } from './hundred-plan.js';
import { COLS, G, HD, PH, yF, FRAMES, KIND } from './hadish-plan.js';
import { cubeGLSL, setDoors, fromFrames } from './door-light.js';
import { cubeUniforms } from './hall-cube.js';
const ROOM = { u: HD.h, v: HD.hv, h: 8.6, step: G, r: 0.52, cols: COLS.filter((c) => c[2] === 'hall').map(([u, v]) => [u, v]) }, DOORS = cubeGLSL({ ...ROOM, gain: 2.2, share: 0.32 }),
  CUBE = cubeUniforms({ ...ROOM, r: 0.35 }, fromFrames(FRAMES, KIND, /^(nE|nW|south|wn-?\d|ws-?\d)$/).map((o) => [...o, o[2] < 0 ? 0.6 : 1]));   // (the north ones look into the portico)
import { castersOf, addCaster } from './casters.js';

export const NLD = 10;                      // lamps (the shared shader loops over as many)
const SIZE = 4096, HALF = 88, FAR = 420;    // the map's size and depth are the shared shader's own (its bias rests on them)
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
export const hdU = {
  taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK,
  taLp: { value: Array.from({ length: NLD }, () => new Vector4(0, -999, 0, 0)) }, taLd: { value: Array.from({ length: NLD }, () => new Vector4(0, 1, 0, 0.5)) }, taLc: { value: new Color(1.0, 0.56, 0.25) },
};
const casters = new Set(), dir = new Vector3(), last = new Vector3();
let RT = null, cam = null, count = -1, key = null, keyScene = null;
function draw(renderer, scene) {
  if (keyScene !== scene) { keyScene = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); count = -1; }
  if (!key) return;
  dir.setFromMatrixPosition(key.matrixWorld).sub(new Vector3().setFromMatrixPosition(key.target.matrixWorld)).normalize();
  if (count === casters.size && dir.dot(last) > 0.99998) return;
  const mine = castersOf(casters, scene);
  last.copy(dir); hdU.taSun.value.copy(dir); count = casters.size;
  if (!RT) {
    const depth = new DepthTexture(SIZE, SIZE, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
    RT = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, FAR);
  }
  const c = toSite(HD.cx - 1, 3, HD.cz - 27); cam.position.copy(c).addScaledVector(dir, FAR / 2); cam.lookAt(c); cam.updateMatrixWorld();
  const mat = new MeshBasicMaterial({ side: DoubleSide }), sc = new Scene();
  for (const m of mine) { m.updateWorldMatrix(true, false); const q = new Mesh(m.userData.full || m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
  const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(RT); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; mat.dispose();
  hdU.taM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  hdU.taSh.value = RT.depthTexture; hdU.taOn.value = 1;
}
export const casts = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; };
export const hook = (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; };

// the sky a point sees under the roofs as built: the hall by the windows of its four walls and its doors, the portico by its open front, the rest dim (the eye used
// to the room, not absolute light); palace H likewise, from its own floor
const f = (x) => Number(x).toFixed(3), SKY = `
      float au = abs(p.x), h = p.y, k = p.y - ${f(PH.y - yF)};
      if (au < 13.4 && abs(p.z) < 13.45 && h < 8.6) return (0.62 + 0.52 * smoothstep(-3.0, 13.0, p.z) * smoothstep(8.0, 2.0, h) + 0.16 * smoothstep(0.0, -13.0, p.z)) * (0.78 + 0.22 * smoothstep(0.0, 1.8, min(13.4 - au, 13.45 - abs(p.z))));
      if (au < 14.0 && p.z < -15.4 && p.z > -25.2 && h < 8.6) return mix(1.05, 0.82, smoothstep(-24.0, -16.0, p.z));
      if (au < 28.0 && p.z > -27.4 && p.z < 15.5 && h < 8.6) return 0.6;
      if (p.x < -37.4 && p.x > -63.6 && p.z < -9.0 && p.z > -19.5 && k < 6.4) return mix(1.0, 0.8, smoothstep(-19.0, -10.0, p.z));
      if (p.x < -30.3 && p.x > -65.4 && p.z > -19.3 && p.z < 15.2 && k < 6.4) return 0.68;`;
// a material already carrying the shared light (HALL.adopt) moved to this place
function here(m) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, swap = (s, a, b) => { if (!s.includes(a)) throw new Error('hadish-stone: the shared light has changed its shape'); return s.replace(a, b); };
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); Object.assign(sh.uniforms, hdU, CUBE); let s = sh.fragmentShader;
    s = swap(s, `- ${f(HC.cx)}, P.y - ${f(yH)},`, `- ${f(HD.cx)}, P.y - ${f(yF)},`); s = swap(s, `- ${f(HC.cz)});`, `- ${f(HD.cz)});`);
    const a = s.indexOf('vec3 p = taLoc(P);'), b = s.indexOf('#endif', a); if (a < 0 || b < 0) throw new Error('hadish-stone: the shared sky has changed its shape');
    s = s.slice(0, a) + 'vec3 p = taLoc(P);' + SKY + '\n    ' + s.slice(b); s = setDoors(s, DOORS);
    // the Hadish's stone as the photographs show it: over the buff a blue-grey skin that stays in long upright patches, dark runs of rain, rust-warm where it has flaked
    if (s.includes('float pick(vec2 p)')) s = s.replace('vec2 rl = vec2(0.0);', `
      #ifndef FRESH
        { float up = 1.0 - smoothstep(0.55, 0.85, abs(Ng.y)), dk = 1.0; vec4 s1 = TN(gp * vec2(0.19, 0.045) + 0.41, 0.19), s2 = TN(gp * vec2(0.62, 0.05) + 0.13, 0.62), s3 = TN(gp * 0.37 + 0.77, 0.37);
          #ifdef RELIEF
            dk = 0.5;
          #endif
          float skin = smoothstep(0.36, 0.68, s1.r * 0.5 + s3.g * 0.5) * (1.0 - 0.6 * rg); c = mix(c, vec3(dot(c, vec3(0.34, 0.4, 0.26))) * vec3(0.97, 0.985, 0.99), skin * 0.7);
          c *= 1.0 - up * dk * (0.34 * smoothstep(0.58, 0.82, s2.r * 0.7 + s1.b * 0.3) + 0.12 * smoothstep(0.4, 0.8, s3.b)); c = mix(c, c * vec3(1.08, 0.97, 0.82), smoothstep(0.55, 0.75, s3.r * 0.6 + s1.a * 0.4) * 0.6);
          c *= 0.9 + 0.2 * s3.a;
          // what lies flat is swept and bleached: pale grey, cracked
          float fl = smoothstep(0.9, 0.97, Ng.y); vec4 k1 = TN(gp * 0.23 + 0.3, 0.23), k2 = TN(gp * 1.3 + 0.1, 1.3); float cr = (1.0 - smoothstep(0.0, 0.012 + gF * 0.4, abs(k1.r + 0.12 * k2.g - 0.56))) * smoothstep(0.35, 0.55, k1.b);
          c = mix(c, mix(vec3(dot(c, vec3(0.333))), c, 0.45) * 1.22 * (0.86 + 0.28 * k2.r) * (1.0 - 0.45 * cr * (1.0 - smoothstep(0.02, 0.08, gF))), fl); }
      #endif
      vec2 rl = vec2(0.0);`);
    if (s.includes('(0.72 + 0.55 * pk)')) s = s.replace('(0.72 + 0.55 * pk)', '(0.84 + 0.32 * pk)');   // its pick-dressed sides weathered smoother than the Tachara's
    // the fronts are read from across a court: the hollows round the figures darker than the shared stone has them
    s = s.replace('c *= 1.0 - clamp((hb - h0.r) * ', 'c *= 1.0 - 0.34 * smoothstep(0.002, 0.03, textureLod(rTex, vUv, 3.0).r - h0.r) - clamp((hb - h0.r) * ');
    sh.fragmentShader = s;
  };
  m.customProgramCacheKey = () => ck.call(m) + '-hd'; return m;
}
export const stone = (o = {}) => { const m = here(HALL.adopt(taStone({ tone: TONE.hadish, ...o }))); m.color.setRGB(...(o.fresh ? [2.6, 2.4, 2.1] : o.tint || [1.1, 1.05, 0.98])); if (o.fresh) m.userData.fresh = 1; return m; };
export const ground = (mode, p) => here(HALL.adopt(taLight(gateGroundMaterial(mode, p), { roof: true })));
export const lit = (m, o) => here(HALL.adopt(taLight(m, o)));
// the gravel and grass of the Tachara's court; it lies under the stones here, so it is not pulled toward the eye
export const soil = () => { const m = here(HALL.adopt(taGround('floor'))); m.polygonOffset = false; return m; };

export const meta = {
  id: 'persepolis-site/hadish-stone', name: { fa: 'سنگ هدیش', en: 'The Hadish\'s stone' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'],
};
export function build(ctx = {}) { return stone({ fresh: ctx.era === 'complete' }); }
