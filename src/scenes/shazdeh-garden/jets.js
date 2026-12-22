// The fountains (r02, r03, r11, r14, r28, r33): five jets in a row in the big pool, of uneven height (the middle one and
// the outer ones tall, up to ~5 m), five in the upper pool, single low ones in the channel of some terraces, each from a
// small stone or bronze nozzle. A jet is a thin rising stem breaking into drops that drift aside and fall: drawn on
// upright strips that turn to the eye, the drops made in the shader from moving noise.
import { Group, InstancedMesh, PlaneGeometry, ShaderMaterial, Object3D, InstancedBufferAttribute, CylinderGeometry, DoubleSide } from 'three';
import { shared, stonework } from './context.js';
import { waterUniforms } from './water.js';
import { BIG, UP, TOP, WALL_H, NB, bay } from './layout.js';

export const meta = {
  id: 'shazdeh-garden/jets', name: { fa: 'فواره‌ها', en: 'Fountains' }, kind: 'water', place: 'shazdeh-garden', made: 'code',
  size: { w: 15, d: 283, h: 20 }, sources: ['places/shazdeh-garden/NOTES.md#plan'], budget: { tris: 3000 },
};
// [x, y, z, height, wind drift]
export const JETS = [];
[4.6, 2.9, 5.0, 2.4, 4.2].forEach((h, i) => JETS.push([(i - 2) * 3.5, WALL_H + 0.13, (BIG.z0 + BIG.z1) / 2, h]));
[2.4, 3.0, 3.8, 2.7, 2.2].forEach((h, i) => JETS.push([(i - 2) * 3.5, TOP + 0.02, (UP.z0 + UP.z1) / 2, h]));
JETS.push([0, -0.06, -18, 1.1]);
for (let k = 2; k < NB; k += 2) { const [a, b] = bay(k); JETS.push([0, k * WALL_H - 0.06, (a + b) / 2, 0.9 + (k % 3) * 0.25]); }

export function build(ctx) {
  const S = shared(ctx), M = stonework(S), group = new Group(), n = JETS.length;
  const g = new PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const mat = new ShaderMaterial({ uniforms: waterUniforms(S), transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: /* glsl */`
      attribute vec4 aJet; varying vec2 vP; varying float vH, vPh; varying vec3 vW;
      void main() {
        vH = aJet.w; vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vPh = c.x * 0.31 + c.z * 0.17;
        vec2 d = normalize(cameraPosition.xz - c.xz + vec2(1e-4)); float w = 0.5 + vH * 0.34;
        vP = vec2(position.x * w, position.y * vH * 1.04);
        vW = c + vec3(d.y, 0.0, -d.x) * vP.x + vec3(0.0, vP.y, 0.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tNoise; uniform float uTime, uNight, uLamp, uHazeK; uniform vec3 uLampCol, uHaze;
      varying vec2 vP; varying float vH, vPh; varying vec3 vW;
      void main() {
        float f = vP.y / vH, x = vP.x, t = uTime;
        float sway = (texture2D(tNoise, vec2(vPh, t * 0.03)).r - 0.5) * 0.35 * f * f * vH * 0.4;
        x -= sway;
        // the stem: thin, wavering, thickening into clots toward the top
        float n1 = texture2D(tNoise, vec2(vPh + x * 0.7, vP.y * 0.16 - t * 0.55)).g, n2 = texture2D(tNoise, vec2(x * 2.2 + vPh, vP.y * 0.9 - t * 1.5)).a;
        float w = 0.022 + 0.05 * f + 0.05 * smoothstep(0.75, 1.0, f);
        float stem = smoothstep(w, w * 0.25, abs(x + (n1 - 0.5) * 0.10 * f)) * smoothstep(0.28, 0.6, n2 + 0.55 * (1.0 - f)) * smoothstep(1.0, 0.93, f + (n1 - 0.5) * 0.1);
        // the drops falling back: an envelope opening downward, denser near the axis and on the lee side
        float env = (0.05 + 0.16 * sqrt(max(0.0, 1.0 - f))) * vH * 0.62;
        float side = exp(-pow((x - 0.05 * vH * (1.0 - f)) / env, 2.0) * 2.2);
        float d1 = texture2D(tNoise, vec2(x * 1.9 + vPh * 3.0, vP.y * 0.55 + t * 0.75)).a, d2 = texture2D(tNoise, vec2(x * 3.7, vP.y * 1.1 + t * 1.15 + vPh)).a;
        float drops = smoothstep(0.62, 0.8, d1 * 0.62 + d2 * 0.5) * side * smoothstep(1.0, 0.88, f) * smoothstep(0.0, 0.12, f);
        float mist = side * 0.10 * smoothstep(0.98, 0.7, f) * (0.5 + n1);
        float splash = smoothstep(0.10, 0.0, f * vH * 0.6) * exp(-pow(x / (0.10 * vH + 0.1), 2.0)) * smoothstep(0.4, 0.7, d2 + 0.2);
        float a = clamp(stem * 0.9 + drops * 0.75 + mist + splash * 0.7, 0.0, 0.95); if (a < 0.01) discard;
        vec3 c = vec3(0.93, 0.95, 0.96) * mix(1.0, 0.10, uNight) + uLamp * uLampCol * (0.35 + 0.9 * exp(-vP.y * 0.7));
        float dist = length(cameraPosition - vW); c = mix(c, uHaze, clamp(1.0 - exp(-pow(uHazeK * dist, 2.0)), 0.0, 0.9));
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const m = new InstancedMesh(g, mat, n), o = new Object3D(), at = new Float32Array(n * 4);
  const noz = new InstancedMesh(new CylinderGeometry(0.11, 0.14, 0.3, 10), M.wet, n);
  JETS.forEach(([x, y, z, h], i) => { o.position.set(x, y, z); o.updateMatrix(); m.setMatrixAt(i, o.matrix); at.set([x, y, z, h], i * 4); o.position.y = y + 0.02; o.updateMatrix(); noz.setMatrixAt(i, o.matrix); });
  g.setAttribute('aJet', new InstancedBufferAttribute(at, 4)); m.frustumCulled = false; m.renderOrder = 3; m.userData.noCollide = true; noz.frustumCulled = false;
  group.add(m, noz);
  group.userData.update = (t) => { mat.uniforms.uTime.value = t; };
  group.userData.applyColors = (col, night) => { mat.uniforms.uNight.value = night; mat.uniforms.uHazeK.value = S.env.hazeK; };
  return group;
}
