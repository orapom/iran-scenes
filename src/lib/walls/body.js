// One body for every stone and brick. A body is an instance: eight points of its outline (metres, in its own plane), depth, edge, bulge, roughness, colour.
// The vertex shader makes the block from them (rounded outline, bevel, sides that run back into the wall, broken surface), so no two are alike and none is stored as a mesh.
import { BufferGeometry, Float32BufferAttribute, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, Sphere, Vector3 } from 'three';
import { reliefs } from './relief.js';

// q runs from the middle of the face (0) over the edge (0.8 .. 1.2) to the back (2); s round the outline (0 .. 8)
const RINGS = { near: [0, 0.45, 0.72, 0.84, 0.96, 1.08, 1.25, 2], mid: [0, 0.6, 0.88, 1.12, 2], low: [0, 0.92, 2] }, SEGS = { near: 16, mid: 8, low: 8 };
const grids = {};
function grid(l) {
  if (grids[l]) return grids[l]; const q = RINGS[l], n = SEGS[l], P = [0, 0, 0], I = [];
  for (let j = 1; j < q.length; j++) for (let i = 0; i < n; i++) P.push(i / n * 8, q[j], 0);
  const at = (j, i) => (j ? 1 + (j - 1) * n + i % n : 0); for (let i = 0; i < n; i++) { I.push(0, at(1, i), at(1, i + 1)); for (let j = 1; j < q.length - 1; j++) I.push(at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i), at(j + 1, i + 1), at(j, i + 1)); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setIndex(I); return grids[l] = g;
}
export const trisOf = (l) => SEGS[l] * (2 * RINGS[l].length - 3);

// what the layout writes for each body: [cx,cy,cz, qx,qy,qz,qw, 16 outline, depth, edge, round, bulge, rough, layer, open, s, y, smear, r,g,b, seed]
export const STRIDE = 37;
const BYTES = 88;
export function pack(L, count) {
  const B = new ArrayBuffer(count * BYTES), f = new Float32Array(B), h = new Int16Array(B), u = new Uint8Array(B);
  for (let i = 0; i < count; i++) {
    const a = i * STRIDE, F = i * BYTES / 4, H = i * BYTES / 2, U = i * BYTES;
    f[F] = L[a]; f[F + 1] = L[a + 1]; f[F + 2] = L[a + 2]; f[F + 3] = L[a + 23];                          // place, depth
    for (let k = 0; k < 16; k++) h[H + 8 + k] = Math.max(-32767, Math.min(32767, L[a + 7 + k] * 32767));   // outline, +-1 m
    for (let k = 0; k < 4; k++) h[H + 24 + k] = L[a + 3 + k] * 32767;                                      // turn
    f[F + 14] = L[a + 24]; f[F + 15] = L[a + 25]; f[F + 16] = L[a + 26]; f[F + 17] = L[a + 27];            // edge, round, bulge, rough
    f[F + 18] = L[a + 30]; f[F + 19] = L[a + 31]; f[F + 20] = L[a + 36] * 64;                              // s, y, seed
    u[U + 84] = L[a + 33] * 255; u[U + 85] = L[a + 34] * 255; u[U + 86] = L[a + 35] * 255; u[U + 87] = L[a + 28] + L[a + 29] * 4 + Math.round(L[a + 32] * 3) * 64;   // colour; skin (2 bits), open sides (4), smear (2)
  }
  return B;
}
export function bodies(buffer, level) {
  const g = new InstancedBufferGeometry(), G = grid(level); g.setAttribute('position', G.attributes.position); g.setIndex(G.index);
  const F = new InstancedInterleavedBuffer(new Float32Array(buffer), BYTES / 4), H = new InstancedInterleavedBuffer(new Int16Array(buffer), BYTES / 2), U = new InstancedInterleavedBuffer(new Uint8Array(buffer), BYTES);
  g.setAttribute('bP', new InterleavedBufferAttribute(F, 4, 0)); for (let k = 0; k < 4; k++) g.setAttribute('bC' + k, new InterleavedBufferAttribute(H, 4, 8 + k * 4, true));
  g.setAttribute('bQ', new InterleavedBufferAttribute(H, 4, 24, true)); g.setAttribute('bS', new InterleavedBufferAttribute(F, 4, 14)); g.setAttribute('bW', new InterleavedBufferAttribute(F, 3, 18)); g.setAttribute('bK', new InterleavedBufferAttribute(U, 4, 84));
  g.instanceCount = buffer.byteLength / BYTES; g.boundingSphere = new Sphere(new Vector3(), 1); return g;
}

