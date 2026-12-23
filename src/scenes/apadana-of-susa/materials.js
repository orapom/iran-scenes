// The materials of Susa, projected from world space: mud plaster (kahgel), earth, brick, baked paving, limestone, red floor,
// painted plaster, cedar. One shader patch adds the box projection, the large stains, the shade indoors and the lamplight
// (both read from the plan's light field, indoor.js).
import { MeshStandardMaterial, Color, DataTexture } from 'three';
import { maps, noise, dots, hash } from './tex.js';
import { friezes } from './frieze.js';
export const meta = { id: 'apadana-of-susa/materials', name: { fa: 'مصالح شوش', en: 'Materials of Susa' }, kind: 'material', place: 'apadana-of-susa', made: 'code', size: { w: 4, d: 4, h: 0 }, sources: ['NOTES.md#materials'], budget: { tris: 0 } };

const cache = {};
const once = (k, f) => cache[k] || (cache[k] = f());
export const TEX = {
  // mud plaster with chopped straw, today's cover of every wall stump (buff to light brown: refs c010, c025, c080)
  // the same mud on the houses: even in colour, so that no blotch repeats along a wall; trowel sweeps and fine cracks
  render: () => once('render', () => { const N = 1024, a = noise(N, 9, 5, 53), b = noise(N, 120, 3, 59), s = straws(N, 5200, 61, 15), c = noise(N, 14, 4, 67); return maps(N, N, (k, x, y) => { const cr = Math.max(0, 1 - Math.abs(c[k] - 0.5) * 60) * (b[k] > 0.45 ? 1 : 0), sw = Math.sin((x * 0.6 + a[k] * 190) * 0.05) * 0.5, t = (a[k] - 0.5) * 12 + (b[k] - 0.5) * 30 + s[k] * 30 - cr * 26 + sw * 5; return [198 + t, 172 + t * 0.96, 138 + t * 0.86, a[k] * 7 + b[k] * 3 + s[k] * 0.9 - cr * 2.5 + sw, 0.96]; }, 0.9); }),
  kahgel: () => once('kahgel', () => { const N = 512, a = noise(N, 6, 5, 3), b = noise(N, 64, 3, 9), p = dots(N, 1500, 1, 4, 5), s = straws(N, 1700, 11);
    return maps(N, N, (k) => { const t = (a[k] - 0.5) * 60 + (b[k] - 0.5) * 34 - p.H[k] * 14 + s[k] * 40; return [196 + t, 168 + t * 0.96, 132 + t * 0.86, a[k] * 9 + b[k] * 3 - p.H[k] * 2.2 + s[k] * 0.9, 0.96]; }, 0.9); }),
  // the bare earth of the mound: fine dust, gravel, sherds (refs c034, c033, c076)
  earth: () => once('earth', () => { const N = 1024, a = noise(N, 5, 6, 21), b = noise(N, 90, 3, 22), p = dots(N, 3600, 1.0, 7, 23);
    return maps(N, N, (k) => { const h = p.H[k], i = p.I[k], t = (a[k] - 0.5) * 27 + (b[k] - 0.5) * 30; const g = h > 0 ? Math.min(1, h * 1.6) * 0.6 : 0, sh = i < 0.12; const r0 = 198 + t, g0 = 176 + t * 0.95, b0 = 151 + t * 0.88, q = 140 + i * 80;
      return [r0 + (q + (sh ? 28 : 4) - r0) * g, g0 + (q - (sh ? 26 : 4) - g0) * g, b0 + (q - (sh ? 52 : 16) - b0) * g, a[k] * 10 + b[k] * 2 + h * 2.4, 0.97]; }, 0.9); }),
  // low winter green: grass and weeds between bare patches, seen from a little way off
  weed: () => once('weed', () => { const N = 512, a = noise(N, 9, 5, 31), b = noise(N, 128, 2, 32), s = straws(N, 9000, 33, 9);
    return maps(N, N, (k) => { const t = (a[k] - 0.5) * 70 + (b[k] - 0.5) * 60 + s[k] * 46; return [150 + t * 1.25, 138 + t * 1.1, 102 + t * 0.85, a[k] * 6 + b[k] * 5 + s[k] * 3, 0.95]; }, 1.0); }),
  // baked brick in courses, 33 x 8 cm, laid by the mission in the castle and by Darius's builders in faces
  brick: () => once('brick', () => bricks(1024, 512, 8, 16, 41, [206, 180, 156], 24)),
  // square baked paving bricks, 36 cm
  paving: () => once('paving', () => { const N = 1024, n = 8, a = noise(N, 8, 5, 51), b = noise(N, 128, 2, 52), S = N / n;
    return maps(N, N, (k, x, y) => { const i = Math.floor(x / S), j = Math.floor(y / S), u = x % S, v = y % S, e = Math.min(u, v, S - 1 - u, S - 1 - v), w = 1.5 + a[k] * 3, m = Math.min(1, Math.max(0, (e - w) / 3)), q = (hash(i, j, 5) - 0.5) * 15, t = (a[k] - 0.5) * 46 + (b[k] - 0.5) * 22 + q;
      return [(192 + t) * m + 160 * (1 - m), (158 + t * 0.95) * m + 134 * (1 - m), (120 + t * 0.85) * m + 104 * (1 - m), m * 4 + a[k] * 5 + hash(i, j, 9) * 1.2 + b[k], 0.9 - m * 0.12]; }, 0.8); }),
  // the grey-white limestone of the columns: warm crust, dark veins, tooled face (refs c038, c044, c131)
  limestone: () => once('limestone', () => { const N = 512, a = noise(N, 5, 6, 61), b = noise(N, 100, 3, 62), c = noise(N, 7, 5, 63), p = dots(N, 500, 1, 4, 64);
    return maps(N, N, (k) => { const v = Math.max(0, 1 - Math.abs(c[k] - 0.5) * 60) * (a[k] > 0.60 ? 0.6 : 0.03), t = (a[k] - 0.5) * 52 + (b[k] - 0.5) * 18 - v * 22 - p.H[k] * 12; return [208 + t, 200 + t, 182 + t * 0.97, a[k] * 5 + b[k] * 2 - v * 2.4 - p.H[k] * 2, 0.82]; }, 0.7); }),
  // brick on edge laid slantwise in bands, each band the other way: the castle's court (ref c113)
  herring: () => once('herring', () => { const N = 1024, a = noise(N, 8, 5, 151), b = noise(N, 100, 3, 152), P = N / 4, r = N / 32;
    return maps(N, N, (k, x, y) => { const j = Math.floor(y / P), v = y % P, d = (((x + (j % 2 ? 1 : -1) * v) % N) + N) % N, i = Math.floor(d / r), e = Math.min(d % r, r - 1 - d % r, v * 0.7, (P - 1 - v) * 0.7), m = Math.min(1, Math.max(0, (e - 0.8 - a[k] * 2) / 3)), h = hash(i, j, 153), t = (h - 0.5) * 44 + (a[k] - 0.5) * 60 + (b[k] - 0.5) * 34, red = h > 0.86 ? 14 : 0; return [(214 + t + red) * m + 168 * (1 - m), (188 + t * 0.96 - red) * m + 146 * (1 - m), (152 + t * 0.88 - red) * m + 116 * (1 - m), m * 6 + a[k] * 4 + h * 1.6 + b[k] * 1.5, 0.95]; }, 0.9); }),
  // fine plaster, whitewashed or polished: nearly plain
  plaster: () => once('plaster', () => { const N = 512, a = noise(N, 4, 6, 71), b = noise(N, 80, 3, 72);
    return maps(N, N, (k) => { const t = (a[k] - 0.5) * 34 + (b[k] - 0.5) * 12; return [226 + t, 220 + t, 206 + t, a[k] * 7 + b[k] * 1.5, 0.86]; }, 0.6); }),
  // the ceiling: round poles side by side over squared beams every 1.2 m (beams run along v)
  ceiling: () => once('ceiling', () => { const N = 512, a = noise(N, 32, 4, 81), P = N / 20;
    return maps(N, N, (k, x, y) => { const e = Math.abs((x / N * 2) % 1 - 0.5), beam = e < 0.13, u = (y % P) / P * 2 - 1, r = beam ? 1 : Math.sqrt(Math.max(0, 1 - u * u)), t = (a[(beam ? x % 40 * N + y : y % 12 * N + x) % (N * N)] - 0.5) * 40, sh = beam ? 1 : 0.45 + 0.4 * r; return [(150 + t) * sh, (116 + t * 0.85) * sh, (86 + t * 0.7) * sh, beam ? 22 : r * 6, 0.8]; }, 0.5); }),
  wood: () => once('wood', () => { const N = 256, a = noise(N, 4, 6, 91), b = noise(N, 32, 3, 92);
    return maps(N, N, (k, x, y) => { const t = (b[(y >> 4) * N + x] - 0.5) * 60 + (a[k] - 0.5) * 40; return [152 + t, 122 + t * 0.9, 94 + t * 0.78, b[(y >> 4) * N + x] * 4, 0.78]; }, 0.7); }),
};
for (const k in friezes) TEX[k] = () => once(k, friezes[k]);
function straws(N, n, seed, len = 13) { const o = new Float32Array(N * N); for (let k = 0; k < n; k++) { let x = hash(k, 1, seed) * N, y = hash(k, 2, seed) * N; const a = hash(k, 3, seed) * 6.28, l = 3 + hash(k, 4, seed) * len, dx = Math.cos(a), dy = Math.sin(a), v = 0.4 + 0.6 * hash(k, 5, seed); for (let i = 0; i < l; i++, x += dx, y += dy) { const q = ((Math.floor(y) + N) % N) * N + (Math.floor(x) + N) % N; o[q] = Math.max(o[q], v); } } return o; }
export function bricks(W, H, nx, ny, seed, rgb, vary) {   // running bond
  const N = 512, a = noise(N, 8, 5, seed), b = noise(N, 100, 3, seed + 1), bw = W / nx, bh = H / ny;
  return maps(W, H, (k, x, y) => { const q = (y % N) * N + (x % N), j = Math.floor(y / bh), xx = (x + (j % 2) * bw / 2) % W, i = Math.floor(xx / bw), u = xx % bw, v = y % bh, e = Math.min(u, v, bw - 1 - u, bh - 1 - v), w = 1.6 + a[q] * 2.6, m = Math.min(1, Math.max(0, (e - w) / 2.5)), r = hash(i, j, seed), t = (r - 0.5) * vary * 2 + (a[q] - 0.5) * 44 + (b[q] - 0.5) * 26;
    return [(rgb[0] + t) * m + 160 * (1 - m), (rgb[1] + t * 0.95) * m + 134 * (1 - m), (rgb[2] + t * 0.85) * m + 106 * (1 - m), m * 5 + a[q] * 4 + r * 1.6 + b[q] * 1.5, 0.94]; }, 0.8);
}

