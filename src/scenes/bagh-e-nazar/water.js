// The two pools' water: a true mirror (three's Reflector) over murky green-brown or yellow-green water, a light ruffle, drifting leaves
// and scum near the edges, darker close under the eye where one looks into it (commons-30, -32, shapur-1, -4).
import { Color, ShapeGeometry, Shape, Vector2, Vector3 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'NazarPool',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tNoise: { value: null }, uTime: { value: 0 }, uLight: { value: 1 }, uBody: { value: new Color() }, uDeep: { value: new Color() }, uSun: { value: new Vector3(0, 1, 0) }, uSunCol: { value: new Color() }, uMurk: { value: 0.5 }, uPlan: { value: null }, uPlanAt: { value: null }, uLamp: { value: 0 }, uFlat: { value: 0 }, uSkyC: { value: null }, uScum: { value: 0 }, uSteep: { value: new Color(1, 1, 1) }, uPow: { value: 3.6 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW; void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise, uPlan; uniform vec4 uPlanAt; uniform float uScum, uPow, uTime, uLight, uMurk, uLamp, uFlat; uniform vec3 uSkyC; uniform vec3 uBody, uDeep, uSteep, uSun, uSunCol; varying vec4 vUv; varying vec3 vW;
    void main() {
      vec3 v = cameraPosition - vW; float dist = length(v); v /= dist; vec2 p = vW.xz;
      vec4 a = texture2D(tNoise, p * 0.12 + vec2(uTime * 0.012, uTime * 0.008)), b = texture2D(tNoise, p * 0.55 - vec2(uTime * 0.02, -uTime * 0.014));
      vec2 sl = ((a.rb - 0.5) * 0.7 + (b.gr - 0.5) * 0.5) * mix(1.0, 0.35, smoothstep(6.0, 40.0, dist)); vec3 n = normalize(vec3(sl.x * 0.16, 1.0, sl.y * 0.16));
      vec4 uv = vUv; uv.xy += sl * vec2(0.012, 0.028) * uv.w; vec3 refl = uFlat > 0.5 ? uSkyC * 0.7 : texture2DProj(tDiffuse, uv).rgb; refl = refl / (1.0 + 0.7 * max(refl - 0.6, 0.0));
      float c = max(0.03, dot(n, v)), fr = 0.035 + 0.965 * pow(1.0 - c, uPow);
      vec4 m = texture2D(tNoise, p * 0.21 + 0.3), m2 = texture2D(tNoise, p * 1.7);
      vec3 body = mix(uDeep, uBody, clamp(0.25 + m.r * 0.9 + (m2.g - 0.5) * 0.3 - (1.0 - c) * 0.25, 0.0, 1.0)) * uLight * mix(vec3(1.0), uSteep, smoothstep(0.3, 0.9, c)); body += body * vec3(1.0, 0.72, 0.4) * uLamp * 5.0 * texture2D(uPlan, (p - uPlanAt.xy) * uPlanAt.zw).r;
      vec3 col = mix(body, refl, clamp(fr * (1.0 - uMurk * 0.35) + 0.05, 0.0, 0.92));
      vec4 s = texture2D(tNoise, p * 0.9 + vec2(uTime * 0.002, 0.0)), s2 = texture2D(tNoise, p * 6.3 + 0.17); float scum = smoothstep(0.80, 0.86, s2.g * 0.6 + s.r * 0.55 + uScum) * smoothstep(30.0, 8.0, dist); col = mix(col, mix(vec3(0.42, 0.35, 0.17), vec3(0.66, 0.60, 0.30), min(1.0, uScum * 20.0)) * uLight, scum * 0.55);
      col += min(0.35, pow(max(0.0, dot(reflect(-v, n), uSun)), 700.0)) * uSunCol;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};
// poly: the plan [[x, z], ...]; holes likewise; look: { body, deep, steep: what is left of them seen from above, pow: lower mirrors more } by day; skip(): objects left out of the mirror
export function water(S, renderer, poly, holes, y, look, skip = () => []) {
  const sh = new Shape(poly.map(([x, z]) => new Vector2(x, -z))); for (const h of holes) sh.holes.push(new Shape(h.map(([x, z]) => new Vector2(x, -z))));
  const size = renderer ? renderer.getDrawingBufferSize(new Vector2()) : new Vector2(1024, 640), res = S.phone ? 0.3 : 0.35, W = () => Math.max(256, Math.round(size.x * res)), H = () => Math.max(256, Math.round(size.y * res));
  const m = new Reflector(new ShapeGeometry(sh), { shader, textureWidth: W(), textureHeight: H(), clipBias: 0.003, multisample: 2 }); m.rotation.x = -Math.PI / 2; m.position.y = y; m.name = 'water';
  const u = m.material.uniforms; u.tNoise.value = S.U.uNoise.value; u.uMurk.value = look.murk ?? 0.5; u.uScum.value = look.scum ?? 0; u.uPow.value = look.pow ?? 3.6; if (look.steep) u.uSteep.value.setRGB(...look.steep); u.uPlan.value = S.planTex; u.uPlanAt.value = S.U.uPlanAt.value; u.uTime = S.U.uTime; u.uLamp = S.U.uLamp; u.uSkyC = S.U.uSky; u.uBody.value.set(look.body); u.uDeep.value.set(look.deep);
  // drawn afresh at once when the eye moves, every third frame while it stands
  const draw = m.onBeforeRender, seen = new Float32Array(16); let k = 0;
  const mid = new Vector3(poly.reduce((a, [x]) => a + x / poly.length, 0), 0, poly.reduce((a, [, z]) => a + z / poly.length, 0)); let there = false;
  m.onBeforeRender = function (r, scene, camera) { const e = camera.matrixWorld.elements; if (!there) { there = true; if (m.parent) m.parent.localToWorld(mid); } if (e[13] > 13 || Math.hypot(e[12] - mid.x, e[14] - mid.z) > 60) { u.uFlat.value = 1; seen.fill(0); return; } u.uFlat.value = 0; let same = true; for (let i = 0; i < 16; i++) { if (Math.abs(seen[i] - e[i]) > 2e-4) same = false; seen[i] = e[i]; } if (same && ++k % 3) return; const off = skip().filter((o) => o.visible); for (const o of off) o.visible = false; draw.call(this, r, scene, camera); for (const o of off) o.visible = true; };
  m.userData.update = () => { if (!renderer) return; renderer.getDrawingBufferSize(size); const t = m.getRenderTarget(); if (t.width !== W() || t.height !== H()) t.setSize(W(), H()); };
  m.userData.applyColors = (col, night) => { u.uLight.value = 1 - 0.955 * night; u.uSun.value.copy(S.sunDir || u.uSun.value); u.uSunCol.value.setRGB(1, 0.93, 0.8).multiplyScalar(1 - night * 0.9); };
  return m;
}
