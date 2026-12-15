// Mountain mist for Masuleh. Every material of the scene gets a fog of its own: the usual distance haze plus drifting
// banks of mist, sampled at a few points along the ray from the eye to the surface so the banks hang in the air in
// front of what is behind them (not painted on it). Far away, where the mist would show against the sky, a few
// large soft sheets carry the same noise.
import { Mesh, PlaneGeometry, ShaderMaterial, Color, Vector3, DoubleSide, NormalBlending } from 'three';

export function mistSystem(mistTex) {
  const U = {
    uMist: { value: mistTex }, uMistTime: { value: 0 }, uMistCol: { value: new Color(0xffffff) }, uMistAmt: { value: 1 },
  };
  // the banks: [height of the band's middle, half thickness, strength] (world metres)
  const BANDS = `
    float mistAt(vec3 p){
      vec2 q = p.xz * 0.0042 + vec2(uMistTime * 0.0045, uMistTime * 0.0012);
      float n = texture2D(uMist, q).r;
      float w = texture2D(uMist, p.xz * vec2(0.013, 0.021) + vec2(-uMistTime * 0.007, uMistTime * 0.002) + n * 0.15).g;
      float d = n * 0.7 + w * 0.45;
      // bands, not a blanket: the valley over the stream, a few wisps among the rows, and layers lying in the hollows
      // between the far ridges (only well behind the crest, so the near forest stays clear)
      float far = smoothstep(-330.0, -520.0, p.z);
      float b = exp(-pow((p.y + 7.0) / 5.0, 2.0)) * 0.7                 // the valley, over the stream
              + exp(-pow((p.y - 34.0) / 5.0, 2.0)) * 0.22               // wisps among the rows
              + exp(-pow((p.y - 150.0) / 22.0, 2.0)) * 0.9 * far        // a layer between the ridges, behind the crest
              + exp(-pow((p.y - 300.0) / 25.0, 2.0)) * 0.35 * far;       // a thin cloud on the far mountains
      return b * smoothstep(0.48, 0.82, d);
    }`;
  function patch(material, opts = {}) {
    const prev = material.onBeforeCompile;
    material.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      // the mist is coarse (tens of metres), so it is worked out per vertex and only blended per pixel
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
          varying float vMist, vFogF; uniform sampler2D uMist; uniform float uMistTime, uMistAmt;
          #ifdef USE_FOG
            uniform float fogNear, fogFar;
          #endif
          ${BANDS}`)
        .replace('#include <fog_vertex>', `#include <fog_vertex>
          vec4 mistW = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            mistW = instanceMatrix * mistW;
          #endif
          vec3 mw = (modelMatrix * mistW).xyz;
          vec3 toP = mw - cameraPosition; float dist = length(toP);
          #ifdef USE_FOG
            vFogF = smoothstep(fogNear, fogFar, dist) * FOGK;
          #else
            vFogF = 0.0;
          #endif
          // march 5 points from 40 m out to the surface: how much mist lies on the way
          float acc = 0.0;
          for (int i = 0; i < MISTN; i++) {
            float f = (float(i) + 0.5) / float(MISTN);
            float s = mix(min(40.0, dist), dist, f);
            acc += mistAt(cameraPosition + toP * (s / dist));
          }
          vMist = clamp(1.0 - exp(-acc / float(MISTN) * max(0.0, dist - 40.0) * 0.02 * uMistAmt), 0.0, 0.92) * MISTK;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying float vMist, vFogF; uniform vec3 uMistCol;`)
        .replace('#include <fog_fragment>', `
          #ifdef USE_FOG
            // fog runs after the output conversion, so its colours are converted here to match the sky's
            gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, linearToOutputTexel(vec4(fogColor, 1.0)).rgb, vFogF), linearToOutputTexel(vec4(uMistCol, 1.0)).rgb, vMist);
          #endif`);
    };
    material.customProgramCacheKey = () => 'mist' + (opts.key || '');
    material.defines = Object.assign(material.defines || {}, { FOGK: (opts.fogK ?? 1).toFixed(3), MISTK: (opts.mistK ?? 1).toFixed(3), MISTN: String(opts.steps ?? 5) });
    return material;
  }

  // the sheets: soft walls of mist far out, facing the camera
  const sheetMat = new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: DoubleSide, blending: NormalBlending,
    uniforms: { ...U, uOpacity: { value: 1 }, uSeed: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D uMist; uniform float uMistTime, uOpacity, uSeed; uniform vec3 uMistCol; varying vec2 vUv; varying vec3 vW;
      void main(){
        vec2 q = vec2(vW.x * 0.0022 + uMistTime * 0.004 + uSeed, vUv.y * 0.35 + uSeed * 0.37);
        float n = texture2D(uMist, q).r;
        float w = texture2D(uMist, vec2(vW.x * 0.008 - uMistTime * 0.006, vUv.y * 0.9 + uSeed) + n * 0.2).g;
        float d = smoothstep(0.38, 0.85, n * 0.75 + w * 0.4);
        float edge = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.55, vUv.y) * smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
        float a = d * edge * uOpacity;
        gl_FragColor = vec4(uMistCol, a);
        #include <colorspace_fragment>
      }`,
  });
  const sheets = [];
  function sheet(scene, { x = 0, y, z, w, h, opacity, seed }) {
    const m = sheetMat.clone(); m.uniforms = { ...U, uOpacity: { value: opacity }, uSeed: { value: seed } };
    const s = new Mesh(new PlaneGeometry(w, h), m); s.position.set(x, y, z); s.renderOrder = 2; s.userData.op = opacity;
    scene.add(s); sheets.push(s); return s;
  }
  return { U, patch, sheet, sheets };
}
