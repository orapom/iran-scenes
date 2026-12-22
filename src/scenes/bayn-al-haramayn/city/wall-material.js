// The walls and roofs of the town, one material for all: windows, shops, balconies and wooden screens are drawn cell by cell (a bay wide, a
// storey high) from one sheet painted here, chosen by the house's style and by chance, so no two houses are alike. At night some are lit.
// Geometry gives: uv = (bays along the wall, storeys above the ground), color = the house's own colour, cell = (style, seed, storeys, side: 0 no street, 1 street with shops below, 2 street without shops).
import { BackSide, CanvasTexture, DoubleSide, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { night } from '../floor-shader.js';

export const meta = {
  id: 'bayn-al-haramayn/city-walls', name: { fa: 'مصالح دیوارهای شهر', en: 'Town walls' }, kind: 'material', place: 'bayn-al-haramayn', made: 'code',
  size: { w: 2.7, d: 0, h: 3.3 }, sources: ['NOTES.md#buildings-behind-the-palm-rows', 'p33, p45 (colours and window forms, by eye)'], budget: { textures: 2 },
};
export const STYLE = { plain: 0, wide: 1, shutter: 2, wood: 3, arch: 4, shop: 5, blank: 6, balcony: 7, none: -1 };
const N = 8, S = 128;

function sheets() {
  const make = () => { const c = document.createElement('canvas'); c.width = c.height = N * S; return [c, c.getContext('2d')]; }, [c, x] = make(), [l, y] = make(), r = rng(27);
  x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, N * S, N * S); y.fillStyle = '#000'; y.fillRect(0, 0, N * S, N * S);
  for (let i = 0; i < 2600; i++) { const X = r() * N * S, Y = r() * N * S, h = 14 + 60 * r(), q = x.createLinearGradient(0, Y, 0, Y + h); q.addColorStop(0, `rgba(95,80,60,${0.09 * r()})`); q.addColorStop(1, 'rgba(95,80,60,0)'); x.fillStyle = q; x.fillRect(X, Y, 1 + 3 * r(), h); }
  const lit = (X, Y, w, h, a = 1) => { const q = y.createLinearGradient(0, Y, 0, Y + h), k = 0.5 + 0.5 * r(); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(0.3, `rgba(255,255,255,${a * 0.72})`); q.addColorStop(1, `rgba(255,255,255,${a * 0.42 * k})`); y.fillStyle = q; y.fillRect(X, Y, w, h); };
  const pane = (X, Y, w, h, frame, glass, bars = 1) => {
    x.fillStyle = 'rgba(60,50,40,0.35)'; x.fillRect(X - 3, Y - 5, w + 8, 5); x.fillStyle = frame; x.fillRect(X - 4, Y - 3, w + 8, h + 7); x.fillStyle = glass; x.fillRect(X, Y, w, h);
    x.fillStyle = 'rgba(200,215,225,0.28)'; x.fillRect(X, Y, w, h * 0.35); x.fillStyle = frame; for (let i = 1; i <= bars; i++) x.fillRect(X + (w * i) / (bars + 1) - 1.5, Y, 3, h); lit(X, Y, w, h); y.fillStyle = 'rgba(0,0,0,0.8)'; for (let i = 1; i <= bars; i++) y.fillRect(X + (w * i) / (bars + 1) - 1.5, Y, 3, h);
    if (r() < 0.55) { y.fillStyle = 'rgba(0,0,0,0.3)'; for (let i = 0; i < w; i += 7) y.fillRect(X + i, Y, 3, h); }
  };
  const GL = ['#4d575d', '#3e474c', '#5a666c', '#48504f'], FR = ['#cfc8ba', '#8b8478', '#e8e4da', '#6d5b48'];
  for (let col = 0; col < N; col++) for (let row = 0; row < N; row++) {
    const X = col * S, Y = row * S, g = GL[row % 4], f = FR[(row >> 1) % 4];
    x.save(); x.beginPath(); x.rect(X, Y, S, S); x.clip();
    if (col < 7 && col !== 5) { x.fillStyle = 'rgba(80,66,50,0.16)'; x.fillRect(X, Y + S - 5, S, 5); }
    if (col === 0) { const w = 38 + 6 * (row % 4); pane(X + 64 - w / 2, Y + 34, w, 56, f, g); if (row % 3 === 1) { x.fillStyle = '#dcdad4'; x.fillRect(X + 72, Y + 97, 34, 22); x.fillStyle = '#85847f'; x.beginPath(); x.arc(X + 84, Y + 108, 8, 0, 7); x.fill(); } }
    if (col === 1) { pane(X + 18, Y + 30, 92, 60, f, g, 2 + (row % 2)); if (row > 4) { x.fillStyle = 'rgba(120,100,75,0.8)'; x.fillRect(X + 18, Y + 30, 92, 12 + 5 * (row - 4)); } }
    if (col === 2) { const s = ['#7b6a52', '#5f7468', '#8a8f92', '#6b4f3a'][row % 4]; pane(X + 44, Y + 30, 40, 66, f, g); if (row & 1) for (const o of [22, 86]) { x.fillStyle = s; x.fillRect(X + o, Y + 28, 20, 70); x.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < 9; k++) x.fillRect(X + o + 2, Y + 32 + k * 7, 16, 2); } else { x.fillStyle = s; x.fillRect(X + 44, Y + 30, 40, 20 + 6 * row); } }
    if (col === 3) { // a wooden projecting window: panels below, latticed sashes above
      const w = ['#6d4c33', '#7d5a3c', '#5b4130', '#84694c'][row % 4]; x.fillStyle = w; x.fillRect(X, Y, S, S); x.fillStyle = 'rgba(30,18,8,0.45)'; for (let k = 0; k < 4; k++) { x.fillRect(X + 4 + k * 32, Y + 88, 25, 34); x.fillRect(X + 4 + k * 32, Y + 16, 25, 64); }
      for (let k = 0; k < 4; k++) { lit(X + 6 + k * 32, Y + 18, 21, 60, 0.6); x.fillStyle = w; for (let q = 0; q < 6; q++) x.fillRect(X + 4 + k * 32, Y + 20 + q * 11, 25, 3); x.fillRect(X + 15 + k * 32, Y + 16, 3, 64); }
      x.fillStyle = 'rgba(255,230,190,0.25)'; x.fillRect(X, Y + 8, S, 4); x.fillRect(X, Y + 83, S, 3); }
    if (col === 4) { const arch = (c2, o) => { c2.beginPath(); c2.moveTo(X + 40 - o, Y + 104 + o); c2.lineTo(X + 40 - o, Y + 56); c2.quadraticCurveTo(X + 42 - o, Y + 32, X + 64, Y + 20 - o * 1.4); c2.quadraticCurveTo(X + 86 + o, Y + 32, X + 88 + o, Y + 56); c2.lineTo(X + 88 + o, Y + 104 + o); c2.fill(); };
      x.fillStyle = row & 1 ? '#a98c68' : '#d9cdb6'; arch(x, 6); x.fillStyle = g; arch(x, 0); y.fillStyle = '#fff'; arch(y, 0); x.fillStyle = f; x.fillRect(X + 62, Y + 22, 4, 82); x.fillRect(X + 40, Y + 58, 48, 3); }
    if (col === 5) { // a shop: open front, roller shutter or glass, a plain fascia above it
      const shut = row === 2 || row === 5, fas = ['#7d3f34', '#48657a', '#d8d2c2', '#5c6b4c', '#8d8a82', '#a88a4c', '#33504c', '#c9c2b2'][row]; x.fillStyle = '#b8ae9c'; x.fillRect(X, Y, S, S); x.fillStyle = fas; x.fillRect(X + 5, Y + 8, 118, 22); lit(X + 5, Y + 8, 118, 22, 0.35);
      x.fillStyle = shut ? '#9a9a95' : '#3a342d'; x.fillRect(X + 9, Y + 34, 110, 94); if (shut) { x.fillStyle = 'rgba(0,0,0,0.18)'; for (let k = 0; k < 15; k++) x.fillRect(X + 9, Y + 37 + k * 6, 110, 2); }
      else { lit(X + 9, Y + 34, 110, 90, 0.9);      // shelves of small goods either side of a doorway, a counter, on some an awning's edge
        const T = [['#8a7256', '#b5a182', '#6f6455', '#c4b596'], ['#7c4a3c', '#a58a6a', '#93866f', '#5f6a5a'], ['#5d6a72', '#9aa0a0', '#bcb4a4', '#7a6b58'], ['#a08a52', '#7d6a48', '#c2b48c', '#6a5a4a']][row % 4];
        for (let q = 0; q < 6; q++) { const Y1 = Y + 46 + q * 12; for (let X1 = X + 12; X1 < X + 114;) { const w = 3 + 5 * r(), h = 5 + 4 * r(); if (X1 < X + 50 || X1 > X + 74) { x.fillStyle = T[Math.floor(r() * 4)]; x.globalAlpha = 0.75; x.fillRect(X1, Y1 + 10 - h, w, h); x.globalAlpha = 1; y.fillStyle = `rgba(0,0,0,${0.15 + 0.35 * r()})`; y.fillRect(X1, Y1 + 10 - h, w, h); } X1 += w + 1; } }
        x.fillStyle = '#6d5d49'; x.fillRect(X + 9, Y + 112, 38, 16); x.fillRect(X + 78, Y + 112, 41, 16); y.fillStyle = 'rgba(0,0,0,0.6)'; y.fillRect(X + 9, Y + 112, 38, 16); y.fillRect(X + 78, Y + 112, 41, 16);
        if (row & 1) { x.fillStyle = fas; x.fillRect(X + 5, Y + 32, 118, 12); y.fillStyle = 'rgba(0,0,0,0.7)'; y.fillRect(X + 5, Y + 32, 118, 12); x.fillStyle = 'rgba(255,255,255,0.35)'; for (let q = 0; q < 6; q++) x.fillRect(X + 5 + q * 20, Y + 32, 10, 12); } } }
    if (col === 6 && row > 3) pane(X + 54, Y + 36, 20, 24, f, g, 0);
    if (col === 7) { x.fillStyle = '#6a6257'; x.fillRect(X + 8, Y + 14, 112, 114); lit(X + 8, Y + 14, 112, 60, 0.18); pane(X + 42, Y + 32, 44, 94, f, g); }
    x.restore();
  }
  const T = (k) => { const t = new CanvasTexture(k); t.anisotropy = 8; return t; }, a = T(c), b = T(l); a.colorSpace = SRGBColorSpace; return [a, b];
}

