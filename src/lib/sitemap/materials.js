// The 3D map's few materials: a soft matte one (walls darken toward their foot, flat ground takes a baked contact
// shade, water has a sheen, the part under the pointer lifts and warms), a hatched ghost for what is not built yet, the
// land with its contour lines, the edges.
import { MeshLambertMaterial, LineBasicMaterial, LineDashedMaterial, ShaderMaterial, DoubleSide, Vector4, Vector2, Color, CustomBlending, SrcAlphaFactor, OneMinusSrcAlphaFactor, OneFactor } from 'three';

// uniforms every material of one map shares
export const uniforms = () => ({ uHot: { value: -9 }, uLift: { value: 0 }, uHotK: { value: 0 }, uHotC: { value: new Color('#ffd9a0') }, uAO: { value: null }, uAOBox: { value: new Vector4(0, 0, 1, 1) }, uAOk: { value: 1 }, uSheen: { value: new Color('#ffffff') } });
const LIFT = `if (abs(aPart - uHot) < 0.5) { transformed.y += uLift; vHot = uHotK; } else vHot = 0.0;`;

export function matte(U, o = {}) {
  // blended the plain way, but said as a blending of its own: three.js makes one shader for a solid and another for a see-through material of plain blending, and the map's turn from one to the other
  // (forceSinglePass: a see-through thing with two sides is else drawn twice, the far side first, with two more shaders that are looked up anew in every picture)
  const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide, shadowSide: DoubleSide, forceSinglePass: true, blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor, ...o });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart, aH; uniform float uHot, uLift, uHotK; varying float vHot, vH; varying vec3 vW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${LIFT}\nvH = aH; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHotC, uSheen; uniform sampler2D uAO; uniform vec4 uAOBox; uniform float uAOk; varying float vHot, vH; varying vec3 vW;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vH > -0.5) diffuseColor.rgb *= mix(0.8, 1.0, smoothstep(0.0, 4.0, vH));
        else { float ao = texture2D(uAO, (vW.xz - uAOBox.xy) / uAOBox.zw).r; diffuseColor.rgb *= mix(1.0, ao, uAOk);
          if (vH < -1.5) { float g = 0.5 + 0.5 * sin(vW.x * 0.21 + vW.z * 0.34 + 1.6 * sin(vW.z * 0.07 + vW.x * 0.05)); vec3 V = normalize(vViewPosition); float f = pow(1.0 - clamp(abs(dot(normalize(vNormal), V)), 0.0, 1.0), 2.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, uSheen, 0.10 + 0.55 * f + 0.06 * smoothstep(0.8, 1.0, g)); } }
        diffuseColor.rgb = mix(diffuseColor.rgb, uHotC, 0.55 * vHot);`);
  };
  m.customProgramCacheKey = () => 'sm-matte';
  return m;
}
export function edges(U, o = {}) {
  const m = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, ...o }); hotLine(m, U, 'sm-edge'); return m;
}
export function dashes(U, o = {}) { const m = new LineDashedMaterial({ vertexColors: true, transparent: true, depthWrite: false, dashSize: 1.1, gapSize: 0.8, ...o }); hotLine(m, U, 'sm-dash'); return m; }
function hotLine(m, U, key) {
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart; uniform float uHot, uLift, uHotK; varying float vHot;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${LIFT}`); };
  m.customProgramCacheKey = () => key;
}

