// Stuffs of the mirror bedroom and of the small room before it: the bed's blue-green damask with cream bouquets and ribbons (green-palace-053, 065, 167), the carpet with its great lobed
// medallion on a plain cream field (031, 047), and the small room's dark paisley paper (200, 219). All drawn in code.
import { whole } from '../../slices.js';
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, MirroredRepeatWrapping, LinearMipmapLinearFilter, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three';
import { rng } from '../../../../tex.js';
import { mk } from '../../white-palace/rooms/light.js';

export const meta = {
  id: 'saadabad-palace/green-palace-bedroom-stuffs', name: { fa: 'پارچه، قالی و کاغذدیواری خوابگاه کاخ سبز', en: 'Green Palace: damask, carpet and wallpaper of the bedroom' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/green-palace (031, 047, 053, 065, 167, 200, 219)'],
};
export const RUG = { a: 3.42, b: 3.12 };   // half its length (along the bed) and half its width
const T = {}, tex = (c, w) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = w; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; return t; };
export function* damaskSteps() {
  if (T.d) return T.d; const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = '#56645d'; x.fillRect(0, 0, S, S); x.lineCap = 'round'; yield;
  const two = (fn) => { for (const [ox, oy] of [[0, 0], [S / 2, 0], [S / 4, S / 2], [-S / 4, S / 2]]) for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) { x.save(); x.translate(ox + a, oy + b); fn(); x.restore(); } };
  const C = ['#c9c7a8', '#a5ad99', '#dcd9bd'], flower = (a, b, R) => { x.fillStyle = C[1]; for (let i = 0; i < 7; i++) { const t = (i / 7) * 6.283; x.beginPath(); x.ellipse(a + Math.cos(t) * R * 0.62, b + Math.sin(t) * R * 0.62, R * 0.42, R * 0.28, t, 0, 7); x.fill(); } x.fillStyle = C[2]; x.beginPath(); x.arc(a, b, R * 0.42, 0, 7); x.fill(); x.fillStyle = '#7d8f86'; x.beginPath(); x.arc(a, b, R * 0.16, 0, 7); x.fill(); };
  const leaf = (a, b, L, t) => { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = C[0]; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -L * 0.3, L, 0); x.quadraticCurveTo(L * 0.5, L * 0.22, 0, 0); x.fill(); x.restore(); };
  two(() => { for (const s of [-1, 1]) { x.strokeStyle = C[0]; x.lineWidth = 7; x.beginPath(); x.moveTo(128, 236); x.bezierCurveTo(128 + s * 40, 220, 128 + s * 120, 236, 128 + s * 116, 170); x.bezierCurveTo(128 + s * 112, 120, 128 + s * 62, 130, 128 + s * 78, 92); x.stroke(); x.strokeStyle = '#6f877e'; x.lineWidth = 2; x.stroke(); x.strokeStyle = C[0]; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 236); x.bezierCurveTo(128 + s * 60, 262, 128 + s * 86, 214, 128 + s * 50, 206); x.stroke(); for (let i = 0; i < 6; i++) leaf(128 + s * (24 + i * 13), 168 - i * 10, 34, s > 0 ? -0.5 - i * 0.12 : Math.PI + 0.5 + i * 0.12); for (let i = 0; i < 4; i++) leaf(128 + s * 10, 190 + i * 8, 40, s > 0 ? 0.5 + i * 0.2 : Math.PI - 0.5 - i * 0.2); } });
  yield; two(() => { flower(128, 96, 27); flower(94, 124, 22); flower(162, 124, 22); flower(128, 146, 25); flower(108, 70, 15); flower(148, 70, 15); flower(128, 48, 13); for (const s of [-1, 1]) flower(128 + s * 100, 206, 14); });
  yield; x.globalAlpha = 0.10; x.fillStyle = '#000'; for (let i = 0; i < S; i += 4) x.fillRect(0, i, S, 1); T.d = tex(c, RepeatWrapping); return T.d;
}
export function* paperSteps() {
  if (T.p) return T.p; const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(77), pick = (A) => A[Math.floor(r() * A.length)]; x.fillStyle = '#2a1d15'; x.fillRect(0, 0, S, S); x.lineCap = 'round'; yield;
  const wrap = (a, b, R, fn) => { for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (a + ox > -R && a + ox < S + R && b + oy > -R && b + oy < S + R) { x.save(); x.translate(a + ox, b + oy); fn(); x.restore(); } };
  const RED = ['#58241c', '#6c3023', '#471c18'], OL = ['#4b4428', '#5a5231', '#3a3720'], CR = ['#7f6c49', '#8d7a56'];
  for (let i = 0; i < 330; i++) { if (i % 10 === 0) yield; const a = r() * S, b = r() * S, t = r() * 6.28, R = 20 + r() * 24, c0 = pick(r() < 0.55 ? RED : OL), c1 = pick(CR), c2 = pick(OL), k = r(), n = 5 + Math.floor(r() * 3); wrap(a, b, 90, () => { x.rotate(t); if (k < 0.55) {   // a drop with a curled tip, ringed inside
    for (const [q, h] of [[1, c1], [0.84, c0], [0.52, c2], [0.3, c1]]) { x.fillStyle = h; x.beginPath(); x.moveTo(0, R * q * 0.9); x.bezierCurveTo(R * q * 1.1, R * q * 0.7, R * q * 0.7, -R * q * 0.7, -R * q * 0.35, -R * q * 1.05); x.bezierCurveTo(R * q * 0.05, -R * q * 0.35, -R * q * 1.0, -R * q * 0.1, 0, R * q * 0.9); x.fill(); } } else if (k < 0.8) { x.fillStyle = c1; for (let j = 0; j < n; j++) { x.rotate(6.283 / n); x.beginPath(); x.ellipse(R * 0.42, 0, R * 0.3, R * 0.17, 0, 0, 7); x.fill(); } x.fillStyle = c0; x.beginPath(); x.arc(0, 0, R * 0.26, 0, 7); x.fill(); } else { x.strokeStyle = c2; x.lineWidth = 4; x.beginPath(); for (let j = 0; j < 20; j++) { const q = R * (1 - j / 26); x.lineTo(Math.cos(j * 0.36) * q, Math.sin(j * 0.36) * q); } x.stroke(); } }); }
  T.p = tex(c, RepeatWrapping); return T.p;
}
// a quarter of the carpet: its middle at the lower left corner, mirrored both ways by the uvs
export function* bedRugSteps() {
  if (T.r) return T.r; const W = 1024, PX = W / RUG.a, H = Math.round(RUG.b * PX), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(33), pick = (A) => A[Math.floor(r() * A.length)]; x.lineCap = 'round';
  const NAVY = '#17171f', RED = '#4a171a', ROSE = '#74302f', SAND = '#927b58', BLUE = '#333a4a', OLIVE = '#4c4a34', cols = [ROSE, ROSE, SAND, BLUE, OLIVE, '#642024'];
  const flower = (a, b, R, c0, c1) => { x.fillStyle = c0; const n = 6, o = r() * 6; for (let i = 0; i < n; i++) { const t = o + (i / n) * 6.283; x.beginPath(); x.ellipse(a + Math.cos(t) * R * 0.6, b + Math.sin(t) * R * 0.6, R * 0.45, R * 0.28, t, 0, 7); x.fill(); } x.fillStyle = c1; x.beginPath(); x.arc(a, b, R * 0.36, 0, 7); x.fill(); };
  const stem = (a, b, R, t, d, h) => { x.strokeStyle = h; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 18; i++) { const q = i / 18, e = R * (1 - q * 0.75), f = t + d * q * 4.8; x.lineTo(a + Math.cos(f) * e, b + Math.sin(f) * e); } x.stroke(); };
  const fill = function* (x0, y0, x1, y1, s, vine) { for (let j = 0; y0 + j * s * 0.86 < y1 + s; j++) { yield; for (let i = 0; x0 + i * s < x1 + s; i++) { const a = x0 + (i + (j % 2) * 0.5) * s, b = y0 + j * s * 0.86; stem(a, b, s * 0.5, r() * 6.28, (i + j) % 2 ? 1 : -1, vine); for (let k = 0; k < 5; k++) { const t = r() * 6.28; flower(a + Math.cos(t) * s * 0.42, b + Math.sin(t) * s * 0.42, s * (0.08 + r() * 0.07), pick(cols), pick([SAND, NAVY, ROSE])); } flower(a, b, s * 0.22, pick([ROSE, SAND, '#742429']), NAVY); } } };
  // the lobed line: a step-edged diamond (n = 1) to a full oval (n = 2.4), scalloped; a the half axes in metres
  const line = (ax, az, n, k, d, e = 1) => Array.from({ length: 141 }, (_, i) => { const t = (i / 140) * 1.5708, c0 = Math.cos(t), s0 = Math.sin(t), q = 1 / (c0 ** n + s0 ** n) ** (1 / n), w = q * e * (1 - d + d * Math.abs(Math.sin(t * k)) ** 0.7 * 1.6); return [c0 * w * ax * PX, H - s0 * w * az * PX]; });
  const path = (P) => { x.beginPath(); x.moveTo(0, H); for (const p of P) x.lineTo(...p); x.lineTo(0, H); x.closePath(); };
  // the ground outside the field: red, thick with flowers; the plain field; the medallion
  x.fillStyle = RED; x.fillRect(0, 0, W, H); yield* fill(0, 0, W, H, 86, NAVY); yield;
  const F = line(2.62, 2.42, 2.9, 14, 0.055); path(F); x.fillStyle = '#a89e85'; x.fill(); x.save(); path(F); x.clip(); for (let i = 0; i < 1500; i++) { if (i % 300 === 0) yield; x.globalAlpha = 0.10; x.fillStyle = r() < 0.5 ? '#8d846c' : '#bdb298'; x.fillRect(r() * W, H - r() * H, 50 + r() * 90, 2.5); } x.globalAlpha = 1; x.restore();
  for (const [w, h] of [[13, NAVY], [6, SAND]]) { x.strokeStyle = h; x.lineWidth = w; x.beginPath(); F.forEach((p) => x.lineTo(...p)); x.stroke(); }
  yield; const M = line(1.66, 1.56, 1.12, 12, 0.07); x.save(); path(M); x.clip(); x.fillStyle = '#1d171c'; x.fillRect(0, 0, W, H); yield* fill(0, H - 1.7 * PX, 1.7 * PX, H, 58, '#742a2a'); for (const [e, h] of [[0.42, RED], [0.36, NAVY], [0.2, ROSE], [0.15, '#2a1a24']]) { path(line(1.66, 1.56, 1.05, 6, 0.06, e)); x.fillStyle = h; x.fill(); if (e === 0.36) { x.save(); x.clip(); yield* fill(0, H - 0.6 * PX, 0.6 * PX, H, 44, ROSE); x.restore(); } } x.restore();
  for (const [w, h] of [[12, '#7a2a2e'], [5, SAND]]) { x.strokeStyle = h; x.lineWidth = w; x.beginPath(); M.forEach((p) => x.lineTo(...p)); x.stroke(); }
  // the pendants at its four points
  yield; for (const [a, b, t] of [[1.79 * PX, H, 0], [0, H - 1.69 * PX, -1.5708]]) { x.save(); x.translate(a, b); x.rotate(t); x.fillStyle = RED; x.beginPath(); x.moveTo(-34, 0); x.quadraticCurveTo(6, -34, 44, 0); x.quadraticCurveTo(6, 34, -34, 0); x.fill(); x.strokeStyle = SAND; x.lineWidth = 3; x.stroke(); flower(4, 0, 15, SAND, NAVY); x.restore(); }
  // guard stripes and the border's band
  const L = (o, w, h) => { x.fillStyle = h; x.fillRect(W - o - w, 0, w, H - o); x.fillRect(0, o, W - o, w); }; L(0, 9, NAVY); L(9, 6, SAND); L(64, 5, SAND); L(69, 9, NAVY); for (let i = 0; i < 40; i++) { if (i % 10 === 0) yield; const p = 24 + i * 40; if (p < H - 30) flower(W - 39, H - p, 15, i % 2 ? SAND : ROSE, NAVY); if (p < W - 30) flower(p, 39, 15, i % 2 ? SAND : ROSE, NAVY); }
  T.r = tex(c, MirroredRepeatWrapping); return T.r;
}
export const layRug = (B, x, z, y = 0.014) => { const { a, b } = RUG; B.bedrug.paint(0xffffff).quad([x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], [[-1, 1], [1, 1], [1, -1], [-1, -1]]); };
export function* stuffSteps() { yield* damaskSteps(); yield* bedRugSteps(); }
export const stuffs = (e) => ({
  bluedamask: mk(e, 'vec3 t = texture2D(uT, p / 0.66).rgb; float s = smoothstep(0.35, 0.65, t.r); c *= t * (0.92 + 0.16 * n3); ks = 0.10 + 0.16 * s; gl = 12.0; wrap = 0.35;', { spec: true, tex: whole(damaskSteps()) }),
  bedrug: mk(e, 'c *= texture2D(uT, p).rgb * (0.84 + 0.30 * n3); wrap = 0.35;', { tex: whole(bedRugSteps()) }),
});
export const paper = (e) => mk(e, 'c *= texture2D(uT, p / 0.62).rgb * vec3(0.72, 0.64, 0.62) * (0.94 + 0.12 * n3); ks = 0.05; gl = 14.0; wrap = 0.2;', { spec: true, tex: whole(paperSteps()) });
export function build() { const g = new PlaneGeometry(RUG.a * 2, RUG.b * 2).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2 - 1, u.getY(i) * 2 - 1); return new Mesh(g, new MeshBasicMaterial({ map: whole(bedRugSteps()) })); }
