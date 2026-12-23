// The surface of written bands, worked out for every pixel from the store's distance fields: crisp from arm's length, calm from afar, one draw call a band. Two kinds:
//   paintLook(m, b, o)    letters in one plane (glazed tile, paint, inlaid metal): a ground, layers under the letters, a dark line about them, the letters, a frame
//   cutLook(m, b, o)      letters with depth (cut into stone with a V-shaped chisel, or standing out of stucco): slopes, shade in the cut, the shadow the sun throws, the eye's shift
// Both hook themselves onto a standard material and leave what hooked it before (glaze.js) in place.
import { Color, ShaderChunk, Vector2, Vector4 } from 'three';
import { SIDE, PAD, IN, FINE } from './store.js';
const f = (v) => { const s = Number(v).toPrecision(8); return /[.e]/.test(s) ? s : s + '.0'; };
const COMMON = (L) => `
uniform highp sampler2DArray uInP; uniform highp usampler2D uInD; uniform highp sampler2DArray uInB; uniform vec4 uInF, uInM; uniform vec2 uInO, uInS; uniform float uInR, uInJ, uInY, uInZ;
// uInF: panel w, h, frame, shift; uInM: written stretch x0, w, h (text metres), metres a far texel; uInO: its corner on the panel; uInS: panel metres for one text metre; uInR: reach in texels; uInZ: cell
vec2 inM, inT, inX, inY; float inMin, inMax;
void inPlace(vec2 uv) { inM = vec2(uv.x, 1.0 - uv.y) * uInF.xy; inT = (inM - uInO) / uInS; inX = dFdx(inM); inY = dFdy(inM); inMax = sqrt(max(dot(inX, inX), dot(inY, inY))) + 1e-7; inMin = max(abs(inX.x * inY.y - inX.y * inY.x) / inMax, inMax * 0.12); }
bool inIn(vec2 t) { return t.x > 0.0 && t.y > 0.0 && t.x < uInM.y && t.y < uInM.z; }
float inTap(vec2 t, vec2 by, float c, int n) { vec2 q = t / c; q += by / c - floor(q); return textureLod(uInP, vec3((q * ${f(IN)} + ${f(PAD)}) / ${f(SIDE)}, float(n)), 0.0).r; }
// where the square for this place lies: x: number in the stack (-1: none here yet, -2: nothing but ground), y: size of its cell
vec2 inFind(vec2 t, int l, float fine) {
  ivec2 s = textureSize(uInD, 0); int ny = s.y / ${L}; ivec2 c = clamp(ivec2(floor(t / uInZ)), ivec2(0), ivec2(s.x - 1, ny - 1)); uint a = texelFetch(uInD, c + ivec2(0, l * ny), 0).r, b = texelFetch(uInD, c / 2 + ivec2(0, l * ny), 0).g;
  if (a > 0u && (fine > 0.5 || b == 0u)) return vec2(a == 1u ? -2.0 : float(a) - 2.0, uInZ); return b > 0u ? vec2(b == 1u ? -2.0 : float(b) - 2.0, uInZ * 2.0) : vec2(-1.0, 1.0);
}`;
function uniforms(b, o) {
  return { uInP: { value: b.stack }, uInD: { value: b.dirTex }, uInB: { value: null }, uInF: { value: new Vector4(o.W, o.H, 0, 0) }, uInM: { value: new Vector4(b.x0, b.w, b.h, 1) }, uInO: { value: new Vector2(...o.at) }, uInS: { value: new Vector2(...o.scale) }, uInR: { value: b.R }, uInJ: { value: 0 }, uInY: { value: 0 }, uInZ: { value: b.cell } };
}
const hook = (m, key, fn) => { const was = m.onBeforeCompile, id = m.customProgramCacheKey.call(m); m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); fn(sh); }; m.customProgramCacheKey = () => `${id}|${key}`; };