// what is not built yet: a glassy box with a fine diagonal hatch whose lines keep their width on screen
export function hatch(U) {
  return new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, uniforms: { ...U, uC: { value: new Color('#8b8577') }, uA: { value: 1 }, uStep: { value: 2 } },
    vertexShader: `attribute float aPart; uniform float uHot, uLift, uHotK; varying float vHot; varying vec3 vW; void main(){ vec3 transformed = position; ${LIFT} vW = (modelMatrix * vec4(transformed, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: `uniform vec3 uC; uniform float uA, uStep; varying float vHot; varying vec3 vW; void main(){
      float d = (vW.x + vW.z + vW.y) / uStep, w = fwidth(d), f = abs(fract(d) - 0.5); float l = 1.0 - smoothstep(0.0, max(1.2 * w, 1e-4), abs(f - 0.0)); l = mix(l, 0.35, smoothstep(0.25, 0.6, w));
      gl_FragColor = vec4(uC, uA * (0.09 + 0.38 * l + 0.2 * vHot)); 
      #include <colorspace_fragment>
    }` });
}

// the table everything stands on: fades out at its rim, takes the shade of what stands on it
export function plateMat(U, half) {
  const m = new MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 12 });
  m.userData.half = { value: new Vector2(...half) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uHalf: m.userData.half });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 uHalf; uniform sampler2D uAO; uniform vec4 uAOBox; uniform float uAOk; varying vec3 vW;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float R = 0.07 * min(uHalf.x, uHalf.y); vec2 q = abs(vW.xz) - uHalf + R; float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - R;
        float ew = fwidth(sd) * 1.2; diffuseColor.a *= 1.0 - smoothstep(-ew, 0.0, sd); diffuseColor.rgb = mix(diffuseColor.rgb, uGridC, 0.55 * smoothstep(-2.6 * ew, -1.4 * ew, sd)); diffuseColor.rgb *= mix(1.0, texture2D(uAO, (vW.xz - uAOBox.xy) / uAOBox.zw).r, uAOk);
        vec2 g = vW.xz / uGrid; vec2 gw = fwidth(g); vec2 gl2 = 1.0 - smoothstep(vec2(0.0), gw * 1.1, abs(fract(g - 0.5) - 0.5)); diffuseColor.rgb = mix(diffuseColor.rgb, uGridC, 0.16 * max(gl2.x, gl2.y) * step(max(gw.x, gw.y), 0.2));`)
      .replace('uniform vec2 uHalf;', 'uniform vec2 uHalf; uniform float uGrid; uniform vec3 uGridC;');
    s.uniforms.uGrid = m.userData.grid; s.uniforms.uGridC = m.userData.gridC;
  };
  m.userData.grid = { value: 50 }; m.userData.gridC = { value: new Color('#9a917c') };
  m.customProgramCacheKey = () => 'sm-plate';
  return m;
}

// the land: painted from above with the map's own flat areas, with contour lines every `step` metres (a stronger one
// every fifth), a cut edge all round
export function landMat(U, map) {
  const m = new MeshLambertMaterial({ map, side: DoubleSide });
  m.userData.step = { value: 5 }; m.userData.line = { value: new Color('#7d664a') }; m.userData.hi = { value: new Color('#ffffff') }; m.userData.range = { value: new Vector2(0, 100) }; m.userData.mid = { value: new Color('#ccbb99') }; m.userData.high = { value: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uStep: m.userData.step, uLineC: m.userData.line, uHi: m.userData.hi, uRange: m.userData.range, uMid: m.userData.mid, uHigh: m.userData.high });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vY, vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvY = position.y; vUp = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uStep; uniform vec3 uLineC, uHi, uMid; uniform vec2 uRange; uniform float uHigh; varying float vY, vUp;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        float up = clamp((vY - uRange.x) / max(1.0, uRange.y - uRange.x), 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, uMid, uHigh * max(0.85 * smoothstep(0.16, 0.36, up), 0.6 * smoothstep(0.86, 0.7, vUp))); diffuseColor.rgb = mix(diffuseColor.rgb, uHi, uHigh * smoothstep(0.45, 0.72, up) * smoothstep(0.55, 0.8, vUp + 0.2 * up));   // green, bare rock, snow
        float c = vY / uStep + 0.37, cw = fwidth(c), a = 1.0 - smoothstep(0.0, cw * 1.1, abs(fract(c - 0.5) - 0.5)), c5 = c / 5.0, b = 1.0 - smoothstep(0.0, cw * 0.32, abs(fract(c5 - 0.5) - 0.5));
        diffuseColor.rgb = mix(diffuseColor.rgb, uLineC, (0.3 * a + 0.3 * b) * (1.0 - smoothstep(0.25, 0.7, cw)) * smoothstep(0.0, 0.004, cw));`);
  };
  m.customProgramCacheKey = () => 'sm-land';
  return m;
}
