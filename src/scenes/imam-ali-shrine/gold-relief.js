// The worked gold and enamel of the iwan's front, from a13, e07, e12, d14: plates embossed with a net of pointed
// cells between wavy lines (the pilasters between the panels), cobalt enamel with fine gold scrolls (cartouches, corner pieces, lattice
// windows), and gold leaf-work in relief (the niche of the vase, the doors). Drawn as height fields and small sheets.
import { MeshStandardMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping, Vector3 } from 'three';
import { dataTex, normalBytes } from '../../lib/shrine/textures.js';
import { goldMaterial } from '../../lib/shrine/gold.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { islimi, arab } from '../../lib/shrine/ornament.js';
import { shared, burnish, byChandelier } from './context.js';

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
// the vase of flowers (a13): domed petals and leaves in high relief over a pierced ground of fine gold scrolls on dark blue. From
// the top: a tulip, two five-petalled flowers with a third between them, two carnations, two lilies low down, the round vase
function vaseRelief(S) {
  const W = 512, H = 888, c = islimi(256, { ground: '#000000', line: '#707070', line2: '#606060', cols: ['#787878', '#686868', '#787878'], heart: '#505050', weight: 2.2 }), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); for (let y = 0; y < H; y += 171) for (let x = 0; x < W; x += 171) g.drawImage(c, x, y, 171, 171);
  // one petal or leaf from (x, y), its length l along angle a, w wide, bright on its back and falling to its edges
  const petal = (x, y, a, l, w) => { g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, -w, 0, w); q.addColorStop(0, '#5a5a5a'); q.addColorStop(0.5, '#ffffff'); q.addColorStop(1, '#5a5a5a'); g.fillStyle = q; g.strokeStyle = '#303030'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.3, -w * 1.3, l * 0.8, -w * 1.1, l, 0); g.bezierCurveTo(l * 0.8, w * 1.1, l * 0.3, w * 1.3, 0, 0); g.fill(); g.stroke(); g.restore(); };
  const ball = (x, y, rx, ry = rx) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, '#ffffff'); q.addColorStop(0.75, '#b8b8b8'); q.addColorStop(1, '#505050'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
  const U = -Math.PI / 2, stem = (x0, y0, x1, y1, bx, by) => { for (const [w, col] of [[13, '#404040'], [8, '#d8d8d8']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(bx, by, x1, y1); g.stroke(); } };
  stem(256, 640, 256, 200, 256, 400); for (const s of [-1, 1]) { const X = (d) => 256 + s * d; stem(256, 620, X(150), 290, X(40), 400); stem(256, 640, X(170), 470, X(70), 500); stem(256, 650, X(150), 660, X(90), 560);
    petal(X(20), 330, U + s * 0.55, 150, 20); petal(X(24), 540, U + s * 0.75, 150, 22); petal(X(70), 480, U + s * 0.1, 90, 16);
    for (let i = 0; i < 5; i++) petal(X(150), 270, U + i * 1.2566, 58, 27); ball(X(150), 270, 15);
    for (let i = -3; i <= 3; i++) petal(X(150), 480, U + s * 0.9 + i * 0.36, 72, 14); ball(X(146), 484, 20);
    for (let i = -2; i <= 2; i++) petal(X(140), 670, U + s * 0.7 + i * 0.6, 66, 16); }
  for (let i = 0; i < 5; i++) petal(256, 400, U + i * 1.2566, 66, 30); ball(256, 400, 17);
  for (const [a, w] of [[-0.62, 24], [0.62, 24], [-0.32, 26], [0.32, 26], [0, 30]]) petal(256, 230, U + a, 150, w);
  for (const s of [-1, 1]) petal(256 + s * 36, 640, Math.PI / 2 + s * 0.35, 60, 12);
  ball(256, 640, 48, 14); ball(256, 668, 24, 30); ball(256, 760, 78, 74); ball(256, 846, 52, 16);
  const at = fromCanvas(cv), hN = new Float32Array(W * H), px = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = at((x + 0.5) / W, (y + 0.5) / H), i = y * W + x, t = Math.min(1, Math.max(0, (v - 0.12) / 0.16)), q = (0.35 + 0.65 * v) * 255; hN[i] = v; px.set([10 + (q - 10) * t, 12 + (q * 0.89 - 12) * t, 60 + (q * 0.5 - 60) * t, (0.12 + 0.3 * (1 - t)) * 255], i * 4); }
  return { map: dataTex(px, W, H, true), normalMap: dataTex(normalBytes(hN, W, H, 3), W, H) };
}
// the picture of a canvas as a height field
const fromCanvas = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return (u, v) => d[(Math.min(c.height - 1, Math.floor((1 - v) * c.height)) * c.width + Math.min(c.width - 1, Math.floor(u * c.width))) * 4] / 255; };

export function goldRelief(S) {
  const o = { color: 0xf0cc84, rough: 0.28, env: 1.15, flood: 0.75, envNight: 1.0, sheen: 1.4, floodY: new Vector3(1, 17, 0.5), upMin: 0.35 };
  // the net of the pilasters (a13): raised wavy lines that lean together and part by turns, plain pointed cells between them; 0.25 m a repeat
  const net = relief(S, 128, 128, (u, v) => { const c = 0.235 * Math.cos(v * Math.PI * 2), sl = Math.hypot(1, 0.235 * 6.283 * Math.sin(v * Math.PI * 2)), near = (x) => { const d = Math.abs(((u - x) % 1 + 1.5) % 1 - 0.5); return d / sl; }, d = Math.min(near(0.25 + c), near(0.75 - c)); return 0.42 + 0.58 * Math.sqrt(Math.max(0, 1 - (d / 0.045) ** 2)); });
  const leaf = relief(S, 256, 256, fromCanvas(islimi(256, { ground: '#282828', line: '#d8d8d8', line2: '#777777', cols: ['#ffffff', '#bbbbbb', '#ffffff'], heart: '#444444', weight: 1.5 })), 2.6, 0.55);
  const pot = vaseRelief(S);
  return { diaper: burnish(goldMaterial(S, net, { ...o, rep: [1, 1], normal: 0.9, key: 'diaper' }), { k: 0.8, deep: 1.3, night: 0.4 }), leaf: burnish(goldMaterial(S, leaf, { ...o, rep: [1, 1], normal: 0.9, key: 'leaf' }), { k: 0.85, deep: 1.35, night: 0.4 }), pot: byChandelier(goldMaterial(S, pot, { ...o, rep: [1, 1], normal: 0.9, key: 'pot' })) };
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
