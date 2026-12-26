// The materials the whole complex shares, made once per context: painted tile, mosaic and brick fronts (with the lamps in
// their niches by night), plain brick, roofs, stone dado, mirror work, gold, turquoise and copper domes, carpets, and the
// courtyards' paving patterns (drawn after the satellite view). Kits read them from mats(ctx).
import { Mesh, CanvasTexture, Color, DoubleSide, LinearMipmapLinearFilter, MeshBasicMaterial, MeshStandardMaterial, RedFormat, RGFormat, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { rng } from '../../../tex.js';
import { shrineShared } from '../../../lib/shrine/context.js';
import { goldMaterial, goldPlates } from '../../../lib/shrine/gold.js';
import { chased } from './chased.js';
import { aine } from './aine.js';
import { domeInside, interiorTile } from './mosaic.js';
import { marbleMaterial, marblePaving } from '../../../lib/shrine/marble.js';
import { painter, archPts, rectPts, normalCanvas } from '../paint.js';

export const meta = {
  id: 'imam-reza-shrine/materials', name: { fa: 'مصالح مجموعه', en: 'Materials of the complex' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#materials'],
};
export const BAY = 4.5, BAY_H = 12;      // the painted bay: metres it stands for
const wrap = (c, srgb = true) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
const LOOK = {
  tile: { ground: '#26336c', field: '#2a3872', frame: '#7483a8', edge: '#dcd9cf', band: '#26326a', hood: '#e8e5dc', dado: '#cfcdc6', S: 0.5 },
  mosaic: { ground: '#1f3f78', field: '#23568a', frame: '#b98f58', edge: '#e5dcc4', band: '#1d2f60', hood: '#d9c9a4', dado: '#c9c2ae', S: 0.45 },
  pale: { panel: '#4d628e', ground: '#4a5f86', field: '#3f6f8c', frame: '#a9adb0', edge: '#e6e2d6', band: '#2c3f78', hood: '#cfc7b2', dado: '#d5d2ca', S: 0.42 },
  brick: { ground: '#c9b086', field: '#2d6f86', frame: '#c8ab7c', edge: '#2f8ea0', band: '#23558a', hood: '#d8c39a', dado: '#cdc5b4', S: 0.45 },
};
export const OPEN = { low: { w: 3.1, y: 0, sp: 2.7, sh: 0.12, d: 1.0 }, up: { w: 3.0, y: 5.75, sp: 8.6, sh: 0.12, d: 1.2 }, band: [4.8, 5.45], one: { w: 3.3, y: 0, sp: 6.3, sh: 0.1, d: 1.7 } };
export const openPts = (o) => archPts(-o.w / 2, o.w / 2, o.y, o.sp, 10, o.sh);

// one bay, 4.5 x 12 m: frame bands, spandrels, the niches' backs (stalactite hood, door below, window above)
const ALT = { tile: { ground: '#303f7e', field: '#4a5a90', hood: '#d9d4c6' }, mosaic: { ground: '#1b7088', field: '#7d6a44', hood: '#d2b77c' }, pale: { ground: '#3c5f86', field: '#57698f', panel: '#3f6f8c', hood: '#d8d2c0' } };
function paintBay(k, seed, one, v) {
  const L = v ? { ...LOOK[k], ...ALT[k] } : LOOK[k], p = painter(768, 2048, BAY, BAY_H, -BAY / 2, seed), h = BAY / 2;
  p.fill(rectPts(-h, h, 0, BAY_H), L.frame);
  const panel = (y0, y1, bg) => { if (k === 'brick') brickwork(p, -h + 0.28, h - 0.28, y0, y1, L.ground); else p.arabesque(rectPts(-h + 0.28, h - 0.28, y0, y1), { bg, S: L.S, style: seed % 3 }); };
  if (one) panel(0.6, 10.85, L.ground); else { panel(0.6, OPEN.band[0] - 0.08, L.ground); panel(OPEN.band[1] + 0.05, 10.85, L.ground); }
  if (one) p.arabesque(rectPts(-h, h, 9.6, 10.5), { bg: L.band, S: 0.5, border: false });
  else if (k === 'brick') p.arabesque(rectPts(-h, h, OPEN.band[0], OPEN.band[1]), { bg: L.band, S: 0.5, border: false });
  else p.strap(rectPts(-h, h, OPEN.band[0], OPEN.band[1]), { s: 0.16, bg: L.band, c1: '#a9b4cc', c2: '#b99a52', c3: '#4b8fa6' });
  p.strap(rectPts(-h, h, 10.95, 11.8), { s: 0.2, bg: k === 'brick' ? '#a5854f' : '#2a3770', c1: k === 'brick' ? '#2f8ea0' : '#8e9cbc', c2: '#5d7fae', c3: '#d6d9df' });
  p.fill(rectPts(-h, h, 11.8, BAY_H), '#e6e3da', 0, 0.55, 0.7); p.fill(rectPts(-h, h, 0, 0.6), L.dado, 0, 0.35, 0.62);
  p.frame(rectPts(-h, h, 0.6, 10.9), 0.24, k === 'brick' ? { s: 0.12, bg: '#a98a58', c1: '#2f8ea0', c2: '#e0cfa6', c3: '#23558a' } : { s: 0.1, bg: '#6e7a96', c1: '#2c3a6c', c2: '#d9d2bf', c3: '#4b8fa6' });
  // the piers: cartouches one over another, lapis and near black, a small medallion between (photos c1, c14)
  if (k !== 'brick') for (const s of [-1, 1]) for (let y = 0.8, j = 0; y < 9.7; y += 1.1, j++) { const x = s * (h - 0.13), q = (y0, y1, e) => [[x - 0.09 + e, y0 + 0.08], [x, y0 + e], [x + 0.09 - e, y0 + 0.08], [x + 0.09 - e, y1 - 0.08], [x, y1 - e], [x - 0.09 + e, y1 - 0.08]]; if (!one && y + 0.8 > OPEN.band[0] && y < OPEN.band[1]) continue; p.fill(q(y, y + 0.8, 0), '#dcd6c4'); p.fill(q(y, y + 0.8, 0.022), j % 2 ? '#141b34' : '#24387e'); p.fill([[x - 0.05, y + 0.95], [x, y + 0.88], [x + 0.05, y + 0.95], [x, y + 1.02]], '#c9a65a'); for (let t = y + 0.16; t < y + 0.7; t += 0.12) p.fill([[x - 0.03, t], [x, t - 0.035], [x + 0.03, t], [x, t + 0.035]], j % 2 ? '#c9a65a' : '#8fc0c8'); }
  for (const [o, low] of one ? [[OPEN.one, true]] : [[OPEN.low, true], [OPEN.up, false]]) {
    const pts = openPts(o); p.arabesque(pts, { border: false, bg: L.field, S: 0.28, style: 1, glow: 0.14 });
    p.muqarnas(archPts(-o.w / 2, o.w / 2, o.sp - 0.45, o.sp, 10, o.sh), { rows: 5, base: o.sp - 0.45, glow: 0.55, cell: L.hood, line: '#7586b2', shade: '120,110,100' });
    p.stroke(pts, L.edge, 0.07, 0.7);
    if (low) { const dr = archPts(-0.95, 0.95, 0, 2.0, 10, 0.2); p.fill(dr, '#c9b98c', 0.2, 0.4); p.fill(archPts(-0.82, 0.82, 0, 1.95, 10, 0.2), '#33221a', 0.08, 0.6, 0.45); p.stroke([[0, 0], [0, 2.7]], '#160e09', 0.03, 0.4, true); for (let y = 0.25; y < 2; y += 0.44) for (const s of [-1, 1]) p.stroke(rectPts(Math.min(s * 0.1, s * 0.68), Math.max(s * 0.1, s * 0.68), y, y + 0.33), '#5a3d28', 0.02, 0.55); }
    else { const y0 = o.y + 0.25; p.fill(archPts(-0.78, 0.78, y0, 7.5, 10, 0.2), '#4a3626', 0.05, 0.5, 0.7); p.fill(archPts(-0.66, 0.66, y0 + 0.08, 7.45, 10, 0.2), '#171c26', 0.95, 0.12, 0.35); p.stroke([[0, y0], [0, 8.3]], '#4a3626', 0.06, 0.65, true); for (let y = y0 + 0.5; y < 7.6; y += 0.5) p.stroke([[-0.66, y], [0.66, y]], '#4a3626', 0.035, 0.65, true); }
  }
  p.weather(-h, h, 11.7, 2.5);
  return p;
}
function brickwork(p, xa, xb, ya, yb, col) {
  p.fill(rectPts(xa, xb, ya, yb), col, 0, 0.8, 0.6); const r = rng(77), a = p.a;
  for (let y = ya, j = 0; y < yb; y += 0.068, j++) for (let x = xa - (j % 2) * 0.11; x < xb; x += 0.22) { a.fillStyle = `rgba(${r() < 0.5 ? '70,45,20' : '255,235,200'},${r() * 0.16})`; a.fillRect(p.X(Math.max(x, xa)), p.Y(y + 0.058), 0.21 * p.P, 0.058 * p.PY); }
  // a lozenge of glazed brick in the middle of the field, as on the new courtyards
  a.fillStyle = 'rgba(40,120,140,0.85)';
  for (let y = ya + 0.3; y < yb - 0.2; y += 0.42) for (let x = xa + 0.21; x < xb; x += 0.42) { a.beginPath(); a.moveTo(p.X(x), p.Y(y + 0.09)); a.lineTo(p.X(x + 0.09), p.Y(y)); a.lineTo(p.X(x), p.Y(y - 0.09)); a.lineTo(p.X(x - 0.09), p.Y(y)); a.fill(); }
}
// a front material: the painted sheet; vertex attribute aDeep (0 on the face, 1 at a niche's back) shades the recess and lets its lamps glow
function frontMaterial(U, map, data, nrm, key) {
  if (nrm) nrm.format = RGFormat;   // (three.js works out the third number)
  if (data) data.format = RedFormat;   // of the sheet of numbers only the glow (red) is read here: a quarter of the memory, the same numbers
  const m = new MeshStandardMaterial({ map, normalMap: nrm, roughness: 0.42, side: DoubleSide }); m.normalScale.set(0.6, 0.6);
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tGlow: { value: data || BLACK() }, uLamp: U.uLamp });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDeep; varying float vDeep; varying float vLy; varying float vBay;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvDeep = aDeep; vLy = position.y; vBay = 1.0;\n#ifdef USE_INSTANCING\nvBay = 0.45 + 0.75 * fract(sin(dot(floor(instanceMatrix[3].xz * 2.0), vec2(12.99, 78.23))) * 43758.5);   // no two bays' lamps equally bright\n#endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tGlow; uniform float uLamp; varying float vDeep; varying float vLy; varying float vBay;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float ao = 1.0 - 0.6 * clamp(vDeep, 0.0, 1.0); reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao; }')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float g = texture2D(tGlow, vMapUv).r * smoothstep(0.2, 0.8, vDeep) * vBay;
          totalEmissiveRadiance += uLamp * (g * vec3(1.0, 0.82, 0.58) * 0.9 + diffuseColor.rgb * vec3(1.0, 0.88, 0.68) * (${key === 'shaft-lit' ? '1.1' : '0.09'} + 0.26 * vDeep + (0.28 + 0.95 * pow(0.5 + 0.5 * cos((vMapUv.x - 0.5) * 6.2832), 3.0)) * vBay * exp(-max(vLy, 0.0) / 5.5))); }`);
  };
  m.customProgramCacheKey = () => (key === 'shaft-lit' ? 'irs-front-lit' : 'irs-front'); return m;   // (one shader for all with the same text)
}
// paving patterns: one repeat drawn on a canvas, laid by world position
function pave(kind) {
  const S = kind === 'star' ? 2048 : 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(kind.length * 31), P = { star: 28, diamond: 7, plaza: 12, pin: 6 }[kind], k = S / P;
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.closePath(); g.fill(); };
  const star = (cx, cy, R, q, n, a0, col) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, rr = i % 2 ? R * q : R; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; }), col);
  g.fillStyle = kind === 'plaza' ? '#a3a3a0' : '#d9d5cc'; g.fillRect(0, 0, S, S);
  if (kind === 'star') { // black, white and granite strapwork: a field of grey slabs crossed by bands that turn round great stars (photo of the Razavi courtyard)
    for (let y = 0; y < P; y += 0.7) for (let x = 0; x < P; x += 0.7) { const v = 92 + r() * 52; g.fillStyle = `rgb(${v},${v + 1},${v + 3})`; g.fillRect(x * k, y * k, 0.7 * k, 0.7 * k); }
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w * k; g.lineJoin = 'miter'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * k, y * k) : g.moveTo(x * k, y * k))); g.closePath(); g.stroke(); }, st = (cx, cy, R, q, n, a0) => Array.from({ length: n * 2 }, (_, i) => { const a = a0 + i * Math.PI / n, rr = i % 2 ? R * q : R; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
    const band = (pts) => { line(pts, 1.5, '#c9c7c1'); line(pts, 0.86, '#23262a'); line(pts, 0.42, '#e6e3dc'); };
    for (const [x, y] of [[0, 0], [P, 0], [0, P], [P, P]]) { poly(st(x, y, 4, 0.765, 8, 0), '#d8d5cd'); band(st(x, y, 12.4, 0.765, 8, 0)); band(st(x, y, 6, 0.765, 8, Math.PI / 8)); poly(st(x, y, 1.8, 0.765, 8, 0), '#2b2e32'); }
    poly(st(P / 2, P / 2, 5, 0.765, 8, 0), '#d8d5cd'); band(st(P / 2, P / 2, 8.4, 0.765, 8, Math.PI / 8)); poly(st(P / 2, P / 2, 2.4, 0.765, 8, 0), '#34383c'); for (const [x, y] of [[P / 2, 0], [0, P / 2], [P, P / 2], [P / 2, P]]) { poly(st(x, y, 2.2, 0.707, 4, 0), '#dad7cf'); poly(st(x, y, 1.1, 0.707, 4, 0), '#2b2e32'); }
  } else if (kind === 'diamond') { // white lozenges on grey (the old courtyard's cross walks)
    g.fillStyle = '#8b8f94'; g.fillRect(0, 0, S, S);
    for (const [x, y] of [[0, 0], [P, 0], [0, P], [P, P], [P / 2, P / 2]]) { star(x, y, 3.3, 0.707, 2, 0, '#e7e4dd'); star(x, y, 3.3, 1 / Math.SQRT2 * 0.999, 2, 0, '#e7e4dd'); star(x, y, 1.7, 0.7, 2, 0, '#90959b'); star(x, y, 0.8, 0.7, 2, 0, '#eeebe4'); }
  } else if (kind === 'pin') { // pale slabs turned round small dark squares (Quds and Jomhouri courtyards)
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = i * 1.2, y = j * 1.2, v = 186 + r() * 14; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x * k, y * k, 1.2 * k, 1.2 * k); for (let q = 0; q < 5; q++) { g.strokeStyle = `rgba(120,95,95,${r() * 0.16})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x * k, (y + r() * 1.2) * k); g.lineTo((x + 1.2) * k, (y + r() * 1.2) * k); g.stroke(); } g.fillStyle = '#4b4d51'; g.fillRect((x + 0.02) * k, (y + 0.02) * k, 0.3 * k, 0.3 * k); g.strokeStyle = 'rgba(80,80,82,0.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo((x + 0.32) * k, y * k); g.lineTo((x + 0.32) * k, (y + 0.32) * k); g.lineTo(x * k, (y + 0.32) * k); g.moveTo((x + 0.32) * k, (y + 0.32) * k); g.lineTo((x + 1.2) * k, (y + 0.32) * k); g.moveTo((x + 0.32) * k, (y + 0.32) * k); g.lineTo((x + 0.32) * k, (y + 1.2) * k); g.stroke(); }
  } else for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { // dark octagons and squares on mid grey (the basts)
    const x = i * 3 + 1.5, y = j * 3 + 1.5; star(x, y, 1.05, 0.924, 4, Math.PI / 8, '#55585c'); star(x, y, 0.62, 0.924, 4, Math.PI / 8, '#b9b8b3'); star(x + 1.5, y + 1.5, 0.42, 0.707, 4, Math.PI / 4, '#4d5054');
  }
  g.strokeStyle = 'rgba(70,70,72,0.28)'; g.lineWidth = 1; if (kind !== 'pin') for (let x = 0; x <= P; x += 1) { g.beginPath(); g.moveTo(x * k, 0); g.lineTo(x * k, S); g.moveTo(0, x * k); g.lineTo(S, x * k); g.stroke(); }
  for (let i = 0; i < (kind === 'pin' ? 0 : 700); i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,40,42' : '255,252,245'},${r() * 0.06})`; g.fillRect(Math.floor(r() * P) * k, Math.floor(r() * P) * k, k, k); }
  return { map: wrap(c), P };
}
function carpetTexture() { // red prayer runners: rows of niches between dark borders, 1.2 m deep
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#7d1c22'; g.fillRect(0, 0, 256, 512);
  for (const [i, col, w] of [[6, '#2a1512', 12], [18, '#c49a5a', 4], [26, '#3a1a2c', 10], [38, '#b98a4c', 3]]) { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(i, i, 256 - 2 * i, 512 - 2 * i); }
  g.fillStyle = '#97262b'; g.beginPath(); g.moveTo(56, 470); g.lineTo(56, 190); g.quadraticCurveTo(60, 110, 128, 66); g.quadraticCurveTo(196, 110, 200, 190); g.lineTo(200, 470); g.fill(); g.strokeStyle = '#d2ab68'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#caa05c'; for (let y = 210; y < 460; y += 40) for (let x = 82; x < 190; x += 31) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  return wrap(c);
}
// the machine-made rugs of the Jomhouri courtyard: a pale medallion on a crimson field of sprigs, a pale border (photo jom3)
function medallionTexture() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 512; const g = c.getContext('2d'), r = rng(53), dot = (x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); };
  const lobes = (rx, ry, n, d, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, k = 1 + d * Math.abs(Math.cos(a * n / 2)); g.lineTo(384 + Math.cos(a) * rx * k, 256 + Math.sin(a) * ry * k); } g.fill(); };
  g.fillStyle = '#a3203a'; g.fillRect(0, 0, 768, 512); g.fillStyle = '#cdbfae'; g.fillRect(12, 12, 744, 488); g.fillStyle = '#33304a'; g.fillRect(66, 66, 636, 380); g.fillStyle = '#8f2a3e'; g.fillRect(72, 72, 624, 368);
  for (let i = 0; i < 1500; i++) { const s = i & 1 ? 1 : 0, x = s ? 14 + r() * 740 : 74 + r() * 620, y = s ? 14 + r() * 484 : 74 + r() * 364, b = x < 64 || x > 704 || y < 64 || y > 448; dot(x, y, 3 + r() * 6, b ? ['#9c2a40', '#3c4566', '#8d7f5c'][i % 3] : ['#d8c4b0', '#5b2238', '#2f3a5c', '#c9728a'][i % 4]); }
  for (const [x, y, q] of [[72, 72, 0], [696, 72, 1], [696, 440, 2], [72, 440, 3]]) { g.fillStyle = '#cdbfae'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 104, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.fill(); g.fillStyle = '#7f2438'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 62, q * Math.PI / 2, (q + 1) * Math.PI / 2); g.fill(); }
  lobes(168, 118, 16, 0.12, '#33304a'); lobes(158, 110, 16, 0.12, '#d3c6b4'); lobes(92, 64, 12, 0.14, '#8f2a3e'); lobes(44, 32, 8, 0.2, '#d8cbb8'); for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; dot(384 + Math.cos(a) * 128, 256 + Math.sin(a) * 90, 6, i & 1 ? '#8d2a42' : '#3f4a6c'); }
  return wrap(c);
}
let BK = null; const BLACK = () => { if (!BK) { const c = document.createElement('canvas'); c.width = c.height = 2; c.getContext('2d').fillRect(0, 0, 2, 2); BK = new CanvasTexture(c); } return BK; };
// the Razavi courtyard's minarets: white glazed brick crossed by lapis and turquoise lozenges (photo air5)
function razaviShaft(wr) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), r = rng(19), N = 16; g.fillStyle = '#e3e0d6'; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += N) for (let x = 0; x < 512; x += N) { const u = Math.abs(((x + 8) / 256) % 1 - 0.5) * 2, v = Math.abs(((y + 8) / 512) % 1 - 0.5) * 2, d = Math.abs(u + v - 1); const col = d < 0.07 ? '#2a4a94' : d > 0.2 && d < 0.27 ? '#3c9fb2' : d > 0.8 ? '#c79a4a' : null; g.fillStyle = col || `rgba(${r() < 0.5 ? '90,90,95' : '255,255,250'},${r() * 0.12})`; g.fillRect(x, y, N - 1, N - 1); }
  return wr(c);
}
// a minaret's or drum's skin: 3 x 6 m of glazed lozenges on tile, or on brick
function netShaft(wr) { // Goharshad's minarets (photo air5): pale lines crossing in small lozenges on blue-grey tile, a lapis or ochre heart in each
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), r = rng(23); g.fillStyle = '#73819d'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,28,60' : '235,235,225'},${r() * 0.12})`; g.fillRect(r() * 512, r() * 1024, 9, 6); }
  const X = 64, Y = 96, loz = (x, y, s) => { g.beginPath(); g.moveTo(x, y - Y * s); g.lineTo(x + X * s, y); g.lineTo(x, y + Y * s); g.lineTo(x - X * s, y); g.closePath(); };
  for (let j = 0; j <= 1024 / Y * 2 + 1; j++) for (let i = 0; i <= 8; i++) { const x = i * X + (j % 2) * X / 2, y = j * 1024 / 22; g.strokeStyle = '#ddd9c8'; g.lineWidth = 7; loz(x, y, 0.5); g.stroke(); g.fillStyle = (i + j) % 2 ? '#2d3f7a' : '#4b8ea6'; loz(x, y, 0.27); g.fill(); g.fillStyle = j % 4 ? '#ddd9c8' : '#c08c42'; loz(x, y, 0.1); g.fill(); }
  return wr(c);
}
function zigzag(wr) { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#3f9fae'; g.fillRect(0, 0, 128, 128); for (const [col, a, b] of [['#7a4a3a', 0, 22], ['#c9a05c', 22, 30]]) { g.fillStyle = col; g.fillRect(0, 128 - b, 128, b - a); } for (const [col, o] of [['#7a4a3a', 0], ['#d9c9a0', 26]]) { g.strokeStyle = col; g.lineWidth = 11; g.beginPath(); for (let i = -1; i <= 5; i++) g.lineTo(i * 32, (i % 2 ? 24 : 62) + o); g.stroke(); } return wr(c); }
function shaftTexture(k, wr) {
  if (k === 'razavi') return razaviShaft(wr); if (k === 'mosaic') return netShaft(wr); const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const g = c.getContext('2d'), r = rng(9), br = k === 'brick'; g.fillStyle = br ? '#c9b086' : k === 'goldtile' ? '#a77b35' : '#8d9aa6'; g.fillRect(0, 0, 512, 1024);
  for (let y = 0; y < 1024; y += 12) for (let x = (y / 12) % 2 * 18; x < 512; x += 36) { g.fillStyle = `rgba(${r() < 0.5 ? '40,25,10' : '255,240,210'},${r() * 0.15})`; g.fillRect(x, y, 34, 10); }
  const loz = (x, y, s, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y - s * 1.5); g.lineTo(x + s, y); g.lineTo(x, y + s * 1.5); g.lineTo(x - s, y); g.closePath(); g.stroke(); };
  for (let j = 0; j <= 4; j++) for (let i = 0; i <= 2; i++) { const x = i * 256 + (j % 2) * 128, y = j * 256; loz(x, y, 120, br ? '#24808f' : '#e4ddc8', 16); loz(x, y, 86, br ? '#1f4f86' : '#c79a4a', 12); loz(x, y, 50, br ? '#24808f' : '#54b0bd', 12); g.fillStyle = br ? '#e4d3a8' : '#e9e2cf'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); }
  return wr(c);
}
function onyx(wr) { // book-matched slabs of pale green-veined marble between dark borders, 3.2 x 1.7 m
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'), r = rng(15), h = document.createElement('canvas'); h.width = 256; h.height = 512; const q = h.getContext('2d'); q.fillStyle = '#d3d3c2'; q.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 46; i++) { q.strokeStyle = `rgba(${r() < 0.6 ? '110,132,104' : '176,150,110'},${0.05 + r() * 0.13})`; q.lineWidth = r() < 0.8 ? 1 + r() * 2 : 10 + r() * 24; q.beginPath(); let x = r() * 256, y = -20; q.moveTo(x, y); while (y < 540) { y += 26; x += (r() - 0.42) * 26; q.lineTo(x, y); } q.stroke(); }
  for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 256 + (i % 2 ? 256 : 0), 0); g.scale(i % 2 ? -1 : 1, 1); g.drawImage(h, 0, 0); g.restore(); } g.fillStyle = '#46584a'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 470, 1024, 42); g.fillStyle = '#c4a264'; g.fillRect(0, 26, 1024, 5); g.fillRect(0, 465, 1024, 5); g.strokeStyle = 'rgba(70,88,74,0.7)'; g.lineWidth = 3; for (const x of [0, 512, 1024]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } return wr(c); }
