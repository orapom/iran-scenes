// The light and the stone of the Tripylon (part 7). The stone is the Hadish's as it weathers (hadish-stone.js, over the Tachara's shader); this module only moves it here:
// its own place, its own sun shadow (a depth picture of this building drawn from the sun once, and again when the sun or moon changes), its own ten lamps and the sky under its own roofs.
import { MeshBasicMaterial, Mesh, Scene, OrthographicCamera, WebGLRenderTarget, DepthTexture, Vector3, Vector4, Matrix4, Color, NearestFilter, DoubleSide, UnsignedIntType, DataTexture } from 'three';
import { lampU } from './stone.js';
import { toSite } from './frame.js';
import * as HDS from './hadish-stone.js';
import { HD, yF as yH } from './hadish-plan.js';
import { TP, yF, FRAMES, KIND } from './tripylon-plan.js';
import { doorsGLSL, setDoors, fromFrames } from './door-light.js';
const DOORS = doorsGLSL({ u: TP.h, v: 7.77, h: 11 }, fromFrames(FRAMES, KIND, /^(north|south)$/));
import { castersOf, addCaster } from './casters.js';

export const NLT = HDS.NLD;                 // lamps (the shared shader loops over as many)
const SIZE = 4096, HALF = 50, FAR = 420;    // the map's size and depth are the shared shader's own (its bias rests on them)
const empty = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); empty.needsUpdate = true;
export const tpU = {
  taSh: { value: empty }, taM: { value: new Matrix4() }, taOn: { value: 0 }, taSun: { value: new Vector3(0, 1, 0) }, taNight: lampU.lampK,
  taLp: { value: Array.from({ length: NLT }, () => new Vector4(0, -999, 0, 0)) }, taLd: { value: Array.from({ length: NLT }, () => new Vector4(0, 1, 0, 0.5)) }, taLc: { value: new Color(1.0, 0.56, 0.25) },
};
const casters = new Set(), dir = new Vector3(), last = new Vector3();
let RT = null, cam = null, count = -1, key = null, keyScene = null;
function draw(renderer, scene) {
  if (keyScene !== scene) { keyScene = scene; key = null; scene.traverse((o) => { if (o.isDirectionalLight && o.castShadow && !key) key = o; }); count = -1; }
  if (!key) return;
  dir.setFromMatrixPosition(key.matrixWorld).sub(new Vector3().setFromMatrixPosition(key.target.matrixWorld)).normalize();
  if (count === casters.size && dir.dot(last) > 0.99998) return;
  const mine = castersOf(casters, scene);
  last.copy(dir); tpU.taSun.value.copy(dir); count = casters.size;
  if (!RT) {
    const depth = new DepthTexture(SIZE, SIZE, UnsignedIntType); depth.minFilter = depth.magFilter = NearestFilter;
    RT = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: depth, generateMipmaps: false }); cam = new OrthographicCamera(-HALF, HALF, HALF, -HALF, 1, FAR);
  }
  const c = toSite(TP.cx - 8, 4, TP.cz + 2); cam.position.copy(c).addScaledVector(dir, FAR / 2); cam.lookAt(c); cam.updateMatrixWorld();
  const mat = new MeshBasicMaterial({ side: DoubleSide }), sc = new Scene();
  for (const m of mine) { m.updateWorldMatrix(true, false); const q = new Mesh(m.userData.full || m.geometry, mat); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.frustumCulled = false; sc.add(q); }
  const old = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(RT); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(old); renderer.shadowMap.autoUpdate = au; mat.dispose();
  tpU.taM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
  tpU.taSh.value = RT.depthTexture; tpU.taOn.value = 1;
}
export const casts = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; addCaster(casters, m); } }); return o; };
export const hook = (mesh, also) => { mesh.onBeforeRender = (r, s, c) => { if (!RT || r.getRenderTarget() !== RT) draw(r, s); if (also) also(r, s, c); }; return mesh; };
export const nearTo = (cam, u, v, d = 95) => { const a = cam.matrixWorld.elements, p = toSite(TP.cx + u, 0, TP.cz + v); return Math.hypot(a[12] - p.x, a[14] - p.z) < d; };

// the sky a point sees under the roofs as built: the hall by its three great doors (the eye used to the room, not absolute light), the porticoes by their open fronts,
// the courtyard's porches by the court, the rest dim
// (never exactly 1.0 under a roof: the shared light takes that for the open sky)
const f = (x) => Number(x).toFixed(3), SKY = `
      float au = abs(p.x), h = p.y;
      if (au < 7.8 && abs(p.z) < 7.85 && h < 11.0) return (0.7 + 0.28 * (1.0 - smoothstep(0.5, 6.0, min(au, abs(p.z)))) * (1.0 - smoothstep(2.0, 8.5, h)) + 0.1 * (1.0 - smoothstep(-7.0, 0.0, p.z))) * (0.8 + 0.2 * smoothstep(0.0, 1.8, min(7.8 - au, 7.85 - abs(p.z))));
      if (au < 7.95 && p.z < -10.4 && p.z > -17.7 && h < 11.0) return mix(1.05, 0.82, smoothstep(-17.0, -11.0, p.z));
      if (au < 7.8 && p.z > 10.4 && p.z < 17.9 && h < 9.0) return mix(0.82, 1.05, smoothstep(11.0, 17.5, p.z));
      if (p.z > 17.9 && p.z < 28.4 && h < 5.6 && (p.x < -8.6 || p.x > 8.4) && p.x > -15.1 && p.x < 13.0) return 0.85;
      if (au < 1.45 && abs(p.z) < 10.6 && h < 7.0) return 0.9;
      if (h < (au > 10.3 && au < 14.4 && p.z < 9.4 ? 9.2 : 6.6) && ((au < 17.0 && p.z > -14.8 && p.z < 17.0) || (p.x < 15.1 && p.x > -33.0 && p.z > 28.4 && p.z < 33.3) || (p.x < -16.9 && p.x > -46.0 && p.z > -15.8 && p.z < 33.3))) return 0.62;`;
