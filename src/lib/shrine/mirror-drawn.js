// Mirror work after a real wall: the drawing of mirror-draw.js made into glass. Every piece is a plane mirror of its own, set about one degree out of true,
// so from near one sees the room, its lamps and the people in it broken up piece by piece; cut faces and the bevels of the bars throw it further off.
// White plaster shows in the joints, a dark edge beside the bars; coloured glass lies over silver: its surface mirrors white, its silver in colour.
// From afar pieces smaller than a few pixels are gathered into groups that stay a few pixels wide, so nothing crawls and nothing goes grey.
//   const P = drawnMirror(ctx, S, { pattern: scrollPattern(), room });  scene.add(P.mesh())        one panel, its middle at the origin, looking to +z
//   any mesh whose uv are metres from a panel's middle can wear P.material; it repeats panel by panel, and no two panels lean alike
//   the drawing is coarse at first and fine after a second or so (P.ready, a promise); now: true draws it at once
//   options: px (2048; 1024 for phones), room (a mirrorRoom, or its options), loose (1): how far out of true, joint: [r, g, b], gain (1.4), flash (3.5): the small lights, seed
import { Mesh, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils, Vector2, Vector3 } from 'three';
import { D_MM, LEAN, drawSheet, drawSheetLater, made } from './mirror-draw.js';
import { later } from '../ready.js';
import { mirrorRoom, rmHead } from './mirror-room.js';

