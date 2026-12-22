// What Kandovan's materials share: the light of the night lamps baked per vertex (`aLamp`), and textures sampled in the
// world (from three sides), so rock, rubble and plaster carry their grain at true size on any form.
import { CanvasTexture, RepeatWrapping, LinearMipmapLinearFilter, NoColorSpace, MeshStandardMaterial, BufferAttribute } from 'three';
import { rng, noise2, fbm } from '../../tex.js';

export const nightU = { uNight: { value: 0 }, uLamp: { value: 0 }, uTime: { value: 0 } };

// the lamps' light on a geometry (positions in world metres): pools that fall off fast. lamps: { x, y, z, I, L, c }
export function bakeLamps(g, lamps) {
  const p = g.attributes.position, n = g.attributes.normal, out = new Uint8Array(p.count * 4), CELLS = 16, grid = new Map();
  for (const l of lamps) {
    const ext = l.L * 3;
    for (let gx = Math.floor((l.x - ext) / CELLS); gx <= Math.floor((l.x + ext) / CELLS); gx++) for (let gz = Math.floor((l.z - ext) / CELLS); gz <= Math.floor((l.z + ext) / CELLS); gz++) {
      const k = gx * 10007 + gz; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(l);
    }
  }
  const P = p.array, N = n && n.array;
  for (let i = 0; i < p.count; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], cell = grid.get(Math.floor(x / CELLS) * 10007 + Math.floor(z / CELLS)); if (!cell) continue;
    let r = 0, gg = 0, b = 0;
    for (const l of cell) {
      const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz, m = l.L * l.L * 9; if (d2 > m) continue;
      const d = Math.sqrt(d2) + 1e-3, f = N ? Math.max(0, (N[i * 3] * dx + N[i * 3 + 1] * dy + N[i * 3 + 2] * dz) / d) * 0.92 + 0.08 : 0.5, q = 1 + d2 / (l.L * l.L), a = l.I * f / (q * q) * (1 - d2 / m);
      r += a * l.c[0]; gg += a * l.c[1]; b += a * l.c[2];
    }
    out[i * 4] = Math.min(255, r * 85); out[i * 4 + 1] = Math.min(255, gg * 85); out[i * 4 + 2] = Math.min(255, b * 85);
  }
  g.setAttribute('aLamp', new BufferAttribute(out, 4, true));
  return g;
}

// add shader pieces to a standard material: vertex / fragment declarations and code at three's own chunks
export function patch(m, o, key) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, nightU, o.uniforms);
    if (o.vHead) sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${o.vHead}`);
    if (o.vMain) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vMain}`);
    if (o.fHead) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n#ifndef KU\n#define KU\nuniform float uLamp, uNight, uTime;\n#endif\n${o.fHead}`);
    if (o.color) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${o.color}`);
    if (o.normal) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normal}`);
    if (o.light) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n${o.light}`);
    if (o.emissive) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emissive}`);
  };
  const k0 = m.customProgramCacheKey(); m.customProgramCacheKey = () => k0 + key;
  return m;
}
export const lampLit = (m, k = 1.6) => patch(m, {
  vHead: 'attribute vec4 aLamp; varying vec3 vLamp;', vMain: 'vLamp = aLamp.rgb * 3.0;', fHead: 'varying vec3 vLamp;',
  light: `reflectedLight.directDiffuse += diffuseColor.rgb * vLamp * uLamp * ${k.toFixed(2)};`,
}, 'lamp' + k);

// rooms in the rock: only a little of the open sky gets in, and their own lamps burn day and night
export const indoors = (m, k = 1.5) => patch(m, {
  vHead: 'attribute vec4 aLamp; varying vec3 vLamp;', vMain: 'vLamp = aLamp.rgb * 3.0;', fHead: 'varying vec3 vLamp;',
  light: `reflectedLight.indirectDiffuse *= mix(0.2, 0.08, uNight); reflectedLight.directDiffuse += diffuseColor.rgb * vLamp * ${k.toFixed(2)};`,
}, 'in' + k);

// noise and a bump from any height in the shader
export const GLSL = `
  float kh3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float kn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(kh3(i), kh3(i + vec3(1,0,0)), f.x), mix(kh3(i + vec3(0,1,0)), kh3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(kh3(i + vec3(0,0,1)), kh3(i + vec3(1,0,1)), f.x), mix(kh3(i + vec3(0,1,1)), kh3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  vec3 kbump(vec3 pos, vec3 n, float h, float k) {
    vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1);
    vec3 g = sign(det) * (dFdx(h) * k * r1 + dFdy(h) * k * r2); return normalize(abs(det) * n - g); }`;

// a tile of data in the plain channels: r how light, g how high, b a mask
export function dataTile(S, f, stamp) {
  const h = new Float32Array(S * S * 3);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = f(x / S, y / S); h[(y * S + x) * 3] = v[0]; h[(y * S + x) * 3 + 1] = v[1]; h[(y * S + x) * 3 + 2] = v[2]; }
  if (stamp) stamp(h, S);
  const c = document.createElement('canvas'); c.width = c.height = S; const px = new ImageData(S, S);
  for (let i = 0; i < S * S; i++) { for (let k = 0; k < 3; k++) px.data[i * 4 + k] = Math.min(1, Math.max(0, h[i * 3 + k])) * 255; px.data[i * 4 + 3] = 255; }
  c.getContext('2d').putImageData(px, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = NoColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4; t.minFilter = LinearMipmapLinearFilter; return t;
}

