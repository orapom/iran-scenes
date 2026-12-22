// The door curtain's embroidery, every field where the photo kiswa-02 has it and with the words read there (writing/
// texts.mjs, CURTAIN). Read from the right: the Fatiha runs down the right column, across the row by the lock and up the
// left column; from the top come 2:144, 3:133, the Light (four times), the Throne verse in four fields (its last line is ornament: notes/kiswa.md), 48:27
// in silver, the roundels 112 and 48:29, two professions, sura 106. The two fields at the foot name people: ornament.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { write, writeRing } from './writing/ink.js';
import { running, broad, cornerScroll, pair, lampPath, lobedPath } from './scrolls.js';
import { vine } from './ornament.js';
import { GOLD, SILVER, BLACK } from './belt-tex.js';

export const CLOTH = { w: 3.3, h: 6.34, apex: 3.217, left: 0.55, right: 0.54 };   // metres; the slit's top under the curtain's, and its half widths at the foot
// positions below are in the photo's own grid: 1541 wide, 2836 high
export function sitara(W = 1280) {
  const H = Math.round(W * CLOTH.h / CLOTH.w), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const k = W / 1541, ky = H / 2836, X = (x) => (x - 24) * k, Y = (y) => (y - 26) * ky; g.fillStyle = BLACK; g.fillRect(0, 0, W, H); g.lineJoin = 'round';
  const line = (pts, col = SILVER, lw = 5) => { g.strokeStyle = col; g.lineWidth = lw * k; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); };
  const box = (a, b, x, y, lw) => line([[a, b], [x, b], [x, y], [a, y], [a, b], [x, b]], SILVER, lw);
  const pill = (a, b, x, y, lw = 6) => { g.fillStyle = BLACK; g.strokeStyle = SILVER; g.lineWidth = lw * k; g.beginPath(); g.roundRect(X(a), Y(b), (x - a) * k, (y - b) * ky, Math.min(x - a, y - b) / 2 * k); g.fill(); g.stroke(); };
  const text = (n, a, b, x, y, ink = GOLD, bold) => write(g, 'c-' + n, X(a), Y(b), (x - a) * k, (y - b) * ky, ink, bold);
  const round = (n, cx, cy, r = 73) => { g.fillStyle = BLACK; g.strokeStyle = SILVER; g.lineWidth = 6 * k; g.beginPath(); g.arc(X(cx), Y(cy), r * k, 0, 7); g.fill(); g.stroke(); text(n, cx - r * 0.72, cy - r * 0.78, cx + r * 0.72, cy + r * 0.7); };
  const knot = (cx, cy, w, h, up) => pair(g, X(cx - w / 2), Y(cy - h / 2), w * k, h * ky, GOLD, up);
  const sl = (y) => 800 - Math.max(0, y - 1465) * 0.184, sr = (y) => 800 + Math.max(0, y - 1465) * 0.1808;       // the slit's edges
  const corners = (a, b, x, y, s) => { for (const [p, dx] of [[a, 1], [x, -1]]) for (const [q, dy] of [[b, 1], [y, -1]]) cornerScroll(g, X(p), Y(q), s * k, dx, dy, GOLD); };

  // the border: a running vine between two silver lines, along the top and down both sides
  running(g, X(92), Y(36), 1412 * k, 48 * ky, GOLD); running(g, X(33), Y(40), 2815 * ky, 50 * k, GOLD, { up: true }); running(g, X(1510), Y(40), 2815 * ky, 50 * k, GOLD, { up: true });
  line([[28, 2862], [28, 30], [1561, 30], [1561, 2862]], SILVER, 8); line([[90, 2862], [90, 90], [1505, 90], [1505, 2862]], SILVER, 6);

  // the side columns. Right: the words run down, tops toward the middle; left: they run up
  const side = (x0, x1, list, names, down) => { const cx = (x0 + x1) / 2;
    list.forEach(([a, b], i) => { pill(x0, a, x1, b); g.save(); g.translate(X(cx), Y((a + b) / 2)); g.rotate(down ? -Math.PI / 2 : Math.PI / 2); const L = (b - a) * ky * 0.9, D = (x1 - x0) * k * 0.84; write(g, 'c-' + names[i], -L / 2, -D / 2, L, D, GOLD); g.restore(); });
    for (const y of [172, 935, 1490, 2465]) round('rabbi', cx, y); for (const y of [276, 833, 1034, 1390, 1589, 1988, 2362]) knot(cx, y, 120, 46, true); };
  side(1354, 1502, [[312, 805], [1062, 1364], [1617, 1960], [2018, 2335]], ['f1', 'f2', 'f3', 'f4'], true);
  side(92, 240, [[305, 805], [1062, 1364], [1617, 1960], [2018, 2335]], ['f10', 'f9', 'f8', 'f7'], false);

  // the first row
  pill(300, 97, 674, 240); pill(920, 97, 1312, 240); text('fala', 330, 108, 646, 230); text('qad', 950, 108, 1284, 230); round('hasbi', 797, 168); for (const x of [270, 698, 896, 1332]) knot(x, 168, 44, 128);
  // 3:133
  box(243, 246, 1348, 464); lobedPath(g, X(256), Y(253), 1079 * k, 204 * ky, 90 * k); g.strokeStyle = SILVER; g.lineWidth = 5 * k; g.stroke(); corners(250, 252, 1341, 458, 78); lobedPath(g, X(262), Y(258), 1067 * k, 194 * ky, 88 * k); g.fillStyle = BLACK; g.fill(); text('sariu', 318, 262, 1276, 450);
  // the four lamps
  box(243, 464, 1350, 860); broad(g, X(250), Y(472), 1094 * k, 380 * ky, GOLD, 4);
  for (let i = 0; i < 4; i++) { const cx = 1200 - i * 267; lampPath(g, X(cx), Y(647), 226 * k, 300 * ky); g.fillStyle = BLACK; g.fill(); g.strokeStyle = SILVER; g.lineWidth = 6 * k; g.stroke(); text('nur', cx - 98, 534, cx + 98, 762, SILVER, 44); }
  // the Throne verse, first half
  pill(302, 868, 684, 1006); pill(920, 868, 1312, 1006); text('k1', 944, 876, 1290, 936, GOLD, 30); text('k2', 944, 942, 1290, 1000, GOLD, 30); text('k3', 326, 876, 660, 936, GOLD, 30); text('k4', 326, 942, 660, 1000, GOLD, 30); round('hasbi', 800, 937); for (const x of [272, 706, 898, 1334]) knot(x, 937, 42, 126);
  // the great silver field
  box(247, 1013, 1356, 1411); corners(256, 1022, 1347, 1402, 118); lobedPath(g, X(254), Y(1016), 1095 * k, 392 * ky, 150 * k); g.fillStyle = BLACK; g.fill(); g.strokeStyle = SILVER; g.lineWidth = 6 * k; g.stroke(); text('ruya', 316, 1034, 1288, 1392, SILVER, 40);
  // its second half, on both sides of the slit's head
  pill(296, 1418, 748, 1560); pill(862, 1418, 1314, 1560); text('k5', 886, 1426, 1290, 1487, GOLD, 30); text('k6', 886, 1493, 1290, 1553, GOLD, 30); text('k7', 322, 1426, 724, 1487, GOLD, 30); running(g, X(340), Y(1502), 366 * k, 44 * ky, GOLD); for (const x of [270, 1336]) knot(x, 1489, 40, 126); knot(772, 1478, 34, 100); knot(832, 1478, 34, 100);
  // the slit: silver along its edges
  line([[545, 2862], [sl(2850), 2850], [800, 1465], [sr(2850), 2850]], SILVER, 8); line([[247, 1566], [781, 1566]], SILVER, 5); line([[820, 1566], [1356, 1566]], SILVER, 5);
  // the roundels, and the vine beside the slit
  for (const [a, b, n] of [[247, 658, 'ring2'], [945, 1356, 'square']]) { box(a, 1566, b, 2004); corners(a + 16, 1584, b - 16, 1986, 165); const cx = (a + b) / 2; for (const y of [1595, 1975]) line([[a + 170, y], [b - 170, y]], GOLD, 7); for (const x of [a + 28, b - 28]) line([[x, 1735], [x, 1835]], GOLD, 7);
    g.fillStyle = BLACK; g.beginPath(); g.arc(X(cx), Y(1785), 164 * k, 0, 7); g.fill(); writeRing(g, n === 'square' ? 'square-ring' : 'c-ring2', X(cx), Y(1785), 84 * k, 170 * k, SILVER); write(g, 'square-heart', X(cx - 68), Y(1722), 136 * k, 126 * ky, GOLD, 40); }
  for (const s of [0, 1]) { g.save(); g.beginPath(); const e = s ? sr : sl, o = s ? 940 : 664, q = s ? 1 : -1; g.moveTo(X(o), Y(1572)); g.lineTo(X(e(1572) + q * 9), Y(1572)); g.lineTo(X(e(2004) + q * 9), Y(2004)); g.lineTo(X(o), Y(2004)); g.closePath(); g.clip(); g.transform(1, 0, q * 0.09 * k / ky, 1, -q * 0.09 * k / ky * Y(1572), 0); running(g, X(s ? 838 : 672), Y(1576), 425 * ky, (s ? 96 : 96) * k, GOLD, { up: true, wave: 1.1, lw: 0.05 }); g.restore(); }
  line([[90, 2010], [sl(2010), 2010]]); line([[1505, 2010], [sr(2010), 2010]]);
  // three fields a side, shorter toward the foot as the slit widens
  const three = [['malik', 'amin'], ['q1', 'q2'], ['q3', 'q4']];
  three.forEach((n, i) => { const y0 = 2019 + i * 123, y1 = y0 + 116; for (const s of [0, 1]) { const a = s ? sr(y1) + 26 : 262, b = s ? 1336 : sl(y1) - 26; g.strokeStyle = SILVER; g.lineWidth = 5 * k; g.fillStyle = BLACK; lobedPath(g, X(a), Y(y0), (b - a) * k, (y1 - y0) * ky, 34 * k); g.fill(); g.stroke(); text(n[s ? 0 : 1], a + 24, y0 + 6, b - 24, y1 - 6, GOLD, 32); } });
  box(247, 2010, 247, 2384); line([[1350, 2010], [1350, 2384], [sr(2384), 2384]]); line([[247, 2384], [sl(2384), 2384]]);
  // by the lock
  pill(272, 2392, 572, 2540); text('f6', 304, 2404, 542, 2528); pill(1026, 2392, 1318, 2540); text('f5', 1056, 2404, 1290, 2528); knot(256, 2466, 34, 126); knot(1336, 2466, 34, 126); knot(591, 2466, 26, 110); knot(1008, 2466, 26, 110);
  line([[90, 2550], [sl(2550), 2550]]); line([[1505, 2550], [sr(2550), 2550]]);
  // the foot: a broad vine round the two dedication fields (ornament, not writing)
  for (const s of [0, 1]) { const a = s ? sr(2850) + 12 : 98, b = s ? 1497 : sl(2850) - 12, p = s ? 1082 : 158, q = s ? 1436 : 508; running(g, X(a), Y(2562), (b - a) * k, 92 * ky, GOLD, { wave: 1.25, lw: 0.06 });
    running(g, X(s ? 1440 : 100), Y(2660), 190 * ky, 52 * k, GOLD, { up: true, wave: 1.5 }); running(g, X(s ? 1034 : 510), Y(2660), 190 * ky, s ? 44 * k : 32 * k, GOLD, { up: true, wave: 1.7 });
    g.fillStyle = BLACK; g.strokeStyle = SILVER; g.lineWidth = 6 * k; g.beginPath(); g.roundRect(X(p), Y(2668), (q - p) * k, 170 * ky, 26 * k); g.fill(); g.stroke(); g.fillStyle = g.strokeStyle = SILVER; vine(g, X(p + 16), Y(2680), (q - p - 32) * k, 146 * ky, { seed: 68 + s, rows: 2, lw: 0.09 }); }
  line([[24, 2856], [545, 2856]], SILVER, 7); line([[1050, 2856], [1565, 2856]], SILVER, 7);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t;
}
