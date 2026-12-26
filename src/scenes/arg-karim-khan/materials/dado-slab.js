// The carved limestone slabs of the court dado, three reliefs on one sheet (colour + normal), each 1.1 m high:
//   lozenge  a four-petalled diamond medallion under a cusped frame corner, beside the windows' middle slab (r0215)
//   boteh    a big lying drop with a fluted crest, a knot and a small pointed leaf at its ends (r0215, r0482)
//   arch     a shallow lobed niche, on the piers (r0479, r0426)
//   plain    a dressed slab without relief
import { MeshStandardMaterial, RGFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';
import { nightGlow } from './night-glow.js';

export const meta = {
  id: 'arg-karim-khan/dado-slab', name: { fa: 'سنگ حجاری ازاره', en: 'Carved dado slabs' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #28: r0215 (three slabs of a window bay), r0482 (the fluted drop, close), r0479 and r0426 (pier slabs; sunlit rgb 224/191/157)'],
};
const W = 2048, H = 512, PX = H / 1.1;      // pixels per metre
export const SLABS = { lozenge: [0, 552], boteh: [552, 1400], arch: [1400, 1912], plain: [1920, 2048] };
export const slabUV = (kind, u) => { const [a, b] = SLABS[kind]; return (a + 3 + (b - a - 6) * u) / W; };

// The relief as lines and fills on a height canvas: 128 is the slab's face, lighter stands out.
function relief(g) {
  g.fillStyle = 'rgb(118,118,118)'; g.fillRect(0, 0, W, H);
  const line = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  const raise = (path, face = 'rgb(178,178,178)') => { g.beginPath(); path(); line(17, 'rgb(62,62,62)'); g.fillStyle = face; g.fill(); line(5, 'rgb(206,206,206)'); };
  // lozenge slab
  { const c = 276, y = 292;
    raise(() => { g.moveTo(c, y - 82); for (const [a, b, p, q] of [[30, -38, 82, 0], [38, 30, 0, 82], [-30, 38, -82, 0], [-38, -30, 0, -82]]) g.quadraticCurveTo(c + a * 1.25, y + b * 1.25, c + p, y + q); });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.ellipse(c + 27 * Math.cos(a), y + 27 * Math.sin(a), 21, 12, a, 0, 7); g.fillStyle = 'rgb(196,196,196)'; g.fill(); line(3, 'rgb(110,110,110)'); }
    g.beginPath(); g.arc(c, y, 8, 0, 7); g.fillStyle = 'rgb(215,215,215)'; g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(c + s * 236, 470); g.lineTo(c + s * 236, 150); g.quadraticCurveTo(c + s * 232, 112, c + s * 196, 108); g.quadraticCurveTo(c + s * 170, 104, c + s * 168, 74); g.quadraticCurveTo(c + s * 120, 74, c + s * 96, 52); line(11, 'rgb(64,64,64)'); g.translate(-2 * s, -3); line(3, 'rgb(176,176,176)'); g.translate(2 * s, 3); } }
  // the lying drop
  { const x = 976, y = 296;
    raise(() => { g.moveTo(x - 236, y - 6); g.bezierCurveTo(x - 170, y - 6, x - 150, y - 60, x - 96, y - 92);
      for (let i = 0; i < 9; i++) { const a = -2.3 + i * .185, b = a + .185; g.quadraticCurveTo(x + 172 * Math.cos((a + b) / 2) * 1.0, y + 44 + 206 * Math.sin((a + b) / 2), x + 150 * Math.cos(b), y + 44 + 178 * Math.sin(b)); }
      g.bezierCurveTo(x + 150, y - 40, x + 170, y - 8, x + 250, y + 4); g.bezierCurveTo(x + 170, y + 14, x + 150, y + 112, x + 10, y + 122); g.bezierCurveTo(x - 110, y + 124, x - 140, y + 20, x - 236, y + 10); g.closePath(); });
    for (let i = 0; i < 9; i++) { const a = -2.2 + i * .185; g.beginPath(); g.moveTo(x + 152 * Math.cos(a), y + 44 + 182 * Math.sin(a)); g.lineTo(x + 116 * Math.cos(a), y + 44 + 104 * Math.sin(a)); line(7, 'rgb(96,96,96)'); }
    raise(() => { g.ellipse(x - 246, y + 2, 11, 19, 0, 0, 7); }); raise(() => { g.moveTo(x - 258, y + 2); g.quadraticCurveTo(x - 280, y - 42, x - 306, y - 28); g.lineTo(x - 334, y + 2); g.lineTo(x - 306, y + 32); g.quadraticCurveTo(x - 280, y + 44, x - 258, y + 2); });
    raise(() => { g.moveTo(x + 252, y - 14); g.quadraticCurveTo(x + 282, y + 4, x + 252, y + 22); g.quadraticCurveTo(x + 244, y + 4, x + 252, y - 14); });
    g.beginPath(); g.moveTo(580, 60); g.lineTo(1372, 60); line(6, 'rgb(88,88,88)'); }
  // the lobed niche
  { const c = 1656; g.beginPath(); g.moveTo(c - 150, 470); g.lineTo(c - 150, 250); g.quadraticCurveTo(c - 152, 214, c - 118, 204); g.quadraticCurveTo(c - 112, 158, c - 66, 150); g.quadraticCurveTo(c - 44, 118, c, 84);
    g.quadraticCurveTo(c + 44, 118, c + 66, 150); g.quadraticCurveTo(c + 112, 158, c + 118, 204); g.quadraticCurveTo(c + 152, 214, c + 150, 250); g.lineTo(c + 150, 470); g.closePath();
    g.fillStyle = 'rgb(94,94,94)'; g.fill(); line(13, 'rgb(58,58,58)'); g.translate(0, -4); line(3, 'rgb(172,172,172)'); g.translate(0, 4); }
}