const VERT = `varying vec2 vP; varying vec3 vW, vNw;
#include <common>
#include <fog_pars_vertex>
void main() { vP = vec2(uv.x, -uv.y) * 1000.0; vec4 q = vec4(position, 1.0); vec3 n = normal;
  #ifdef USE_INSTANCING
  q = instanceMatrix * q; n = mat3(instanceMatrix) * n;
  #endif
  q = modelMatrix * q; vW = q.xyz; vNw = mat3(modelMatrix) * n; vec4 mvPosition = viewMatrix * q; gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const FRAG = `precision highp float; precision highp sampler2D;
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uSheet, uMean; uniform vec2 uHalf; uniform float uS, uLoose, uGain, uSeed; uniform vec3 uCols[16], uJoint; uniform float uBar, uFlash;
varying vec2 vP; varying vec3 vW, vNw;
${rmHead}
vec3 h3(vec3 q) { return fract(sin(vec3(dot(q, vec3(12.99, 78.23, 3.71)), dot(q, vec3(39.35, 11.13, 7.13)), dot(q, vec3(73.1, 27.9, 1.93)))) * 43758.55); }
vec3 V, N, Tx, Ty;
vec3 mirror(vec2 l) { return reflect(V, normalize(N + Tx * l.x + Ty * l.y)); }
vec3 glass(vec3 R, vec3 tint, float cs) { float F = 0.05 + 0.95 * pow(1.0 - cs, 5.0); return R * (F + (1.0 - F) * tint); }
// the many small bulbs, candles and cut drops of the hall: a few pieces at a time throw one of them straight at the eye, others as one walks
vec3 flash(vec3 h, float px) { float a = fract(h.x * 7.0 + h.y * 3.0 + dot(V, vec3(9.3, 12.1, 7.7)) * (0.6 + h.y)); vec3 c = h.z < 0.45 ? vec3(1.0, 0.97, 0.9) : (h.z < 0.7 ? vec3(0.5, 1.0, 0.66) : (h.z < 0.85 ? vec3(0.72, 0.8, 1.0) : vec3(1.0, 0.8, 0.6))); return c * uFlash * smoothstep(0.9, 0.985, a) * (0.25 + 3.2 * pow(fract(h.x * 19.0 + h.z * 5.0), 5.0)) * smoothstep(0.3, 2.0, px); }
// one point of the drawing, near enough that its pieces are seen
vec3 near_(vec2 p, vec3 W, float px, vec3 amb) {
  vec2 cell = floor((p + uHalf) / (2.0 * uHalf)), q = p - cell * 2.0 * uHalf, sg = vec2(q.x < 0.0 ? -1.0 : 1.0, q.y < 0.0 ? -1.0 : 1.0), t = abs(q) * uS;
  ivec2 lim = textureSize(uSheet, 0) - 1, i0 = clamp(ivec2(floor(t - 0.5)), ivec2(0), lim), i1 = min(i0 + 1, lim); vec2 f = clamp(t - 0.5 - vec2(i0), 0.0, 1.0);
  vec4 A = texelFetch(uSheet, i0, 0), B = texelFetch(uSheet, ivec2(i1.x, i0.y), 0), C = texelFetch(uSheet, ivec2(i0.x, i1.y), 0), D = texelFetch(uSheet, i1, 0), M = f.x < 0.5 ? (f.y < 0.5 ? A : C) : (f.y < 0.5 ? B : D);
  float d = mix(mix(A.a, B.a, f.x), mix(C.a, D.a, f.x), f.y) * ${D_MM.toFixed(1)}; vec3 b = floor(M.rgb * 255.0 + 0.5); float gl = floor(b.z / 16.0), tone = (b.z - gl * 16.0) / 15.0;
  vec3 h = h3(vec3(b.xy + b.z * 0.37, dot(cell, vec2(3.0, 7.0)) + dot(sg, vec2(1.3, 2.7)) + uSeed)); bool bar = gl == uBar;
  vec2 l = (b.xy - 127.5) / 127.5 * ${LEAN.toFixed(2)} * sg; l += (h.xy - 0.5) * 0.024; l *= uLoose; if (bar) l *= 0.45; else if (h.z > 0.92) l += (h3(h * 91.0).xy - 0.5) * 0.34 * uLoose;   // a few sit well out of true and catch a lamp
  l += 0.0022 * sin(p.yx * 0.16 + h.xy * 40.0);   // the glass is never quite flat
  vec2 gr = vec2(B.a - A.a + D.a - C.a, C.a - A.a + D.a - B.a); float gm = length(gr);
  if (bar && gm > 1e-4) l -= gr / gm * sg * 0.14 * smoothstep(1.7, 1.2, d);                                                            // the bevel of a bar
  vec3 r = mirror(l), R = rmRoom(W, r, clamp(log2(px * 1.9), 0.0, 4.0) , 0.0); float cs = clamp(dot(-V, N), 0.0, 1.0);
  vec3 c = glass(R, uCols[int(gl)] * (gl > 1.5 ? 0.4 + 1.3 * tone : 0.9 + 0.14 * tone), cs); if (bar) c = c * 1.05 + mix(0.07, 0.6, smoothstep(0.9, 3.0, px)) * amb;   // a bar is broad and calm: it holds a paler, softer piece of the room
  else c += flash(h, px) * 0.8 * mix(vec3(1.0), uCols[int(gl)], 0.6);
  c *= 1.0 + 0.1 * sin(p.x * 1.1 + 4.0 * sin(p.y * 0.031 + h.x * 9.0) + h.y * 30.0) * sin(p.x * 0.37 + p.y * 0.06 + h.x * 20.0) * smoothstep(1.2, 0.3, px);   // streaks of old silver
  float e = max(px * 0.6, 0.12), lw = bar ? 0.55 : 0.34, ln = (1.0 - smoothstep(lw - e, lw + e, d)) * min(1.0, 2.6 * lw / (lw + e));
  // the joints: a raised bead of plaster and ground edge that shines along one slant and stays dim along the others
  vec2 gd = gm > 1e-4 ? gr / gm * sg : vec2(0.0); float sh = pow(abs(dot(gd, normalize(vec2(0.55 - 1.2 * V.x, 0.8 + V.y)))), 6.0);
  vec2 wv = 0.5 + 0.5 * sin(p.xy * vec2(0.021, 0.017) + 2.3 * sin(p.yx * vec2(0.013, 0.019)) + V.xy * 5.0); float see = smoothstep(0.35, 0.95, wv.x);   // they catch the light here and there, elsewhere they are a hair
  vec3 joint = mix(c * 0.72, uJoint * amb, see * (0.25 + 0.3 * h.z)) * (0.85 + 2.3 * sh * see), dark = vec3(0.03, 0.06, 0.07) + amb * vec3(0.12, 0.5, 0.62) * smoothstep(0.62, 0.85, wv.y) * 0.8;
  // the ground edge inside the joint takes the light on the side that looks to it
  if (!bar && gm > 1e-4) c *= 1.0 + 0.1 * smoothstep(1.4, 0.7, d) * dot(gr / gm * sg, normalize(vec2(0.4, 0.9)));
  return mix(c, bar ? dark : joint, ln);
}
// a point too far for that: groups of pieces that stay about three pixels wide, two sizes, sample by sample
vec3 far_(vec2 p, vec3 W, float px, vec3 amb, float pick) {
  vec2 cell = floor((p + uHalf) / (2.0 * uHalf)), t = abs(p - cell * 2.0 * uHalf) / uHalf; vec4 m = textureLod(uMean, t, max(0.0, log2(px * uS / 4.0)));
  float lv = max(0.0, log2(px * 2.3 / 11.0)), l0 = floor(lv), k = smoothstep(0.25, 0.75, lv - l0), cs = clamp(dot(-V, N), 0.0, 1.0); vec3 o = vec3(0.0);
  l0 += step(pick, k); float s = 11.0 * exp2(l0); vec2 u = vec2(p.x + p.y, p.x - p.y) / (1.4142 * s), f = floor(u), g = u - f; vec3 h = h3(vec3(f, l0 * 5.0 + uSeed + step(g.x, g.y)));   // each sample takes one of the two sizes
  vec2 l = (h.xy - 0.5) * (h.z > 0.86 ? 0.3 : 0.075) * uLoose; o = rmRoom(W, mirror(l), 2.0, 0.35) * (0.74 + 0.36 * fract(h.z * 9.0)) * mix(vec3(1.0), 0.75 + 0.5 * h.zxy, 0.6);
  { vec2 u2 = p / (0.55 * s), f2 = floor(u2); o += flash(h3(vec3(f2, l0 * 3.0 + uSeed)).yzx, 9.0) * 3.2 * smoothstep(0.45, 1.0, 0.5 + 0.5 * sin(p.x * 0.0061 + 2.0 * sin(p.y * 0.0047 + V.x * 3.0)) * sin(p.y * 0.0083 + 1.7 * sin(p.x * 0.0052) + V.y * 4.0)) *   // in drifts
      smoothstep(0.75, 0.3, length(u2 - f2 - 0.5)); }
  // colours and bars stand out a little more than their mean, or the drawing drowns in the glitter
  vec3 t2 = m.rgb * pow(max(m.rgb, vec3(0.004)) / max(m.r, max(m.g, m.b)), vec3(0.75)) * 1.55; return mix(uJoint * amb * 0.8, glass(o, t2, cs) * 1.12, mix(1.0, m.a, 0.45));
}
void main() {
  V = normalize(vW - cameraPosition); N = normalize(vNw); if (dot(N, V) > 0.0) N = -N;
  vec2 dx = dFdx(vP), dy = dFdy(vP); vec3 Px = dFdx(vW), Py = dFdy(vW); float det = dx.x * dy.y - dx.y * dy.x; det = abs(det) < 1e-9 ? 1e-9 : det;
  Tx = normalize((Px * dy.y - Py * dx.y) / det); Ty = normalize((Py * dx.x - Px * dy.x) / det);
  float px = max(length(dx), length(dy)), k = smoothstep(3.2, 6.5, px); vec3 c = vec3(0.0), amb = textureLod(rmCube, N, 6.0).rgb * rmGain * 1.25; amb = mix(vec3(dot(amb, vec3(0.3, 0.6, 0.1))), amb, 0.3) + 0.12;
  int n = px < 0.45 ? 1 : (px < 2.4 || k >= 1.0 ? 2 : 4); for (int i = 0; i < n; i++) { vec2 o = n == 1 ? vec2(0.0) : n == 2 ? (i == 0 ? vec2(-0.25) : vec2(0.25)) : (i == 0 ? vec2(-0.125, -0.375) : (i == 1 ? vec2(0.375, -0.125) : (i == 2 ? vec2(0.125, 0.375) : vec2(-0.375, 0.125)))), p = vP + dx * o.x + dy * o.y; vec3 W = vW + Px * o.x + Py * o.y;
    float e = (float(i) + 0.5) / float(n);   // near or far, sample by sample, so that neither is paid for twice
    c += min(k > e ? far_(p, W, px, amb, fract(e * 2.0 + 0.25)) : near_(p, W, n == 1 ? px : px * (n == 2 ? 0.7 : 0.5), amb), vec3(6.0)); }
  gl_FragColor = vec4(c / float(n) * uGain, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
export function drawnMirror(ctx, S, o = {}) {
  const P = o.pattern, px = o.px ?? 2048, first = o.now || made(P, px) ? px : Math.min(px, 384), T = drawSheet(P, { px: first }), room = o.room?.U ? o.room : mirrorRoom(ctx, o.room), w = P.hw / 500, h = P.hh / 500;
  const cols = Array.from({ length: 16 }, (_, i) => new Vector3(...(T.colours[i] ?? [0, 0, 0])));
  const m = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, fog: true, defines: { LAMPS: Math.max(1, room.lamps.length) }, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), ...room.U, uSheet: { value: T.map }, uMean: { value: T.mean }, uHalf: { value: new Vector2(P.hw, P.hh) }, uS: { value: T.s }, uLoose: { value: (o.loose ?? 1) * 0.6 }, uGain: { value: o.gain ?? 1.4 }, uSeed: { value: o.seed ?? 0 }, uCols: { value: cols }, uJoint: { value: new Vector3(...(o.joint ?? [0.8, 0.75, 0.64])) }, uFlash: { value: o.flash ?? 3.5 }, uBar: { value: T.names.indexOf('bar') } } });
  // the fine sheet follows a moment later, drawn in slices
  const ready = first === px ? Promise.resolve() : later(drawSheetLater(P, { px }), 'mirror drawing').then((t) => { const u = m.uniforms; u.uSheet.value = t.map; u.uMean.value = t.mean; u.uS.value = t.s; });
  room.hide.push(m); m.onBeforeRender = () => room.seen?.(); const setNight = (n) => room.setNight(n); setNight(0);
  return { material: m, room, w, h, sheet: T, ready, setNight, mesh(W = w, H = h) { const g = new PlaneGeometry(W, H), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - 0.5) * W, (u.getY(i) - 0.5) * H); return new Mesh(g, m); } };
}
