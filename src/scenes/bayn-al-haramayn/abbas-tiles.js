// Tiles of the Abbas shrine's front, drawn in code: stone, the tall medallion panels in white, violet and turquoise, spandrel grounds in violet,
// yellow and white, a turquoise cable and cornice, the violet-brown field of the gates. Colours by eye from ab79, ab86 and p01.
import { DoubleSide } from 'three';
import { aged, floral, flower, four, frontMaterials, scroll, sheet, workshop } from './front-tiles.js';
import { uplit } from './floor-shader.js';
import { onNight } from './night.js';

export const meta = {
  id: 'bayn-al-haramayn/abbas-tiles', name: { fa: 'کاشی نمای حرم حضرت عباس', en: 'Tile of the Abbas front' },
  kind: 'material', place: 'bayn-al-haramayn', made: 'code', sources: ['refs ab79, ab86, p01, p03'], budget: { tris: 0, textures: 12 },
};

// one tall panel: a round medallion in the middle, a vase below, a crown above, tendrils all over
const medallion = (base, line, leaf, f1, f2, core) => sheet(256, 512, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  four(x, w, h, () => { scroll(x, 74, 92, 40, 1.2, 1, line, leaf, f1, f2); scroll(x, 30, 150, 28, 2.4, -1, line, leaf, f2, f1); scroll(x, 88, 176, 34, -0.8, 1, line, leaf, f1, f2); scroll(x, 40, 214, 30, 0.6, -1, line, leaf, f2, f1); scroll(x, 100, 30, 24, 0.6, -1, line, leaf, f1, f2); });
  for (const [r, c] of [[62, line], [57, core], [45, f1], [40, base]]) { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 96; i++) { const a = i * Math.PI / 48, q = r * (1 + 0.07 * Math.cos(a * 12)); x[i ? 'lineTo' : 'moveTo'](w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q); } x.fill(); }
  flower(x, w / 2, h / 2, 38, core, f2, 12); flower(x, w / 2, h / 2, 19, f1, core, 8);
  for (const [y, s] of [[104, 1], [408, -1]]) { x.fillStyle = core; x.beginPath(); x.moveTo(128, y - 34 * s); x.bezierCurveTo(176, y - 10 * s, 160, y + 22 * s, 128, y + 34 * s); x.bezierCurveTo(96, y + 22 * s, 80, y - 10 * s, 128, y - 34 * s); x.fill(); flower(x, 128, y, 16, f1, f2); }
  x.strokeStyle = f1; x.lineWidth = 5; x.strokeRect(6, 6, w - 12, h - 12); aged(x, w, h, 32, 0.07);
});

let DONE;
export function abbasMaterials() {
  if (DONE) return DONE; const { make, setNight } = workshop(), H = frontMaterials().M, G = '#8dffd0';      // washed in green at night (p03)
  const own = (m, sx, sy, o, glow, tint) => make(m.map.image, sx, sy, o, glow, tint);
  const M = { ...H,
    stone: own(H.stone, 4, 4, { roughness: 0.5 }, 0.4, '#a8f0d0'), trim: own(H.trim, 1, 1, { roughness: 0.5 }, 0.4, '#c0f0dc'),
    panels: [medallion('#cbc7ba', '#6f87a8', '#6d9c98', '#3f5f94', '#b07a52', '#2f4f8c'), medallion('#5a5a7c', '#b3a27a', '#5f9a9a', '#d8d2c4', '#a8605a', '#8b3f48'), medallion('#5b8e97', '#c9c4a0', '#33596e', '#ece6d6', '#b5704f', '#7c3f42')].map((c) => make(c, 1, 1, {}, 0.7, G)),
    grounds: [floral('#625772', '#bfae98', '#5f8f98', '#ddd2c0', '#a86a58'), floral('#b3954a', '#6d5f44', '#4f7f74', '#efe8d4', '#7d3f34'), floral('#cfcabc', '#8a93a8', '#5f938f', '#4a64a0', '#b0764c')].map((c) => make(c, 1, 1, {}, 0.55, G)),
    turq: own(H.turq, 1.9, 1.9, {}, 0.6, G), cable: make(sheet(64, 64, (x) => { x.fillStyle = '#2f8785'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#63b3ab'; x.lineWidth = 9; for (let i = -1; i < 4; i++) { x.beginPath(); x.moveTo(0, i * 32 + 32); x.lineTo(64, i * 32); x.stroke(); } }), 0.25, 0.25, {}, 0.9, G),
    field: make(floral('#5f5262', '#c2a468', '#5b9296', '#dcd3c0', '#a8653f'), 1.7, 1.7, {}, 0.8, '#b0ffe0'), floral: own(H.floral, 1, 1, {}, 0.95, '#fff0dc'),
    strip: own(H.strip, 0.45, 1.6, {}, 0.6, G), strip2: own(H.strip, 0.45, 1.6, {}, 0.55, G), band: own(H.band, 3, 0.95, {}, 1.3, '#c8f4ff'), niche: own(H.floral, 1, 1, {}, 1, G),
    cornice: make(sheet(256, 192, (x, w, h) => { x.fillStyle = '#33696a'; x.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) for (let i = -1; i < 5; i++) { const X = i * 64 + (j % 2) * 32, Y = j * 64; x.fillStyle = j === 1 ? '#6aa39c' : '#4b8684'; x.beginPath(); x.moveTo(X + 4, Y + 64); x.quadraticCurveTo(X + 6, Y + 18, X + 32, Y + 4); x.quadraticCurveTo(X + 58, Y + 18, X + 60, Y + 64); x.fill(); x.fillStyle = '#1e4a55'; x.beginPath(); x.moveTo(X + 18, Y + 64); x.lineTo(X + 32, Y + 26); x.lineTo(X + 46, Y + 64); x.fill(); } }), 0.85, 0.65, {}, 0.9, G),
    lattice: own(H.lattice, 0.7, 1.4, { roughness: 0.3 }, 0.8, '#ffe0b0'), glass: own(H.lattice, 0.55, 1.1, { roughness: 0.3 }, 0.8, '#ffe0b0'), inner: own(H.floral, 1.6, 1.6, { dayGlow: 0.1 }, 2.6, '#fff0dc'), marble: own(H.marble, 1.2, 1.2, { dayGlow: 0.05 }, 0.75, '#fff2e2'), muq: own(H.floral, 1, 1, { vertexColors: true, side: DoubleSide }, 0.9, '#d8f4ec'),
  };
  // lamps at the foot of the tiled storey throw light up it (p03)
  const wash = 'mix(vec3(1.0), mix(vec3(2.0), vec3(0.65), smoothstep(3.4, 7.6, y)), step(3.2, y))'; for (const m of [...M.panels, ...M.grounds, M.strip, M.strip2, M.field]) uplit(m, 'abbas-wash', wash);
  onNight('abbas-tiles', setNight); return (DONE = { M });
}
