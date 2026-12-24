// The panels of the narrow column beside the minaret on the front, drawn after dh-front-low and dh-lattice-low, where every piece can be counted:
//  sunLattice   the low blind arch: ochre kites between pale turquoise bars that run from twelve-rayed navy eyes, 0.41 m apart in rows of 0.31 m
//  rustLattice  the tall blind arch: rust-brown bars on cream, white rosettes with turquoise petals and an ochre heart every 0.245 m
//  quatrefoil   the square between them: four round turquoise leaves set crosswise with a rust rim, a rust disc of small flowers, corners in navy and white
import { shared } from './context.js';
import { tilePainter, tileMaterial } from '../../lib/shrine/tiles.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/column-tiles', name: { fa: 'کاشی‌های ستون کنار مناره', en: 'Tile panels of the column beside the minaret' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.96, d: 0, h: 2.7 },
  sources: ['reference photos dh-front-low, dh-lattice-low, mh-04 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-porch-pass-16'], budget: { tris: 0, textures: 1 },
};
const T = Math.PI * 2, scale = (P) => P.X(1) - P.X(0);
const clip = (P, r, f) => { const { g } = P; g.save(); g.beginPath(); g.rect(P.X(r.x0), P.Y(r.y1), P.X(r.x1) - P.X(r.x0), P.Y(r.y0) - P.Y(r.y1)); g.clip(); f(g, scale(P)); g.restore(); };
const net = (r, a, dy, f) => { const cx = (r.x0 + r.x1) / 2, m = Math.ceil((r.y1 - r.y0) / dy) + 1; for (let j = -1; j <= m; j++) for (let i = -4; i <= 4; i++) f(cx + (i + (((j % 2) + 2) % 2) / 2) * a, r.y0 + (j + 0.5) * dy); };
const star = (g, P, x, y, r, q, n, col, a = 0) => { g.beginPath(); for (let i = 0; i < 2 * n; i++) { const t = a + i / n * Math.PI, z = i % 2 ? r * q : r; g.lineTo(P.X(x + Math.sin(t) * z), P.Y(y + Math.cos(t) * z)); } g.closePath(); g.fillStyle = col; g.fill(); };
const chord = (g, P, x, y, R, n, k) => { for (let i = 0; i < n; i++) { const a = i / n * T, b = (i + k) / n * T; g.beginPath(); g.moveTo(P.X(x + Math.sin(a) * R), P.Y(y + Math.cos(a) * R)); g.lineTo(P.X(x + Math.sin(b) * R), P.Y(y + Math.cos(b) * R)); g.stroke(); } };
export function sunLattice(P, r) {
  const a = 0.41, dy = 0.31; P.fill(r, '#c2a259'); clip(P, r, (g, u) => {
    for (const [w, col] of [[0.03, '#e2e0cc'], [0.021, '#5fa3ae']]) { g.strokeStyle = col; g.lineWidth = Math.max(0.8, w * u); net(r, a, dy, (x, y) => { chord(g, P, x, y, 0.232, 12, 5); }); }
    net(r, a, dy, (x, y) => { star(g, P, x, y, 0.062, 0.8, 12, '#dfe2d6'); star(g, P, x, y, 0.05, 0.7, 12, '#8cbcc4'); star(g, P, x, y, 0.034, 0.75, 12, '#1d1f3a'); }); });
}
export function rustLattice(P, r) {
  const a = 0.245, dy = a * 0.866; P.fill(r, '#d6c39c'); clip(P, r, (g, u) => {
    for (const [w, col] of [[0.02, '#ece2c8'], [0.0125, '#7c4632']]) { g.strokeStyle = col; g.lineWidth = Math.max(0.8, w * u); net(r, a, dy, (x, y) => chord(g, P, x, y, 0.142, 12, 5)); }
    net(r, a, dy, (x, y) => { star(g, P, x, y, 0.074, 0.93, 10, '#7c4632'); star(g, P, x, y, 0.068, 0.93, 10, '#eceade'); for (let i = 0; i < 10; i++) { const t = (i + 0.5) / 10 * T; g.fillStyle = '#6fb4c0'; g.beginPath(); g.ellipse(P.X(x + Math.sin(t) * 0.046), P.Y(y + Math.cos(t) * 0.046), 0.011 * u, 0.0165 * u, t, 0, 7); g.fill(); } star(g, P, x, y, 0.026, 0.8, 10, '#e9e2cc'); star(g, P, x, y, 0.014, 0.8, 8, '#b07a38'); }); });
}
export function quatrefoil(P, x0, x1, y0, y1) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = (x1 - x0) / 2, r = P.rect(x0, y0, x1, y1); P.fill(r, '#dfe2d6'); clip(P, r, (g, u) => {
    const X = P.X, Y = P.Y, B = (d, col) => { g.fillStyle = col; g.fillRect(X(x0 + d), Y(y1 - d), (2 * w - 2 * d) * u, (y1 - y0 - 2 * d) * u); }; B(0.02, '#3a8ea6'); for (let i = 0; i < 15; i++) for (const [x, y] of [[x0 + (i + 0.5) / 15 * 2 * w, y0 + 0.045], [x0 + (i + 0.5) / 15 * 2 * w, y1 - 0.045], [x0 + 0.045, y0 + (i + 0.5) / 15 * (y1 - y0)], [x1 - 0.045, y0 + (i + 0.5) / 15 * (y1 - y0)]]) star(g, P, x, y, 0.015, 0.45, 4, i % 2 ? '#e8e6d8' : '#2c3f7c'); B(0.075, '#e6e2d0'); B(0.09, '#c7b48c');
    // the field: fine cream stems on buff, navy half flowers in the four corners and the middles of the sides
    g.strokeStyle = '#efe9d6'; g.lineWidth = Math.max(0.7, 0.007 * u); for (let i = 0; i < 40; i++) { const t = i / 40 * T, q = 0.2 + (i * 7 % 11) / 11 * 0.2; g.beginPath(); g.arc(X(cx + Math.sin(t) * q), Y(cy + Math.cos(t) * q), 0.03 * u, i, i + 4); g.stroke(); }
    for (let i = 0; i < 4; i++) { const t = i / 4 * T, m = w - 0.1; for (const [k, c] of [[0.115, '#e8e6d8'], [0.1, '#2c3f7c'], [0.055, '#b07a38']]) { g.fillStyle = c; g.beginPath(); g.arc(X(cx + Math.sin(t) * m), Y(cy + Math.cos(t) * m), k * u, 0, 7); g.fill(); } }
    for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4 * T; g.save(); g.translate(X(cx + Math.sin(t) * w * 0.63), Y(cy + Math.cos(t) * w * 0.63)); g.rotate(t); for (const [k, c] of [[1, '#7a4636'], [0.93, '#ece8da'], [0.84, '#4f9fb4'], [0.5, '#8cc4cc']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0.2 * k * u); g.bezierCurveTo(0.2 * k * u, 0.12 * k * u, 0.21 * k * u, -0.1 * k * u, 0.09 * k * u, -0.15 * k * u); g.quadraticCurveTo(0.03 * k * u, -0.17 * k * u, 0, -0.2 * k * u); g.quadraticCurveTo(-0.03 * k * u, -0.17 * k * u, -0.09 * k * u, -0.15 * k * u); g.bezierCurveTo(-0.21 * k * u, -0.1 * k * u, -0.2 * k * u, 0.12 * k * u, 0, 0.2 * k * u); g.fill(); } g.strokeStyle = '#e8f0ea'; g.lineWidth = Math.max(0.7, 0.008 * u); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 0.075 * u, 0.0, 0.04 * u, 0, 4.6); g.stroke(); } g.fillStyle = '#7a4636'; g.beginPath(); g.arc(0, -0.02 * u, 0.02 * u, 0, 7); g.fill(); g.restore(); }
    for (const [k, c] of [[0.135, '#ece8da'], [0.122, '#8a4c38']]) star(g, P, cx, cy, k, 0.94, 12, c); for (let i = 0; i < 8; i++) { const t = i / 8 * T; star(g, P, cx + Math.sin(t) * 0.078, cy + Math.cos(t) * 0.078, 0.026, 0.5, 5, i % 2 ? '#e3cfa6' : '#8cc4cc'); } star(g, P, cx, cy, 0.045, 0.6, 8, '#ece8da'); star(g, P, cx, cy, 0.022, 0.7, 6, '#2c3f7c'); });
}
export function build(ctx) { const C = shared(ctx), P = tilePainter({ W: 512, H: 1400, w: 1, h: 2.73, seed: 3 }); rustLattice(P, P.rect(0, 1.6, 1, 2.73)); quatrefoil(P, 0, 1, 0.8, 1.6); sunLattice(P, P.rect(0, 0, 1, 0.8)); return tileMaterial(C.S, P.texture(), null); }
