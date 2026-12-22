// The Husayn front's own tile, drawn in code beside p04, p02 and ho127: the recess of a bay, the strips of pale medallions, the cells of the stalactite
// hoods, the ochre band and the name band of Bab al-Shuhada (its two words read on ho127 and p04), pierced doors, the lockers' blue and the light lines.
import { CanvasTexture, Color, DoubleSide, MeshBasicMaterial, SRGBColorSpace } from 'three';
import { script } from '../../lib/shrine/naskh.js';
import { uplit } from './floor-shader.js';
import { aged, floral, flower, frontMaterials, rnd, scroll, sheet as canvas, vine, workshop } from './front-tiles.js';
import { FONT } from './husayn-inside/verses.js';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/husayn-tiles', name: { fa: 'کاشی‌های ویژهٔ نمای حرم امام حسین', en: 'Tile of the Husayn front, second set' },
  kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['NOTES.md#front', 'plans/husayn-gates.md', 'refs p02, p04, ho127, ho135'], budget: { tris: 0, textures: 11 },
};
// the drawing, 1024 px square: the cheek (left 384 px), the back over the window's sides (middle, upper 576 px) and the rosette panel (middle, lower 448 px)
const petal = (x, px, py, R, n, col, k = 0.36) => { x.fillStyle = col; for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n; x.beginPath(); x.ellipse(px + Math.cos(t) * R * 0.62, py + Math.sin(t) * R * 0.62, R * 0.4, R * k, t, 0, 7); x.fill(); } };
const drawing = () => canvas(1024, 1024, (x) => {
  const C = { navy: '#30386a', ochre: '#a1966a', white: '#efece2', teal: '#4f9095', red: '#8c4a30', line: '#cfc79f' };
  // the cheek: an ochre head over a cusped navy field with a turquoise medallion, tendrils and a vase
  x.save(); x.beginPath(); x.rect(0, 0, 384, 1024); x.clip(); x.fillStyle = C.ochre; x.fillRect(0, 0, 384, 1024);
  for (let i = 0; i < 40; i++) flower(x, rnd() * 384, rnd() * 260, 9 + rnd() * 7, i % 2 ? '#d9cf9e' : '#5d7f5a', C.red, 6);
  x.fillStyle = C.navy; x.beginPath(); x.moveTo(26, 1000); x.lineTo(26, 250); x.quadraticCurveTo(90, 236, 100, 180); x.quadraticCurveTo(160, 170, 192, 90); x.quadraticCurveTo(224, 170, 284, 180); x.quadraticCurveTo(294, 236, 358, 250); x.lineTo(358, 1000); x.fill(); x.strokeStyle = C.white; x.lineWidth = 7; x.stroke();
  for (const s of [1, -1]) { x.save(); x.translate(192, 0); x.scale(s, 1); for (const [px, py, R, a, d] of [[108, 300, 50, 2.4, 1], [112, 440, 52, 0.4, -1], [104, 590, 54, 2.2, 1], [118, 710, 44, 0.6, -1], [100, 900, 46, 2.4, 1], [44, 200, 34, 1, 1]]) scroll(x, px, py, R, a, d, C.line, C.teal, C.white, C.red); x.restore(); }
  petal(x, 192, 350, 92, 8, C.white, 0.3); petal(x, 192, 350, 74, 8, C.teal, 0.3); flower(x, 192, 350, 40, C.white, C.red, 10);
  for (const [y, r] of [[500, 24], [560, 34], [628, 22]]) flower(x, 192, y, r, C.white, C.ochre, 8);
  x.fillStyle = C.white; x.beginPath(); x.moveTo(150, 672); x.lineTo(234, 672); x.quadraticCurveTo(222, 712, 262, 760); x.quadraticCurveTo(268, 832, 212, 860); x.lineTo(230, 892); x.lineTo(154, 892); x.lineTo(172, 860); x.quadraticCurveTo(116, 832, 122, 760); x.quadraticCurveTo(162, 712, 150, 672); x.fill();      // the vase
  petal(x, 192, 782, 46, 6, C.teal, 0.34); flower(x, 192, 782, 22, C.ochre, C.red, 8); x.fillStyle = C.white; x.fillRect(60, 930, 264, 26); for (let i = 0; i < 6; i++) flower(x, 82 + i * 44, 943, 15, C.teal, C.white, 6);
  x.strokeStyle = C.ochre; x.lineWidth = 14; x.strokeRect(5, 5, 374, 1014); x.restore();
  // the back: navy with spirals
  x.save(); x.beginPath(); x.rect(384, 0, 448, 576); x.clip(); x.translate(384, 0); x.fillStyle = C.navy; x.fillRect(0, 0, 448, 576); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) scroll(x, 56 + i * 112, 58 + j * 115, 50, i + j, (i + j) % 2 ? 1 : -1, C.line, C.teal, (i + j) % 3 ? C.white : '#c9a24e', C.red); x.strokeStyle = C.ochre; x.lineWidth = 12; x.strokeRect(5, 5, 438, 566); x.restore();
  // the rosette panel
  x.save(); x.beginPath(); x.rect(384, 576, 448, 448); x.clip(); x.translate(608, 800); x.fillStyle = '#c9b56a'; x.fillRect(-224, -224, 448, 448);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { flower(x, a * 176, b * 176, 40, C.white, C.teal, 8); flower(x, a * 206, b * 70, 18, C.navy, C.white, 6); flower(x, a * 70, b * 206, 18, C.navy, C.white, 6); }
  petal(x, 0, 0, 190, 12, C.navy, 0.2); petal(x, 0, 0, 158, 12, '#c67f38', 0.13); x.fillStyle = C.navy; x.beginPath(); x.arc(0, 0, 130, 0, 7); x.fill(); petal(x, 0, 0, 132, 12, C.white, 0.16); petal(x, 0, 0, 86, 8, C.teal, 0.26); petal(x, 0, 0, 64, 8, C.white, 0.24); flower(x, 0, 0, 22, C.ochre, C.red, 8);
  x.strokeStyle = C.white; x.lineWidth = 9; x.strokeRect(-218, -218, 436, 436); x.restore();
  aged(x, 832, 1024, 64, 0.05);
});