// the tuff's grain, a 3 m tile: pumice and rock crumbs set in fine ash, pores and small pits (close-ups a-4, a-19, c25)
let tuffT = null;
export function tuffTile() {
  if (tuffT) return tuffT;
  const S = 512, n1 = noise2(5101, 16), n2 = noise2(5102, 128), r = rng(5103);
  tuffT = dataTile(S, (u, v) => { const b = fbm(n1, u * 8, v * 8, 4), g = n2(u * 128, v * 128); return [0.5 + (b - 0.5) * 0.5 + (g - 0.5) * 0.16, 0.5 + (b - 0.5) * 0.55 + (g - 0.5) * 0.12, 0]; }, (h) => {
    const blob = (cx, cy, a, b, rot, fn) => { const m = Math.ceil(Math.max(a, b)), c = Math.cos(rot), s = Math.sin(rot); for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const q = Math.hypot((x * c + y * s) / a, (-x * s + y * c) / b); if (q < 1) { const i = ((((cy + y) % S + S) % S) * S + ((cx + x) % S + S) % S) * 3; fn(h, i, q); } } };
    for (let k = 0; k < 2600; k++) {   // crumbs: pale pumice, dark andesite
      const s = 1 + Math.pow(r(), 3) * 7, dark = r() < 0.38, v = dark ? -0.2 - r() * 0.14 : 0.1 + r() * 0.16, up = 0.05 + s * 0.014;
      blob(r() * S | 0, r() * S | 0, s, s * (0.6 + r() * 0.4), r() * 3, (a, i, q) => { const e = Math.min(1, (1 - q) * 2.5); a[i] += v * e; a[i + 1] += up * Math.sqrt(1 - q * q); });
    }
    for (let k = 0; k < 420; k++) {   // pits where crumbs fell out
      const s = 1.6 + Math.pow(r(), 3) * 13, d = 0.12 + r() * 0.22;
      blob(r() * S | 0, r() * S | 0, s, s * (0.7 + r() * 0.5), r() * 3, (a, i, q) => { const e = 1 - q * q; a[i] -= d * e * 0.9; a[i + 1] -= d * 1.3 * e; a[i + 2] += e; });
    }
  });
  return tuffT;
}

// tuff wherever it stands: the cones, the walls of a niche, the inside of a home
export const TUFF_HEAD = `varying vec3 vWP; varying vec3 vWN; uniform sampler2D uTuff; ${GLSL}
  vec3 ktri(sampler2D t, vec3 p, vec3 w) { return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
  float kH;`;
export function tuffMaterial(o = {}) {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, metalness: 0, vertexColors: !!o.vertexColors });
  return patch(m, {
    uniforms: { uTuff: { value: tuffTile() } },
    vHead: `varying vec3 vWP; varying vec3 vWN; ${o.ao ? 'attribute float aAO; varying float vAO;' : ''}`,
    vMain: `mat4 kM = modelMatrix;
#ifdef USE_INSTANCING
kM = modelMatrix * instanceMatrix;
#endif
vWP = (kM * vec4(position, 1.0)).xyz; vWN = normalize(mat3(kM) * normal); ${o.ao ? 'vAO = aAO;' : ''}`,
    fHead: TUFF_HEAD + (o.ao ? 'varying float vAO;' : ''),
    color: `{
      vec3 w = pow(abs(vWN), vec3(4.0)); w /= w.x + w.y + w.z; float dist = length(vViewPosition);
      vec3 a = ktri(uTuff, vWP / 3.0, w), b = ktri(uTuff, vWP * vec3(1.0, 0.55, 1.0) / 13.0 + 0.37, w);
      vec3 e = ktri(uTuff, vWP * vec3(1.0, 0.3, 1.0) / 34.0 + 0.11, w), g = texture2D(uTuff, vec2(vWP.x + vWP.z, vWP.y * 0.09) / 9.0).rgb, q = texture2D(uTuff, vec2((vWP.x - vWP.z) * 0.06, vWP.y) / 41.0, 2.0).rgb;
      float n1 = clamp((e.r - 0.5) * 2.2 + 0.5, 0.0, 1.0), n2 = clamp((e.g - 0.5) * 2.4 + 0.5, 0.0, 1.0), n3 = clamp((q.r - 0.5) * 2.0 + 0.5, 0.0, 1.0);
      float up = smoothstep(-0.1, 0.75, vWN.y);
      vec3 pale = vec3(0.45, 0.335, 0.225), rind = vec3(0.275, 0.175, 0.108), grey = vec3(0.35, 0.305, 0.255), ochre = vec3(0.47, 0.30, 0.155);
      vec3 c = mix(pale, rind, smoothstep(0.28, 0.75, n1 * 0.55 + up * 0.42 + (b.r - 0.5) * 0.9));
      c = mix(c, grey, smoothstep(0.52, 0.8, n2) * 0.55);
      c = mix(c, ochre, smoothstep(0.66, 0.9, 1.0 - n2 * 0.5 - n1 * 0.5) * 0.45);
      c *= 0.94 + 0.12 * smoothstep(0.3, 0.7, n3);                                  // ash layers a shade apart
      c *= 1.0 - 0.22 * smoothstep(0.55, 0.72, g.r);       // rain stains down the faces
      float near = 1.0 - smoothstep(20.0, 90.0, dist);
      c *= mix(1.0, 0.5 + a.r, 0.55 + 0.45 * near) * (0.62 + 0.76 * b.r);
      ${o.ao ? 'c *= mix(0.2, 1.08, smoothstep(0.0, 0.85, vAO));' : ''}
      ${o.color || ''}
      diffuseColor.rgb *= c; kH = a.g * 0.055 + b.g * 0.2; }`,
    normal: `normal = kbump(-vViewPosition, normal, kH, ${(o.bump || 1).toFixed(2)});`,
  }, 'tuff' + JSON.stringify(o));
}
