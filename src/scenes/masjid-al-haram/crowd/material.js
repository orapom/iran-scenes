// How a pilgrim is drawn at any distance: each instance is only a number (and, near a visitor, a small step aside); the
// person's colours, dress, stride and way are read from the crowd's data texture (tiers.js), the place comes from
// paths.js. The same light for all of them, near and far: the sun and sky as the scene gives them, the glow of the
// sunlit marble from below by day, at night the floodlit floor from below and the masts from above (the nearest one
// strongest, so every figure has a bright and a shadowed side: f01-327266, f04-070434), and less light low in a crowd.
//   personMaterial(U): the shared library's own people material, for its figures (near)
//   lowMaterial(U):    a plain Lambert material for the figures of figures.js (far)
//   shadowMaterial(U): the shade under each: a soft contact spot, and the shadow the sun throws where the sun reaches
import { MeshLambertMaterial, ShadowMaterial, DoubleSide } from 'three';
import { peopleMaterial } from '../../../lib/people/material.js';
import { GAIT_GLSL } from '../../../lib/people/gait.js';

export const FLOATS = 28, PER_ROW = 146;   // 7 texels a person, 146 people a row
const HEAD = /* glsl */`
attribute vec3 aI;   // the person's number, a step aside (x, z; 0 where only the number is given)
uniform highp sampler2D uPD, uPlace; uniform float uT, uHid, uNearSet, uLampC; uniform vec2 uEyeC;
varying vec3 vLit; varying float vAO;
vec2 cPos; float cYaw, cStep; bool cGone; vec4 gC;   // gC: (scale, crowding, gesture, build)
ivec2 cAt; vec4 cTex(int k) { return texelFetch(uPD, cAt + ivec2(k, 0), 0); }
void cPlace() {   // standing.js has worked out where they are
  int j = int(aI.x + 0.5), row = j / ${PER_ROW}, i = j - row * ${PER_ROW}; cAt = ivec2(i * 7, row);
  vec4 q = texelFetch(uPlace, ivec2(i, row), 0); float near = distance(q.xy, uEyeC);
  cGone = uNearSet > 0.5 ? near >= uHid : near < uHid; cYaw = q.z; cStep = q.w; cPos = q.xy + aI.yz; gC = cTex(6);
}
vec4 cWalk(vec4 w) { float f = floor(cStep / 10.0); return vec4(cStep - 10.0 * f, 0.0, w.z * f / 63.0, w.w); }   // phase, -, amplitude, hip
vec3 cTurn(vec3 v) { float c = cos(cYaw), s = sin(cYaw); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
void cLight(vec3 n, float y) {
  vec2 o = cPos / (length(cPos) + 0.01);
  float dn = 0.5 - 0.5 * n.y;
  float m = 0.95 * max(dot(n, normalize(vec3(o.x * 0.9 + o.y * 0.35, 0.75, o.y * 0.9 - o.x * 0.35))), 0.0) + 0.3 * max(dot(n, normalize(vec3(-o.y, 0.8, o.x))), 0.0) + 0.24 * max(dot(n, normalize(vec3(-o.x, 0.45, -o.y))), 0.0);
  vLit = uLampC * (vec3(0.97, 0.99, 1.04) * m + vec3(0.30, 0.295, 0.285) * dn + 0.07) + (1.0 - uLampC) * (vec3(0.42, 0.41, 0.39) * dn + 0.09);
  vAO = mix(0.72, 1.0, smoothstep(0.0, 0.5, y)) * mix(1.0, smoothstep(-0.35, 1.4, y), 0.8 * gC.y);
}
`;
const PUT = /* glsl */`
transformed *= vec3(gC.x * gC.w, gC.x, gC.x * gC.w);
cLight(normalize(objectNormal), transformed.y);   // the normal is turned already
transformed = cTurn(transformed) + vec3(cPos.x, 0.0, cPos.y);
if (cGone) transformed = vec3(0.0, -60.0, 0.0);
`;
// what people do with their arms, and where they look: whoever swings no arm, by the person's number of a gesture
// (wardrobe.js): 1 the left hand holds the cloth at the chest, 2 both open in supplication, 3 the right one raised,
// 4 folded on the chest in prayer. Heads turn: a third look left to the Kaaba as they go round it, others ahead or down.
const GESTURE = /* glsl */`
{ float kind = aSwing.y, s = aSwing.x, g = gC.z;
  if (kind > 2.5 && kind < 4.5 && g > 0.5) {
    vec3 q = vec3(-9.0); if (g < 1.5) { if (s > 0.0) q = vec3(0.12, 2.0, 0.75); } else if (g < 2.5) q = vec3(0.3, 1.75, 0.32); else if (g < 3.5) { if (s < 0.0) q = vec3(1.25, 0.95, -0.35); } else q = vec3(0.1, 1.42, 0.98);
    if (q.x > -8.0) { pA1 = q.x + 0.12 * pA1; pKnee = -0.03; if (kind > 3.5) { pA2 = q.y; cIn = q.z; } }
  }
  if (kind > 9.5) { float w = kind - 10.0, a = fract(iP1.w * 17.31), b = fract(iP1.w * 91.7), c = fract(iP1.w * 7.77);
    float yaw = cStep < 1.0 ? (b - 0.5) * 0.4 : (a < 0.34 ? 0.45 + 0.5 * b : (b - 0.5) * 0.7) + 0.16 * sin(uT * (0.15 + 0.25 * a) + b * 6.0);
    cHead = vec3(yaw, 0.1 - 0.4 * c * c, 1.0) * vec3(w, w, 1.0); }
}
`;
const NOD = /* glsl */`
float cIn = 0.0; vec3 cHead = vec3(0.0);
vec3 cNod(vec3 v) { v = pRot(v, 0.0, 0.0, cHead.y); float c = cos(cHead.x), s = sin(cHead.x); return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z); }
`;
const bind = (sh, U, near) => { sh.uniforms.uPD = U.uPD; sh.uniforms.uPlace = U.uPlace; sh.uniforms.uT = U.uTime; sh.uniforms.uHid = U.uHid; sh.uniforms.uEyeC = U.uCam; sh.uniforms.uLampC = U.uLamp; sh.uniforms.uNearSet = { value: near ? 1 : 0 }; };
const fragLit = (s) => s.replace('#include <common>', '#include <common>\nvarying vec3 vLit; varying float vAO;')
  .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb *= vAO;')
  .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vLit;');

