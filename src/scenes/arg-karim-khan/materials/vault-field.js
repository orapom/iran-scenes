// The muqarnas fields of the room vaults, seen from below: a lobed medallion at the crown and ring after ring of concave
// scalloped cells stepping down to the springing (r0254, r0261, r0263), drawn as height, turned into colour and normal.
// `painted`: the gilded kind with a dark sprig in each cell and red and grey kites between, half lost (r0468, r0474).
// u: 0 at the crown to 1 at the springing (3.6 m along the curve); v: across the field, rib to rib (1.4 m).
// Also the ribs' flat band with a chain of little medallions (r0468): ribBand().
import { MeshStandardMaterial, ClampToEdgeWrapping, RGFormat } from 'three';
import { rng, noise2 } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/vault-field', name: { fa: 'مقرنس طاق اتاق', en: 'Room vault muqarnas' },
  kind: 'material', place: 'arg-karim-khan', made: 'code',
  sources: ['inventory #39: r0254, r0261, r0263 (plain), r0468 and r0474 (gilded, a west room)'],
};
const L = 3.6, B = 1.4;
export function vaultField(painted = false) {
  const W = 1024, H = 400, g = canvas(W, H), b = canvas(W, H), im = g.createImageData(W, H), nm = b.createImageData(W, H), hh = new Float32Array(W * H), r = rng(9001), n = noise2(9007, 32);
  const R0 = .46, S = .4, wrap = (a) => a - Math.floor(a);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x / W * L, Y = (y / H - .5) * B, rho = Math.hypot(X, Y * 1.08), th = Math.atan2(Y, X), i = y * W + x, p = i * 4;
    // which ring: its scalloped edge bulges outward once per cell
    const edge = (k) => { const Rk = R0 + k * S, m = Math.max(8, Math.round(2 * Math.PI * Rk / .3)), c = Math.abs(Math.sin(th * m / 2 + (k % 2) * Math.PI / 2)); return [Rk - .05 + .11 * Math.pow(c, .6), c, m]; };
    let k = Math.max(0, Math.floor((rho - R0) / S)); while (k >= 0 && rho < edge(k)[0]) k--; while (rho >= edge(k + 1)[0]) k++;
    const inner = k < 0 ? 0 : edge(k)[0], [outer, c, m] = edge(k + 1), f = Math.min(1, (rho - inner) / Math.max(.05, outer - inner));
    // each ring hangs a step lower than the one inside it; its cells are hollow
    const hollow = k < 0 ? 0 : Math.sin(Math.PI * Math.min(1, f * 1.05)) * Math.pow(c, .5);
    hh[i] = -k * 9 + (k < 0 ? 5 : 0) + hollow * 7 - (k >= 0 ? 6 * Math.pow(1 - f, 6) : 0);
    const under = k < 0 ? .97 : 1 - .42 * Math.pow(1 - Math.min(1, f * 1.7), 1.6), crease = k < 0 ? 0 : Math.pow(1 - c, 7) * (1 - f * .4);
    const rim = Math.exp(-Math.pow((outer - rho) / .012, 2)), l0 = under * (1 - .22 * crease) * (1 + .1 * rim) * (.95 + .1 * n(x / 32, y / 32) + .03 * (r() - .5));
    let col = [246, 238, 220], old = Math.min(1, crease * .8 + .5 * Math.pow(1 - Math.min(1, f * 2.4), 3));
    if (k < 0) old = 0;
    if (painted && n(x / 90 + 4, y / 90) + n(x / 30, y / 30 + 7) * .3 > .5) {
      const a = wrap(th * m / 2 / Math.PI + (k % 2) * .5) - .5, px = a * 2, sprig = k >= 0 && f > .3 && f < .92 && Math.abs(px) < .5 && Math.abs(px) < (.92 - f) * 1.1 * (.45 + .55 * Math.abs(Math.sin(f * 26))) && n(x / 3 % 32, y / 3 % 32) > .3;
      col = k < 0 ? [206, 202, 208] : f < .24 ? ((Math.floor(th * m / Math.PI) & 1) ? [176, 116, 104] : [172, 172, 182]) : [218, 202, 164];
      if (sprig) col = f > .62 && Math.abs(px) < .13 ? [150, 52, 46] : [84, 76, 58];
      if (k < 0 && n(x / 5 % 32, y / 5 % 32) > .62) col = [120, 108, 96];
      if (rim > .4) col = [176, 132, 70];
    }
    for (let q = 0; q < 3; q++) im.data[p + q] = Math.min(255, col[q] * l0 * (1 - old * [.06, .13, .3][q]));
    im.data[p + 3] = 255;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, p = i * 4, dx = (hh[i - (x ? 1 : 0)] - hh[i + (x < W - 1 ? 1 : 0)]) * .16, dy = (hh[i + (y < H - 1 ? W : 0)] - hh[i - (y ? W : 0)]) * .16, l = 127 / Math.sqrt(1 + dx * dx + dy * dy);
    nm.data[p] = 128 + dx * l; nm.data[p + 1] = 128 + dy * l; nm.data[p + 2] = 128 + l; nm.data[p + 3] = 255;
  }
  g.putImageData(im, 0, 0); b.putImageData(nm, 0, 0);
  const map = texture(g), normalMap = texture(b, false, RGFormat); map.wrapS = normalMap.wrapS = ClampToEdgeWrapping;
  return new MeshStandardMaterial({ map, normalMap, roughness: 1 });
}
// v along the rib, 1.5 m a repeat; u across it
export function ribBand(painted = false) {
  const W = 128, H = 512, g = canvas(W, H), n = noise2(9041, 32);
  g.fillStyle = painted ? 'rgb(232,218,186)' : 'rgb(248,242,228)'; g.fillRect(0, 0, W, H);
  const line = (x, w, c) => { g.fillStyle = c; g.fillRect(x, 0, w, H); };
  if (painted) {
    line(0, 9, 'rgb(150,96,86)'); line(W - 9, 9, 'rgb(150,96,86)'); line(11, 3, 'rgb(196,152,84)'); line(W - 14, 3, 'rgb(196,152,84)');
    const lobe = (y, rx, ry, c) => { g.fillStyle = c; g.strokeStyle = 'rgb(168,120,60)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, q = 1 + .09 * Math.abs(Math.sin(a * 5)); g.lineTo(64 + rx * q * Math.cos(a), y + ry * q * Math.sin(a) * (1 + .35 * Math.pow(Math.abs(Math.sin(a)), 8))); } g.closePath(); g.fill(); g.stroke(); };
    g.strokeStyle = 'rgb(168,120,60)'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, H); g.stroke();
    lobe(90, 32, 56, 'rgb(186,184,198)'); lobe(206, 26, 22, 'rgb(206,160,150)'); lobe(290, 30, 26, 'rgb(150,146,140)'); lobe(374, 26, 22, 'rgb(206,160,150)'); lobe(452, 24, 20, 'rgb(150,146,140)');
  } else for (const x of [8, W - 11]) line(x, 3, 'rgb(214,196,160)');
  const im = g.getImageData(0, 0, W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 4, w = painted ? Math.max(0, Math.min(1, (n(x / 16, y / 16) - .62) * 8)) : 0, l = .94 + .1 * n(x / 8, y / 16); for (let c = 0; c < 3; c++) im.data[p + c] = (im.data[p + c] * (1 - w) + [240, 232, 214][c] * w) * l; }
  g.putImageData(im, 0, 0);
  return new MeshStandardMaterial({ map: texture(g), roughness: 1 });
}
export function build() { return vaultField(true); }
