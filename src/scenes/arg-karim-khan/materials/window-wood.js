// The woodwork of the wing windows and doors, drawn as canvases: the 16-ray star lattice of the upper window fields
// (r0142), the panel with a small-pane window inside a border of fine girih sticks (r0426), the carved girih strip under
// the arch (r0142), plain dark window timber and the honey-coloured timber of the door bays (r0479).
import { MeshStandardMaterial, DoubleSide } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/window-wood', name: { fa: 'چوب و گره‌چینی پنجره', en: 'Window woodwork' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #25: r0142 (star lattice, shaded mean rgb 83/74/87), r0103 (sunlit lattice 114/63/41), r0426 (panels, timber 149/106/80), r0479 (door timber)'],
};

const TAU = Math.PI * 2;
function grain(g, w, h, seed, amount = 1) {
  const r = rng(seed), n = noise2(seed, 32), im = g.getImageData(0, 0, w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (y * w + x) * 4, l = 1 + amount * (.26 * (n(x / w * 32, y / h * 4) - .5) + .1 * (n(x / w * 128 % 32, y / h * 6) - .5) + .07 * (r() - .5));
    for (let c = 0; c < 3; c++) im.data[p + c] *= l;
  }
  g.putImageData(im, 0, 0);
}
// a stick: a dark shadow line under a lit one
function sticks(g, segs, w, tone, lit) {
  g.lineCap = 'butt';
  for (const [dx, dy, c, k] of [[w * .35, w * .5, 'rgba(14,8,6,.75)', 1.25], [0, 0, tone, 1], [-w * .2, -w * .25, lit, .35]]) {
    g.strokeStyle = c; g.lineWidth = w * k; g.beginPath();
    for (const [x0, y0, x1, y1] of segs) { g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 + dx, y1 + dy); }
    g.stroke();
  }
}
// rosette of n rays: spokes, two interlaced stars and the little kites between them
function rosette(x, y, R, n, inner = .16, a0 = 0) {
  const s = [], P = (r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)], st = TAU / n;
  for (let i = 0; i < n; i++) {
    const a = a0 + i * st;
    s.push([...P(R * inner, a), ...P(R, a)]);
    for (const [r0, r1] of [[.98, .56], [.56, .82], [.56, .34]]) for (const t of [-1, 1]) s.push([...P(R * r0, a), ...P(R * r1, a + t * st / 2)]);
    s.push([...P(R * .82, a - st / 2), ...P(R * .82, a + st / 2)]);
  }
  return s;
}

// One field of the upper lattice, 1.44 x 1.12 m: a 16-ray star in the middle, quarter stars in the corners.
export function starLattice() {
  const W = 768, H = 600, g = canvas(W, H);
  g.fillStyle = 'rgb(30,20,20)'; g.fillRect(0, 0, W, H);
  // the panes behind: a trace of deep colour, almost lost from outside
  const r = rng(4021);
  for (let i = 0; i < 260; i++) { g.fillStyle = ['rgba(60,40,84,.5)', 'rgba(38,46,84,.5)', 'rgba(84,36,34,.45)', 'rgba(70,58,34,.4)'][Math.floor(r() * 4)]; g.beginPath(); g.arc(r() * W, r() * H, 8 + 16 * r(), 0, 7); g.fill(); }
  const tone = 'rgb(112,70,48)', lit = 'rgba(196,138,98,.75)';
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
  const c = [[W / 2, H / 2], [0, 0], [W, 0], [0, H], [W, H]];
  for (const [x, y] of c) sticks(g, rosette(x, y, 252, 16, .1), 4.6, tone, lit);
  sticks(g, [[W / 2 - 252, H / 2, 0, H / 2], [W / 2 + 252, H / 2, W, H / 2], [W / 2, 0, W / 2, H / 2 - 240], [W / 2, H, W / 2, H / 2 + 240]], 4.6, tone, lit);
  for (const y of [0, H]) for (const t of [-1, 1]) sticks(g, rosette(W / 2 + t * 0, y, 96, 8, .2), 3.6, tone, lit);
  for (const x of [0, W]) sticks(g, rosette(x, H / 2, 118, 8, .2), 3.6, tone, lit);
  // solid carved rose at the heart of each star
  for (const [x, y] of c) { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + TAU / 32; g.fillStyle = 'rgb(84,48,36)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 66 * Math.cos(a - .15), y + 66 * Math.sin(a - .15)); g.lineTo(x + 84 * Math.cos(a), y + 84 * Math.sin(a)); g.lineTo(x + 66 * Math.cos(a + .15), y + 66 * Math.sin(a + .15)); g.fill(); }
    g.fillStyle = tone; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  g.restore(); grain(g, W, H, 4027, .8);
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .8, side: DoubleSide }), { wash: .16 });
}

