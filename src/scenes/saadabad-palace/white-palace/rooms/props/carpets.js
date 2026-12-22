// The great carpets of the rooms round the hall, each drawn in code after its own colours and plan (one quarter, mirrored by the texture's wrap):
// the great waiting hall's Mashhad (98 m2: wine and navy, all over, a light-lined border; white-palace-064, 083), the small reception hall's (86 m2:
// navy ground, broad rose and buff palmettes; 090, 095, 129), the office's Kerman (74 m2: a cream ground, a large lobed medallion in red and
// blue; 067, 096, 157), the small waiting hall's Kerman (56 m2: ivory, a dense net of stems, a small blue medallion; 142, 154, 203). Sizes: the
// museum's panels (areas) fitted to the solved rooms.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, MirroredRepeatWrapping, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three';
import { rng } from '../../../../../tex.js';

export const meta = {
  id: 'saadabad-palace/white-palace-carpets', name: { fa: 'قالی‌های اتاق‌های همکف', en: 'White Palace: carpets of the ground-floor rooms' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 7.6, d: 9.75, h: 0.012 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (064, 067, 083, 090, 095, 096, 129, 142, 154, 157)'], budget: { tris: 2 },
};
export const CARPETS = {   // w across, l along (the texture's v)
  great: { w: 8.25, l: 11.9, seed: 5, ground: '#2a1a24', cols: ['#4a2530', '#5f5048', '#2f3546', '#523034', '#6a5c4c'], stem: '#4d3638', border: '#211b27', bw: 0.62, line: '#6d6250', edge: '#471824', big: 0.085, step: 0.27, small: 12 },
  recep: { w: 7.95, l: 10.55, seed: 8, ground: '#1c1c2e', cols: ['#74665a', '#4c3038', '#7d6f5e', '#343648', '#5a4340'], stem: '#62544a', border: '#2d262e', bw: 0.7, line: '#77685a', edge: '#1c1a26', big: 0.17, step: 0.44, small: 26 },
  office: { w: 7.6, l: 9.75, seed: 13, ground: '#8a806c', cols: ['#6a3a40', '#565d6c', '#75594e', '#66694f', '#7a4a4c'], stem: '#6d644e', border: '#533338', bw: 0.6, line: '#978b74', edge: '#3c262a', big: 0.075, step: 0.25, small: 14, med: { r: 1.5, ry: 1.8, cs: ['#4a2a30', '#363b4a', '#523036'] } },
  upper: { w: 6.8, l: 9.45, seed: 31, ground: '#33131b', cols: ['#66503f', '#2b3a56', '#5c2430', '#6f5c48', '#384a62'], stem: '#573a36', border: '#1b1a29', bw: 0.6, line: '#6b5846', edge: '#4a1620', big: 0.115, step: 0.32, small: 16 },
  family: { w: 6.5, l: 8.4, seed: 44, ground: '#2b2530', cols: ['#4b434d', '#533f48', '#5c545c', '#3a3e4c', '#594a52'], stem: '#443c48', border: '#2f2731', bw: 0.5, line: '#5f565c', edge: '#4a2434', big: 0.06, step: 0.25, small: 13, med: { r: 0.95, ry: 1.6, cs: ['#3d3448', '#5b5064', '#3a2c42'] } },
  ceremonies: { w: 11.6, l: 12.4, seed: 52, ground: '#44202f', cols: ['#6b505a', '#52323f', '#75605f', '#3d3d54', '#663542'], stem: '#5c424b', border: '#2d1d2b', bw: 0.95, line: '#75625f', edge: '#5a1c2a', big: 0.085, step: 0.3, small: 13, med: { r: 1.5, ry: 1.5, cs: ['#5a2c46', '#3f3a58', '#6a3044'] } },
  wait: { w: 7.95, l: 7.05, seed: 21, ground: '#9d937e', cols: ['#6d4348', '#46536a', '#7a5c56', '#5b6454', '#76694e'], stem: '#5d5a52', border: '#404a56', bw: 0.5, line: '#a0957e', edge: '#404a56', big: 0.08, step: 0.26, small: 13, med: { r: 0.8, ry: 0.62, cs: ['#36455c', '#46536a', '#70464a'] } },
};
const made = {};
export function rug(k) {
  if (made[k]) return made[k]; const K = CARPETS[k], W = 1024, PX = W / (K.w / 2), H = Math.round((K.l / 2) * PX), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), r = rng(K.seed), pick = () => K.cols[Math.floor(r() * K.cols.length)];
  // the middle of the carpet is the lower left corner (0, H), its edges are x = W and y = 0
  x.fillStyle = K.ground; x.fillRect(0, 0, W, H); x.lineCap = 'round';
  const flower = (a, b, R, c0, c1, c2) => { const n = 6 + Math.floor(r() * 3), o = r() * 6; x.fillStyle = c0; for (let i = 0; i < n; i++) { const t = o + (i / n) * 6.283; x.beginPath(); x.ellipse(a + Math.cos(t) * R * 0.6, b + Math.sin(t) * R * 0.6, R * 0.46, R * 0.29, t, 0, 7); x.fill(); } x.fillStyle = c1; x.beginPath(); x.arc(a, b, R * 0.46, 0, 7); x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(a, b, R * 0.2, 0, 7); x.fill(); };
  const palm = (a, b, R, t, cs) => { x.save(); x.translate(a, b); x.rotate(t); cs.forEach((h, j) => { const q = R * (1 - j * 0.24); x.fillStyle = h; x.beginPath(); for (let i = 0; i <= 18; i++) { const s = -1 + i / 9, e = q * (1.05 - 0.3 * s * s) * (i % 2 ? 0.86 : 1.08), v = s * 2.35; x.lineTo(Math.sin(v) * e * 0.82, -Math.cos(v) * e); } x.closePath(); x.fill(); }); x.strokeStyle = cs[0]; x.lineWidth = Math.max(1, R * 0.05); for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(0, R * 0.3); x.quadraticCurveTo(i * R * 0.12, -R * 0.1, i * R * 0.2, -R * 0.42); x.stroke(); } x.restore(); };
  const leaf = (a, b, L, t, h) => { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = h; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -L * 0.34, L, 0); x.quadraticCurveTo(L * 0.5, L * 0.2, 0, 0); x.fill(); x.restore(); };
  const stem = (a, b, R, t, d) => { x.strokeStyle = K.stem; x.lineWidth = 2.2; x.beginPath(); for (let i = 0; i <= 22; i++) { const q = i / 22, e = R * (1 - q * 0.7), f = t + d * q * 4.6; x.lineTo(a + Math.cos(f) * e, b + Math.sin(f) * e); } x.stroke(); for (let i = 0; i < 7; i++) { const q = i / 7, e = R * (1 - q * 0.7), f = t + d * q * 4.6; leaf(a + Math.cos(f) * e, b + Math.sin(f) * e, R * 0.2, f + d * 0.9 + (i % 2) * 1.7, pick()); } };
  const st = K.step * PX, big = K.big * PX, rows = Math.ceil(H / (st * 0.87)) + 1, colsN = Math.ceil(W / st) + 1, node = (i, j) => [(i + (j % 2) * 0.5) * st, H - j * st * 0.87];
  for (let j = 0; j < rows; j++) for (let i = 0; i < colsN; i++) { const [a, b] = node(i, j); stem(a, b, st * 0.56, r() * 6.28, (i + j) % 2 ? 1 : -1); stem(a + st * 0.5, b, st * 0.4, r() * 6.28, (i + j) % 2 ? -1 : 1); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < colsN; i++) { const [a, b] = node(i, j), c0 = pick(), c1 = pick(); for (let e = 0; e < K.small; e++) { const t = r() * 6.28, d = st * (0.22 + r() * 0.36); flower(a + Math.cos(t) * d, b + Math.sin(t) * d, big * (0.16 + r() * 0.16), pick(), K.line, pick()); } if ((i + 2 * j) % 3) palm(a, b, big * (0.8 + 0.4 * r()), r() < 0.5 ? 0 : 3.14 * r(), [c0, K.line, c1, K.ground]); else flower(a, b, big * 0.85, c0, K.line, c1); }
  if (K.med) { const m = K.med, lobe = (R, Ry, n, col, d = 0.1) => { x.fillStyle = col; x.beginPath(); for (let i = 0; i <= 90; i++) { const t = (i / 90) * 1.5708, e = 1 - d + d * Math.abs(Math.sin(t * n)) * 1.4; x.lineTo(Math.cos(t) * R * PX * e, H - Math.sin(t) * Ry * PX * e); } x.lineTo(0, H); x.closePath(); x.fill(); };
    lobe(m.r * 1.05, m.ry * 1.05, 8, K.line, 0.12); lobe(m.r, m.ry, 8, m.cs[0], 0.12); const ring = (f0, f1, n, col) => { for (let i = 0; i < n; i++) { const t = r() * 1.5708, e = f0 + r() * (f1 - f0), a = Math.cos(t) * m.r * PX * e, b = H - Math.sin(t) * m.ry * PX * e; r() < 0.3 ? leaf(a, b, 20 + r() * 14, r() * 6, col[Math.floor(r() * col.length)]) : flower(a, b, big * (0.12 + r() * 0.2), col[Math.floor(r() * col.length)], K.line, m.cs[1]); } }; const bright = [K.line, K.cols[2], K.cols[4], '#7d86a0']; ring(0.62, 0.92, Math.round(m.r * 300), bright); lobe(m.r * 0.6, m.ry * 0.6, 6, m.cs[1], 0.14); ring(0.2, 0.52, Math.round(m.r * 170), bright); lobe(m.r * 0.24, m.ry * 0.24, 4, m.cs[2], 0.1); ring(0, 0.2, 14, bright); ring(0.9, 1.14, Math.round(m.r * 420), [K.ground, m.cs[0], m.cs[1], K.cols[2], K.line]); }
  // fine sprigs and curled leaves over everything, so that no patch of ground stays bare
  for (let i = 0; i < K.w * K.l * 26; i++) { const a = r() * W, b = r() * H; r() < 0.55 ? leaf(a, b, 7 + r() * 13, r() * 6.28, r() < 0.4 ? K.stem : pick()) : flower(a, b, 3.5 + r() * 4, pick(), K.line, K.ground); }
  x.globalAlpha = 0.14; x.fillStyle = K.ground; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  // the border: edge, guard, main band of palmettes, guard
  const bw = K.bw * PX, g = 0.10 * PX, frame = (o, w, c) => { x.fillStyle = c; x.fillRect(W - o - w, o, w, H - o); x.fillRect(0, o, W - o, w); }; frame(0, g * 0.8, K.edge); frame(g * 0.8, g, K.line); frame(g * 1.8, bw, K.border); frame(g * 1.8 + bw, g, K.line); frame(g * 2.8 + bw, g * 0.5, K.edge);
  const along = (o, step, fn) => { const nH = Math.round((H - o) / step), nW = Math.round((W - o) / step); for (let i = 0; i < nH; i++) fn(W - o, H - (i + 0.5) * ((H - o) / nH), 1.5708); for (let i = 0; i < nW; i++) fn((i + 0.5) * ((W - o) / nW), o, 0); }, mid = g * 1.8 + bw / 2;
  along(mid, bw * 0.5, (a, b, t) => stem(a, b, bw * 0.3, r() * 6, r() < 0.5 ? 1 : -1)); along(mid, bw * 0.24, (a, b) => { for (const s of [-1, 1]) flower(a + (r() - 0.5) * bw * 0.2 + s * bw * 0.1, b + s * bw * (0.1 + r() * 0.2), bw * 0.07, pick(), K.line, pick()); }); along(mid, bw * 1.02, (a, b, t) => palm(a, b, bw * 0.34, t, [pick(), K.line, pick(), K.border])); palm(W - mid, mid, bw * 0.36, 0.785, [pick(), K.line, pick(), K.border]);
  for (const o of [g * 1.3, g * 2.3 + bw]) along(o, g * 0.95, (a, b) => flower(a, b, g * 0.34, pick(), K.ground, pick()));
  // the pile's own mottling
  x.globalAlpha = 0.05; for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? '#000' : '#fff'; x.fillRect(r() * W, r() * H, 6 + r() * 90, 1 + r() * 3); } x.globalAlpha = 1;
  // old dyes: everything a little greyer
  x.globalCompositeOperation = 'saturation'; x.globalAlpha = 0.45; x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  const T = new CanvasTexture(cv); T.colorSpace = SRGBColorSpace; T.wrapS = T.wrapT = MirroredRepeatWrapping; T.minFilter = LinearMipmapLinearFilter; T.anisotropy = 8; return made[k] = T;
}
// lay it: middle (x, z); turn: its length along x instead of z
export function lay(B, k, x, z, turn = false, y = 0.014) { const K = CARPETS[k], a = (turn ? K.l : K.w) / 2, b = (turn ? K.w : K.l) / 2, uv = turn ? [[1, -1], [1, 1], [-1, 1], [-1, -1]] : [[-1, 1], [1, 1], [1, -1], [-1, -1]]; B.rug.paint(0xffffff).quad([x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], uv, [0, 1, 0]); }
export function build() { const K = CARPETS.office, g = new PlaneGeometry(K.w, K.l).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 - 1, u.getY(i) * 2 - 1); return new Mesh(g, new MeshBasicMaterial({ map: rug('office') })); }
