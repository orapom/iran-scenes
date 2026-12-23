// Twigs as pictures. A `Cards` set holds the twigs or boughs of one crown at one level of detail; each has two cards of the leaf pictures: one that
// holds its axis and turns about it towards the eye, one across its axis; as the eye goes round, one shrinks leaf by leaf and the other
// grows, so none is ever seen on edge. From the air (uHigh) one looks into the crowns' shade: darker. Beside the eye the cards give way to real twigs (near.js).
import { BufferGeometry, DoubleSide, Float32BufferAttribute, Int8BufferAttribute, MeshDepthMaterial, MeshLambertMaterial, RGBADepthPacking, Uint8BufferAttribute, Vector3 } from 'three';
import { atlas, COLS, ROWS, CELL, CELLS } from './atlas.js';
import { WIND, fragment, vertex } from './shade.js';

const SCALE = 6;                                                  // the largest scale a card may have
// side card: three rows of two; end card: four corners and a raised middle [across, up, which card]
const PTS = [[0, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 2, 0], [2, 2, 0], [0, 0, 1], [2, 0, 1], [2, 2, 1], [0, 2, 1], [1, 1, 1]], IDX = [0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4, 6, 7, 10, 7, 8, 10, 8, 9, 10, 9, 6, 10];
// from afar: two flat ones
const FLAT = [[0, 0, 0], [2, 0, 0], [0, 2, 0], [2, 2, 0], [0, 0, 1], [2, 0, 1], [2, 2, 1], [0, 2, 1]], FIDX = [0, 1, 3, 0, 3, 2, 4, 5, 6, 4, 6, 7];
export class Cards {
  constructor() { this.list = []; }
  // variant: which twig; p: its foot; axis: where it points; s: its size; out: the way out of the crown; open: 0 (deep inside) .. 1; tint: [r, g, b] about 1; k: 0..1, its turn when levels change
  add(variant, p, axis, s, out, open, tint, k) { this.list.push({ v: variant, p: p.clone(), a: axis.clone().normalize(), s, o: out.clone().normalize(), open, tint, k }); }
  // far: flat cards, in the order of their turn, so that a share of them is simply the first ones (userData.part)
  geometry(far = false) {
    const [pts, idx] = far ? [FLAT, FIDX] : [PTS, IDX]; if (far) this.list.sort((a, b) => a.k - b.k);
    const N = this.list.length, n = pts.length, g = new BufferGeometry(), P = new Float32Array(N * n * 3), A = new Int8Array(N * n * 4), O = new Int8Array(N * n * 4), Q = new Uint8Array(N * n * 4), C = new Uint8Array(N * n * 4), I = new Uint32Array(N * idx.length);
    this.list.forEach((t, i) => { for (let j = 0; j < n; j++) { const b = i * n + j, f = b * 4; P[b * 3] = t.p.x; P[b * 3 + 1] = t.p.y; P[b * 3 + 2] = t.p.z; A[f] = t.a.x * 127; A[f + 1] = t.a.y * 127; A[f + 2] = t.a.z * 127; A[f + 3] = t.s / SCALE * 127; O[f] = t.o.x * 127; O[f + 1] = t.o.y * 127; O[f + 2] = t.o.z * 127; O[f + 3] = t.k * 127; Q[f] = pts[j][0]; Q[f + 1] = pts[j][1]; Q[f + 2] = pts[j][2]; Q[f + 3] = t.v; for (let c = 0; c < 3; c++) C[f + c] = Math.min(255, t.tint[c] * 127); C[f + 3] = t.open * 255; } for (let j = 0; j < idx.length; j++) I[i * idx.length + j] = i * n + idx[j]; });
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aA', new Int8BufferAttribute(A, 4, true)); g.setAttribute('aO', new Int8BufferAttribute(O, 4, true)); g.setAttribute('aQ', new Uint8BufferAttribute(Q, 4)); g.setAttribute('aC', new Uint8BufferAttribute(C, 4, true)); g.setIndex(Array.from(I)); if (far) g.userData.part = idx.length; return g;
  }
}
const SIDES = `attribute vec4 aA, aO, aQ, aC; attribute float iFade; uniform vec4 uExt[${CELLS / 2}], uNear; uniform vec3 uSun, uShadow; uniform float uTime, uWind, uSway, uHide; varying vec3 vAt; varying float vCut;\n${WIND}`;
// where a card's corner stands; the level's turn: iFade 1 all, 0..1 those with k below it, -1..0 the others
const PLACE = `
  mat3 im = mat3(instanceMatrix); vec4 E = uExt[int(aQ.w + 0.5)]; float sc = aA.w * ${SCALE}.0 * length(im[1]); vec3 c0 = (instanceMatrix * vec4(position, 1.0)).xyz, A = normalize(im * aA.xyz), O = normalize(im * aO.xyz);
  gone = iFade >= 0.0 ? aO.w >= iFade + 0.004 : aO.w < -iFade; bool ortho = projectionMatrix[3][3] > 0.5;
  if (uNear.w > 0.0 && !ortho && distance(c0, uNear.xyz) < uNear.w + aO.w * 0.6) gone = true;
  c0 += windAt(c0); A = normalize(A + stir(c0, aO.w) + swing(c0, aO.w, A)); float h = E.z - E.y; vec3 mid = c0 + A * (E.y + 0.55 * h) * sc, V = ortho ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : normalize(cameraPosition - mid);
  // what faces away on the crown's far side is hidden by the rest: most of it is left out
  if (uHide > 0.5 && !ortho && uNear.w > 0.0 && dot(V, O) < -0.25 && fract(aO.w * 7.3) < mix(0.75, 1.0, smoothstep(5.0, 16.0, distance(cameraPosition, mid)))) gone = true;
  float sag = smoothstep(-0.25, -0.8, A.y); float va = dot(V, A), u = aQ.x - 1.0, v = aQ.y - 1.0, w; vec3 X, U, Z;
  if (aQ.z < 0.5) { X = normalize(cross(A, V) + vec3(1e-5)); Z = cross(X, A); X *= X.y >= 0.0 ? 1.0 : -1.0; U = A; w = smoothstep(0.92, 0.72, abs(va)); float dn = v * 0.5 + 0.5; wP = c0 + A * (E.y + dn * h) * sc + X * u * E.x * sc - Z * u * u * E.x * 0.25 * sc; wP += sag * dn * dn * h * sc * 0.16 * vec3(sin(uTime * 1.3 + aO.w * 30.0), 0.0, cos(uTime * 1.1 + aO.w * 40.0)) * uWind; }
  else { vec3 S = vec3(0.0, 1.0, 0.0) - A * A.y; S = normalize(dot(S, S) < 0.02 ? vec3(1.0, 0.0, 0.0) - A * A.x : S); X = normalize(cross(A, S)); U = -S; Z = A; w = smoothstep(0.5, 0.74, abs(va)); wP = c0 + A * (E.y + (0.72 - 0.3 * max(abs(u), abs(v))) * h) * sc + (X * u + U * v) * E.x * sc; }
  if (w < 0.02) gone = true; vCut = mix(1.0, 0.42, w); float cell = aQ.w * 2.0 + aQ.z; vAt = vec3((mod(cell, ${COLS}.0) + 0.5 + u * 0.475) / ${COLS}.0, (floor(cell / ${COLS}.0) + 0.5 + v * 0.475) / ${ROWS}.0, 0.0);`;