const CACHE = new WeakMap();
export function mats(ctx) {
  let K = CACHE.get(ctx); if (K) return K;
  const S = shrineShared(ctx, { sunDir: new Vector3(-0.45, 0.72, 0.4), wallTop: 0.2, tile: '#2a3c60' }), U = S.U, memo = {}, lazy = (n, f) => (memo[n] ||= f());
  const std = (n, o) => lazy(n, () => new MeshStandardMaterial(o)), plates = () => goldPlates(ctx.renderer, { rows: 16, cols: 16 });
  const flat = (name, color, rough, glow) => lazy(name, () => { // plain walls: lamps wash them from below by night
    const m = new MeshStandardMaterial({ color, roughness: rough }); m.onBeforeCompile = (sh) => { sh.uniforms.uLamp = U.uLamp;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 iwp = vec4(position, 1.0);\n#ifdef USE_INSTANCING\niwp = instanceMatrix * iwp;\n#endif\nvWp = (modelMatrix * iwp).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vWp;')
        .replace('#include <color_fragment>', `#include <color_fragment>\n{ float cr = smoothstep(0.86, 0.95, fract(vWp.y / 0.075)); float fade = 1.0 - smoothstep(0.02, 0.06, length(fwidth(vWp))); diffuseColor.rgb *= 1.0 - 0.16 * cr * fade; ${name === 'brick' ? 'vec2 pq = abs(fract(vec2(vWp.x + vWp.z, vWp.y) / vec2(3.4, 4.2)) - 0.5); float pe = max(pq.x - 0.40, pq.y - 0.42), pw = fwidth(pe) + 0.004; float inn = 1.0 - smoothstep(-pw, pw, pe), rim = 1.0 - smoothstep(0.012, 0.012 + pw, abs(pe)); if (abs(normalize(cross(dFdx(vWp), dFdy(vWp))).y) < 0.5) { diffuseColor.rgb *= mix(1.0, 0.95, inn); diffuseColor.rgb *= 1.0 - 0.1 * rim; }' : ''} diffuseColor.rgb *= 0.93 + 0.12 * fract(sin(dot(floor(vWp / vec3(0.6, 0.6, 0.6)), vec3(12.9, 78.2, 37.7))) * 43758.5) * fade; }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(1.0, 0.8, 0.55) * ${glow.toFixed(2)} * (0.12 + exp(-max(vWp.y, 0.0) / 4.0));`); };
    m.customProgramCacheKey = () => 'irs-flat' + glow + (name === 'brick'); return m; });
  // paving by night: the lamps' warm light on it, uneven as real pools of light are
  const wash = (m) => { const f = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { f?.call(m, sh, r); sh.uniforms.uLamp = U.uLamp; if (!sh.fragmentShader.includes('uniform float uLamp')) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;');
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWsh;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWsh = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWsh;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec2 q = vWsh.xz; float pl = 0.5 + 0.21 * cos(q.x * 0.27 + 0.9 * sin(q.y * 0.11)) + 0.19 * cos(q.y * 0.23 + 0.8 * sin(q.x * 0.13)) + 0.1 * cos((q.x + q.y) * 0.17); pl = mix(pl, 0.62, smoothstep(70.0, 190.0, length(vViewPosition))); totalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(1.0, 0.86, 0.66) * (0.13 + 0.75 * pl * pl); float gz = 1.0 - clamp(normalize(vViewPosition).y * 0.0 + abs(dot(normalize(vViewPosition), normalize(vNormal))), 0.0, 1.0); totalEmissiveRadiance += uLamp * vec3(1.0, 0.8, 0.52) * 0.22 * pow(gz, 5.0) * (0.45 + 0.55 * pl); }'); };
    const key = m.customProgramCacheKey; m.customProgramCacheKey = () => key.call(m) + '-wash'; return m; };
  const roofing = (metal) => lazy('roofing' + metal, () => { const m = new MeshStandardMaterial({ color: metal ? '#a9adb0' : '#aaa294', roughness: metal ? 0.55 : 0.95, metalness: metal ? 0.3 : 0 }); m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; float rh(vec2 p) { return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }').replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p = vWp.xz; float fw = length(fwidth(p)); vec2 sz = ${metal ? 'vec2(1.1, 9.0)' : 'vec2(4.6, 5.2)'}, a = floor(p / sz), b = floor((p + 3.0) / vec2(17.0, 13.0)); float t = 0.86 + ${metal ? '0.2' : '0.07'} * rh(a) * (1.0 - smoothstep(0.4, 1.4, fw)) + 0.3 * (rh(b) - 0.4); vec2 f = fract(p / sz); t *= 1.0 - ${metal ? '0.2 * step(f.x, 0.05)' : '0.13 * step(min(f.x, f.y), 0.025)'} * (1.0 - smoothstep(0.05, 0.3, fw)); vec2 q = p / 6.0, i = floor(q), u = fract(q); u = u * u * (3.0 - 2.0 * u); float n = mix(mix(rh(i), rh(i + vec2(1, 0)), u.x), mix(rh(i + vec2(0, 1)), rh(i + 1.0), u.x), u.y); t *= 0.8 + 0.35 * n;
        ${metal ? 't *= 0.86 + 0.18 * sin(p.x * 21.0) * (1.0 - smoothstep(0.05, 0.2, fw));' : ''} diffuseColor.rgb *= t; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.44, 0.46), step(0.72, rh(b + 5.0)) * 0.55); }`); sh.uniforms.uLamp = U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(1.0, 0.8, 0.56) * 0.07;'); }; m.customProgramCacheKey = () => 'irs-roof' + metal; return m; });
  K = {
    S, U, wrap, three: { Mesh }, memo: lazy,
    // any plain material lit from below by the courtyard lamps at night, or (inside: true) by its own lamps day and night
    lit: (m, k, inside) => { m.onBeforeCompile = (sh) => { sh.uniforms.uLamp = U.uLamp; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += ${inside ? '(0.8 + 0.2 * uLamp)' : 'uLamp'} * diffuseColor.rgb * vec3(1.0, 0.86, 0.66) * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'irs-lit' + k + !!inside; return m; },
    shaft: (k) => lazy('shaft-' + k, () => frontMaterial(U, shaftTexture(k, wrap), null, null, k === 'goldtile' ? 'shaft-lit' : 'shaft')),
    get dial() { return lazy('dial', () => { const m = new MeshStandardMaterial({ color: '#f2efe6', roughness: 0.4 }); m.emissive = new Color('#fff2d0'); m.userData.lamp = 0.9; return m; }); },
    get plasterIn() { return lazy('plasterIn', () => K.lit(new MeshStandardMaterial({ color: '#d8cfba', roughness: 0.8, side: DoubleSide }), 0.3, true)); }, get tileIn() { return lazy('tileIn', () => { const p = painter(1024, 1024, 4, 4, 0, 61); p.arabesque(rectPts(0, 4, 0, 4), { bg: '#2b5f8a', S: 0.8, style: 1 }); return K.lit(new MeshStandardMaterial({ map: wrap(p.ca), roughness: 0.35, side: DoubleSide }), 0.4, true); }); },
    // the water pavilions: the white-on-lapis band under the eave (scrollwork: its text is not confirmed), the green lozenge
    // panels between the arches, the drum's stepped diamonds (photos qud0, qud1)
    kioskTile: (k) => lazy('kiosk-' + k, () => { const W = 2.4, Hh = { band: 0.72, loz: 0.8, drum: 1.35 }[k], p = painter(1024, k === 'drum' ? 512 : 256, W, Hh, 0, 71), a = p.a;
      if (k === 'band') { p.arabesque(rectPts(0, W, 0, Hh), { bg: '#1f3564', S: 0.6, style: 0, border: false }); for (const y of [0.03, Hh - 0.03]) p.stroke([[0, y], [W, y]], '#7fc4c0', 0.05, 0.6); }
      else if (k === 'loz') { p.fill(rectPts(0, W, 0, Hh), '#1f6a55'); for (let j = 0; j < 8; j++) for (let i = 0; i < 24; i++) { const x = (i + 0.5) * 0.1, y = 0.05 + j * 0.1, m = (i + j) % 4; a.fillStyle = m === 0 ? '#e9e5d6' : m === 2 ? '#c49a3e' : '#2f8a6c'; a.beginPath(); for (const [q, w] of [[0.045, 0], [0, 0.045], [-0.045, 0], [0, -0.045]]) a.lineTo(p.X(x + q), p.Y(y + w)); a.fill(); } }
      else { p.fill(rectPts(0, W, 0, Hh), '#1f6a55'); for (let i = 0; i < 2; i++) for (let n = 11; n > 0; n--) { a.fillStyle = ['#c49a3e', '#c49a3e', '#1f6a55', '#e9e5d6', '#2a4a94', '#e9e5d6', '#e9e5d6', '#2f8a6c', '#1f6a55', '#e9e5d6', '#2f8a6c'][n - 1]; for (let q = -n; q <= n; q++) { const hh = (n - Math.abs(q)) * 0.05 + 0.025; a.fillRect(p.X(0.6 + i * 1.2 + q * 0.052 - 0.026), p.Y(0.68 + hh), 0.054 * p.P, 2 * hh * p.PY); } } p.arabesque(rectPts(0, W, 1.12, Hh), { bg: '#1f3564', S: 0.22, style: 0, border: false }); }
      return K.lit(new MeshStandardMaterial({ map: wrap(p.ca), roughness: 0.35, side: DoubleSide }), 0.5); }),
    get tileOut() { return lazy('tileOut', () => { const p = painter(512, 512, 2, 2, 0, 67); p.arabesque(rectPts(0, 2, 0, 2), { bg: '#2f6a5a', S: 0.5, style: 1 }); return K.lit(new MeshStandardMaterial({ map: wrap(p.ca), roughness: 0.35, side: DoubleSide }), 0.45); }); },
    get ceilIn() { return lazy('ceilIn', () => aine(S, 'vault')); },
    // mosaic tile inside (Goharshad's sanctuary): 0 girih stars, 1 yellow and turquoise arabesque, 2 lapis arabesque; lapisIn: the bands between the mirror work
    mosaicIn: (i) => lazy('mosaicIn' + i, () => interiorTile(K, wrap, i)), get lapisIn() { return lazy('lapisIn', () => interiorTile(K, wrap, 3)); },
    // a dome from inside: one sixteenth, foot to crown, of a net of kites (mirror and gilt, or mosaic tile)
    domeIn: (rich) => lazy('domeIn' + rich, () => domeInside(K, S, wrap, rich)),
    // chased silver and gold of the zarih: scrollwork raised from the sheet
    chased: (metal) => lazy('chased-' + metal, () => chased(S, metal)),
    get dadoIn() { return lazy('dadoIn', () => K.lit(new MeshStandardMaterial({ map: onyx(wrap), roughness: 0.2, envMap: S.env.room, envMapIntensity: 0.5 }), 0.3, true)); },
    get carpetIn() { return lazy('carpetIn', () => K.lit(new MeshStandardMaterial({ map: carpetTexture(), roughness: 0.95 }), 0.35, true)); },
    front: (k, one, v = 0) => lazy('front-' + k + !!one + v, () => { const p = paintBay(k, { tile: 11, mosaic: 23, brick: 37, pale: 53 }[k] + v * 2, one, v); return frontMaterial(U, wrap(p.ca), wrap(p.cd, false), wrap(normalCanvas(p.cd, 2.2), false), 'bay'); }),
    frontFrom: (p, key) => lazy('ff-' + key, () => frontMaterial(U, wrap(p().ca), wrap(p().cd, false), null, 'iwan')),
    hoodTile: (k) => lazy('hood-' + k, () => { const [bg, st] = { abbasi: ['#3b5590', 0], tile: ['#54689c', 0], mosaic: ['#2a5f8e', 1], pale: ['#7c8794', 0], brick: ['#5b6670', 0] }[k] || ['#7f86a0', 0], p = painter(512, 512, 1.6, 1.6, 0, 77); p.arabesque(rectPts(0, 1.6, 0, 1.6), { bg, S: 0.4, style: st, border: false }); return wrap(p.ca); }),
    // flat roofs: grey bitumen sheet and mortar in strips and patches, stained; `metal`: the corrugated sheds round the gold dome
    get roofing() { return roofing(false); }, get roofMetal() { return roofing(true); },
    look: (k) => LOOK[k] || LOOK.tile,
    get sheet() { return K.memo('sheet', () => K.lit(new MeshStandardMaterial({ color: '#b9c4cc', roughness: 0.5, metalness: 0.25 }), 0.1)); },
    get brick() { return flat('brick', '#cdbb9b', 0.9, 0.5); }, get roof() { return std('roof', { color: '#b5aa96', roughness: 0.95 }); }, get plaster() { return flat('plaster', '#d9d2c2', 0.85, 0.45); },
    get stone() { return lazy('stone', () => K.lit(new MeshStandardMaterial({ color: '#c9c5bb', roughness: 0.5 }), 0.22)); }, get dado() { return lazy('dado', () => K.lit(new MeshStandardMaterial({ color: '#b58a5a', roughness: 0.25, envMap: S.env.room, envMapIntensity: 0.4 }), 1.1)); },
    get mirror() { return lazy('mirror', () => aine(S, 'wall')); },
    get goldSmooth() { return lazy('goldSmooth', () => { const m = goldMaterial(S, plates(), { world: 3.2, key: 'irs-smooth' }); m.side = DoubleSide; m.normalScale?.set(0.12, 0.12); return m; }); },
    get goldSheets() { return lazy('goldSheets', () => { const m = goldMaterial(S, null, { key: 'irs-sheets', rough: 0.16, white: 0.95, upMin: 0.35, flood: 0.32, floodY: new Vector3(6.5, 4.5, 0.85) }); m.side = DoubleSide; return m; }); },   // the Quds pavilion's dome: broad sheets whose joints hardly show (qud0, qud3)
    get gold() { return lazy('gold', () => { const m = goldMaterial(S, plates(), { world: 2.4, key: 'irs' }); m.side = DoubleSide; return m; }); },
    get goldIn() { return std('goldIn', { color: '#f0c060', metalness: 1, roughness: 0.2, envMap: S.env.room, envMapIntensity: 1.6 }); }, get silver() { return std('silver', { color: '#d5d8da', metalness: 1, roughness: 0.25, envMap: S.env.room, envMapIntensity: 1.2 }); },
    get domeFoot() { return lazy('domeFoot', () => K.lit(new MeshStandardMaterial({ map: zigzag(wrap), roughness: 0.35 }), 0.3)); },
    // the Quds pavilion's piers: grey-pink veined marble (photo qud3)
    get pinkMarble() { return lazy('pinkMarble', () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(37); g.fillStyle = '#e6d8ca'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '150,122,112' : '240,232,224'},${0.05 + r() * 0.13})`; g.lineWidth = 0.6 + r() * r() * 5; g.beginPath(); let x = r() * 256, y = -10; g.moveTo(x, y); while (y < 270) { y += 18; x += (r() - 0.4) * 22; g.lineTo(x, y); } g.stroke(); } return K.lit(new MeshStandardMaterial({ map: wrap(c), roughness: 0.35 }), 0.45); }); },
    get turquoise() { return lazy('turq', () => { const m = new MeshStandardMaterial({ color: '#2f9fb0', roughness: 0.28, envMap: S.env.day, envMapIntensity: 0.55, map: tileGrid('#ffffff') }); m.userData.shrineEnv = true; m.userData.envDay = 0.55; m.userData.envNight = 0.5; m.emissive = new Color('#2f9fb0'); m.userData.lamp = 0.13;
      // floodlights from the roofs below: bright at the dome's foot and shoulder, the crown left darker
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz; float n = dot(normalize(vNormal), up); totalEmissiveRadiance *= (0.3 + 1.15 * pow(1.0 - clamp(n, 0.0, 1.0), 1.6)); }'); }; m.customProgramCacheKey = () => 'irs-turq'; return m; }); },
    get copper() { return lazy('copper', () => { const m = new MeshStandardMaterial({ color: '#8d6a50', emissive: '#5a3018', metalness: 0.55, roughness: 0.62, envMap: S.env.day, envMapIntensity: 0.9 }); m.userData.shrineEnv = true; m.userData.envDay = 0.9; m.userData.lamp = 0.35; return m; }); },
    get granite() { return lazy('granite', () => wash(new MeshStandardMaterial({ color: '#b4b7b8', roughness: 0.45, envMap: S.env.day, envMapIntensity: 0.25 }))); }, get grey() { return std('grey', { color: '#a7a39a', roughness: 0.7 }); }, get dark() { return std('dark', { color: '#20242a', roughness: 0.6 }); }, get wood() { return std('wood', { color: '#4b3220', roughness: 0.6 }); },
    get water() { return lazy('water', () => { const m = new MeshStandardMaterial({ color: '#5f8a86', roughness: 0.06, envMap: S.env.day, envMapIntensity: 1 }); m.userData.shrineEnv = true; return m; }); },
    get leaf() { return lazy('leaf', () => K.lit(new MeshStandardMaterial({ color: '#4c6b35', roughness: 0.9 }), 0.25)); }, get asphalt() { return std('asphalt', { color: '#55565a', roughness: 0.95 }); },
    get lampIn() { return lazy('lampIn', () => new MeshBasicMaterial({ color: '#ffe9c4' })); },
    // far blocks of flats: rows of windows by world height, a share of them lit at night
    get flats() { return lazy('flats', () => { const m = new MeshStandardMaterial({ color: '#d2c3a6', roughness: 0.95 }); m.onBeforeCompile = (sh) => { sh.uniforms.uLamp = U.uLamp;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vNo; varying float vId;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; vec2 c0 = instanceMatrix[3].xz; vId = fract(sin(dot(c0, vec2(12.99, 78.23))) * 43758.55); vNo = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLamp; varying vec3 vWp; varying vec3 vNo; varying float vId; float gW, gR;').replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q = vec2((abs(vNo.x) > 0.5 ? vWp.z : vWp.x) / 3.4, vWp.y / 3.3); vec2 f = fract(q); gR = fract(sin(dot(floor(q), vec2(12.9, 78.2)) + floor(vWp.x / 44.0) * 3.1) * 43758.5); gW = abs(vNo.y) > 0.5 ? 0.0 : step(0.25, f.x) * step(f.x, 0.75) * step(0.3, f.y) * step(f.y, 0.78);
          // buff brick, grey concrete, white render, brown brick; roofs of sheet metal, tar and brick (photo air5)
          vec3 wl = vId < 0.4 ? vec3(0.56, 0.45, 0.3) : vId < 0.62 ? vec3(0.42, 0.42, 0.41) : vId < 0.82 ? vec3(0.66, 0.63, 0.57) : vec3(0.36, 0.25, 0.18); float r2 = fract(vId * 37.0);
          vec3 rf = r2 < 0.35 ? vec3(0.4, 0.43, 0.46) : r2 < 0.6 ? vec3(0.27, 0.25, 0.23) : r2 < 0.75 ? vec3(0.42, 0.24, 0.17) : vec3(0.5, 0.44, 0.35);
          float plant = step(0.9, fract(sin(dot(floor(vWp.xz / 2.6), vec2(41.3, 17.7))) * 9137.3)); rf *= 1.0 - 0.45 * plant; rf *= 0.9 + 0.1 * step(0.5, fract(vWp.x / 0.9)) * step(r2, 0.35);
          diffuseColor.rgb = (abs(vNo.y) > 0.5 ? rf : wl) * (0.85 + 0.3 * fract(vId * 91.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.18, 0.2), gW * 0.8); }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uLamp * gW * step(0.62, gR) * mix(vec3(1.0, 0.72, 0.4), vec3(0.8, 0.9, 1.0), step(0.9, gR)) * 0.5;'); }; m.customProgramCacheKey = () => 'irs-flats'; return m; }); },
    get lampGlass() { return lazy('lampGlass', () => new MeshBasicMaterial({ color: '#ffe2ae' })); },
    get khomeiniTent() { return lazy('khomeini-tent', () => new MeshStandardMaterial({ color: '#e6ddcb', roughness: 0.85 })); }, get khomeiniPit() { return lazy('khomeini-pit', () => new MeshStandardMaterial({ color: '#5a5c58', roughness: 0.6 })); },   // the roof of the Imam Khomeini hall (satellite)
    get marble() { return lazy('marble', () => wash(marbleMaterial(S, marblePaving(ctx.renderer, { panel: 7.2, base: [0.68, 0.675, 0.66], dark: [0.34, 0.35, 0.37] }), { rough: 0.62 }))); }, get marbleIn() { return lazy('marbleIn', () => { const m = marbleMaterial(S, marblePaving(ctx.renderer, { panel: 7.2 })); m.envMap = S.env.room; m.userData.shrineEnv = false; return m; }); },
    paving: (k) => (k === 'marble' ? K.marble : lazy('pave-' + k, () => { const { map, P } = pave(k), m = wash(new MeshStandardMaterial({ map, color: '#c9cacf', roughness: k === 'pin' ? 0.42 : 0.62, envMap: S.env.day, envMapIntensity: 0.75 })); m.userData.shrineEnv = true; m.userData.envDay = 0.75; m.userData.envNight = 1.7; m.userData.P = P; return m; })),
    get medallion() { return lazy('medallion', () => K.lit(new MeshStandardMaterial({ map: medallionTexture(), roughness: 0.95 }), 0.34)); },
    get carpet() { return lazy('carpet', () => K.lit(new MeshStandardMaterial({ map: carpetTexture(), roughness: 0.95 }), 0.34)); },
    // by night: the glowing domes and the lamps
    night(lamp) { for (const m of Object.values(memo)) if (m.userData?.lamp) m.emissiveIntensity = lamp * m.userData.lamp; if (memo.lampGlass) memo.lampGlass.color.set('#ffe2ae').multiplyScalar(0.8 + 1.6 * lamp); },
  };
  CACHE.set(ctx, K); return K;
}
function tileGrid(col) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = rng(5); g.fillStyle = col; g.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const v = 215 + r() * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 16 + 0.5, j * 16 + 0.5, 15, 15); } const t = wrap(c); return t; }
export function build(ctx) { return mats(ctx).front('tile'); }