// ---- the light field shared by all (one per era: `shared` in the scene's export keeps the two apart)
const blank = new DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
export const U = () => ({ uField: { value: blank }, uBox: { value: [-160, -160, 1 / 480, 1 / 400] }, uLampO: { value: 0 }, uLamp: { value: 0 }, uLampC: { value: new Color(1.0, 0.56, 0.24) }, uTime: { value: 0 } });

const VERT = '#include <common>\nvarying vec3 vWp; varying vec3 vWn;\n#ifdef HAS_AO\nattribute float aAO; varying float vAO;\n#endif\n';
const FRAG = `#include <common>
#define FLUTE_TOP 15.26
varying vec3 vWp; varying vec3 vWn;
#ifdef HAS_AO
varying float vAO;
#endif
uniform sampler2D uC, uN, uField; uniform vec4 uBox; uniform float uLamp, uLampO; uniform vec3 uLampC; uniform vec2 uTile; uniform vec2 uOff; uniform float uBump, uStain;
#ifdef TWO
uniform sampler2D uC2, uN2; uniform vec2 uTile2;
#ifndef FACE
varying vec4 vMask;
#endif
#endif
#ifdef FLUTE
varying vec3 vLp; varying vec3 vAx;
#endif
vec4 gC, gN; vec3 gNw; float gAO;
void surfAt(vec2 u, vec3 T, vec3 B, vec3 N, float w) {
  vec2 q = (u + uOff) / uTile; vec4 c = texture2D(uC, q), n = texture2D(uN, q);
  #ifdef FAR
  float df = smoothstep(14., 70., length(vWp - cameraPosition)); if (df > 0.) { vec2 q2 = q * .173 + .37;
  #ifdef COURSED
  c = mix(c, texture2D(uC, q2, 4.5), df * .5); }   // blurred, or the far sample shows bricks six times too large
  #else
  c = mix(c, texture2D(uC, q2), df * .62); n = mix(n, texture2D(uN, q2), df * .4); }
  #endif
  #endif
  #ifdef FACE
  // brickwork where the mud plaster has fallen off the faces; plaster on top and in patches
  if (abs(N.y) < .45) { vec2 p = u / uTile2; vec4 c2 = texture2D(uC2, p), n2 = texture2D(uN2, p); float m = smoothstep(.30, .42, texture2D(uC, u * .047 + .13).r * .8 + texture2D(uN, u * .21).a * .3 - FACE); c = mix(c, c2, m); n = mix(n, n2, m); }
  #elif defined(TWO)
  vec2 p = u / uTile2; vec4 c2 = texture2D(uC2, p), n2 = texture2D(uN2, p); c2 = mix(c2, texture2D(uC2, p * .21 + .4), smoothstep(10., 60., length(vWp - cameraPosition)) * .7); float big = texture2D(uC, u * .019).r; float mid = texture2D(uN2, u * .11).a; float m = smoothstep(.40, .74, vMask.x + (n2.a - .85) * .7 + (big - .5) * .35 + (mid - .86) * 1.2);
  #ifdef LAND
  c2.rgb = mix(c2.rgb, dot(c2.rgb, vec3(.34)) * vec3(1.42, 1.24, .90), .5); n2.xy = mix(n2.xy, vec2(.5), .55); m *= .30 + .62 * smoothstep(.40, .60, vMask.x * .5 + (big - .43) * 1.6 + (mid - .86) * 1.5 + .22);   // dry litter between the plants, not a carpet of moss
  #endif
  c = mix(c, c2, m); n = mix(n, n2, m);
  #endif
  vec2 d = (n.xy * 2. - 1.) * uBump * sign(uTile); gC += w * c; gN += w * n; gNw += w * normalize(N + T * d.x + B * d.y);
}`;
/** o: { tex, tile: [m across, m down], color, bump, stain (0..1, big blotches), rough (multiplier), tri (blend for round things), ao (has aAO), far, tex2, tile2 } */
export function surf(u, o) {
  const T = TEX[o.tex](), T2 = o.tex2 ? TEX[o.tex2]() : null, m = new MeshStandardMaterial({ color: o.color ?? 0xffffff, vertexColors: o.vc !== false, roughness: o.rough ?? 1, metalness: 0, side: o.side ?? 0 });
  m.defines = { ...m.defines, ...(o.ao ? { HAS_AO: 1 } : {}), ...(o.tri ? { TRI: 1 } : {}), ...(o.far ? { FAR: 1 } : {}), ...(T2 ? { TWO: 1 } : {}), ...(o.face ? { FACE: o.face === true ? '.32' : o.face.toFixed(2) } : {}), ...(o.flute ? { FLUTE: 1 } : {}), ...(o.streak ? { STREAK: 1 } : {}), ...(o.tex === 'brick' || o.tex === 'paving' ? { COURSED: 1 } : {}), ...(o.putlog ? { PUTLOG: 1 } : {}), ...(o.land ? { LAND: 1 } : {}), ...(o.glaze ? { GLAZED: 1 } : {}) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, { uC: { value: T.map }, uN: { value: T.nmap }, uTile: { value: o.tile || [2, 2] }, uOff: { value: o.off || [0, 0] }, uBump: { value: o.bump ?? 1 }, uStain: { value: o.stain ?? 0.25 } }, T2 ? { uC2: { value: T2.map }, uN2: { value: T2.nmap }, uTile2: { value: o.tile2 || [2, 2] } } : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', VERT + (o.flute ? 'varying vec3 vLp; varying vec3 vAx;\n' : '') + (T2 && !o.face ? 'attribute vec4 aMask; varying vec4 vMask;\n' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 w = vec4(position, 1.); vec3 n = objectNormal;
      #ifdef USE_INSTANCING
      w = instanceMatrix * w; n = mat3(instanceMatrix) * n;
      #endif
      vWp = (modelMatrix * w).xyz; vWn = normalize(mat3(modelMatrix) * n); }
      #ifdef HAS_AO
      vAO = aAO;
      #endif
      ${T2 && !o.face ? 'vMask = aMask;' : ''}${o.flute ? `vLp = position; { vec3 e = vec3(1., 0., 0.);
      #ifdef USE_INSTANCING
      e = mat3(instanceMatrix) * e;
      #endif
      vAx = mat3(modelMatrix) * e; }` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', FRAG)
      .replace('#include <map_fragment>', `
      { vec3 N = normalize(vWn), a = abs(N); gC = vec4(0.); gN = vec4(0.); gNw = vec3(0.);
      #ifdef TRI
      vec3 w = pow(a, vec3(6.)); w /= w.x + w.y + w.z;
      if (w.x > .02) surfAt(vec2(vWp.z, -vWp.y), vec3(0.,0.,1.), vec3(0.,-1.,0.), N, w.x);
      if (w.y > .02) surfAt(vWp.xz, vec3(1.,0.,0.), vec3(0.,0.,1.), N, w.y);
      if (w.z > .02) surfAt(vec2(vWp.x, -vWp.y), vec3(1.,0.,0.), vec3(0.,-1.,0.), N, w.z);
      #else
      if (a.y > .6 || (a.y > a.x && a.y > a.z)) surfAt(vWp.xz, vec3(1.,0.,0.), vec3(0.,0.,1.), N, 1.);
      else if (a.x > a.z) surfAt(vec2(vWp.z, -vWp.y), vec3(0.,0.,1.), vec3(0.,-1.,0.), N, 1.);
      else surfAt(vec2(vWp.x, -vWp.y), vec3(1.,0.,0.), vec3(0.,-1.,0.), N, 1.);
      #endif
      vec2 sq = a.y > .6 ? vWp.xz * .043 : vec2(vWp.x + vWp.z, vWp.y * 1.7) * .043; float st = texture2D(uN, sq).a * .5 + texture2D(uC, sq * .37 + .2).g * .9 - .75;
      diffuseColor.rgb *= gC.rgb * (1. + st * uStain * 2.); gAO = gN.a;
      #ifdef GLAZED
      if (a.y < .5) { // every brick fired a little differently, so that no two beasts are quite the same
        float hz = a.x > a.z ? vWp.z : vWp.x, hy = -vWp.y + uOff.y, j = floor(hy / .09), i = floor(hz / .36 + mod(j, 2.) * .5); vec2 id = vec2(i, j) + floor(a.x + .5) * 57.; float r = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453), r2 = fract(r * 57.31), k = 1. - smoothstep(.03, .10, fwidth(hy));
        vec3 t = r2 < .16 ? vec3(1.12, .97, .84) : r2 < .34 ? vec3(.86, .97, 1.12) : r2 < .46 ? vec3(1.08, 1.07, 1.02) : vec3(1.); diffuseColor.rgb *= mix(vec3(1.), t * (.84 + .30 * r), .25 + .75 * k); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .55, .15))), diffuseColor.rgb, .82); }
      #endif
      #ifdef STREAK
      if (a.y < .5) { float hz = vWp.x * a.z + vWp.z * a.x; float r1 = texture2D(uC, vec2(hz * .11, vWp.y * .006)).g + texture2D(uC, vec2(hz * .037 + .3, vWp.y * .011)).r * .7; float foot = 1. - smoothstep(.9, 3.2, vWp.y + r1 * .8); { float p1 = texture2D(uC, vec2(hz, vWp.y * 1.6) * .041 + .17).r, p2 = texture2D(uC, vec2(hz * .29, vWp.y * .23)).g; diffuseColor.rgb *= mix(vec3(1.), vec3(.90, .87, .83), smoothstep(.70, .725, p1 + (p2 - .7) * .5)) * mix(vec3(1.), vec3(1.05, 1.04, 1.03), smoothstep(.60, .58, p1 + (p2 - .7) * .5)); }   // patches of newer and older plaster
      diffuseColor.rgb *= 1. - .42 * smoothstep(1.38, 1.60, r1) - vec3(.09, .13, .18) * foot; float lift = abs(fract(vWp.y / 1.32 + .5) - .5); diffuseColor.rgb *= 1. - .05 * (1. - smoothstep(.0, .035, lift)); }
      #endif
      #ifdef LAND
      { // open ground: patches of damp and dusty earth with crisp edges; on slopes rain-cut rills and the layers of the mound
        vec2 g = vWp.xz; float p1 = texture2D(uC, g * .0131).g - .434, p2 = texture2D(uC, g.yx * .071 + .2).g - .434;   // .434: the map's mean
        float e = p1 * 9.5 + p2 * 4.8; float damp = smoothstep(.05, .32, e), dust = smoothstep(.10, .38, -e), sl = smoothstep(.96, .80, N.y);
        diffuseColor.rgb *= mix(vec3(1.), vec3(.74, .70, .66), damp * .75) * mix(vec3(1.), vec3(1.10, 1.09, 1.07), dust * .6);
        if (sl > .02) { float hz = a.x > a.z ? vWp.z : vWp.x; float wb = p2 * .5, r1 = texture2D(uC, vec2(hz * .12 + wb * .2, vWp.y * .05)).g - .434, ly = texture2D(uC, vec2(hz * .024, vWp.y * .11 + wb)).g - .434;
        diffuseColor.rgb *= mix(vec3(1.), vec3(.80, .74, .68) * (1. - .34 * smoothstep(.01, .09, r1) + .20 * smoothstep(.01, .09, -r1)) * (1. - .16 * smoothstep(.02, .10, ly)), sl); } }
      #endif
      #ifdef PUTLOG
      if (a.y < .5) { float hz = a.x > a.z ? vWp.z : vWp.x; float pt = texture2D(uC, vec2(hz * .021, vWp.y * .034) + .31, 3.).g, pq = texture2D(uN, vec2(hz * .06, vWp.y * .11), 2.).a; diffuseColor.rgb *= mix(vec3(.90, .87, .85), vec3(1.10, 1.08, 1.04), smoothstep(.54, .68, pt * .8 + (pq - .85) * .9 + .06)); }
      #endif
      #ifdef FLUTE
      { float r = length(vLp.xz); if (r < .803 && vLp.y > 1.42 && vLp.y < FLUTE_TOP) { float an = atan(vLp.z, vLp.x) * 20., fw = fwidth(an) , k = 1. - smoothstep(1.2, 3.0, fw); float c = abs(cos(an)); vec3 ex = normalize(vAx), ez = vec3(-ex.z, 0., ex.x); vec2 rd = vLp.xz / r; vec3 tg = -rd.y * ex + rd.x * ez; gNw = normalize(gNw) + tg * (.75 * sin(an * 2.) * k); float hol = 1. - pow(c, .7); diffuseColor.rgb *= 1. - .30 * hol * k - .10 * (1. - k); gAO *= 1. - .25 * hol * k; } }
      #endif
      #ifdef HAS_AO
      gAO *= vAO; diffuseColor.rgb *= mix(vec3(.62, .55, .46), vec3(1.), smoothstep(.1, .8, vAO));
      #endif
      }`)
      .replace('#include <emissivemap_fragment>', o.putlog ? 'totalEmissiveRadiance *= gC.rgb * gC.rgb * (.5 + 2.6 * (1. - smoothstep(8., 24., vWp.y)));' : '#include <emissivemap_fragment>')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * gN.b;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(normalize(gNw), 0.)).xyz) * (gl_FrontFacing ? 1. : 1.);')
      .replace('#include <aomap_fragment>', `
      { vec3 N = normalize(vWn); vec4 F = texture2D(uField, (vWp.xz + N.xz * .7 - uBox.xy) * uBox.zw); float rh = F.g * 40.;
      float in_ = step(.5, rh) * step(-.6, vWp.y) * (1. - smoothstep(rh + .12, rh + .4, vWp.y + max(N.y, 0.) * .3)); float sky = mix(1., F.r, in_);
      reflectedLight.indirectDiffuse *= sky * gAO; reflectedLight.indirectSpecular *= sky; reflectedLight.directSpecular *= mix(1., smoothstep(.45, .85, F.r), in_);
      float up = exp(-max(vWp.y - 2., 0.) * .16); reflectedLight.indirectDiffuse += diffuseColor.rgb * uLampC * (F.b * F.b * 4.6 * mix(uLampO, uLamp, in_) * up * gAO * (.65 + .35 * N.y * -.2)); }`);
  };
  m.customProgramCacheKey = () => 'susa' + JSON.stringify(m.defines);
  return m;
}