// o: W, H (panel, metres), at, scale, ground, ink, layers: [{ color, metal, rough }] under the letters, edge: [colour, metres], frame: [[metres, colour], ...], calm: share of ink from afar, over: colours above the ink; deep: { soft (metres: the edge of the layers under the ink), sink 0..1 (how far they come and go), tones: [colour, colour], share }: a ground like old glaze
export function paintLook(m, b, o) {
  const U = uniforms(b, o), L = b.pens.length, col = (c) => new Color(c.color ?? c), all = o.layers, E = o.edge, F = o.frame ?? [], far = b.far.length, metal = all.some((l) => l.metal != null || l.rough != null), glazed = !!o.glazed;
  all.forEach((l, i) => { U[`uIc${i}`] = { value: col(l) }; if (metal) U[`uIm${i}`] = { value: new Vector2(l.metal ?? 0, l.rough ?? -1) }; }); U.uIg = { value: col(o.ground) }; if (E) { U.uIe = { value: col(E[0]) }; U.uIew = { value: E[1] }; } F.forEach(([, c], i) => { U[`uIf${i}`] = { value: col(c) }; });
  const deep = o.deep; if (deep) { U.uIds = { value: new Vector2(deep.soft ?? 0, deep.sink ?? 0) }; U.uIdt = { value: deep.share ?? 0 }; U.uIga = { value: new Color(deep.tones?.[0] ?? o.ground) }; U.uIgb = { value: new Color(deep.tones?.[1] ?? o.ground) }; }
  const ink = all.findIndex((l) => l.ink), ch = (i) => `inB${i >> 2}.${'xyzw'[i & 3]}`; let d = 0;
  const body = `
  vec4 inB0 = texture(uInB, vec3(inT.x / uInM.y, inT.y / uInM.z, 0.0), -0.45)${far > 4 ? ', inB1 = texture(uInB, vec3(inT.x / uInM.y, inT.y / uInM.z, 1.0), -0.45)' : ''}; bool in0 = inIn(inT);
  float inK = clamp(uInM.w * uInS.x / inMax, 1.0, 2.2), inN = 1.0 - smoothstep(0.8, 1.05, inMax / (uInM.w * uInS.x)); if (uInM.w * uInS.x > 0.0028) inN = 1.0 - smoothstep(0.0022, 0.003, inMax);
  float inFi = step(inMin, 0.00095); vec3 inC = uIg; ${o.map ? 'inC *= diffuseColor.rgb;' : ''} ${deep ? 'float dK = 1.0 - smoothstep(0.004, 0.03, inMax), dA = inNz(inM * 5.0 + 3.7), dB = inNz(inM * 17.0), dC = mix(0.5, inNz(inM * 46.0 + 9.1), dK), dS = smoothstep(0.26, 0.72, dA * 0.4 + dB * 0.36 + dC * 0.24); inC = mix(inC, mix(uIga, uIgb, smoothstep(0.35, 0.65, dA)), uIdt * smoothstep(0.3, 0.8, dB * 0.6 + dA * 0.4));' : ''} float inMe = 0.0, inRo = -1.0; vec2 inW = vec2(0.0);
  ${all.map((l, i) => { const e = E && l.ink; return `{ vec2 p = vec2(-2.0, 1.0); float d = -uInR; if (in0 && inN > 0.0) { p = inFind(inT, ${i}, inFi); if (p.x >= 0.0) d = (inTap(inT, vec2(0.0), p.y, int(p.x)) * 255.0 - 128.0) / 127.0 * uInR; } float k = p.y / ${f(IN)} * uInS.x; d *= k; float g = clamp(length(vec2(dFdx(d), dFdy(d))), inMin, inMax);
    float n = p.x == -1.0 ? 0.0 : inN, far = in0 ? ${ch(b.at[i])} : 0.0, a = mix(clamp((far - 0.5) * inK + 0.5, 0.0, 1.0), clamp(d / ${deep && !l.ink ? '(g + uIds.x)' : 'g'} + 0.5, 0.0, 1.0), n);${deep && !l.ink ? ' a *= mix(1.0, 0.22 + 0.78 * dS, uIds.y) * mix(1.0, 0.8 + 0.4 * dC, uIds.y);' : ''} a = mix(${f(o.calm ?? 0.28)} * ${l.ink ? '1.0' : '0.3'} * float(in0), a, uInY);
    ${e ? `float ef = in0 ? ${ch(b.at[i] + 1)} : 0.0, ea = mix(clamp((ef - 0.5) * inK + 0.5, 0.0, 1.0), clamp((d + uIew) / g + 0.5, 0.0, 1.0), n) * uInY; inC = mix(inC, uIe, ea);` : ''}
    ${glazed && l.ink ? `if (p.x >= 0.0 && inMin < 0.002) { float s = 0.0008 / uInS.x, w = 0.0011; vec2 q = (vec2(inTap(inT, vec2(s, 0.0), p.y, int(p.x)), inTap(inT, vec2(0.0, s), p.y, int(p.x))) - inTap(inT, vec2(0.0), p.y, int(p.x))) * 255.0 / 127.0 * uInR * k / 0.0008; inW = vec2(-q.x, q.y) * exp(-d * d / (w * w)) * ${f(o.proud ?? 0.09)} * n * (1.0 - smoothstep(0.0008, 0.002, inMin)); }` : ''}
    inC = mix(inC, uIc${i}, a);${metal ? ` inMe = mix(inMe, uIm${i}.x, a); inRo = mix(inRo, uIm${i}.y, a);` : ''} }`; }).join('\n  ')}
  ${F.length ? `{ float e = min(min(inM.x, uInF.x - inM.x), min(inM.y, uInF.y - inM.y)); ${F.slice().map(([w], i) => [i, d += w]).reverse().map(([i, to]) => `inC = mix(inC, uIf${i}, clamp((${f(to)} - e) / inMin + 0.5, 0.0, 1.0));`).join(' ')} }` : ''}
  diffuseColor.rgb = inC;`;
  hook(m, `paint-${L}-${far}-${ink}-${b.at}-${E ? 1 : 0}-${metal}-${glazed}-${!!o.map}-${o.calm}-${o.proud}-${!!deep}-${F.map((q) => q[0])}`, (sh) => {
    Object.assign(sh.uniforms, U); const decl = Object.keys(U).filter((k) => /^uI[cgmefd]/.test(k)).map((k) => `uniform ${/^uIm/.test(k) || k === 'uIds' ? 'vec2' : k === 'uIew' || k === 'uIdt' ? 'float' : 'vec3'} ${k};`).join(' ');
    let s = sh.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON(L)}\n${decl}\n${deep ? 'float inHs(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float inNz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(inHs(i), inHs(i + vec2(1.0, 0.0)), f.x), mix(inHs(i + vec2(0.0, 1.0)), inHs(i + 1.0), f.x), f.y); }' : ''}\nvec2 inPd = vec2(0.0); float inMet = 0.0, inRou = -1.0;`).replace('#include <map_fragment>', `#include <map_fragment>\n{ inPlace(vMapUv); ${body} inPd = inW; inMet = inMe; inRou = inRo; }`);
    // glaze.js asks the picture itself how a colour meets the next; here the letters' edge answers
    s = s.replace(/if \(glK > 0\.01\) \{ vec2 ts[^}]*\}/, 'w += inPd * glK;');
    if (metal) s = s.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 1.0, inMet); if (inRou >= 0.0) roughnessFactor = mix(roughnessFactor, inRou, inMet);');
    sh.fragmentShader = s;
  });
  return U;
}