const CUT = `vec2 px = vAt.xy * vec2(${COLS * CELL}.0, ${ROWS * CELL}.0), dx = dFdx(px), dy = dFdy(px); float lod = clamp(0.25 * log2(max(dot(dx, dx), 1e-6) * max(dot(dy, dy), 1e-6)), 0.0, 5.0);
  vec4 leafC = textureLod(uLeafC, vAt.xy, lod); float cut = leafC.a * (1.0 + lod * uFat);`;
export function cardMaterials(S, looks, renderer) {
  const T = atlas(renderer), { gloss = 0.05, through = 0.5, sway = 0.05, bend = 0.35, tint = [1, 1, 1], fat = 0.22, soft = 0, hide = 1, sunk = 0.0, thru = [1.42, 1.62, 0.74], close = 0 } = looks; S.U.uNear ||= { value: null }; S.U.uHigh ||= { value: 0 }; S.U.uSun ||= { value: new Vector3(0.4, 0.8, 0.3) };
  const U = { uLeafC: { value: T.colour }, uLeafN: { value: T.face }, uExt: { value: T.ext }, uSway: { value: sway }, uGloss: { value: gloss }, uThrough: { value: through }, uClose: { value: close }, uTint: { value: new Vector3(...tint) }, uThruCol: { value: new Vector3(...thru) }, uFat: { value: fat }, uSoft: { value: soft }, uHide: { value: hide } };
  // the leaves' edges are soft by coverage, which leaves the canvas a little transparent there: with black behind it nothing of the page shines through (keeping its alpha whole by blending doubled the frame time)
  if (renderer.domElement?.style) renderer.domElement.style.background = '#000';
  const m = new MeshLambertMaterial({ side: DoubleSide, alphaToCoverage: true }), d = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, S.U, U);
    sh.vertexShader = vertex(sh.vertexShader, SIDES + 'varying vec3 vX, vU, vZ, vTone, vWp; varying vec2 vOpen;', PLACE + `
      if (dot(V, Z) < 0.0) { Z = -Z; } vX = (viewMatrix * vec4(X, 0.0)).xyz; vU = (viewMatrix * vec4(U, 0.0)).xyz; vZ = (viewMatrix * vec4(normalize(mix(Z, O, ${bend.toFixed(2)})), 0.0)).xyz; wN = O; vWp = wP; vTone = aC.rgb * 2.0;
      #ifdef USE_INSTANCING_COLOR
        vTone *= instanceColor.rgb;
      #endif
      float far = smoothstep(uShadow.z * 0.7, uShadow.z * 0.98, distance(c0.xz, uShadow.xy)); vOpen = vec2(aC.a, mix(1.0, smoothstep(-0.35, 0.6, dot(O, uSun)) * (0.35 + 0.65 * aC.a), max(far, ${sunk.toFixed(2)})));`);
    sh.fragmentShader = fragment(sh.fragmentShader, 'uniform sampler2D uLeafC, uLeafN; uniform float uFat, uSoft, uHigh; varying vec3 vAt, vX, vU, vZ, vTone; varying vec2 vOpen; varying float vCut;', `{ ${CUT}
      float a = (cut - vCut) / max(fwidth(cut), 0.02) + 0.5; a = mix(a, (leafC.a * 1.7 - (vCut - 0.42) * 2.4), uSoft * smoothstep(0.4, 1.6, lod)); if (a < 0.06) discard; diffuseColor.a = min(a, 1.0); vec4 f = textureLod(uLeafN, vAt.xy, lod); vec2 q = f.xy * 2.0 - 1.0; normalV = normalize(vX * q.x + vU * q.y + vZ * sqrt(max(0.05, 1.0 - dot(q, q))));
      diffuseColor.rgb = leafC.rgb * leafC.rgb * vTone * mix(vec3(1.0), vec3(0.95, 0.96, 1.16), smoothstep(12.0, 60.0, length(vViewPosition))) * uTint * mix(vec3(1.0), vec3(0.5, 0.62, 0.55), uHigh); gOpen = f.z * vOpen.x; gThin = f.w; gSun = vOpen.y; }`).replace('#include <alphatest_fragment>', '');
  };
  m.customProgramCacheKey = () => `plants-card-${bend}-${sunk}`;
  d.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, S.U, U); sh.vertexShader = vertex(sh.vertexShader.replace('#include <beginnormal_vertex>', '').replace('#include <begin_vertex>', '#include <beginnormal_vertex>\n#include <begin_vertex>'), SIDES, PLACE); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLeafC; uniform float uFat; varying vec3 vAt; varying float vCut;').replace('#include <map_fragment>', `{ ${CUT} if (cut < vCut) discard; }`); };
  d.customProgramCacheKey = () => 'plants-card-depth'; return { card: m, cardDepth: d, uniforms: U };
}