// strips: white lobed medallions and ochre lozenges by turns on navy, small blooms between; 0.68 m wide on the gate, 1.36 m a repeat
const medals = (navy) => canvas(256, 512, (x, w, h) => {
  x.fillStyle = navy; x.fillRect(0, 0, w, h); x.fillStyle = '#efece2'; x.fillRect(0, 0, 7, h); x.fillRect(w - 7, 0, 7, h);
  for (let j = 0; j < 2; j++) { const y = 128 + j * 256;
    if (j) { x.fillStyle = '#c4a65a'; x.beginPath(); x.moveTo(128, y - 116); x.quadraticCurveTo(150, y - 34, 214, y); x.quadraticCurveTo(150, y + 34, 128, y + 116); x.quadraticCurveTo(106, y + 34, 42, y); x.quadraticCurveTo(106, y - 34, 128, y - 116); x.fill(); petal(x, 128, y, 56, 8, '#efece2', 0.24); flower(x, 128, y, 30, '#8c4a30', '#efece2', 8); }
    else { petal(x, 128, y, 112, 8, '#efece2', 0.3); petal(x, 128, y, 70, 8, '#6f9fb4', 0.28); petal(x, 128, y, 48, 8, '#efece2', 0.26); flower(x, 128, y, 20, '#c4a65a', '#8c4a30', 6); }
    for (const s of [-1, 1]) for (const q of [-1, 1]) { flower(x, 128 + s * 88, y + q * 104, 24, '#efece2', '#4f9095', 8); flower(x, 128 + s * 44, y + 128, 13, '#c4a65a', '#efece2', 6); } }
  aged(x, w, h, 64, 0.05);
});
// ochre band: a chain of blue and turquoise lozenges (c. 2.4 m a repeat); the name band: navy, sown with white flowers, two green cartouches, the name in the middle
const chain = () => canvas(1024, 256, (x, w, h) => { x.fillStyle = '#b9a662'; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) flower(x, rnd() * w, 26 + rnd() * 204, 8 + 5 * rnd(), '#e3dab2', '#6f7f4a', 6); for (let i = 0; i < 4; i++) { const X = 128 + i * 256; x.fillStyle = '#efece2'; x.beginPath(); x.moveTo(X - 96, 128); x.lineTo(X, 34); x.lineTo(X + 96, 128); x.lineTo(X, 222); x.fill(); x.fillStyle = i % 2 ? '#2f7f86' : '#2b3f86'; x.beginPath(); x.moveTo(X - 78, 128); x.lineTo(X, 52); x.lineTo(X + 78, 128); x.lineTo(X, 204); x.fill(); flower(x, X, 128, 38, '#efece2', '#c4a65a', 8); flower(x, X + 128, 128, 26, '#4f9095', '#efece2', 8); } x.fillStyle = '#2c2a26'; x.fillRect(0, 0, w, 9); x.fillRect(0, h - 9, w, 9); });
const NAME = 'باب الشهداء';
const lintel = () => canvas(2048, 344, (x, w, h) => {
  x.fillStyle = '#262c62'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) for (let j = 0; j < 4; j++) scroll(x, 40 + i * 80, 44 + j * 86, 34, i * 2 + j, (i + j) % 2 ? 1 : -1, '#5f78a8', '#4f9095', '#e6e4dc', '#c4a65a');
  const oval = (cx, a, b, ground) => { x.beginPath(); for (let i = 0; i <= 80; i++) { const t = i * Math.PI / 40, k = 1 + 0.05 * Math.cos(t * 8); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * a * k, h / 2 + Math.sin(t) * b * k); } x.fillStyle = ground; x.fill(); x.strokeStyle = '#efece2'; x.lineWidth = 7; x.stroke(); };
  for (const s of [-1, 1]) { const X = w / 2 + s * 640; oval(X, 178, 82, '#7f8a3c'); for (let i = -1; i < 2; i++) scroll(x, X + i * 92, h / 2, 40, i, i % 2 ? 1 : -1, '#cfcf9a', '#4f6a34', '#e6e0b8', '#8c4a30'); petal(x, w / 2 + s * 384, h / 2, 74, 10, '#efece2', 0.24); flower(x, w / 2 + s * 384, h / 2, 36, '#c4a65a', '#262c62', 8); oval(w / 2 + s * 950, 52, 96, '#7f8a3c'); }
  x.fillStyle = '#262c62'; x.fillRect(w / 2 - 296, 10, 592, h - 20);
  if (!script(x, NAME, w / 2 - 286, 26, 572, h - 56, { fill: '#f7f4ec', stretch: 2.6, font: FONT })) petal(x, w / 2, h / 2, 110, 12, '#efece2', 0.2);
  x.fillStyle = '#4f9095'; x.fillRect(0, 0, w, 10); x.fillRect(0, h - 10, w, 10);
});
// wrought doors of two leaves (p02: dark red-brown by day; p04: gold light behind them at night)
const iron = (ground, bar) => canvas(512, 512, (x, w, h) => { x.fillStyle = ground; x.fillRect(0, 0, w, h); x.strokeStyle = bar; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const X = 32 + i * 64, Y = 32 + j * 64, s = (i + j) % 2 ? 1 : -1; x.lineWidth = 7; x.beginPath(); x.moveTo(X, Y + 32); x.bezierCurveTo(X + s * 30, Y + 12, X + s * 26, Y - 18, X, Y - 32); x.moveTo(X, Y + 32); x.bezierCurveTo(X - s * 14, Y + 12, X - s * 24, Y - 4, X - s * 8, Y - 10); x.stroke(); x.beginPath(); x.arc(X + s * 8, Y, 9, 0, 7); x.stroke(); } x.fillStyle = bar; x.fillRect(0, 0, 14, h); x.fillRect(w - 14, 0, 14, h); x.fillRect(w / 2 - 14, 0, 28, h); x.fillRect(0, h * 0.62, w, 12); });
// what one sees through the far arch while the passage behind it is not drawn: a tiled vault, lit, stepping back to the court with its lamps
const vista = () => canvas(512, 512, (x, w, h) => {
  x.fillStyle = '#8f8a80'; x.fillRect(0, 0, w, h); const ring = (k, wall, floor) => { const a = 256 * k; x.fillStyle = wall; x.beginPath(); x.moveTo(256 - a, 500); x.lineTo(256 - a, 512 - 380 * k - 60); x.quadraticCurveTo(256 - a * 0.9, 512 - 500 * k - 40, 256, 512 - 540 * k - 40); x.quadraticCurveTo(256 + a * 0.9, 512 - 500 * k - 40, 256 + a, 512 - 380 * k - 60); x.lineTo(256 + a, 500); x.fill(); x.fillStyle = floor; x.fillRect(256 - a, 512 - 90 + 60 * k, 2 * a, 120); };
  ring(1, '#3a5a86', '#c9c2b2'); ring(0.86, '#c4a65a', '#c9c2b2'); ring(0.83, '#33507c', '#bdb6a6'); ring(0.7, '#c4a65a', '#bdb6a6'); ring(0.67, '#5d86a0', '#d4cdbc'); ring(0.54, '#efe6cc', '#e6dfcd'); ring(0.5, '#d9c79c', '#efe9d8');
  x.fillStyle = '#8c3b32'; x.fillRect(150, 462, 212, 50); for (const X of [176, 256, 336]) { x.fillStyle = '#6f8fa6'; x.beginPath(); x.moveTo(X - 26, 452); x.lineTo(X - 26, 340); x.quadraticCurveTo(X, 292, X + 26, 340); x.lineTo(X + 26, 452); x.fill(); }
  x.fillStyle = '#fff6da'; for (const [X, Y, r] of [[256, 218, 20], [206, 250, 10], [306, 250, 10], [256, 120, 13], [140, 190, 9], [372, 190, 9]]) { x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }
});

