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
import { PATH_GLSL } from './paths.js';

export const FLOATS = 28, PER_ROW = 146;   // 7 texels a person, 146 people a row
const HEAD = /* glsl */`
attribute vec3 aI;   // the person's number, a step aside (x, z; 0 where only the number is given)
uniform highp sampler2D uPD; uniform float uT, uHid, uNearSet, uLampC; uniform vec2 uEyeC;
varying vec3 vLit; varying float vAO;
vec2 cPos; float cYaw; bool cGone;
${PATH_GLSL}
ivec2 cAt; vec4 cTex(int k) { return texelFetch(uPD, cAt + ivec2(k, 0), 0); }
void cPlace() {
  int j = int(aI.x + 0.5); cAt = ivec2((j % ${PER_ROW}) * 7, j / ${PER_ROW});
  gA = cTex(4); gB = cTex(5); gC = cTex(6);
  vec2 p = cPath(uT); float near = distance(p, uEyeC);
  cGone = uNearSet > 0.5 ? near >= uHid : near < uHid;
  if (gB.w > 0.5) cYaw = gA.z;
  else { vec2 v = cPath(uT + 0.4) - p; cYaw = atan(v.x, v.y); gC.z = length(v) / 0.4; }
  cPos = p + aI.yz;
}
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
const stride = /* glsl */`if (gB.x > 1.0 && gB.w < 0.5) iP0.z *= clamp(gC.z / 0.6, 0.0, 1.0);`;
const bind = (sh, U, near) => { sh.uniforms.uPD = U.uPD; sh.uniforms.uT = U.uTime; sh.uniforms.uHid = U.uHid; sh.uniforms.uEyeC = U.uCam; sh.uniforms.uLampC = U.uLamp; sh.uniforms.uNearSet = { value: near ? 1 : 0 }; };
const fragLit = (s) => s.replace('#include <common>', '#include <common>\nvarying vec3 vLit; varying float vAO;')
  .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.rgb *= vAO;')
  .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vLit;');

export function personMaterial(U, near, fine) {
  const m = peopleMaterial(!fine), base = m.onBeforeCompile;
  m.userData.uniforms.uTime = U.uTime;
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uTime = U.uTime; bind(sh, U, near);
    const own = 'attribute vec4 iC0; attribute vec4 iC1; attribute vec4 iP0; attribute vec4 iP1;';
    if (!sh.vertexShader.includes(own)) console.warn('pilgrims: the people library changed how it takes a person\'s data');
    sh.vertexShader = sh.vertexShader.replace(own, 'vec4 iC0, iC1, iP0, iP1;').replace('#include <common>', '#include <common>\n' + HEAD)
      .replace('float ph = iP0.x', `cPlace(); iC0 = cTex(0); iC1 = cTex(1); iP0 = cTex(2); iP1 = cTex(3); ${stride}\n  float ph = iP0.x`)
      .replace('vObj = position; vFeat = aFeat;', `${PUT}\nvObj = position; vFeat = aFeat;`)
      .replace('#include <defaultnormal_vertex>', 'objectNormal = cTurn(objectNormal);\n#include <defaultnormal_vertex>');
    if (!fine) sh.vertexShader = sh.vertexShader.replace('transformed *= vec3(gC.x * gC.w', 'if (aSlot.x > 5.5 && aSlot.x < 6.5) transformed += normal * 0.026 + vec3(0.0, 0.006, 0.0);   // the coarse cap clear of the coarse head\ntransformed *= vec3(gC.x * gC.w');
    sh.fragmentShader = fragLit(sh.fragmentShader);
  };
  m.customProgramCacheKey = () => 'mah-person-' + (fine ? 'n' : 'f');
  return m;
}

export function lowMaterial(U) {
  const m = new MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    bind(sh, U, false);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
${HEAD}
attribute vec2 aSlot; attribute vec4 aSwing; varying vec3 vPC; float pA1, pA2; vec4 iP0;
vec3 cRGB(float f) { f = min(floor(f + 0.5), 16777215.0); float r = floor(f / 65536.0); f -= r * 65536.0; float g = floor(f / 256.0); return pow(vec3(r, g, f - g * 256.0) / 255.0, vec3(2.2)); }
vec3 cFwd(vec3 p, float py, float a) { float c = cos(a), s = sin(a), dy = p.y - py; return vec3(p.x, py + c * dy + s * p.z, -s * dy + c * p.z); }`)
      .replace('#include <beginnormal_vertex>', `
        cPlace(); iP0 = cTex(2); ${stride}
        { float ph = iP0.x + uT * iP0.y, A = iP0.z, sw = sin(ph), cw = cos(ph), side = aSwing.x, kind = aSwing.y; pA1 = 0.0; pA2 = 0.0;   // as the people library swings them
          if (A > 0.0) {
            if (kind > 0.5 && kind < 2.5) { pA1 = side * A * sw; if (kind > 1.5) pA2 = -A * 1.3 * max(0.0, side * cw); }
            else if (kind > 2.5 && kind < 4.5) { pA1 = -side * A * 0.75 * sw; if (kind > 3.5) pA2 = 0.4 * A * max(0.0, -side * sw); }
            else if (kind > 4.5) pA1 = side * A * 0.4 * sw * aSwing.w; } }
        vec3 objectNormal = cTurn(vec3(normal));`)
      .replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
        if (pA2 != 0.0) transformed = cFwd(transformed, aSwing.w, pA2);
        if (pA1 != 0.0) transformed = cFwd(transformed, aSwing.z, pA1);
        if (iP0.z > 0.0) transformed.y -= iP0.w * (1.0 - cos(iP0.z * sin(iP0.x + uT * iP0.y)));
        { float s = aSlot.x; vec4 a = cTex(0), b = cTex(1);
          vPC = cRGB(s < 0.5 ? a.x : s < 1.5 ? a.y : s < 2.5 ? a.z : s < 3.5 ? a.w : s < 4.5 ? b.x : s < 5.5 ? b.y : b.z);
          if (s > 0.5 && s < 1.5) vPC = mix(cRGB(a.x) * 0.85, vPC, smoothstep(0.05, 0.5, cTex(3).y)); }
        ${PUT}`);
    sh.fragmentShader = fragLit(sh.fragmentShader).replace('#include <common>', '#include <common>\nvarying vec3 vPC;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vPC * 0.97;');
  };
  m.customProgramCacheKey = () => 'mah-low';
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
