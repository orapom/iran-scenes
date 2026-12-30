// The lamplight on the ground by night (photos nd15, c2018): one small baked picture of the light that falls on the court
// and the square, laid over the paving: warm from under the canopy and out of the men's doorway, white before the
// iwan and the lower arches, wide pools under the masts. It costs the paving one texture read and no real lamp.
import { CanvasTexture, ClampToEdgeWrapping } from 'three';
import { canvas } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/night-pools', name: { fa: 'نور چراغ‌ها بر سنگ‌فرش', en: 'Pools of lamplight on the paving' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 128, d: 128, h: 0 },
  sources: ['reference photos nd15, c2018 (SOURCES.md)'],
  budget: { tris: 0, textures: 1 },
};
const X0 = -46, Z0 = -26, SPAN = 128;
// x, z, reach across, reach along, colour, strength
const LAMPS = [
  [-22.5, 40, 12, 13, '255,214,160', 0.5], [13.4, 47.5, 13, 14, '255,214,160', 0.5], [-24, 74, 13, 13, '255,214,160', 0.42], [24, 78, 13, 13, '255,214,160', 0.42], [35, 24, 10, 10, '255,214,160', 0.4], [-3, 60, 26, 20, '255,206,160', 0.13], [-2, 86, 26, 16, '255,210,170', 0.3], [-16, 82, 6, 6, '255,206,150', 0.35], [-4, 82, 6, 6, '255,206,150', 0.35], [16, 90, 12, 10, '255,206,150', 0.35], [-26, 91, 12, 9, '255,206,150', 0.35],
  [-8.4, 35.4, 4.6, 3.6, '255,196,120', 0.95], [-8.4, 39.5, 5.6, 5.5, '255,190,116', 0.6], [-8.4, 31, 5, 4.5, '255,196,120', 0.45], [1.0, 38, 1.5, 2.6, '255,226,180', 0.85], [-18, 38, 1.9, 2.2, '255,226,190', 0.4], [2.2, 35.8, 3.2, 3.2, '255,224,176', 0.5], [10.3, 35.8, 3.2, 3.2, '255,224,176', 0.45],
  [0, 13.8, 3.6, 7, '220,236,255', 0.95], [-4.78, 13.2, 2.4, 4.4, '228,242,248', 0.7], [4.78, 13.2, 2.4, 4.4, '228,242,248', 0.7], [-8.72, 13.2, 2.4, 4.4, '228,242,248', 0.7], [8.72, 13.2, 2.4, 4.4, '228,242,248', 0.7], [0, 18, 20, 12, '230,232,240', 0.3],
  [18.2, 51, 5.6, 5.6, '255,150,128', 0.62],   // the tea house's red and white light
  // the side iwans' white light falls out on the stone, and the floodlight on the halls' eave lights the corner before the west face (os1183)
  [-16.6, -0.45, 6.5, 4.4, '222,236,255', 0.85], [16.6, -0.45, 6.5, 4.4, '222,236,255', 0.85], [-22, 2, 17, 15, '222,232,255', 0.42], [20, 3, 11, 13, '222,232,255', 0.25],
];
export function poolSheet() {
  const N = 512, k = N / SPAN, [c, g] = canvas(N, N); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter';
  for (const [x, z, a, b, col, s] of LAMPS) { g.save(); g.translate((x - X0) * k, (z - Z0) * k); g.scale(a * k, b * k); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const t = i / 8; q.addColorStop(t, `rgba(${col},${(s * Math.pow(1 - t * t, 2) / (1 + 2.2 * t * t)).toFixed(3)})`); } g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = ClampToEdgeWrapping; t.flipY = false; return t;
}
let SHEET = null;
export function pools(m, S, gain = 1.6) {
  SHEET ||= poolSheet(); const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || '';
  m.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.uniforms.uPool = { value: SHEET }; sh.uniforms.uPoolN = S.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPl = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPl; uniform sampler2D uPool; uniform float uPoolN;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    totalEmissiveRadiance += diffuseColor.rgb * texture2D(uPool, (vPl - vec2(${X0.toFixed(1)}, ${Z0.toFixed(1)})) / ${SPAN.toFixed(1)}).rgb * uPoolN * ${gain.toFixed(2)};`); };
  m.customProgramCacheKey = () => key + '-pools-' + gain; return m;
}

// The same for the grounds farther out, east court, street and car parks: a coarser picture (kwn93s7: warm lamps on the court, a cold one on
// the south wall); the lamps stand where east-court.js and streets.js set them
const YX = -125, YZ = -140, YS = 350;
export const YARD_LAMPS = [
  [34, -21, 24, 24, '255,166,84', 0.6], [46, 3, 20, 18, '255,166,84', 0.5], [38, -47, 22, 24, '255,176,98', 0.5], [40.6, -86, 24, 26, '255,176,98', 0.6], [30, 12, 11, 10, '255,190,120', 0.5], [56, -20, 10, 10, '255,184,108', 0.5], [52, 14, 12, 7, '206,232,255', 0.6], [54, -44, 11, 7, '255,196,130', 0.6], [0, -103, 20, 9, '255,196,130', 0.3], [46, -14, 17, 17, '255,170,84', 0.6], [46, -33, 13, 11, '255,170,84', 0.6],
  ...[[58.4, 16], [61.4, 4.6], [64.4, -7.2], [67, -19], [70, -30.6]].map(([x, z]) => [x, z, 10, 10, '140,190,255', 0.7]),   // the cold lamps on the sheet wall
  ...[[59, 60], [66, 26], [73, 2], [78, -22], [83, -48], [83, -76], [83, -104]].map(([x, z]) => [x, z, 12, 15, '255,190,112', 0.62]), [100, -56, 20, 26, '255,206,150', 0.36], [98, -22, 14, 12, '255,206,150', 0.34], [90, 6, 20, 24, '255,196,130', 0.4], [44, 62, 9, 18, '255,206,150', 0.2], [-30, 104, 18, 14, '255,200,130', 0.5], [-28, 86, 11, 13, '255,190,112', 0.6], [-38, 66, 12, 13, '255,190,112', 0.55], [-50, 48, 13, 13, '255,190,112', 0.55], [6, 106, 22, 12, '255,200,130', 0.5], [40, 107, 20, 12, '255,200,130', 0.5],
  [-24, 130, 14, 12, '255,196,122', 0.45], [-60, 124, 17, 13, '255,196,122', 0.5], [-93, 121, 16, 12, '255,196,122', 0.4], ...[[-17, 146], [-23, 160], [-15, 178], [-20, 197]].map(([x, z]) => [x, z, 13, 13, '255,190,112', 0.55]), [80, 116, 18, 12, '255,200,130', 0.4],   // the lane and Hosseini street going south (lanes.js)
];
let YARD = null;
export function yardPools(m, S, gain = 1.7) {
  YARD ||= (() => { const N = 540, k = N / YS, [c, g] = canvas(N, N); g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter'; for (const [x, z, a, b, col, s] of YARD_LAMPS) { g.save(); g.translate((x - YX) * k, (z - YZ) * k); g.scale(a * k, b * k); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (let i = 0; i <= 8; i++) { const t = i / 8; q.addColorStop(t, `rgba(${col},${(s * Math.pow(1 - t * t, 2) / (1 + 2.2 * t * t)).toFixed(3)})`); } g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); } const t = new CanvasTexture(c); t.wrapS = t.wrapT = ClampToEdgeWrapping; t.flipY = false; return t; })();
  const before = m.onBeforeCompile, key = m.customProgramCacheKey?.() || '';
  m.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.uniforms.uYard = { value: YARD }; sh.uniforms.uYardN = S.U.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vYd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYd = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vYd; uniform sampler2D uYard; uniform float uYardN;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    totalEmissiveRadiance += diffuseColor.rgb * texture2D(uYard, (vYd - vec2(${YX.toFixed(1)}, ${YZ.toFixed(1)})) / ${YS.toFixed(1)}).rgb * uYardN * ${gain.toFixed(2)};`); };
  m.customProgramCacheKey = () => key + '-yard-' + gain; return m;
}