function girihTile(g, x, y, s, stick, tone, lit) {
  g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip();
  const c = [[.5, .5], [0, 0], [1, 0], [0, 1], [1, 1]];
  c.forEach(([u, v], i) => sticks(g, rosette(x + u * s, y + v * s, s * (i ? .36 : .42), i ? 8 : 10, .24, i ? Math.PI / 8 : 0), stick, tone, lit));
  sticks(g, [[x, y, x + s, y], [x, y, x, y + s], [x + s, y, x + s, y + s], [x, y + s, x + s, y + s]], stick, tone, lit);
  g.restore();
}

// The carved strip that follows the arch: small girih squares, 0.22 m each. u along the strip, v across it.
export function girihStrip() {
  const g = canvas(256, 128); g.fillStyle = 'rgb(34,22,20)'; g.fillRect(0, 0, 256, 128);
  for (const x of [0, 128]) girihTile(g, x, 0, 128, 3, 'rgb(116,72,50)', 'rgba(196,138,98,.7)');
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .8, side: DoubleSide }), { wash: .16 });
}

// One lower panel, 1.18 x 2.2 m: boards, a border of fine sticks over dark coloured glass, a 4 x 8 pane sash.
export function windowPanel() {
  const W = 512, H = 955, g = canvas(W, H), r = rng(4051);
  g.fillStyle = 'rgb(126,79,53)'; g.fillRect(0, 0, W, H); grain(g, W, H, 4057, 1.3);
  const x0 = 58, y0 = 62, w = W - 116, h = H - 124, t = w / 6;
  g.fillStyle = 'rgb(52,46,60)'; g.fillRect(x0, y0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = ['rgba(58,62,120,.5)', 'rgba(92,86,104,.5)', 'rgba(110,60,50,.35)', 'rgba(30,24,26,.5)'][Math.floor(r() * 4)]; g.fillRect(x0 + r() * (w - 12), y0 + r() * (h - 12), 12, 12); }
  const cols = 6, rows = Math.round(h / t), th = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (j < 1 || j > rows - 2 || i < 1 || i > cols - 2) girihTile(g, x0 + i * t, y0 + j * th, t, 2.5, 'rgb(150,102,66)', 'rgba(206,158,108,.6)');
  const fx = x0 + t, fy = y0 + th, fw = w - 2 * t, fh = h - 2 * th;
  g.fillStyle = 'rgb(150,92,58)'; g.fillRect(fx, fy, fw, fh);
  g.fillStyle = 'rgb(44,38,36)'; g.fillRect(fx + 9, fy + 9, fw - 18, fh - 18);
  const px = fx + 36, py = fy + 20, pw = fw - 72, ph = fh - 40;
  g.fillStyle = 'rgb(156,98,62)'; g.fillRect(px, py, pw, ph);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) {
    const a = px + 8 + i * (pw - 10) / 4, b = py + 9 + j * (ph - 12) / 8, k = .8 + .35 * r() - .02 * j;
    const gl = g.createLinearGradient(a, b, a + 20, b + 60); gl.addColorStop(0, `rgb(${[118, 126, 132].map((v) => v * k)})`); gl.addColorStop(1, `rgb(${[84, 90, 96].map((v) => v * k)})`);
    g.fillStyle = gl; g.fillRect(a, b, (pw - 10) / 4 - 7, (ph - 12) / 8 - 7);
  }
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .7, side: DoubleSide }), { wash: .16 });
}

function timber(rgb, seed, opts) {
  const g = canvas(128, 512); g.fillStyle = `rgb(${rgb})`; g.fillRect(0, 0, 128, 512); grain(g, 128, 512, seed, 1.6);
  return nightGlow(new MeshStandardMaterial({ map: texture(g), roughness: .8 }), opts);
}
export const windowTimber = () => timber([112, 69, 47], 4079, { wash: .16 });
export const doorTimber = () => timber([176, 116, 66], 4091, { wash: .16, up: .5, y0: 1.1 });
export function build() { return starLattice(); }
