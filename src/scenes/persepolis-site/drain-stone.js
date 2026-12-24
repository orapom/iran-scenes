// The stone of the drains and its light. No sun comes there, so the light is worked out on the spot: today a string of lamps along one wall every four metres (the base's photographs), day and night alike; as built the little day that falls through the
// openings and the way down, and hardly anything by night. Rock with the marks of the pick, dressed blocks, slabs overhead, trodden silt.
import { MeshBasicMaterial, Vector4 } from 'three';
import { noiseTex, lampU } from './stone.js';
import { RUN, DR, DOWN, VENTS } from './drain-plan.js';
import { toSite } from './frame.js';

export const EVERY = 4.2, SIDE = 0.4;   // the lamps' distance; how far off the middle they hang
// each straight piece: from, to (terrace metres)
const LEGS = [...RUN.slice(1).map((q, i) => [...RUN[i], ...q]), [(DOWN.x0 + DOWN.x1) / 2, DOWN.z1 + 0.4, (DOWN.x0 + DOWN.x1) / 2, 152.5]];
export const lampsOn = (k) => { const [a, b, c, d] = LEGS[k], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.floor(L / EVERY)); return Array.from({ length: n }, (_, i) => { const s = (i + 0.5) * L / n; return [a + (c - a) * s / L - (d - b) / L * SIDE, b + (d - b) * s / L + (c - a) / L * SIDE]; }); };
export function drainStone(kind, C) {
  const m = new MeshBasicMaterial({ color: 0xffffff }), f = (x) => Number(x).toFixed(3), co = Math.cos(Math.PI * 21 / 180), si = Math.sin(Math.PI * 21 / 180), day = [[...[(DOWN.open[0] + DOWN.open[1]) / 2, (DOWN.open[2] + DOWN.open[3]) / 2], 2.2], ...VENTS.slice(4, 7).map((v) => [v[0], v[1], 1.1])];
  m.onBeforeCompile = (sh) => { sh.uniforms.nTex = { value: noiseTex() }; sh.uniforms.sunB = lampU.sunB; sh.uniforms.lampK = lampU.lampK; sh.uniforms.legs = { value: LEGS.map((q) => new Vector4(...q)) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vD, vDn;').replace('#include <project_vertex>', '#include <project_vertex>\nvD = (modelMatrix * vec4(transformed, 1.0)).xyz; vDn = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vD, vDn; uniform sampler2D nTex; uniform float sunB, lampK; uniform vec4 legs[${LEGS.length}];
      float litBy(vec3 P, vec3 N, vec3 L, float r) { vec3 d = L - P; float q = dot(d, d); return (0.18 + 0.82 * max(0.0, dot(N, d) / sqrt(q))) * r / (0.35 + q); }`).replace('#include <opaque_fragment>', `
      vec3 P9 = vec3(vD.x * ${f(co)} - vD.z * ${f(si)}, vD.y, vD.x * ${f(si)} + vD.z * ${f(co)}), N9 = normalize(vec3(vDn.x * ${f(co)} - vDn.z * ${f(si)}, vDn.y, vDn.x * ${f(si)} + vDn.z * ${f(co)})); vec2 q9 = abs(N9.y) > 0.6 ? P9.xz : vec2(P9.x + P9.z, P9.y);
      vec4 a9 = texture2D(nTex, q9 * 0.23), b9 = texture2D(nTex, q9 * 1.1 + 0.3), c9 = texture2D(nTex, q9 * 4.3); float nk = 1.0 - smoothstep(0.004, 0.03, length(fwidth(q9)));
      ${kind === 'floor' ? 'vec3 al = mix(vec3(0.4, 0.33, 0.25), vec3(0.52, 0.45, 0.36), a9.r) * (0.8 + 0.4 * b9.g); vec2 bp = (c9.rg - 0.5) * 0.9 * nk + (b9.rg - 0.5) * 0.6;' : `vec3 al = mix(vec3(0.46, 0.41, 0.34), vec3(0.58, 0.54, 0.47), a9.g) * (0.82 + 0.36 * b9.r);
        // the pick's strokes: short slanting runs, their rims catching the light
        vec2 k9 = mat2(0.82, 0.57, -0.57, 0.82) * q9; float st = texture2D(nTex, k9 * vec2(1.7, 6.0)).r, su = texture2D(nTex, k9 * vec2(1.7, 6.0) + vec2(0.0, 0.02)).r; float pk = ${kind === 'roof' ? '1.0' : '0.75 * smoothstep(0.42, 0.62, a9.b)'}; al *= 0.92 + 0.16 * c9.b; al *= 1.0 - 0.14 * pk * smoothstep(0.55, 0.75, st) * nk; vec2 bp = vec2(0.0, (st - su) * 3.2) * pk * nk + (b9.rg - 0.5) * 0.5;`}
      vec3 t9 = normalize(cross(N9, vec3(0.13, 0.97, 0.2))), u9 = cross(N9, t9); N9 = normalize(N9 + t9 * bp.x + u9 * bp.y); vec3 lt = vec3(0.0);
      ${C ? '' : `for (int i = 0; i < ${LEGS.length}; i++) { vec2 A = legs[i].xy, D = legs[i].zw - A; float L = length(D), n = max(1.0, floor(L / ${f(EVERY)})); D /= L; float s = dot(P9.xz - A, D), k = clamp(floor(s * n / L), 0.0, n - 1.0); for (float e = -1.0; e < 2.0; e += 1.0) { float j = k + e; if (j < 0.0 || j > n - 1.0) continue; vec2 l = A + D * (j + 0.5) * L / n + vec2(-D.y, D.x) * ${f(SIDE)}; float fy = ${f(DR.y + DR.h - 0.28)} - ${f(DR.fall)} * max(0.0, P9.z - 152.6); if (distance(l, P9.xz) < 9.0) lt += vec3(1.0, 0.74, 0.44) * litBy(P9, N9, vec3(l.x, fy, l.y), 0.62); } }`}
      ${day.map(([x, z, r]) => `lt += vec3(0.8, 0.9, 1.0) * sunB * (1.0 - 0.96 * lampK) * litBy(P9, N9, vec3(${f(x)}, 0.6, ${f(z)}), ${f(r * 1.7)});`).join(' ')}
      lt += vec3(1.0, 0.85, 0.65) * ${C ? '0.02 + vec3(0.03, 0.035, 0.04) * sunB * (1.0 - lampK)' : '0.022'}; outgoingLight = al * lt * 1.9;
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'pss-drain-' + kind + C; return m;
}
export const lampAt = (k) => lampsOn(k).map(([x, z]) => toSite(x, DR.y + DR.h - 0.28 - DR.fall * Math.max(0, z - 152.6), z));
export const LEGN = LEGS.length;
export const meta = {
  id: 'persepolis-site/drain-stone', name: { fa: 'سنگ و نور آبراهه‌ها', en: 'The drains\' stone and light' }, kind: 'material', place: 'persepolis-site', made: 'code', sources: ['places/persepolis-site/NOTES.md#the-drains'],
};
export function build(ctx = {}) { return drainStone('wall', ctx.era === 'complete'); }
