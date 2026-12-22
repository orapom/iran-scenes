// The hall's great Kashan carpet, 51 m2 (the museum's panel): an ivory ground covered in a dense net of blossoms, palmettes and arabesques in
// wine red, slate blue and olive, a broad wine-red border between narrow guards (white-palace-014, 058, 059, 092, 144). The pattern is
// drawn in code from looking (one quarter, mirrored both ways); 5.7 x 8.95 m from the solved photographs.
import { whole } from '../../../slices.js';
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three';
import { rng } from '../../../../../tex.js';

export const meta = {
  id: 'saadabad-palace/white-palace-hall-carpet', name: { fa: 'قالی کاشان سرسرای اول', en: 'White Palace: Kashan carpet of the entrance hall' },
  kind: 'prop', place: 'saadabad-palace', made: 'code', size: { w: 8.95, d: 5.7, h: 0.012 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (058, 059, 092, 144, 182)'], budget: { tris: 2 },
};
export const CARPET = { l: 8.95, w: 5.7 };
let T = null;
export function* carpetTextureSteps() {
  yield; if (T) return T; const Q = 768, W = Q, H = Math.round(Q * CARPET.l / CARPET.w), q = document.createElement('canvas'); yield; q.width = W; yield; q.height = H; const x = q.getContext('2d'), r = rng(51), PX = W / (CARPET.w / 2);   // one quarter, px per metre
  const wine = '#38161f', ivory = '#a2947a', slate = '#333744', olive = '#5f5a3a', rose = '#673a3a', gold = '#8f7647', cols = [wine, slate, rose, olive, gold], bd = 0.62 * PX, gd = 0.12 * PX;
  yield; x.fillStyle = ivory; yield; x.fillRect(0, 0, W, H);
  const flower = (a, b, R, c) => { const n = 6 + Math.floor(r() * 3), o = r() * 6; x.fillStyle = c[0]; for (let i = 0; i < n; i++) { const t = o + (i / n) * 6.283; x.beginPath(); x.ellipse(a + Math.cos(t) * R * 0.6, b + Math.sin(t) * R * 0.6, R * 0.44, R * 0.27, t, 0, 7); x.fill(); } x.fillStyle = c[1]; x.beginPath(); x.arc(a, b, R * 0.42, 0, 7); x.fill(); x.fillStyle = c[2]; x.beginPath(); x.arc(a, b, R * 0.2, 0, 7); x.fill(); };
  const palmette = (a, b, R, t, c) => { x.save(); x.translate(a, b); x.rotate(t); for (const [k, h] of [[1, c[0]], [0.74, c[1]], [0.46, c[2]]]) { x.fillStyle = h; x.beginPath(); for (let i = 0; i <= 14; i++) { const s = -1 + i / 7, e = R * k * (1 - 0.28 * s * s) * (i % 2 ? 0.84 : 1.08), v = s * 2.2; x.lineTo(Math.sin(v) * e * 0.8, -Math.cos(v) * e); } x.closePath(); x.fill(); } x.restore(); };
  const vine = (p, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(p[0], p[1]); x.bezierCurveTo(...p.slice(2)); x.stroke(); for (let i = 1; i < 9; i++) { const t = i / 9, m = 1 - t, X = m ** 3 * p[0] + 3 * m * m * t * p[2] + 3 * m * t * t * p[4] + t ** 3 * p[6], Y = m ** 3 * p[1] + 3 * m * m * t * p[3] + 3 * m * t * t * p[5] + t ** 3 * p[7]; x.fillStyle = cols[Math.floor(r() * 5)]; x.beginPath(); x.ellipse(X + (r() - 0.5) * 7, Y + (r() - 0.5) * 7, 5, 2.2, r() * 6, 0, 7); x.fill(); } };
  // the field: big sprays on a loose lattice, vines between, small flowers filling
  const lat = 0.33 * PX; for (let j = 0; j * lat * 0.86 < H; j++) for (let i = 0; i * lat < W + lat; i++) { yield; const a = i * lat + (j % 2) * lat * 0.5, b = j * lat * 0.86; yield; vine([a, b, a + lat * 0.6, b + 6, a + lat * 0.1, b + lat * 0.6, a + lat * 0.5, b + lat * 0.86], olive, 1.6); yield; vine([a, b, a - lat * 0.6, b + 6, a - lat * 0.1, b + lat * 0.6, a - lat * 0.5, b + lat * 0.86], slate, 1.3); yield; vine([a, b, a + lat * 0.3, b - lat * 0.3, a + lat * 0.7, b - lat * 0.2, a + lat, b], rose, 1.3); }
  for (let j = 0; j * lat * 0.86 < H; j++) for (let i = 0; i * lat < W + lat; i++) { yield; const a = i * lat + (j % 2) * lat * 0.5, b = j * lat * 0.86, k = (i * 3 + j * 5) % 4; yield; if (k < 2) palmette(a, b, lat * 0.25, r() * 6.28, k ? [slate, gold, wine] : [wine, rose, ivory]); else flower(a, b, lat * 0.22, k > 2 ? [wine, ivory, slate] : [slate, rose, gold]); for (let e = 0; e < 13; e++) { yield; const t = r() * 6.28, d = lat * (0.3 + r() * 0.3); yield; flower(a + Math.cos(t) * d, b + Math.sin(t) * d, 4 + r() * 5, [cols[Math.floor(r() * 5)], ivory, cols[Math.floor(r() * 5)]]); } }
  // border: from the outside edge (x = W and y = H are the carpet's edges in this quarter): guard, main band, guard
  const band = (o, w, c) => { x.fillStyle = c; x.fillRect(W - o - w, 0, w, H - o); x.fillRect(0, H - o - w, W - o, w); }; yield; band(0, gd * 0.35, wine); yield; band(gd * 0.35, gd, ivory); yield; band(gd * 1.35, bd, wine); yield; band(gd * 1.35 + bd, gd, slate);
  const along = (o, step, fn) => { for (let s = step / 2; s < H - o - step / 3; s += step) fn(W - o, s, 1.571); for (let s = step / 2; s < W - o - step / 3; s += step) fn(s, H - o, 0); fn(W - o, H - o, 0.785); };
  yield; along(gd * 1.35 + bd / 2, bd * 0.92, (a, b, t) => { palmette(a, b, bd * 0.36, t, [slate, rose, ivory]); }); yield; along(gd * 1.35 + bd / 2, bd * 0.46, (a, b) => flower(a + (r() - 0.5) * 8, b + (r() - 0.5) * 8, bd * 0.09, [gold, wine, ivory])); for (const o of [gd * 0.85, gd * 1.85 + bd]) { yield; along(o, gd * 0.8, (a, b) => flower(a, b, gd * 0.3, [o > bd ? gold : wine, ivory, rose])); }
  for (let k = 0; k < 2600; k++) { yield; const o = gd * 1.35 + r() * bd, s = r(), v = r() < 0.6, a = v ? W - o : s * (W - o), b = v ? s * (H - o) : H - o; yield; x.fillStyle = [gold, rose, olive, slate][Math.floor(r() * 4)]; yield; x.beginPath(); yield; x.ellipse(a, b, 4, 1.8, r() * 6, 0, 7); yield; x.fill(); }
  const c = document.createElement('canvas'); yield; c.width = W * 2; yield; c.height = H * 2; const y = c.getContext('2d'); for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { yield; yield; y.save(); yield; y.translate(W, H); yield; y.scale(sx, sy); yield; y.drawImage(q, 0, 0); yield; y.restore(); }
  yield; T = new CanvasTexture(c); yield; T.colorSpace = SRGBColorSpace; yield; T.minFilter = LinearMipmapLinearFilter; yield; T.anisotropy = 8; return T;
}
export const carpetTexture = () => whole(carpetTextureSteps());
export function build() { const m = new Mesh(new PlaneGeometry(CARPET.w, CARPET.l).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: carpetTexture() })); return m; }