// level: 2 within arm's reach, 1 a few metres off, 0 beyond
export function personMaterial(U, near, level) {
  const m = peopleMaterial(level < 2, null, { folds: level > 0 }), base = m.onBeforeCompile;
  m.userData.uniforms.uTime = U.uTime;
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uTime = U.uTime; bind(sh, U, near);
    const own = 'attribute vec4 iC0; attribute vec4 iC1; attribute vec4 iP0; attribute vec4 iP1;';
    if (!sh.vertexShader.includes(own) || !sh.vertexShader.includes('//#gesture') || !sh.vertexShader.includes('//#before')) console.warn('pilgrims: the people library changed how it takes a person\'s data');
    sh.vertexShader = sh.vertexShader.replace(own, 'vec4 iC0, iC1, iP0, iP1;').replace('#include <common>', '#include <common>\n' + HEAD + NOD)
      .replace('float pPh = iP0.x', 'cPlace(); iC0 = cTex(0); iC1 = cTex(1); iP0 = cWalk(cTex(2)); iP1 = cTex(3);\nfloat pPh = iP0.x')
      .replace('//#gesture', GESTURE)
      .replace('//#before', `if (cIn != 0.0) transformed.x -= aSwing.x * cIn * max(0.0, aSwing.w - transformed.y);
if (cHead.z > 0.5) { vec3 pv = vec3(0.0, aSwing.z, aSwing.w); transformed = cNod(transformed - pv) + pv; }`)
      .replace('vObj = position; vFeat = aFeat;', `${PUT}\nvObj = position; vFeat = aFeat;`)
      .replace('#include <defaultnormal_vertex>', 'if (cHead.z > 0.5) objectNormal = cNod(objectNormal);\nobjectNormal = cTurn(objectNormal);\n#include <defaultnormal_vertex>');
    sh.fragmentShader = fragLit(sh.fragmentShader);
    if (level > 0) sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb * vLit;', 'diffuseColor.rgb * vLit * (gFold < 0.0 ? 1.0 : mix(0.6, 1.1, smoothstep(0.0, 0.8, gFold)));');   // the masts' light falls into the folds too
  };
  m.customProgramCacheKey = () => 'mah-person2-' + level;
  return m;
}

