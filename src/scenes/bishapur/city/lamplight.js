// The oil lamps of the complete city by night: a small flame over each clay lamp (one instanced quad that faces the eye) and
// the light the nearest ones throw on the plaster, worked out in the walls' own shader (plaster-material.js): no real lights,
// no shadows, nothing at all by day. A few of the vaulted rooms have a lamp inside, seen as a faint warm light in the door.
// The lamps are a supposition: no lamp was found in place.
import { InstancedMesh, InstancedBufferAttribute, PlaneGeometry, ShaderMaterial, AdditiveBlending, Object3D, Vector4, Vector3, Group } from 'three';

export const meta = {
  id: 'bishapur/city-lamplight', name: { fa: 'روشنایی چراغ‌های روغنی (بازسازی)', en: 'Oil lamps by night (reconstruction)' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 0.12, d: 0.12, h: 0.2 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 2 },
};
export const LIGHTS = 12;   // how many of them light the walls at once: those nearest a point 16 m before the eye
export const uLamp = { value: Array.from({ length: LIGHTS }, () => new Vector4(0, -1e4, 0, 0)) }, uLampOn = { value: 0 };
// GLSL: the light falling on a point p with the normal n, soft near the flame and gone at 5 m
export const lampGLSL = `uniform vec4 uLamp[${LIGHTS}]; uniform float uLampOn;
  float lampLight(vec3 p, vec3 n) { float s = 0.0; for (int i = 0; i < ${LIGHTS}; i++) { vec3 d = uLamp[i].xyz - p; float q = dot(d, d); if (q < 25.0) { float w = 1.0 - q / 25.0; s += uLamp[i].w * sqrt(max(0.0, dot(n, d) / sqrt(q + 0.0001))) * w * w / (0.5 + q); } } return s; }`;

// the same light on a stone of ../mats.js (the columns, their steps, the statue)
export function litByLamps(m, k = 0.2) {
  const base = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    base(sh, r); sh.uniforms.uLamp = uLamp; sh.uniforms.uLampOn = uLampOn;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${lampGLSL}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n if (uLampOn > 0.01) reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.5, 0.19) * (${k.toFixed(3)} * uLampOn * lampLight(vTP, normalize(vTN)));`);
  };
  m.customProgramCacheKey = () => key + '-lamps' + k; return m;
}
// at: [x, y, z, radius of the clay lamp] each; the flame stands on it, its halo six radii wide
export function flames(at) {
  const m = new ShaderMaterial({ uniforms: { uLampOn }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute float aK; varying vec2 vQ; void main() { vQ = position.xy * 2.0; vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      c.xyz -= normalize(c.xyz) * min(aK * 5.0, 1.0); c.xy += position.xy * aK * 12.0; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `varying vec2 vQ; uniform float uLampOn; void main() { vec2 q = vQ * 6.0; float r = length(vQ), y = (q.y + 1.0) / 2.9;
      float w = 0.62 * sqrt(clamp(y, 0.0, 1.0)) * (1.0 - clamp(y, 0.0, 1.0)) * 2.0, f = (1.0 - smoothstep(w * 0.6, w * 1.15 + 0.02, abs(q.x))) * step(0.0, y) * step(y, 1.0);
      float halo = pow(max(0.0, 1.0 - r), 3.0) * 0.34;
      vec3 c = mix(vec3(1.0, 0.5, 0.13), vec3(1.0, 0.86, 0.52), f * (1.0 - 0.6 * y)) * f + vec3(1.0, 0.52, 0.2) * halo; gl_FragColor = vec4(c * uLampOn, 1.0); }` });
  const M = new InstancedMesh(new PlaneGeometry(1, 1), m, at.length), o = new Object3D(), k = new Float32Array(at.length);
  at.forEach((p, i) => { o.position.set(p[0], p[1] + p[3] * 1.9, p[2]); o.updateMatrix(); M.setMatrixAt(i, o.matrix); k[i] = p[3]; });
  M.geometry.setAttribute('aK', new InstancedBufferAttribute(k, 1)); M.frustumCulled = false; M.visible = false; M.name = 'city-flames'; M.raycast = () => {};
  return M;
}
// the lights nearest a point 16 m before the eye, chosen again when it has moved 1 m; the farthest of them fade out, so none jumps
export function lampPicker(lights) {
  const was = new Vector3(1e9, 0, 0), eye = new Vector3();
  return (cam) => {
    if (!uLampOn.value) return; cam.getWorldDirection(eye).multiplyScalar(16).add(cam.position); if (eye.distanceToSquared(was) < 1) return; was.copy(eye);
    const s = lights.map((l) => [Math.hypot(l[0] - eye.x, l[1] - eye.y, l[2] - eye.z), l]).sort((a, b) => a[0] - b[0]), end = s[LIGHTS]?.[0] ?? 1e9;
    uLamp.value.forEach((v, i) => { const e = s[i]; if (e) v.set(e[1][0], e[1][1], e[1][2], e[1][3] * Math.min(1, (end - e[0]) / 4)); else v.w = 0; });
  };
}
export function build() { const g = new Group(), f = flames([[0, 0, 0, 0.06]]); uLampOn.value = 1; f.visible = true; g.add(f); return g; }