export function dadoSlab() {
  const h = canvas(W, H), a = canvas(W, H), b = canvas(W, H), r = rng(6101), n = noise2(6113, 64);
  relief(h);
  const src = h.getImageData(0, 0, W, H).data, im = a.createImageData(W, H), nm = b.createImageData(W, H), hh = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, worn = Math.max(0, Math.min(1, (n(x / 70, y / 60 + 9) - .6) * 7)), tool = .5 + .5 * Math.sin(x * .5 + 3 * n(x / 30, y / 30)) * Math.sin(y * .8);
    const lost = Math.max(0, Math.min(1, (n(x / 90 + 7, y / 60) - .3 - y / H * .42) * -9)) * Math.max(0, Math.min(1, (y / H - .5) * 5));
    const rel = (src[i * 4] - 118) / 118 * (1 - .55 * worn - .25 * lost);
    hh[i] = rel * 8 + .35 * tool + 1.8 * n(x / 16, y / 16) + .7 * r() - 2.2 * lost;
    const drip = Math.pow(n(x / 9, y / 260 + 3), 3) * Math.max(0, 1 - y / (H * .75)), foot = Math.max(0, y / H - .78) * 1.5, ochre = Math.max(0, n(x / 60 + 4, y / 44) - .56) * .7;
    const l = .93 + .12 * (n(x / 50, y / 50) - .5) + .08 * (n(x / 7, y / 7) - .5) + .05 * (r() - .5) + (rel > 0 ? .14 : .62) * rel - .2 * drip - .32 * foot - .06 * lost;
    const p = i * 4; im.data[p] = 228 * l; im.data[p + 1] = (201 - 10 * ochre) * l; im.data[p + 2] = (174 - 46 * ochre) * l; im.data[p + 3] = 255;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, dx = (hh[i - (x ? 1 : 0)] - hh[i + (x < W - 1 ? 1 : 0)]) * .42, dy = (hh[i + (y < H - 1 ? W : 0)] - hh[i - (y ? W : 0)]) * .42, l = 127 / Math.sqrt(1 + dx * dx + dy * dy), p = i * 4;
    // light the carving in the colour too, from above left, so it reads in shade
    const s = 1 + Math.max(-.22, Math.min(.16, (dx * -.35 + dy * -.6) * .22));
    for (let c = 0; c < 3; c++) im.data[p + c] *= s;
    nm.data[p] = 128 + dx * l; nm.data[p + 1] = 128 + dy * l; nm.data[p + 2] = 128 + l; nm.data[p + 3] = 255;
  }
  a.putImageData(im, 0, 0); b.putImageData(nm, 0, 0);
  return nightGlow(new MeshStandardMaterial({ map: texture(a), normalMap: texture(b, false, RGFormat), roughness: .85, vertexColors: true }), { wash: .12, lamps: true });
}
export function build() { const m = dadoSlab(); m.vertexColors = false; return m; }
