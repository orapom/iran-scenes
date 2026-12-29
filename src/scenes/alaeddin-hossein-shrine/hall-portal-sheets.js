// The painted tile on the back wall of the tall entrance of the halls, after irantarh-3 (straight on) and irantarh-4: from the door's shoulder up a turquoise field of flowers, a narrow navy border, the green band
// (its words: letters/portal33.draw), the panel with a navy field on grey and a green heart (its words: letters/portal-basmala.draw), and the first row of navy fields under the vault. No letters are painted here.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { disc, khatai, lotus, ring } from './khatai.js';
import { FIELD, HEART, KNOTS } from './hall-portal-heart.js';
import { tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-portal-sheets', name: { fa: 'کاشی دیوار درگاه بلند شبستان‌ها', en: 'Tile of the tall entrance of the halls' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.72, d: 0, h: 5.82 }, sources: ['reference photos irantarh-3, irantarh-4 (SOURCES.md)'], budget: { tris: 0, textures: 1 },
};
// metres over the ground: the sheet, the band's middle, the heart's middle
// FOOT: where the measured vault begins. On the photos the navy fields under it are 0.46 to 0.69 m high and begin right over the panel (6.42 m); our wall is still 1.6 m too tall (NOTES.md, P29-104), so they are drawn taller here
export const PW = 2.72, FOOT = 8.12, PY = [3.0, FOOT + 0.7], BAND_Y = 5.05, HEART_Y = 6.07;
export const TOPS = [[PW / 2, 0.46], [0.955, 0.69], [0.665, 0.46], [0.55, 0.69], [-0.55, 0.69], [-0.665, 0.46], [-0.955, 0.69], [-PW / 2, 0.46]].map(([x, h]) => [x, FOOT + h]);
const NAVY = '#2b3a78', TEAL = '#2f7f90', GREEN = '#31503f', SAND = '#a59e92', CREAM = '#e3ddcc', OCHRE = '#b98a4a', RED = '#7a3b2c';
export function portalSheet(k = 1) {
  const H = PY[1] - PY[0], P = tilePainter({ W: Math.round(890 * k), H: Math.round(890 * k * H / PW), w: PW, h: H, seed: 23 }), { g } = P, y = (Y) => Y - PY[0], R = (a, b, c, d) => P.rect(a, y(b), c, y(d)), u = P.X(1), cx = PW / 2;
  const path = (L, ox, oy) => { g.beginPath(); L.forEach(([a, b], i) => (i ? g.lineTo(P.X(ox + a), P.Y(oy + b)) : g.moveTo(P.X(ox + a), P.Y(oy + b)))); g.closePath(); };
  const border = (r, ground, wave, n) => { P.fill(r, ground); const hor = r.x1 - r.x0 > r.y1 - r.y0, L = hor ? r.x1 - r.x0 : r.y1 - r.y0, t = hor ? r.y1 - r.y0 : r.x1 - r.x0, m = Math.max(2, Math.round(L / (t * 1.9))); g.strokeStyle = wave; g.lineWidth = Math.max(1, t * 0.09 * u); g.beginPath(); for (let i = 0; i <= m * 12; i++) { const a = i / 12 / m * L, b = t / 2 + Math.sin(i / 12 * Math.PI) * t * 0.27, X = hor ? r.x0 + a : r.x0 + b, Y = hor ? r.y0 + b : r.y0 + a; g.lineTo(P.X(X), P.Y(Y)); } g.stroke(); for (let i = 0; i < m; i++) { const a = (i + 0.5) / m * L; ring(P, hor ? r.x0 + a : r.x0 + t / 2, hor ? r.y0 + t / 2 : r.y0 + a, 0, t * 0.27, 6, i % 2 ? CREAM : n, '#1c2f4e', { w: 0.003 }); } };
  // over the door
  khatai(P, R(0, 3.0, PW, 4.55), { ground: TEAL, stem: '#cfd8c8', stem2: '#8fbcb4', leaves: ['#26406f', '#9fc6b4'], flowers: [[CREAM, NAVY, OCHRE], ['#d8c9a0', RED, CREAM], [NAVY, CREAM, OCHRE]], line: '#1c3550', rad: [0.05, 0.17], f: 0.03, w: 0.009, gap: 0.12, seed: 11, sym: 'x' });
  P.fill(R(0, 4.55, PW, 4.66), CREAM); border(R(0, 4.562, PW, 4.648), '#262a5e', '#d9cdb2', RED); P.fill(R(0, 4.66, PW, 4.77), TEAL);
  P.fill(R(0, 4.77, PW, 5.33), GREEN); P.fill(R(0, 5.33, PW, 5.38), TEAL);
  // the panel: a border on turquoise, a sand ground with brown corner flowers, the navy field, the green heart
  const p0 = 5.38, p1 = 6.76, b = 0.12; border(R(0, p0, PW, p0 + b), TEAL, CREAM, RED); border(R(0, p1 - b, PW, p1), TEAL, CREAM, RED); border(R(0, p0, b, p1), TEAL, CREAM, RED); border(R(PW - b, p0, PW, p1), TEAL, CREAM, RED);
  P.fill(R(b, p0 + b, PW - b, p1 - b), CREAM); khatai(P, R(b + 0.012, p0 + b + 0.012, PW - b - 0.012, p1 - b - 0.012), { ground: SAND, stem: '#4a4658', stem2: '#6d3a34', leaves: ['#3f5f7c', '#6d3a34', '#4f7a68'], flowers: [[CREAM, '#8a5a78', OCHRE], ['#4c6ca0', CREAM, OCHRE]], line: '#4a4658', rad: [0.04, 0.12], f: 0.022, w: 0.007, gap: 0.1, seed: 5, sym: 'xy' });
  for (const s of [-1, 1]) for (const t of [-1, 1]) lotus(g, P.X(cx + s * 1.1), P.Y(y(HEART_Y) + t * 0.44), 0.085 * u, Math.atan2(s, t) + Math.PI, ['#7f4a2c', '#c79a5a', RED], CREAM);
  const oy = y(HEART_Y); khatai(P, R(cx - 1.04, HEART_Y - 0.57, cx + 1.04, HEART_Y + 0.57), { pts: FIELD.map(([a, c]) => [cx + a, oy + c]), ground: NAVY, stem: '#c8c98a', stem2: '#5f86c4', leaves: ['#4f78bf', '#7d9a5a'], flowers: [[CREAM, '#a04a44', '#5c7a4a'], ['#e8ddd8', '#5c7a4a', RED]], line: '#2a2a50', rad: [0.06, 0.16], f: 0.03, w: 0.0085, gap: 0.12, seed: 9, sym: 'xy', keep: (a, c, q) => Math.hypot((a - cx) / 0.4, (c - oy) / 0.34) > 1 + q * 1.6 });
  g.lineJoin = 'round'; path(FIELD, cx, oy); g.strokeStyle = '#b9b48a'; g.lineWidth = 0.012 * u; g.stroke();
  path(HEART, cx, oy); g.fillStyle = GREEN; g.fill(); g.strokeStyle = '#7d3a4a'; g.lineWidth = 0.022 * u; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = 0.0095 * u; g.stroke();
  for (const [a, c] of KNOTS) for (const s of [-1, 1]) for (const t of [-1, 1]) for (const [d, e] of [[0.011, 0.011], [-0.011, 0.011], [0.011, -0.011], [-0.011, -0.011]]) disc(P, cx + s * a + d, oy + t * c + e, 0.009, '#6f8f9c', CREAM, { w: 0.005 });
  // the three navy fields under the vault (52451256711): the outer ones with a gable and a golden palmette, the middle one with its upper corners cut, white scrolls and a turquoise palmette; turquoise posts, a cream and a rust line round each
  P.fill(R(0, 6.76, PW, PY[1]), '#2a8088'); const y0 = 6.84, yp = FOOT + 0.46, yg = FOOT + 0.69, F1 = [[0.05, y0], [0.65, y0], [0.65, yp - 0.03], [0.405, yg - 0.06], [0.05, yp - 0.03]], F2 = [[0.74, y0], [1.36, y0], [1.98, y0], [1.98, yp - 0.02], [1.88, yg - 0.05], [0.84, yg - 0.05], [0.74, yp - 0.02]], NIGHT = '#17246e';
  const pts = (L) => L.map(([a, b]) => [a, y(b)]), rim = (L, c, w) => { g.beginPath(); L.forEach(([a, b]) => g.lineTo(P.X(a), P.Y(y(b)))); g.closePath(); g.strokeStyle = c; g.lineWidth = w * u; g.stroke(); };
  for (const [L, s, wide] of [[F1, 3], [F1.map(([a, b]) => [PW - a, b]), 3], [F2, 7, true]]) { const xs = L.map((p) => p[0]), a = Math.min(...xs), c = Math.max(...xs), m = (a + c) / 2, h0 = (y0 + yg) / 2;
    khatai(P, R(a, y0, c, yg), { pts: pts(L), ground: NIGHT, stem: wide ? '#e6e4d6' : '#3c8fa8', stem2: '#3c8fa8', leaves: wide ? ['#e6e4d6', '#3f6a4a'] : ['#3c8fa8', '#c98a3e'], flowers: [[CREAM, '#7a2f3a', OCHRE], ['#e6e4d6', '#5f86c4', OCHRE]], line: '#141c4c', rad: wide ? [0.08, 0.24] : [0.05, 0.13], f: 0.034, w: wide ? 0.012 : 0.008, gap: 0.13, seed: s, sym: 'x' });
    for (const [q, r, col] of [[0, 1, wide ? ['#2f93a8', '#9ad0d4', CREAM] : ['#d9b98a', RED, CREAM]], [Math.PI, 0.8, wide ? ['#2f93a8', '#d9b98a', CREAM] : ['#d9b98a', '#5f86c4', CREAM]]]) lotus(g, P.X(m), P.Y(y(h0 + (q ? -0.09 : 0.09))), (wide ? 0.26 : 0.2) * r * u, q, col, RED); rim(L, RED, 0.034); rim(L, CREAM, 0.02); }
  const t = tex(P.cv, false); return t;
}
