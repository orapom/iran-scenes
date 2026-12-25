// What closes the lower bays of both side faces today (east: bl18; west: the picture of 2026, west-face-commons-2026): in the arch a printed blue sheet with a net of small stars and the word «آستانه» written large in white like a
// flame, a white bar, a second blue sheet with the use of the room, and below a cream board in a black pierced frame. Until pass 18 the scene showed the doors of 2017 (c2017-4) and the plain glass of 2023 (dh-west-near).
// The boards' own texts: the English one is legible and set here; a poem in twelve lines and two short texts in Persian and Arabic are not legible on any picture: their boards stay bare. The board of the bay by the halls on the west: bayWords.
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import FAR_SISTERS from './letters/bay-sisters.far.js';
import FAR_VERSE from './letters/bay-verse.far.js';
import { SIDE } from './plan.js';
import { arch, box, face } from './kit.js';
import { canvas, tex } from './sheets.js';
import { withWords } from './written.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/bay-panels', name: { fa: 'تابلوهای آبی طاقنماهای کناری', en: 'The blue panels in the side faces\' lower bays' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.36, d: 0.1, h: 5.4 },
  sources: ['reference photos bl18, west-face-commons-2026 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#sides'], budget: { tris: 400, textures: 5 },
};
const W = 3.36, Y = { board: [0.42, 2.5], label: [2.56, 3.56], head: [3.64, 5.43] };
// 'آستانه' after the photo, in a field 1 wide and 1.9 high, y up: broad strokes that swell and taper
const EMBLEM = [[[0.78, 1.5, 0.05], [0.79, 0.9, 0.07], [0.76, 0.45, 0.075], [0.66, 0.24, 0.07], [0.58, 0.22, 0.05], [0.56, 0.42, 0.045]], [[0.58, 0.24, 0.05], [0.5, 0.2, 0.05], [0.47, 0.42, 0.04]], [[0.42, 1.2, 0.05], [0.42, 0.7, 0.075], [0.41, 0.2, 0.05]], [[0.32, 1.16, 0.045], [0.33, 0.7, 0.06], [0.32, 0.2, 0.045], [0.44, 0.17, 0.045]], [[0.1, 0.86, 0.05], [0.03, 0.7, 0.07], [0.1, 0.5, 0.08], [0.22, 0.3, 0.06], [0.3, 0.12, 0.03]], [[0.2, 0.78, 0.03], [0.12, 0.5, 0.05], [0.17, 0.2, 0.07], [0.16, 0.05, 0.03]], [[0.9, 1.0, 0.02], [0.96, 1.3, 0.05], [0.84, 1.62, 0.07], [0.62, 1.82, 0.075], [0.4, 1.7, 0.07], [0.25, 1.45, 0.05], [0.22, 1.24, 0.02]]], DOTS = [[0.55, 0.62], [0.47, 0.68], [0.24, 0.98]];
function stroke(g, P, X, Y_, s) { const L = [], R = [], at = (t) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i, p = (k) => P[Math.min(n, Math.max(0, k))], q = (d) => { const [a, b, c, e] = [p(i - 1)[d], p(i)[d], p(i + 1)[d], p(i + 2)[d]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - e) * f * f + (3 * b - a - 3 * c + e) * f ** 3); }; return [q(0), q(1), Math.max(0.008, q(2))]; }; for (let i = 0; i <= 48; i++) { const [x, y, w] = at(i / 48), [a, b] = at(Math.min(1, i / 48 + 0.01)), [c, d] = at(Math.max(0, i / 48 - 0.01)), l = Math.hypot(a - c, b - d) || 1, nx = -(b - d) / l, ny = (a - c) / l; L.push([x + nx * w / 2, y + ny * w / 2]); R.unshift([x - nx * w / 2, y - ny * w / 2]); } g.beginPath(); [...L, ...R].forEach(([x, y]) => g.lineTo(X + x * s, Y_ - y * s)); g.closePath(); g.fill(); }
function blue(w, h, px, draw) { const [c, g] = canvas(Math.round(w * px), Math.round(h * px)), q = 0.15 * px; g.fillStyle = '#457aa6'; g.fillRect(0, 0, c.width, c.height); g.lineWidth = Math.max(1, 0.007 * px); for (let j = -1; j * q * 0.866 < c.height + q; j++) for (let i = -1; i * q < c.width + q; i++) { const x = (i + (j & 1) / 2) * q, y = j * q * 0.866; g.strokeStyle = 'rgba(170,205,232,0.75)'; g.beginPath(); for (let k = 0; k <= 12; k++) { const a = k / 12 * 6.2832 + 0.26, r = q * (k % 2 ? 0.25 : 0.46); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); g.fillStyle = (i * 5 + j * 3) % 17 === 0 ? '#b9764a' : '#6a9fc6'; g.beginPath(); g.arc(x, y, q * 0.1, 0, 7); g.fill(); } const t = tex(c, false); draw(g, c, t); return t; }
const headSheet = () => blue(W, 1.8, 250, (g, c) => { g.fillStyle = '#f4f6f6'; const s = 0.82 * 250, x = c.width / 2 - s * 0.5, y = c.height - 0.07 * 250; for (const P of EMBLEM) stroke(g, P, x, y, s); for (const [a, b] of DOTS) { g.save(); g.translate(x + a * s, y - b * s); g.rotate(0.7); g.fillRect(-0.028 * s, -0.028 * s, 0.056 * s, 0.056 * s); g.restore(); } });
const labels = () => blue(W, 4, 250, (g, c, t) => withWords(c, t, (_, say) => { ['sit', 'vdq', 'info'].forEach((id, i) => say(id, c.width / 2, c.height * (i + 0.56) / 4, c.width * [0.5, 0.86, 0.8][i], 0.62 * 250, '#f4f6f6', 1.4)); g.fillStyle = '#e8b9b4'; g.font = '600 38px sans-serif'; g.textAlign = 'right'; g.fillText('Tourist information', c.width * 0.97, c.height * 2.16 / 4); }, () => import('./letters/boards/lines.js')));
function boards() { const px = 230, [c, g] = canvas(W * px * 2, 2.08 * px), w = W * px, h = 2.08 * px; for (const k of [0, 1]) { g.save(); g.translate(k * w, 0); g.fillStyle = '#16181a'; g.fillRect(0, 0, w, h); g.fillStyle = '#aeb4ac'; for (let y = 8; y < h; y += 15) for (let x = 6 + ((y - 8) / 15 % 2) * 9; x < w; x += 18) g.fillRect(x, y, 9, 4); g.fillStyle = '#23262a'; g.fillRect(56, 44, w - 112, h - 88); g.fillStyle = '#dfe2cb'; g.fillRect(64, 52, w - 128, h - 104); if (k) { g.fillStyle = '#20241f'; g.font = 'bold 42px serif'; g.textAlign = 'center'; ['And we desired to favor those', 'who were oppressed in the land', 'and to make them leaders', 'and to make them the inheritors.'].forEach((s, i) => g.fillText(s, w / 2, 130 + i * 72, w - 170)); } g.restore(); } return tex(c, false); }
export const PANEL_SHEETS = { bpHead: headSheet, bpLabel: labels, bpBoard: boards };
// o: the bay's arch; label: 0 chairs, 1 the Quran house's men's room, 2 visitors' information, null bare; english: the board with the verse in English; z: how deep it stands
export function bayPanel(B, M, o, label, english, z = -0.26, flip = false) {
  const a = o.x - o.w / 2, b = o.x + o.w / 2, r = (y0, y1) => [[a, y0], [b, y0], [b, y1], [a, y1]], u = (k = 1, i = 0) => (flip ? { u0: b + i * o.w, su: -o.w * k } : { u0: a - i * o.w, su: o.w * k });
  B.add(M.bpHead, face(arch({ ...o, y0: Y.head[0] }), [], { ...u(), v0: Y.head[0], sv: 1.8 }).translate(0, 0, z)); const [l0, l1] = Y.label; B.add(M.bpLabel, face(r(l0, l1), [], { ...u(), v0: l0 - (3 - (label ?? 3)), sv: 4 }).translate(0, 0, z));
  const [y0, y1] = Y.board; B.add(M.bpBoard, face(r(y0, y1), [], { ...u(2, english ? 1 : 0), v0: y0, sv: y1 - y0 }).translate(0, 0, z + 0.05)); for (const [p, q] of [[l0 - 0.08, l0], [l1, Y.head[0]]]) B.add(M.cabin, box(a, b, p, q, z - 0.02, z + 0.07)); for (const x of [a + 0.03, b - 0.03]) B.add(M.cabin, box(x - 0.03, x + 0.03, y0 - 0.06, l1, z - 0.02, z + 0.06)); B.add(M.cabin, box(a, b, y0 - 0.07, y0, z - 0.02, z + 0.07)); B.add(M.plinth, box(a, b, 0.02, y0 - 0.07, z - 0.06, z + 0.03));
}
// the west face's bay by the halls, after the film of October 2025 (letters/bay-verse-notes.txt): «واحد دارالقرآن (خواهران)» on the blue sheet, 15:46 on the board; the four small lines under the verse are not legible
export function bayWords(ctx, z = -0.26) {
  const G = new Group(), [, zb] = SIDE.bays, o = { look: 'painted', ground: null, frame: [], near: 30, rough: 0.4 }; G.name = 'bay-words';
  const a = inscription(ctx, { ...o, from: () => import('./letters/bay-sisters.js'), far: FAR_SISTERS, id: 'bay-sisters', ink: '#f4f6f6', width: 3.17, height: 0.598 }); a.position.set(0, 3.05, z + 0.005);
  const b = inscription(ctx, { ...o, from: () => import('./letters/bay-verse.js'), far: FAR_VERSE, id: 'bay-verse', ink: '#20241f', width: 2.06, height: 0.495 }); b.position.set(-0.05, 1.845, z + 0.055);
  G.add(a, b); G.rotation.y = -Math.PI / 2; G.position.set(-SIDE.x, 0, zb); return G;
}
export function build() { return new Mesh(new PlaneGeometry(W, 1.8), new MeshStandardMaterial({ map: headSheet(), roughness: 0.4 })); }