const CACHE = new WeakMap();
export function build(ctx) {
  let m = CACHE.get(ctx); if (m) return m;
  const [map, lit] = sheets(); m = new MeshStandardMaterial({ map, vertexColors: true, roughness: 0.92, side: DoubleSide, shadowSide: BackSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uLit = { value: lit }; s.uniforms.uN = night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 cell; varying vec4 vCell; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCell = cell; vP = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vCell; varying vec3 vP; uniform sampler2D uLit; uniform float uN; vec3 cGlow = vec3(0.0);
float ch(vec3 p) { p = fract(p * vec3(0.1031, 0.1130, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float cn(vec3 p) { vec3 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); vec2 e = vec2(0.0, 1.0); return mix(mix(mix(ch(i), ch(i + e.yxx), q.x), mix(ch(i + e.xyx), ch(i + e.yyx), q.x), q.y), mix(mix(ch(i + e.xxy), ch(i + e.yxy), q.x), mix(ch(i + e.xyy), ch(i + e.yyy), q.x), q.y), q.z); }`)
      .replace('#include <map_fragment>', `
float cStyle = floor(vCell.x + 0.5); vec2 cU = vMapUv; vec2 gx = dFdx(cU) / 8.0, gy = dFdy(cU) / 8.0; vec2 cId = floor(cU), cF = fract(cU);
if (cStyle > -0.5 && cId.y < vCell.z - 0.01 && cU.y > 0.0) {
  float hc = ch(vec3(cId, vCell.y)), hr = ch(vec3(cId.yx + 7.0, vCell.y + 3.0)), col = cStyle;
  if (vCell.w > 0.5) { if (cId.y < 0.5 && cStyle != 3.0 && vCell.w < 1.5) col = hr < 0.86 ? 5.0 : 6.0; else if (hc < 0.14 && vCell.w < 1.5 && cStyle != 3.0) col = 6.0; } else col = 6.0;
  float row = floor((col == 5.0 ? hc : mix(ch(vec3(vCell.y, 1.0, 2.0)), hr, 0.25)) * 7.99);
  vec2 q = vec2((col + cF.x) / 8.0, 1.0 - (row + 1.0 - cF.y) / 8.0);
  vec4 tx = textureGrad(map, q, gx, gy); float on = textureGrad(uLit, q, gx, gy).r; diffuseColor.rgb *= tx.rgb;
  float far = smoothstep(0.25, 1.2, max(length(gx), length(gy)) * 8.0), who = ch(vec3(cId + 11.0, vCell.y + 5.0));
  float lamp = col == 5.0 ? step(0.18, who) * 1.0 : step(who, 0.30) * 0.42; lamp = mix(lamp, col == 5.0 ? 0.7 : 0.12, far);
  cGlow = on * lamp * (col == 5.0 ? 0.45 + 1.6 * tx.rgb : vec3(1.0)) * mix(vec3(1.0, 0.70, 0.38), vec3(0.80, 0.92, 1.0), step(0.68, fract(who * 17.0 + vCell.y))) * uN;
} else diffuseColor.rgb *= 0.93 + 0.1 * ch(floor(vP * 1.3));
diffuseColor.rgb *= vColor.rgb * (0.88 + 0.16 * cn(vP * 0.55 + vCell.y) + 0.07 * cn(vP * 3.1)) * (0.80 + 0.20 * smoothstep(0.0, 1.6, vP.y + 0.4 * cn(vP * 1.4)));
cGlow += diffuseColor.rgb * vec3(0.020, 0.018, 0.017) * uN;
if (vCell.w > 0.5) cGlow += diffuseColor.rgb * vec3(1.0, 0.84, 0.64) * uN * 0.24 * exp(-max(vP.y, 0.0) * 0.28);`)
      .replace('#include <color_fragment>', '').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += cGlow * 0.7;');
  };
  m.customProgramCacheKey = () => 'bh-city-wall'; CACHE.set(ctx, m); return m;
}