const SHAPE = /* glsl */`
attribute vec4 bP, bC0, bC1, bC2, bC3, bQ, bS, bK; attribute vec3 bW;
uniform mediump sampler2DArray uRelief;
vec2 bC[8]; float bLayer;
vec2 outline(float s) { float j = floor(s + 0.5), g = s + 0.5 - j; int a = int(j) & 7, l = (a + 7) & 7, r = (a + 1) & 7; vec2 m0 = (bC[l] + bC[a]) * 0.5, m1 = (bC[a] + bC[r]) * 0.5;
  vec2 b = mix(mix(m0, bC[a], g), mix(bC[a], m1, g), g), p = g < 0.5 ? mix(m0, bC[a], g * 2.0) : mix(bC[a], m1, g * 2.0 - 1.0); return mix(p, b, bS.y); }
vec3 shape(float s, float q, float rough) {
  vec2 P = outline(s); float len = max(length(P), 1e-4), chip = textureLod(uRelief, vec3(s * 0.125 + bW.z, bW.z * 0.61 + 0.2, 1.0), 2.0).a, e = min(bS.x * (0.45 + 1.2 * chip * chip + 0.9 * smoothstep(0.68, 0.84, chip)), len * 0.6), f = min(q / 0.8, 1.0), th = clamp((q - 0.8) / 0.4, 0.0, 1.0) * 1.5708, back = max(q - 1.2, 0.0) / 0.8;
  vec3 p = vec3(P * (1.0 - e / len * (q < 0.8 ? 1.0 : 1.0 - sin(th))) * f * (1.0 - 0.10 * back), bS.z * (1.0 - f * f) - e * (1.0 - cos(th)) - back * max(bP.w - e, 0.0));
  if (rough == 0.0) return p; vec2 uv = (p.xy + p.z * vec2(0.8, 0.6)) / 0.52 + vec2(bW.z, bW.z * 0.37); float h = textureLod(uRelief, vec3(uv, bLayer), 2.5).a - 0.55; vec3 n = normalize(vec3(P / len * sin(th) + 1e-5, cos(th) + 0.001));
  return p + n * h * rough; }
vec3 turn(vec4 q, vec3 v) { return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void corners() { bC[0] = bC0.xy; bC[1] = bC0.zw; bC[2] = bC1.xy; bC[3] = bC1.zw; bC[4] = bC2.xy; bC[5] = bC2.zw; bC[6] = bC3.xy; bC[7] = bC3.zw; bLayer = mod(bK.w, 4.0); }
`;
export const FRAG = /* glsl */`
uniform mediump sampler2DArray uRelief; uniform sampler2D uStain; uniform vec4 uStainAt; uniform vec3 uDirt, uLichen, uSmear; uniform float uFine, uDamp, uGrey;
const float uSheen = 0.036;      // the dull shine of any skin, which a scene without a mirrored sky leaves out; without it the tone curve turns dark walls orange
vec4 skin(float layer, vec3 p, vec3 n, float size, out vec3 g) {                    // the fine relief laid on from three sides, slope in g
#ifdef LIGHT
  vec4 o = texture(uRelief, vec3((p.xy + p.z * vec2(0.8, 0.6)) / size, layer)); g = vec3(o.xy - 0.5, 0.0); return o;
#endif
  vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; vec4 a = texture(uRelief, vec3(p.xy / size, layer)), b = texture(uRelief, vec3(p.zy / size + 0.37, layer)), c = texture(uRelief, vec3(p.xz / size + 0.71, layer));
  g = vec3(a.xy - 0.5, 0.0) * w.z + vec3(0.0, b.y - 0.5, b.x - 0.5) * w.x + vec3(c.x - 0.5, 0.0, c.y - 0.5) * w.y; return a * w.z + b * w.x + c * w.y; }
float stainAt(vec2 w) { return texture(uStain, (w - uStainAt.xy) * uStainAt.zw).a; }
`;
// own: what belongs to one bay (its stains, its joint map): every bay has its material, all of them share one program
// light: from some metres away the finest relief is smaller than a pixel: one look into the skins instead of eleven
export function bodyMaterial(st, own, light = false) {
  const m = new MeshStandardMaterial({ roughness: 0.95, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, st.uniforms, own);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SHAPE}
varying vec3 vL, vLN, vS; varying vec2 vWall; varying float vQ; flat varying vec4 vK, vX; flat varying mat3 vTurn;`)
      .replace('#include <beginnormal_vertex>', `corners(); float sS = position.x, sQ = position.y; vec3 bp = shape(sS, sQ, bS.w);
float q1 = max(sQ, 0.12), dq = sQ < 0.5 ? 0.1 : 0.05; vec3 dS = shape(sS + 0.16, q1, 0.0) - shape(sS - 0.16, q1, 0.0), dQ = shape(sS, q1 + dq, 0.0) - shape(sS, q1 - dq, 0.0); vec3 bn = sQ < 0.01 ? vec3(0.0, 0.0, 1.0) : normalize(cross(dQ, dS)); vec3 objectNormal = turn(bQ, bn);
vL = bp + vec3(bW.z * 3.1, bW.z * 1.7, 0.0); vLN = bn; vQ = sQ; vK = vec4(pow(bK.rgb / 255.0, vec3(2.2)), bK.w); vX = vec4(bW.z, bP.w, bS.x, bS.w); vS = bp; vWall = bW.xy + bp.xy;
vTurn = normalMatrix * mat3(turn(bQ, vec3(1.0, 0.0, 0.0)), turn(bQ, vec3(0.0, 1.0, 0.0)), turn(bQ, vec3(0.0, 0.0, 1.0)));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = bP.xyz + turn(bQ, bp);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG}
varying vec3 vL, vLN, vS; varying vec2 vWall; varying float vQ; flat varying vec4 vK, vX; flat varying mat3 vTurn; vec3 gBody;`)
      .replace('#include <color_fragment>', `float kind = mod(vK.w, 4.0), open = mod(floor(vK.w / 4.0), 16.0), smear = floor(vK.w / 64.0) / 3.0; vec3 ln = normalize(vLN), g1, g2; vec3 at = vL; if (kind < 0.5 && fract(vX.x * 3.77) > 0.72) at = at.yxz;
