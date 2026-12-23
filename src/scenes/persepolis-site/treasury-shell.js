// The Treasury's painted column shells. Attested (the 1953 report, pp. 160 f. and room 33): interlocking lozenges with paired scrolls in blue, white and red; in hall 41 the unit is 8.8 to 9.4 cm wide and goes twenty
// times round; in hall 38 the same about three times smaller, its white parts a light greenish grey; in the archive room 33 light brown and dark blue triangles, circles, spirals and lines in brown, blue and red, the
// pattern not recoverable (ours: a judgement). Drawn by rule, each unit a little different, as brushwork is; every column turned and shifted by its own amount.
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { rnd } from './tachara-geo.js';

export const SHELLS = { 41: { round: 20, cols: 10, rows: 5, tall: 0.31, ground: '#d8d3c4' }, 38: { round: 60, cols: 20, rows: 10, tall: 0.105, ground: '#c6c8b8' }, 33: { round: 10, cols: 5, rows: 4, tall: 0.36, ground: '#d2c6ae' } };
export function shellMap(kind) {
  const K = SHELLS[kind], W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rnd(+kind * 1.3), w = W / K.cols, h = H / K.rows, j = (k) => (r() - 0.5) * k * w; g.fillStyle = K.ground; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round';
  const BLUE = '#3f5a7c', RED = '#93493c', BROWN = '#a5825a', DARK = '#33435a', poly = (P, f, a) => { g.globalAlpha = a; g.fillStyle = f; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x + j(0.03), y + j(0.03))); g.closePath(); g.fill(); g.globalAlpha = 1; }, a = () => 0.72 + 0.24 * r();
  const scroll = (x, y, d, s, col, t) => { g.strokeStyle = col; g.lineWidth = t; g.globalAlpha = a(); g.beginPath(); for (let q = 0; q < 8.6; q += 0.35) { const k = s * (1 - q / 10.5); g.lineTo(x + d * Math.cos(q) * k, y + Math.sin(q) * k * 1.12); } g.stroke(); g.globalAlpha = 1; };
  if (kind === '33') for (let v = 0; v < K.rows; v++) for (let u = 0; u < K.cols; u++) { const x = u * w, y = v * h; for (let q = 0; q < 2; q++) { poly([[x + q * w / 2 + 3, y + h * 0.3], [x + (q + 0.5) * w / 2, y + 6], [x + (q + 1) * w / 2 - 3, y + h * 0.3]], q ? DARK : BROWN, a()); } for (const [ly, col] of [[0.35, RED], [0.95, BLUE]]) { g.globalAlpha = a(); g.fillStyle = col; g.fillRect(x, y + h * ly, w, h * 0.03); g.globalAlpha = 1; } g.fillStyle = (u + v) & 1 ? BLUE : BROWN; g.globalAlpha = a(); g.beginPath(); g.arc(x + w * 0.27, y + h * 0.65, w * 0.16, 0, 7); g.fill(); g.fillStyle = K.ground; g.beginPath(); g.arc(x + w * 0.27, y + h * 0.65, w * 0.08, 0, 7); g.fill(); g.globalAlpha = 1; scroll(x + w * 0.74, y + h * 0.65, u & 1 ? 1 : -1, w * 0.19, u & 1 ? RED : DARK, w * 0.045); }
  else for (let v = -1; v <= K.rows; v++) for (let u = 0; u < K.cols; u++) { const x = (u + 0.5) * w, y = (v + (u & 1 ? 0.5 : 0)) * h + h / 2, m = u & 1 ? BLUE : RED, n = u & 1 ? RED : BLUE;
    // a lozenge as tall as its row, a white heart in it, two scrolls head to foot
    poly([[x, y - h * 0.48], [x + w * 0.47, y], [x, y + h * 0.48], [x - w * 0.47, y]], m, a()); poly([[x, y - h * 0.36], [x + w * 0.33, y], [x, y + h * 0.36], [x - w * 0.33, y]], K.ground, 0.96); scroll(x + w * 0.03, y - h * 0.125, 1, w * 0.17, n, w * 0.06); scroll(x - w * 0.03, y + h * 0.125, -1, w * 0.17, n, w * 0.06);
    for (const s of [-1, 1]) poly([[x + s * w * 0.5, y - h * 0.4], [x + s * w * 0.5, y - h * 0.1], [x + s * w * 0.3, y - h * 0.26]], n, a()); }
  // the plaster showing through, smoke and rubbing
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.62 ? '214,208,190' : '92,80,64'},${0.05 + r() * 0.16})`; g.beginPath(); g.ellipse(r() * W, r() * H, 1 + r() * 12, 1 + r() * 5, r() * 3, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
// a shaft's cylinder, its picture laid true to size
export function shellUV(geo, kind, height, i) { const K = SHELLS[kind], u = geo.attributes.uv, du = Math.floor(((i * 0.618) % 1) * K.cols / 2) * 2 / K.cols, dv = (i * 0.383) % 1, k = K.round / K.cols, q = height / (K.rows * K.tall); for (let n = 0; n < u.count; n++) u.setXY(n, u.getX(n) * k + du, u.getY(n) * q + dv); return geo; }
export const meta = {
  id: 'persepolis-site/treasury-shell', name: { fa: 'اندود رنگین ستون‌های خزانه', en: 'The painted shells of the Treasury\'s columns' }, kind: 'material', place: 'persepolis-site', made: 'code',
  sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'],
};
export async function build() { const { MeshStandardMaterial } = await import('three'); return new MeshStandardMaterial({ map: shellMap('41'), roughness: 0.85 }); }