// o: depth (metres; below 0: cut in), bevel (metres from the edge to the deepest or highest line; a V-cut stroke never reaches it and stays a V), ink: colour laid in the letters and how much, chalk: [colour, share]
export function cutLook(m, b, o) {
  const U = uniforms(b, o), D = o.depth, B = o.bevel, sg = D < 0 ? -1 : 1, A = Math.abs(D); U.uIc0 = { value: new Color(o.ink?.color ?? o.ink ?? '#fff') }; U.uIa = { value: o.ink ? o.ink.share ?? 1 : 0 }; U.uIs = { value: o.shade ?? 0.5 }; const rim = o.edge; if (rim) { U.uIe = { value: new Color(rim[0]) }; U.uIew = { value: rim[1] }; } const glossy = o.ink?.rough != null; if (glossy) U.uIk = { value: new Vector2(o.ink.rough, o.ink.metal ?? 0) }; if (o.grain) { U.uIn = { value: o.grain.noise }; U.uIr = { value: o.grain.rough ?? 1 }; }
  hook(m, `cut-${D}-${B}-${o.shift ?? 1}-${!!o.grain}-${glossy}-${!!rim}`, (sh) => {
    Object.assign(sh.uniforms, U);
    let s = sh.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON(1)}
uniform vec3 uIc0; uniform float uIa, uIs; ${glossy ? 'uniform vec2 uIk;' : ''} ${rim ? 'uniform vec3 uIe; uniform float uIew;' : ''} ${o.grain ? 'uniform sampler2D uIn; uniform float uIr; vec4 inGa, inGb, inGc;' : ''} vec3 inTx, inTy, inNo; vec2 inP; vec2 inSl = vec2(0.0); float inH = 0.0, inA = 0.0, inNe = 0.0, inOc = 1.0, inFi = 0.0;
float inD(vec2 t) { if (!inIn(t)) return -1.0; vec2 p = inFind(t, 0, inFi); return p.x < 0.0 ? -1.0 : inTap(t, vec2(0.0), p.y, int(p.x)) * p.y / ${f(IN)} * uInS.x; }      // metres inside the letters
float inRise(float d) { float x = clamp(d / ${f(B)}, 0.0, 1.0); return ${sg < 0 ? 'x' : 'sin(x * 1.5708)'}; }      // 0 .. 1`)
      .replace('#include <map_fragment>', `
{ inPlace(vMapUv); vec3 a = dFdx(-vViewPosition), c = dFdy(-vViewPosition); float det = inX.x * inY.y - inY.x * inX.y; det = abs(det) < 1e-14 ? 1e-14 : det; inTx = normalize((a * inY.y - c * inX.y) / det); inTy = normalize((c * inX.x - a * inY.x) / det); inNo = normalize(cross(a, c)); if (dot(inNo, vViewPosition) < 0.0) inNo = -inNo;
  vec4 far = texture(uInB, vec3(inT.x / uInM.y, inT.y / uInM.z, 0.0)); bool in0 = inIn(inT); if (!in0) far = vec4(0.5, 0.5, 0.0, 0.0); inFi = step(inMin, 0.00095); vec2 at = in0 ? inFind(inT, 0, inFi) : vec2(-1.0); inNe = at.x == -1.0 ? 0.0 : 1.0 - smoothstep(0.0022, 0.003, inMax);
  vec2 t = inT; vec3 v = normalize(vViewPosition); vec2 sl = vec2(dot(v, inTx), dot(v, inTy)) / max(dot(v, inNo), 0.2);
  if (inNe > 0.0 && at.x >= 0.0) { float dn = 0.0;      // the eye's ray goes down into the relief
    ${o.shift === 0 ? '' : `const int N = 18; float top = ${sg > 0 ? f(A) : '0.0'}; vec2 st = -sl * ${f(A / 18)} / uInS; t += ${sg > 0 ? `sl * ${f(A)} / uInS` : 'vec2(0.0)'}; float z = 0.0, pz = 0.0, pg = 0.0; for (int i = 0; i < N; i++) { float g = ${sg > 0 ? `${f(A)} * (1.0 - inRise(inD(t)))` : `${f(A)} * inRise(inD(t))`}; if (z >= g) { float k = clamp((pg - pz) / max(pg - pz + z - g, 1e-7), 0.0, 1.0); t -= st * (1.0 - k); break; } pg = g; pz = z; z += ${f(A / 18)}; t += st; }`}
    float e = max(0.0007, inMin * 0.75), d0 = inD(t); vec2 q = vec2(inRise(inD(t + vec2(e, 0.0) / uInS)) - inRise(inD(t - vec2(e, 0.0) / uInS)), inRise(inD(t + vec2(0.0, e) / uInS)) - inRise(inD(t - vec2(0.0, e) / uInS))) * ${f(A)} / (2.0 * e); inSl = q; inH = inRise(d0); inA = clamp(d0 / inMin + 0.5, 0.0, 1.0); }
  inSl = mix((far.xy * 255.0 - 128.0) / 63.5 / uInS.x, inSl, inNe) * uInY; inH = mix(far.z, inH, inNe) * uInY; inA = mix(far.w, inA, inNe) * uInY; inP = t; vMapUv_; }
#include <map_fragment>
{ ${o.grain ? `inGa = texture2D(uIn, inM * 0.31); inGb = texture2D(uIn, inP * uInS * 2.3 + 0.37); inGc = texture2D(uIn, inP * uInS * 9.0); diffuseColor.rgb *= 1.0 + uIr * ((inGa.g - 0.5) * 0.28 + (inGb.r - 0.5) * 0.2 + (inGc.b - 0.5) * 0.16); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.05, 1.0, 0.92), (inGa.r - 0.5) * 1.6 * uIr);` : ''} ${rim ? 'if (inNe > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, uIe, clamp((inD(inP) + uIew) / inMin + 0.5, 0.0, 1.0) * inNe);' : ''} diffuseColor.rgb = mix(diffuseColor.rgb, uIc0, inA * uIa); inOc = ${sg < 0 ? '1.0 - uIs * inH' : `1.0 - uIs * 0.5 * (1.0 - inA) * smoothstep(${f(-2.2 * A)}, 0.0, inNe > 0.5 ? inD(inP) : -1.0)`}; }`.replace(' vMapUv_;', ''))
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>${glossy ? '\nroughnessFactor = mix(roughnessFactor, uIk.x, inA); metalnessFactor = mix(metalnessFactor, uIk.y, inA);' : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\nnormal = normalize(normal ${sg < 0 ? '+' : '-'} (inTx * inSl.x + inTy * inSl.y));${o.grain ? ' { float nk = uIr * (1.0 - smoothstep(0.0006, 0.004, inMin)); vec2 n = ((inGb.gb - 0.5) * 0.16 + (inGc.rg - 0.5) * 0.26 * (1.0 + inA)) * nk; normal = normalize(normal + inTx * n.x + inTy * n.y); }' : ''}`)
      .replace('#include <lights_fragment_begin>', ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight );
		if (inNe > 0.0) { vec3 l = directLight.direction; float lz = dot(l, inNo); if (lz > 0.02) { vec2 st = vec2(dot(l, inTx), dot(l, inTy)) / lz / uInS; float h0 = ${sg < 0 ? `-${f(A)} * inH` : `${f(A)} * inH`}, top = ${sg < 0 ? '0.0' : f(A)}, go = min(top - h0, ${f(A)}), sh = 1.0; for (int k = 0; k < 22; k++) { float z = go * (float(k) + 0.6) / 22.0; sh = min(sh, 1.0 - smoothstep(0.0, ${f(A * 0.1)} + z * 0.12, ${sg < 0 ? '-' : ''}${f(A)} * inRise(inD(inP + st * z)) - h0 - z - ${f(A * 0.03)})); } directLight.color *= mix(1.0, sh, inNe); } }`))
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= inOc; reflectedLight.indirectSpecular *= inOc; reflectedLight.directDiffuse *= mix(1.0, inOc, 0.35);');
    sh.fragmentShader = s;
  });
  return U;
}
