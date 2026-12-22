// Downstream the river slides over the edge of the stone apron in one long low fall and breaks white below (r45, r47).
import { Mesh, Group, ShaderMaterial, Color, BufferGeometry, Float32BufferAttribute } from 'three';
import { W, WEIR } from './kit.js';
import { shared } from './context.js';
import { NEAR, FAR } from './ground.js';
export const meta = {
  id: 'si-o-se-pol/weir', name: { fa: 'آبشار پایین‌دست پل', en: 'The weir downstream' }, kind: 'water', place: 'si-o-se-pol', made: 'code',
  size: { w: 328.8, d: 700, h: 1.05 }, sources: ['places/si-o-se-pol/NOTES.md#deck-and-banks'], budget: { tris: 400 },
};
export const LOW = -1.05;   // the river's level below the fall (estimated from r45)
export function build(ctx) {
  const S = shared(ctx), edge = -W - WEIR, u = { tNoise: { value: S.tex.noise }, uTime: { value: 0 }, uNight: S.U.uNight, uLamp: S.U.uLamp, uSky: { value: new Color('#cfdbe6') }, uBody: { value: new Color('#3a7590') }, uHaze: { value: new Color('#dbe2e6') }, uHazeK: { value: 0.002 } };
  const mat = new ShaderMaterial({ uniforms: u,
    vertexShader: 'varying vec3 vL, vW; void main() { vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */`uniform sampler2D tNoise; uniform float uTime, uNight, uLamp, uHazeK; uniform vec3 uSky, uBody, uHaze; varying vec3 vL, vW;
      void main() { float d = ${edge.toFixed(2)} - vL.z; vec3 v = cameraPosition - vW; float dist = length(v); v /= dist;
        vec2 p = vL.xz; float t = uTime;
        vec2 s = (texture2D(tNoise, p * vec2(0.13, 0.09) + vec2(0.0, t * 0.05)).rg + texture2D(tNoise, p * vec2(0.51, 0.37) + vec2(t * 0.02, t * 0.11)).gb - 1.0) * mix(0.5, 0.12, smoothstep(20.0, 160.0, dist));
        vec3 n = normalize(vec3(s.x, 1.0, s.y)); float fr = 0.04 + 0.96 * pow(1.0 - max(0.03, dot(n, v)), 5.0);
        vec3 c = mix(uBody * (0.9 + 0.35 * s.x), uSky * vec3(0.62, 0.78, 0.92), clamp(0.16 + fr * 0.55, 0.0, 0.62));
        // the falling sheet: long streaks running down; below it a boil of foam that thins out downstream
        float fall = step(d, 1.02), st = texture2D(tNoise, vec2(p.x * 0.9, vL.y * 0.35 + t * 0.9)).a * 0.6 + texture2D(tNoise, vec2(p.x * 0.21, vL.y * 0.2 + t * 0.5)).g * 0.5;
        float f1 = texture2D(tNoise, p * 0.23 + vec2(0.0, t * 0.09)).r, f2 = texture2D(tNoise, p * 0.9 + vec2(0.03 * t, t * 0.21)).a;
        float boil = smoothstep(0.35, 0.75, 0.55 * f1 + 0.55 * f2 + 0.75 * exp(-(d - 1.0) / 2.6) - 0.16);
        float w = mix(boil * exp(-max(0.0, d - 1.0) / 7.0), smoothstep(0.3, 0.85, st + 0.45 * smoothstep(-0.1, -1.0, vL.y)), fall);
        c = mix(c, mix(vec3(0.93, 0.95, 0.96), vec3(0.055, 0.055, 0.07) + vec3(0.09, 0.035, 0.008) * uLamp, uNight), w * 0.85);
        c = mix(c, uHaze, clamp(1.0 - exp(-pow(uHazeK * dist, 2.0)), 0.0, 0.85));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const x0 = FAR, x1 = NEAR, P = [], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), N = 5;
  for (let i = 0; i < N; i++) { const f = (t) => [LOW * t * t, edge - 1.0 * t], [ya, za] = f(i / N), [yb, zb] = f((i + 1) / N); q([x0, ya, za], [x1, ya, za], [x1, yb, zb], [x0, yb, zb]); }
  q([x0, LOW, edge - 1], [x1, LOW, edge - 1], [x1, LOW, edge - 900], [x0, LOW, edge - 900]);
  const idx = []; for (let i = 0; i < P.length; i += 9) idx.push(P.slice(i, i + 3), P.slice(i + 6, i + 9), P.slice(i + 3, i + 6));
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(idx.flat(), 3)); g.computeVertexNormals();
  mat.side = 2;
  const m = new Mesh(g, mat), G = new Group(); G.add(m);
  G.userData.update = (t) => { u.uTime.value = t; };
  G.userData.applyColors = (col, night) => { u.uSky.value.copy(col.sky3); u.uBody.value.set('#3a7590').lerp(new Color('#04080e'), night); };
  G.userData.haze = (c, k) => { u.uHaze.value.copy(c); u.uHazeK.value = k; };
  return G;
}