#ifdef LIGHT
vec4 wide = texture(uRelief, vec3((at.xy + at.z * vec2(0.8, 0.6)) / 1.27, kind)), fine = wide; g1 = vec3(wide.xy - 0.5, 0.0); g2 = vec3(0.0); gBody = g1 * uFine * 0.7;
#else
vec4 fine = skin(kind, at, ln, 0.34, g1), wide = skin(kind, at + 5.3, ln, 1.27, g2); float quiet = kind == 1.0 ? 0.6 : 1.05; gBody = (g1 + g2 * 0.45) * uFine * quiet * (0.55 + 0.7 * fract(vX.x * 7.31));
vec2 bu = (vS.xy + vS.z * vec2(0.8, 0.6)) / 0.52 + vec2(vX.x, vX.x * 0.37); float b0 = texture(uRelief, vec3(bu, kind)).a, bx = texture(uRelief, vec3(bu + vec2(0.008, 0.0), kind)).a - b0, by = texture(uRelief, vec3(bu + vec2(0.0, 0.008), kind)).a - b0;
gBody += vec3(bx, by, 0.8 * bx + 0.6 * by) * vX.w / (0.008 * 0.52);
#endif
vec3 col = vK.rgb; float z = vS.z;
col *= mix(0.72, 1.24, fine.b) * mix(0.84, 1.14, wide.a); col = mix(col, col * vec3(1.05, 0.98, 0.88), smoothstep(0.5, 0.8, wide.b) * 0.55);
if (kind < 0.5) { float bl = texture(uRelief, vec3(at.xy / 0.9 + 0.6, 1.0)).a; col = mix(col, col * vec3(1.07, 0.95, 0.86), smoothstep(0.55, 0.75, bl) * 0.8); col = mix(col, col * vec3(0.80, 0.79, 0.78), smoothstep(0.42, 0.25, bl) * 0.7); }
col = mix(col, uLichen * (0.75 + 0.5 * fine.b), smoothstep(0.60, 0.66, texture(uRelief, vec3(at.xy / 0.8 + 0.2, 1.0)).a + (fine.b - 0.5) * 0.25) * 0.5 * step(kind, 0.5));
float stain = stainAt(vWall); col = mix(col, uDirt * (0.7 + 0.6 * fine.b), stain * uDamp * (0.55 + 0.45 * (1.0 - fine.b)));
float rim = smoothstep(0.62, 1.05, vQ + (fine.b - 0.5) * 0.3 + (wide.a - 0.5) * 0.5); col *= mix(1.0, kind == 1.0 ? 0.50 : 0.78, rim * smoothstep(-0.2, 0.6, kind == 1.0 ? ln.y + 0.35 : 0.5 - ln.y));
if (smear > 0.0) { float reach = kind == 1.0 ? 0.75 : 0.34, e = smoothstep(1.0 - reach * smear, 1.02, vQ + (wide.a - 0.5) * 0.9 + (fine.b - 0.5) * 0.35) * step(vQ, 1.3); if (kind != 1.0) e = smoothstep(0.42, 0.52, e); col = mix(col, uSmear * (0.75 + 0.4 * fine.b), e * 0.85); if (kind > 0.5 && smear > 0.5) col = mix(col, uSmear * 1.12, smoothstep(0.55, 0.62, wide.a * 0.6 + fine.b * 0.4) * (smear - 0.35)); }
float side = abs(ln.x) > abs(ln.y) ? (ln.x > 0.0 ? 1.0 : 2.0) : (ln.y > 0.0 ? 4.0 : 8.0), free = mod(floor(open / side), 2.0) + step(14.5, open);
float ao = mix(mix(0.06, 1.0, smoothstep(-0.05 - vX.z, -vX.z * 0.55 - 0.002, z)), mix(0.6, 1.0, smoothstep(-vX.y, 0.0, z)), min(free, 1.0));
ao *= mix(1.0, 0.8, step(kind, 3.5) * smoothstep(0.0, -1.0, ln.y) * (1.0 - min(free, 1.0)));
diffuseColor.rgb = (mix(vec3(dot(col, vec3(0.3, 0.6, 0.1))), col, uGrey) + uSheen) * ao;`)
      .replace('#include <normal_fragment_maps>', 'normal = normalize(vTurn * normalize(ln - (gBody - ln * dot(gBody, ln))));');
  };
  if (light) m.defines = { ...m.defines, LIGHT: 1 }; m.customProgramCacheKey = () => 'wall-body' + light; return m;
}
export function bodyDepth(st) {
  const m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, st.uniforms); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${SHAPE}`).replace('#include <begin_vertex>', 'corners(); vec3 transformed = bP.xyz + turn(bQ, shape(position.x, position.y, bS.w));'); };
  m.customProgramCacheKey = () => 'wall-body-depth'; return m;
}
export { reliefs };