// plain: the walk of the furthest figures, a simple swing
export function lowMaterial(U, plain = false) {
  const m = new MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    bind(sh, U, false);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${HEAD}
${GAIT_GLSL}
attribute vec2 aSlot; attribute vec4 aSwing; varying vec3 vPC; vec4 iP0;
vec3 cRGB(float f) { f = min(floor(f + 0.5), 16777215.0); float r = floor(f / 65536.0); f -= r * 65536.0; float g = floor(f / 256.0); return pow(vec3(r, g, f - g * 256.0) / 255.0, vec3(2.2)); }`)
      .replace('#include <beginnormal_vertex>', `
        cPlace(); iP0 = cWalk(cTex(2)); pA1 = pA2 = pA3 = 0.0; pKnee = 0.0;
        ${plain ? `if (aSwing.y > 0.5) { float c = iP0.z * cos(iP0.x), f = clamp(position.z * 7.0, -1.0, 1.0); pA1 = aSwing.y > 4.5 ? mix(c * aSwing.x, f * abs(c), 0.65 * abs(f)) * aSwing.w : aSwing.y > 2.5 ? -0.6 * c * aSwing.x : c * aSwing.x; }` : 'pSwing(aSwing, position.z, iP0.x, iP0.z, iP0.w);'}
        vec3 objectNormal = cTurn(vec3(normal));`)
      .replace('#include <begin_vertex>', `vec3 transformed = pMove(vec3(position), aSwing, iP0.w);
        if (iP0.z > 0.0) transformed.y += pBobAt(iP0.x, iP0.z, iP0.w);
        { float s = aSlot.x; vec4 a = cTex(s < 3.5 ? 0 : 1);
          vPC = cRGB(s < 0.5 ? a.x : s < 1.5 ? a.y : s < 2.5 ? a.z : s < 3.5 ? a.w : s < 4.5 ? a.x : s < 5.5 ? a.y : a.z);
          if (s > 0.5 && s < 1.5) vPC = mix(cRGB(a.x) * 0.85, vPC, smoothstep(0.05, 0.5, cTex(3).y)); vPC *= aSlot.y; }
        ${PUT}`);
    sh.fragmentShader = fragLit(sh.fragmentShader).replace('#include <common>', '#include <common>\nvarying vec3 vPC;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vPC * 0.97;');
  };
  m.customProgramCacheKey = () => 'mah-low2' + (plain ? 'p' : '');
  return m;
}

// uSun: (direction to the sun in the site's frame, its strength)
export function shadowMaterial(U, near) {
  const m = new ShadowMaterial({ color: 0x0b0d14, transparent: true, depthWrite: false, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.onBeforeCompile = (sh) => {
    bind(sh, U, near); sh.uniforms.uSunC = U.uSun;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${HEAD}\nuniform vec4 uSunC; varying vec3 vS; varying float vL;`)
      .replace('#include <beginnormal_vertex>', 'cPlace(); vec3 objectNormal = vec3(0.0, 1.0, 0.0);')
      .replace('#include <begin_vertex>', `
        // a strip on the floor from behind the feet to where the head's shadow falls
        vec2 away = -normalize(uSunC.xz + vec2(1e-4)); float tall = cTex(2).w < 0.62 ? 0.8 : 1.62;
        vL = uSunC.w > 0.02 ? min(tall * gC.x * length(uSunC.xz) / max(uSunC.y, 0.12), 4.5) : 0.0;
        vS = vec3(position.x * 0.6, mix(-0.5, vL + 0.45, position.z), tall);
        vec2 p = cPos + vec2(-away.y, away.x) * vS.x + away * vS.y;
        vec3 transformed = vec3(p.x, 0.012 + 0.0003 * distance(p, uEyeC), p.y);
        vLit = vec3(0.0); vAO = 1.0; if (cGone) transformed = vec3(0.0, -60.0, 0.0);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uSunC; varying vec3 vS; varying float vL; uniform float uLampC;')
      .replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', `
        float d = length(vS.xy * vec2(1.0, 1.1)); float c = 0.62 * exp(-d * d * 7.0) * mix(1.0, 0.8, uLampC);
        float a = 0.0;
        if (uSunC.w > 0.02) {   // the body's width, narrower at the head, softer with the distance it falls
          float t = clamp(vS.y / max(vL, 0.01), 0.0, 1.0), w = mix(0.25, 0.1, smoothstep(0.72, 0.92, t)), b = 0.03 + 0.09 * t;
          a = (1.0 - smoothstep(w - b, w + b, abs(vS.x))) * smoothstep(-0.2, 0.05, vS.y) * (1.0 - smoothstep(vL - 0.08, vL + 0.12, vS.y));
          a *= 0.8 * uSunC.w * getShadowMask();
        }
        // many shadows on one another end in the shade's own tone (marble under the sky), never in black
        float o = 1.0 - (1.0 - c) * (1.0 - a);
        gl_FragColor = vec4(mix(vec3(0.27, 0.30, 0.39), color, c / max(o, 0.001)), o);
        if (gl_FragColor.a < 0.004) discard;`);
  };
  m.customProgramCacheKey = () => 'mah-crowd-shade';
  return m;
}