function here(m) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, swap = (s, a, b) => { if (!s.includes(a)) throw new Error('tripylon-stone: the shared light has changed its shape'); return s.replace(a, b); };
  m.onBeforeCompile = (sh, r) => {
    prev(sh, r); Object.assign(sh.uniforms, tpU); let s = sh.fragmentShader;
    s = swap(s, `- ${f(HD.cx)}, P.y - ${f(yH)},`, `- ${f(TP.cx)}, P.y - ${f(yF)},`); s = swap(s, `- ${f(HD.cz)});`, `- ${f(TP.cz)});`);
    const a = s.indexOf('vec3 p = taLoc(P);'), b = s.indexOf('#endif', a); if (a < 0 || b < 0) throw new Error('tripylon-stone: the shared sky has changed its shape');
    sh.fragmentShader = setDoors(s.slice(0, a) + 'vec3 p = taLoc(P);' + SKY + '\n    ' + s.slice(b), DOORS);
  };
  m.customProgramCacheKey = () => ck.call(m) + '-tp'; return m;
}
// the doorways' stone (photographs): under the grey skin it has weathered amber in tall patches, and long branching cracks run down it, dark, between lens-shaped flakes
function amber(m, k) {
  const prev = m.onBeforeCompile, ck = m.customProgramCacheKey, at = 'c *= 0.9 + 0.2 * s3.a;';
  m.onBeforeCompile = (sh, r) => { prev(sh, r); if (!sh.fragmentShader.includes(at)) throw new Error('tripylon-stone: the shared stone has changed its shape'); sh.fragmentShader = sh.fragmentShader.replace(at, at + `
          { vec4 a1 = TN(gp * vec2(0.34, 0.07) + 0.63, 0.34), a2 = TN(gp * vec2(0.42, 0.028) + 0.27, 0.42), a3 = TN(gp * vec2(2.1, 0.7) + 0.19, 2.1);
            float am = up * smoothstep(0.4, 0.62, a1.r * 0.6 + a1.b * 0.4) * ${k.toFixed(2)}; c = mix(c, dot(c, vec3(0.34, 0.4, 0.26)) * vec3(1.28, 0.97, 0.64), am * 0.75);
            float w = 0.010 + gF * 0.35, wob = 0.05 * a3.r, v1 = abs(fract((a2.r + wob) * 4.0) - 0.5) * 0.25, vn1 = 1.0 - smoothstep(0.0, w, v1), v2 = 1.0 - smoothstep(0.0, w * 0.8, abs(a2.b + wob - 0.55));
            float ve = up * max(vn1 * smoothstep(0.42, 0.58, a1.g), v2) * (1.0 - smoothstep(0.008, 0.035, gF)) * (0.4 + 0.6 * ${k.toFixed(2)}); c *= 1.0 - 0.6 * ve; c = mix(c, c * vec3(1.1, 0.92, 0.75), ve * 0.6); }`); };
  m.customProgramCacheKey = () => ck.call(m) + '-amber' + k; return m;
}
export const stone = (o = {}) => { const m = here(HDS.stone(o)); return o.amber && !o.fresh ? amber(m, o.amber) : m; }, ground = (mode, p) => here(HDS.ground(mode, p)), lit = (m, o) => here(HDS.lit(m, o));
export const soil = () => { const m = here(HDS.soil()); m.polygonOffset = false; return m; };

// the swept pale gravel of the hall and the porticoes: the same ground with hardly any grass in it, greyer
export const gravel = () => { const m = soil(), prev = m.onBeforeCompile, ck = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { prev(sh, r); const a = sh.fragmentShader, b = a.replace(' * 0.7, bl = ', ' * 0.08, bl = ').replace('mix(grav, soil, sk * 0.85)', 'mix(grav, soil, sk * 0.22)').replace('diffuseColor.rgb *= c;', 'c = mix(c, vec3(dot(c, vec3(0.333))) * vec3(1.03, 1.0, 0.95), 0.55); diffuseColor.rgb *= c;'); if (a === b) throw new Error('tripylon-stone: the shared ground has changed its shape'); sh.fragmentShader = b; }; m.customProgramCacheKey = () => ck.call(m) + '-gravel'; return m; };

export const meta = {
  id: 'persepolis-site/tripylon-stone', name: { fa: 'سنگ کاخ سه‌دروازه', en: 'The Tripylon\'s stone' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'],
};
export function build(ctx = {}) { return stone({ fresh: ctx.era === 'complete' }); }