const PALE = (k) => `; totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.98, 1.0, 1.06) * dot(totalEmissiveRadiance, vec3(0.4, 0.5, 0.35)), ${k.toFixed(2)})`;
let DONE;
export function husaynTiles() {
  if (DONE) return DONE; const { make, setNight } = workshop(), { M: H } = frontMaterials(), cells = floral('#3d5a72', '#d9d2ae', '#5f9498', '#f1eee4', '#a8703f');
  const M = { ...H,
    recess: make(drawing(), 1, 1, { roughness: 0.4 }, 1.0, '#f2f5ff'), strip: make(medals('#333a66'), 0.42, 0.84, { roughness: 0.4 }, 0.5), medal: make(medals('#333a66'), 0.68, 1.36, { roughness: 0.4 }, 0.6),
    hood: make(cells, 0.62, 0.62, { vertexColors: true, side: DoubleSide, roughness: 0.4 }, 1.6, '#eef3ff'), vault: make(cells, 0.8, 0.8, { vertexColors: true, side: DoubleSide, roughness: 0.4 }, 1.3, '#c8ffe0'),
    field: make(floral('#5f8a8c', '#d8d2b0', '#456f76', '#efebe2', '#b8923f'), 1.7, 1.7, { roughness: 0.4 }, 0.42), chain: make(chain(), 2.4, 0.6, { roughness: 0.45 }, 0.8), lintel: make(lintel(), 1, 1, { roughness: 0.35 }, 1.3, '#eef2ff'),
    cloud: make(canvas(64, 64, (x) => { x.fillStyle = '#a89a62'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 9; i++) flower(x, rnd() * 64, rnd() * 64, 9, '#ddd3a0', '#7a6a34', 6); }), 0.4, 0.4, {}, 0.5), band: make(canvas(2048, 512, (x, w, h) => {      // a flowering stem in two strands, fine and dense: a plant, no letters
      x.fillStyle = '#3f4684'; x.fillRect(0, 0, w, h); for (const [n, dy, s] of [[22, -0.17, 0.62], [22, 0.17, 0.62], [15, 0, 0.9]]) { x.save(); x.translate(0, h / 2 + dy * h - h * s / 2); vine(x, w, h * s, n, '#dfe0ea', '#f1eee6', '#b99a5e'); x.restore(); }
      x.fillStyle = '#d9c998'; x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14); x.fillStyle = '#4f9aa0'; x.fillRect(0, 20, w, 10); x.fillRect(0, h - 30, w, 10); aged(x, w, h, 128, 0.06); }), 3, 0.76, { roughness: 0.4 }, 1.05, '#dfe6ff'),
    niche: make(floral('#3f7378', '#d8d2b0', '#35646c', '#efebe2', '#b8923f'), 0.62, 0.62, { roughness: 0.4 }, 2.6, '#2cff94'), white: make(canvas(8, 8, (x) => { x.fillStyle = '#dde3e6'; x.fillRect(0, 0, 8, 8); }), 1, 1, { roughness: 0.6 }, 0.4),
    blue: make(canvas(8, 8, (x) => { x.fillStyle = '#2c6fb5'; x.fillRect(0, 0, 8, 8); }), 1, 1, { roughness: 0.6 }, 0.25),
    pierced: make(iron('#1d0f0b', '#5e3527'), 1.45, 1.45, { roughness: 0.55 }, 1.0, '#ffdca0'), vista: make(vista(), 1, 1, { roughness: 1, dayGlow: 0.35 }, 1.15, '#fff0d8'),
    mat: make(canvas(8, 8, (x) => { x.fillStyle = '#34302d'; x.fillRect(0, 0, 8, 8); }), 1, 1, { roughness: 0.95 }, 0.25), lamp: make(canvas(8, 8, (x) => { x.fillStyle = '#ffd99a'; x.fillRect(0, 0, 8, 8); }), 1, 1, { dayGlow: 0.9 }, 2.4), line: new MeshBasicMaterial({ color: '#cfccc2' }),
  };
  { const t = new CanvasTexture(iron('#c29a62', '#1c0f08').getContext('2d').canvas); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = M.pierced.map.wrapS; t.repeat.copy(M.pierced.map.repeat); M.pierced.emissiveMap = t; }
  uplit(M.recess, 'front-recess', '(mix(vec3(2.0, 2.05, 2.15), vec3(1.15, 1.2, 1.3), smoothstep(4.4, 6.6, y)) + vec3(1.0, 1.05, 1.15) * smoothstep(6.9, 7.6, y))' + PALE(0.18));
  uplit(M.hood, 'front-cells', 'vColor.rgb * mix(vec3(1.5, 1.55, 1.65), vec3(2.6, 2.65, 2.75), smoothstep(7.3, 8.4, y))' + PALE(0.4));
  uplit(M.vault, 'gate-cells', 'vColor.rgb * mix(vec3(2.3, 2.5, 2.4), vec3(0.85, 1.7, 1.2), smoothstep(5.4, 7.0, y))');
  uplit(M.strip, 'front-strip2', 'mix(vec3(1.3), vec3(0.9), smoothstep(0.0, 8.0, y))'); uplit(M.lintel, 'gate-name', 'mix(vec3(3.0), vec3(1.0), smoothstep(4.2, 5.2, y))');
  // the gate's piers are lit by small lamps on brackets: pools of white light at 2.5 and 6.6 m (p04)
  uplit(M.medal, 'gate-pier', '(vec3(0.9) + vec3(2.6, 2.65, 2.75) * (exp(-pow((y - 6.6) / 0.75, 2.0)) + exp(-pow((y - 2.5) / 0.75, 2.0))))' + PALE(0.3)); uplit(M.field, 'gate-field', 'vec3(1.0, 1.05, 1.15) * mix(1.5, 0.85, smoothstep(4.0, 9.5, y))');
  uplit(M.band, 'front-band2', '(vec3(1.0) + vec3(2.0, 2.0, 2.1) * exp(-(y - (y > 9.8 ? 9.95 : 8.85)) / 0.25))' + PALE(0.15));
  const a = new Color('#cfccc2'), b = new Color('#eef3ff').multiplyScalar(2.2); onNight('husayn-lines', (k) => M.line.color.copy(a).lerp(b, k));
  onNight('husayn-tiles-2', setNight); return (DONE = M);
}
