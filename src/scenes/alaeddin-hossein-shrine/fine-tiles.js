// Small cut-tile fields that differ from wall to wall, each measured on mh-04 enlarged (48 px a metre at the iwan's back wall):
// 'iwan' the great iwan's walls: grey-green rosettes with a red eye 0.36 m apart in rows of 0.24 m, half a step off, on ochre brown strewn with
// small white stars; 'grid' the porch's back walls: rose and white rings on a square net of 0.15 m, olive grey between, four dark points to a square;
// 'crown' the porch's vaults: dark green with red-eyed rings between pale turquoise stars; 'rings' the upper galleries' back walls: small rings of
// ivory, gold and plum by turns 0.115 m apart on dark olive.
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/fine-tiles', name: { fa: 'کاشی‌های ریز ایوان و رواق', en: 'Fine tiles of iwan and porch' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.08, d: 0, h: 0.96 },
  sources: ['reference photo mh-04 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#front'], budget: { tris: 0, textures: 4 },
};
const T = Math.PI * 2;
// px, py: the net's steps in metres; nx, ny: steps in a repeat; hex: every other row half a step off
const KINDS = {
  iwan: { px: 0.315, py: 0.213, nx: 3, ny: 4, hex: 1, ground: '#7d6a55', petal: ['#8b9c96'], rim: '#4a4338', ring: '#6d4a38', eye: ['#a04a34'], n: 12, r: 0.084, dots: 12, dot: '#eae2d2', at: 0.1, tone: 0.1 },
  flank: { px: 0.3, py: 0.15, nx: 3, ny: 6, hex: 1, ground: '#7a786c', petal: ['#cbbcb2'], rim: '#343a4c', ring: '#5d667a', eye: ['#7f3340', '#7f3340', '#96532f'], n: 8, r: 0.04, dots: 8, dot: '#d3ccba', at: 0.06, tone: 0.12 },   // the iwan's side walls (mhr-48, bl09): small rosettes with plum eyes 0.3 m apart, on warm grey-green, red and ochre slips between
  amber: { px: 0.27, py: 0.135, nx: 3, ny: 6, hex: 1, ground: '#b98a2e', petal: ['#e4ddca'], rim: '#4a5f66', ring: '#5d7f86', eye: ['#96382a'], n: 8, r: 0.05, dots: 8, dot: '#e9e2cc', at: 0.073, tone: 0.12 },   // the yellow panel under its little galleries (mhr-48)
  grid: { px: 0.15, py: 0.15, nx: 6, ny: 6, hex: 0, ground: '#7c7964', petal: ['#e3cdc6'], rim: '#33283a', ring: '#c98f92', eye: ['#5e2230'], n: 8, r: 0.042, dots: 0, tone: 0.16 },
  crown: { px: 0.3, py: 0.2, nx: 3, ny: 4, hex: 1, ground: '#3f4d44', petal: ['#cdbfa8', '#cdbfa8', '#6f9a94'], rim: '#1c211f', ring: '#25282f', eye: ['#a0382c', '#a0382c', '#c0923a'], n: 10, r: 0.06, dots: 10, dot: '#b9b48f', at: 0.082, tone: 0.16 },
  star: { px: 0.27, py: 0.234, nx: 3, ny: 4, hex: 1, ground: '#e4e2d6', petal: ['#2d5644', '#1d2627'], rim: '#c49a3a', ring: '#c49a3a', eye: ['#1f4a3a'], n: 10, r: 0.112, dots: 0, tone: 0.1 },   // the head of the window over the marble: dark green in yellow bands on white
  moss: { px: 0.085, py: 0.075, nx: 8, ny: 8, hex: 1, ground: '#b8a566', petal: ['#8f8c56'], rim: '#a3935a', ring: '#2c2a20', eye: ['#5e2a1e', '#22261e'], n: 6, r: 0.03, dots: 0, tone: 0.16 },   // and the small mosaic below it
  edge: { px: 0.066, py: 0.05, nx: 8, ny: 8, hex: 1, ground: '#93a59c', petal: ['#dfe0d4'], rim: '#6d7f7a', ring: '#9fb3a8', eye: ['#d9dcd0'], n: 6, r: 0.017, dots: 0, tone: 0.12 },   // the pale strips beside the brick
  rings: { px: 0.115, py: 0.1, nx: 6, ny: 6, hex: 1, ground: '#4c5440', petal: ['#d8d2b8', '#8f7a3c', '#7c3f34', '#8f9a5c'], rim: '#20241c', ring: '#3a3d30', eye: ['#6c2420', '#c39a3e', '#d8d2b8', '#6c2420'], n: 8, r: 0.041, dots: 0, tone: 0.16 },
};
export const size = (kind) => { const K = KINDS[kind]; return [K.px * K.nx, K.py * K.ny]; };
export function fineTile(kind, k = 1) {
  const K = KINDS[kind], [w, h] = size(kind), S = Math.round(900 * k), W = Math.round(w * S), H = Math.round(h * S), [c, g] = canvas(W, H), R = rng(kind.length * 11 + 3); g.setTransform(W / w, 0, 0, H / h, 0, 0); g.fillStyle = K.ground; g.fillRect(0, 0, w, h);
  const st = (x, y, r, n, q, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const t = a + i / n * Math.PI, z = i % 2 ? r * q : r; g.lineTo(x + Math.sin(t) * z, y - Math.cos(t) * z); } g.closePath(); };
  const each = (f) => { for (let j = -1; j <= K.ny; j++) for (let i = -1; i <= K.nx; i++) f(K.px * (i + 0.25 + (K.hex && ((j % 2) + 2) % 2 ? 0.5 : 0)), K.py * (j + 0.5), ((i + K.nx) % K.nx) + ((j + K.ny) % K.ny) * 2); };
  // what lies between: dark threads from ring to ring, small stars where three meet
  each((x, y) => { g.strokeStyle = K.rim; g.globalAlpha = 0.55; g.lineWidth = 0.0035; for (let i = 0; i < K.n; i++) { const a = (i + 0.5) / K.n * T; g.beginPath(); g.moveTo(x + Math.sin(a) * K.r, y - Math.cos(a) * K.r); g.lineTo(x + Math.sin(a) * K.px * 0.56, y - Math.cos(a) * K.px * 0.56); g.stroke(); } g.globalAlpha = 1;
    if (kind === 'grid') { for (const [a, b] of [[0.5, 0.5]]) { st(x + a * K.px, y + b * K.py, 0.026, 4, 0.5); g.fillStyle = '#4e5a50'; g.fill(); g.fillStyle = '#c4bda0'; g.fillRect(x + a * K.px - 0.004, y + b * K.py - 0.004, 0.008, 0.008); } for (const [a, b] of [[0.5, 0], [0, 0.5]]) for (const s of [-1, 1]) { g.fillStyle = '#2a2430'; g.fillRect(x + a * K.px - 0.004 + (a ? 0 : s * 0.016), y + b * K.py - 0.004 + (a ? s * 0.016 : 0), 0.008, 0.008); } }
    if (kind === 'flank' || kind === 'amber') for (const [a, b] of [[0.25, 0.5], [-0.25, 0.5], [0, 1], [0.5, 0]]) for (let i = 0; i < 6; i++) { const t = i / 6 * T; st(x + a * K.px + Math.sin(t) * 0.027, y + b * K.py - Math.cos(t) * 0.027, 0.0085, 4, 0.55, t); g.fillStyle = kind === 'flank' ? '#c9c0ae' : '#ebe4d0'; g.fill(); }
    if (kind === 'flank' || kind === 'amber') for (const [a, b, c2] of [[0.5, 0, '#8f4a40'], [0, 1, '#a08048'], [0.25, 0.5, '#33486e'], [-0.25, 0.5, '#33486e']]) { st(x + a * K.px, y + b * K.py, 0.014, 4, 0.6); g.fillStyle = c2; g.fill(); }
    if (kind === 'iwan' || kind === 'crown') for (const [a, b] of [[0.5, 0.17], [0.5, -0.17], [0.25, 0.5], [-0.25, 0.5]]) { st(x + a * K.px, y + b * K.py, 0.017, 6, 0.5); g.fillStyle = K.dot; g.fill(); } });
  each((x, y, q) => { if (K.dots) for (let i = 0; i < K.dots; i++) { const a = (i + 0.5) / K.dots * T; st(x + Math.sin(a) * K.at, y - Math.cos(a) * K.at, 0.0125, 5, 0.5, a); g.fillStyle = K.dot; g.fill(); }
    g.fillStyle = K.rim; g.beginPath(); g.arc(x, y, K.r * 1.06, 0, 7); g.fill(); const col = K.petal[q % K.petal.length]; for (let i = 0; i < K.n; i++) { g.save(); g.translate(x, y); g.rotate(i / K.n * T); const l = K.r, m = l * Math.tan(Math.PI / K.n) * 0.8; g.beginPath(); g.moveTo(0, -l * 0.36); g.lineTo(m, -l * 0.78); g.lineTo(m * 0.55, -l); g.lineTo(-m * 0.55, -l); g.lineTo(-m, -l * 0.78); g.closePath(); g.fillStyle = col; g.fill(); g.restore(); }
    st(x, y, K.r * 0.5, K.n, 0.8); g.fillStyle = K.ring; g.fill(); st(x, y, K.r * 0.33, 6, 0.8); g.fillStyle = K.eye[q % K.eye.length]; g.fill(); });
  // each tile's own tone, its joints, the glaze's small unevenness
  const n = Math.round(w / 0.18), m = Math.round(h / 0.16); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(12,14,16,${-v * K.tone * 2})` : `rgba(255,248,230,${v * K.tone})`; g.fillRect(i * w / n, j * h / m, w / n, h / m); } g.fillStyle = 'rgba(24,20,14,0.3)'; for (let i = 0; i < n; i++) g.fillRect(i * w / n, 0, 0.002, h); for (let j = 0; j < m; j++) g.fillRect(0, j * h / m, w, 0.002);
  g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < W * H / 130; i++) { g.fillStyle = R() < 0.55 ? 'rgba(14,14,12,0.12)' : 'rgba(255,250,235,0.08)'; g.fillRect(R() * W, R() * H, 2, 2); }
  const t = tex(c); t.repeat.set(1 / w, 1 / h); return t;
}
