// The worked gold and enamel of the iwan's front, from a13, e07, e12, d14: plates embossed with a net of pointed
// cells between wavy lines (the pilasters between the panels), cobalt enamel with fine gold scrolls (cartouches, corner pieces, lattice
// windows), and gold leaf-work in relief (the niche of the vase, the doors). Drawn as height fields and small sheets.
import { MeshStandardMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping, Vector3 } from 'three';
import { dataTex, normalBytes } from '../../lib/shrine/textures.js';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { islimi, arab, vase } from '../../lib/shrine/ornament.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/gold-relief', name: { fa: 'طلای قلم‌زده و میناکاری ایوان', en: 'Embossed gold and enamel of the iwan' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-gold-iwan', 'reference photos a13, e07, e12, d14 (SOURCES.md)'],
};

// a height field [0..1] as gold maps: a little darker in the hollows
export function relief(S, w, h, at, k = 2.2, dark = 0.45) {
  const H = new Float32Array(w * h), px = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = at(x / w, y / h), i = y * w + x, c = (1 - dark + dark * v) * 255; H[i] = v; px.set([c, c * 0.97, c * 0.88, (0.16 + 0.16 * (1 - v)) * 255], i * 4); }
  return { map: dataTex(px, w, h, true), normalMap: dataTex(normalBytes(H, w, h, k), w, h) };
}
// the picture of a canvas as a height field
const fromCanvas = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return (u, v) => d[(Math.min(c.height - 1, Math.floor((1 - v) * c.height)) * c.width + Math.min(c.width - 1, Math.floor(u * c.width))) * 4] / 255; };

export function goldRelief(S) {
  const o = { color: 0xf0cc84, rough: 0.28, env: 1.15, flood: 0.75, envNight: 1.0, sheen: 1.4, floodY: new Vector3(1, 17, 0.5), upMin: 0.35 };
  // the net of the pilasters (a13): raised wavy lines that lean together and part by turns, plain pointed cells between them; 0.25 m a repeat
  const net = relief(S, 128, 128, (u, v) => { const c = 0.235 * Math.cos(v * Math.PI * 2), sl = Math.hypot(1, 0.235 * 6.283 * Math.sin(v * Math.PI * 2)), near = (x) => { const d = Math.abs(((u - x) % 1 + 1.5) % 1 - 0.5); return d / sl; }, d = Math.min(near(0.25 + c), near(0.75 - c)); return 0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - (d / 0.045) ** 2)); });
  const leaf = relief(S, 256, 256, fromCanvas(islimi(256, { ground: '#282828', line: '#d8d8d8', line2: '#777777', cols: ['#ffffff', '#bbbbbb', '#ffffff'], heart: '#444444', weight: 1.5 })), 2.6, 0.55);
  const P = tilePainter({ W: 256, H: 384, w: 1, h: 1.5 }); P.fill(P.rect(0, 0, 1, 1.5), '#3a3a3a'); vase(P, 0.5, 0.08, 1.36, { col: '#e8e8e8', cols: ['#ffffff', '#cccccc', '#f0f0f0'], stem: '#a8a8a8' });
  const pot = relief(S, 256, 384, fromCanvas(P.cv), 2.6, 0.6);
  return { diaper: goldMaterial(S, net, { ...o, rep: [1, 1], normal: 0.9, key: 'diaper' }), leaf: goldMaterial(S, leaf, { ...o, rep: [1, 1], normal: 0.9, key: 'leaf' }), pot: goldMaterial(S, pot, { ...o, rep: [1, 1], normal: 0.9, key: 'pot' }) };
}

// cobalt enamel with gold scrolls, 0.5 m a repeat; the band of staggered cartouches (3.2 x 0.95 m); the lattice windows
export function enamels() {
  const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; };
  const mat = (t) => new MeshStandardMaterial({ map: t, roughness: 0.28, metalness: 0, emissive: '#ffeed2', emissiveMap: t, emissiveIntensity: 0 });
  const scroll = tex(islimi(256, { ground: '#2b3f98', line: '#e0bd62', cols: ['#e8d9a8', '#e0bd62', '#5f8fd0'], heart: '#1f2f74' }));
  const W = 3.2, H = 0.95, P = tilePainter({ W: 1024, H: 304, w: W, h: H }); P.fill(P.rect(0, 0, W, H), '#d2a950');
  for (let r = 0; r < 2; r++) for (let i = -1; i < 3; i++) { const x = (i + (r ? 0.5 : 0)) * W / 2 + 0.05, y = 0.05 + r * 0.44, w = W / 2 - 0.1, h = 0.41; arab(P, P.rect(x, y, x + w, y + h), { ground: '#263c98', line: '#d9c79a', line2: '#7f93cf', cols: ['#e8e0c8', '#d9b45e', '#e8e0c8'], rep: 0.2, weight: 1.3, grid: false, pts: [[x + 0.16, y], [x + w - 0.16, y], [x + w, y + h / 2], [x + w - 0.16, y + h], [x + 0.16, y + h], [x, y + h / 2]] }); }
  const L = tilePainter({ W: 256, H: 512, w: 0.9, h: 1.85 }); L.fill(L.rect(0, 0, 0.9, 1.85), '#2a3f8c'); const g = L.g; g.fillStyle = '#d8b25a'; for (let i = 0; i <= 10; i++) g.fillRect(i * 25.6 - 3, 0, 6, 512); for (let j = 0; j <= 20; j++) g.fillRect(0, j * 25.6 - 3, 256, 6); g.fillStyle = '#e6c878'; for (let i = 0; i <= 10; i++) for (let j = 0; j <= 20; j++) { g.beginPath(); g.arc(i * 25.6, j * 25.6, 6, 0, 7); g.fill(); }
  for (const y of [150, 256, 362]) { g.fillStyle = '#d8b25a'; g.beginPath(); g.moveTo(128, y - 44); g.lineTo(164, y); g.lineTo(128, y + 44); g.lineTo(92, y); g.fill(); g.fillStyle = '#1c2b66'; g.beginPath(); g.arc(128, y, 14, 0, 7); g.fill(); }
  return { scroll: mat(scroll), band: mat(tex(P.cv)), lattice: mat(tex(L.cv)) };
}

export function build(ctx) { return goldRelief(shared(ctx).S).diaper; }
