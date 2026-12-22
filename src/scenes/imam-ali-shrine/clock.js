// The clock tower over Bab al-Sa'a (ALMERJA-C, HAYD p.4, IMAMALI p.24; photos b10, c01, e04, n03): about 14 m over the
// second storey to the dome's top (26.2 m; the finial ends 28.5 m over the courtyard); a square shaft dressed in blue haft-rang tile with tall pointed
// panels of interlaced brick arches (e05), over them on each side a line of the testimony in gold (e04, e05, c01), a gallery on tiled muqarnas with a gilt railing and lanterns at
// the corners, the clock stage with a dial on each of its four sides (e15: black Roman numerals on pale segments, a pale heart, in a black
// ring and a frame of cream brick), a
// second muqarnas cornice, and on the square roof eight gilded piers with round-headed openings carrying a gilded dome over the bells, with a finial.
// Built about its own axis at the origin, y from the courtyard floor; placed over the gate on the east side.
import { Group, Mesh, BoxGeometry, CylinderGeometry, SphereGeometry, LatheGeometry, Vector2, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace, CircleGeometry, MeshBasicMaterial, ConeGeometry, TubeGeometry, CatmullRomCurve3, Vector3, DoubleSide, BufferGeometry, Float32BufferAttribute } from 'three';
import { ribbon } from './arcade.js';
import { CLOCK, GATES, COURT } from './plan.js';
import { shared } from './context.js';
import { tilePainter, tileMaterial, TILE } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa, shamsaPts, brickEdge } from '../../lib/shrine/ornament.js';
import { script } from '../../lib/shrine/naskh.js';
import { archPts } from '../../lib/shrine/arch.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'imam-ali-shrine/clock-tower', name: { fa: 'برج ساعت', en: 'The clock tower' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 5.6, d: 5.6, h: 16.2 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-clock-tower', 'reference photos c01, b02, n03 (SOURCES.md)'],
  budget: { tris: 20000 },
};

function faceTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), K = '#121316', L = '#dcdde3'; g.scale(2, 2);
  // after e15, e04: a broad black ring with a pale minute track in it; twelve heavy black numerals that nearly fill a pale ring; a second
  // black ring; a pale heart with a thin S-shaped tracery
  const disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(256, 256, r, 0, 7); g.fill(); }; disc(255, K); disc(216, L);
  g.fillStyle = L; for (let i = 0; i < 60; i++) { g.save(); g.translate(256, 256); g.rotate(i / 60 * Math.PI * 2 + 0.052); g.fillRect(-7.5, -241, 15, 13); g.restore(); }
  g.fillStyle = K; g.font = '900 118px "Times New Roman", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.strokeStyle = K; g.lineWidth = 5;
  const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2, m = g.measureText(R[i]), w = Math.min(0.72, 84 / m.width); g.save(); g.translate(256 + Math.cos(a) * 168, 256 + Math.sin(a) * 168); g.rotate(a + Math.PI / 2); g.scale(w, 1.12); g.fillText(R[i], 0, 39); g.strokeText(R[i], 0, 39); g.restore(); }
  disc(126, K); disc(112, L); g.lineWidth = 5; g.save(); g.beginPath(); g.arc(256, 256, 112, 0, 7); g.clip(); for (const s of [-1, 1]) for (const o of [0, 1]) { g.beginPath(); g.arc(256 + (o ? s * 92 : s * 30), 256 + (o ? -s * 60 : s * 92), 92, 0, 7); g.stroke(); } g.restore(); disc(15, K);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 16; return t;
}

// the four corners round the dial (e15, e04): on cobalt, yellow vines that wind into spirals, with white blossoms, turquoise
// leaves and a white palmette beside the dial; the same drawing mirrored into each corner
function scrolls(P, w, y0, y1, yc) {
  const { g, X, Y } = P, u = X(1) - X(0), Yl = '#e2bd4e', W = '#efeadb', T = '#3fa3a6', cx = w / 2, hw = w / 2 - 0.12;
  g.save(); g.lineCap = 'round';
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const hh = (sy < 0 ? yc - y0 : y1 - yc) - 0.06, at = (a, b) => [X(cx + sx * a), Y(yc + sy * b)];
    P.fill(P.rect(0, y0, w, y1), '#1f2463', [[cx + sx * (hw + 0.1), yc + sy * hh], [cx + sx * hw * 0.42, yc + sy * hh], [cx + sx * hw * 0.62, yc + sy * hh * 0.72], [cx + sx * hw * 0.8, yc + sy * hh * 0.5], [cx + sx * (hw + 0.1), yc + sy * hh * 0.3]]);
    for (const [a, b, r, turn, dir] of [[hw - 0.27, hh - 0.27, 0.25, 0.6, 1], [hw - 0.78, hh - 0.17, 0.16, 2.6, -1], [hw - 0.17, hh - 0.8, 0.16, 4.2, -1], [hw - 0.58, hh - 0.5, 0.13, 1.5, 1], [hw - 0.5, hh - 0.08, 0.07, 0.4, 1], [hw - 0.07, hh - 0.53, 0.07, 2, 1], [hw - 1.02, hh - 0.09, 0.08, 1, 1]]) {
      for (const [col, lw] of [['#12163f', 0.034], [Yl, 0.015]]) { g.strokeStyle = col; g.lineWidth = lw * u; g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, q = r * (1 - 0.78 * t), z = turn + dir * t * 10, p = at(a + Math.cos(z) * q, b + Math.sin(z) * q); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
      for (let i = 0; i < 9; i++) { const z = turn + i * 0.7, p = at(a + Math.cos(z) * r * 1.02, b + Math.sin(z) * r * 1.02); g.fillStyle = i % 3 ? T : W; g.beginPath(); g.ellipse(p[0], p[1], 0.036 * u, 0.017 * u, z * sx * -sy + 0.8, 0, 7); g.fill(); }
      const c = at(a, b); for (let i = 0; i < 6; i++) { g.fillStyle = W; g.beginPath(); g.arc(c[0] + Math.cos(i * 1.047) * r * 0.2 * u, c[1] + Math.sin(i * 1.047) * r * 0.2 * u, r * 0.13 * u, 0, 7); g.fill(); } g.fillStyle = '#c98a2c'; g.beginPath(); g.arc(c[0], c[1], r * 0.12 * u, 0, 7); g.fill(); } }
  g.restore();
}

// one tile of the cornices' little niches (e05): a cobalt pointed arch in a turquoise and cream frame
function nicheTile() {
  const P = tilePainter({ W: 256, H: 256, w: 1, h: 1 }), W = '#e8e2d0', T = '#246f79', N = '#1f2660'; P.fill(P.rect(0, 0, 1, 1), T); const A = archPts(0.1, 0.9, 0.0, 0.5, 0.94, 10, 1.9);
  P.fill(P.rect(0, 0, 1, 1), N, A); P.outline(A, '#14151c', 0.06); P.outline(A, W, 0.03); const M = shamsaPts(0.5, 0.42, 0.24, 0.27, 6, 0.2); P.fill(P.rect(0, 0, 1, 1), T, M); P.outline(M, W, 0.022); const I = shamsaPts(0.5, 0.42, 0.13, 0.17, 4, 0.2); P.fill(P.rect(0, 0, 1, 1), W, I);
  P.star(0.5, 0.42, 0.08, 5, '#d3932f', '#8f3f38'); for (const x of [0.2, 0.8]) P.star(x, 0.2, 0.06, 6, W, '#8f3f38'); const t = P.texture(); t.anisotropy = 8; return t;
}
// the cornices' own tile (e15, c01): deep cobalt under a pointed arch, a fine cream line, dark turquoise between the arches
function corniceTile() {
  const P = tilePainter({ W: 128, H: 128, w: 1, h: 1 }), R = P.rect(0, 0, 1, 1), A = archPts(0.08, 0.92, 0, 0.42, 0.95, 10, 1.9); P.fill(R, '#1f5f69'); P.fill(R, '#1b2258', A); P.outline(A, '#cfc7ae', 0.045);
  const M = shamsaPts(0.5, 0.36, 0.2, 0.25, 6, 0.2); P.fill(R, '#2b7c84', M); P.outline(M, '#d8d0b8', 0.03); P.fill(R, '#c9a044', shamsaPts(0.5, 0.36, 0.08, 0.1, 4, 0.2)); const t = P.texture(); t.anisotropy = 8; return t;
}
// small muqarnas round a square shaft, one unbroken skin: each cell stands upright at its foot and bends forward to the next
// tier's line, early at its edges (the ribs), late in its middle (the pointed hollow); counts: cells a side in each tier
function squareMuqarnas(w0, w1, y0, y1, counts) {
  const n = counts.length, out = (w1 - w0) / 2 / n, dy = (y1 - y0) / n, XS = [-1, -0.5, 0, 0.5, 1], HS = [0, 0.3, 0.55, 0.8, 1], pos = [], col = [], uv = [];
  counts.forEach((c, k) => { const q = w0 / 2 + out * k, at = (i, a, h) => { const s = 0.12 + 0.7 * (1 - Math.abs(a) ** 1.3), f = Math.max(0, (h - s) / (1 - s)) ** 1.4, z = q + out * f - (k ? 0.75 * out * (1 - f) * (1 - a * a) : 0), t = (i + (a + 1) / 2) / c * 2 - 1, ao = 0.82 - 0.72 * h * (1 - f * 0.35) * (1 - 0.35 * Math.abs(a)); return [t * z, y0 + dy * (k + h), z, ao, (a + 1) / 2, h]; };
    for (let i = 0; i < c; i++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const A = at(i, XS[a], HS[b]), B = at(i, XS[a + 1], HS[b]), D = at(i, XS[a + 1], HS[b + 1]), E = at(i, XS[a], HS[b + 1]); for (const p of [A, B, D, A, D, E]) { pos.push(p[0], p[1], p[2]); col.push(p[3], p[3], p[3]); uv.push(p[4], p[5]); } } });
  const one = new BufferGeometry(); one.setAttribute('position', new Float32BufferAttribute(pos, 3)); one.setAttribute('color', new Float32BufferAttribute(col, 3)); one.setAttribute('uv', new Float32BufferAttribute(uv, 2)); one.computeVertexNormals();
  // the points that hang where two cells of a tier meet (e04)
  const pts = []; counts.forEach((c, k) => { if (!k) return; const z = w0 / 2 + out * k, h = dy * 0.5; for (let i = 0; i <= c; i++) { const g = new ConeGeometry(0.034, h, 4).rotateX(Math.PI).toNonIndexed().translate((i / c * 2 - 1) * z, y0 + dy * k - h * 0.4, z - 0.005), n = g.attributes.position.count; g.setAttribute('color', new Float32BufferAttribute(new Float32Array(n * 3).fill(0.75), 3)); const u = g.attributes.uv; for (let j = 0; j < n; j++) u.setXY(j, 0.5, 0.62); pts.push(g); } });
  const all = mergeGeometries([one, ...pts]);
  return mergeGeometries([0, 1, 2, 3].map((s) => all.clone().rotateY(s * Math.PI / 2)));
}
function drops(w, y, n) { const L = []; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n - 0.5) * w; L.push(new ConeGeometry(0.017, 0.11, 4).rotateX(Math.PI).toNonIndexed().translate(t, y, w / 2 - 0.02).rotateY(s * Math.PI / 2)); } return mergeGeometries(L); }

const NM = new WeakMap();
export function nicheMaterial(ctx) { let m = NM.get(ctx); if (!m) { const { S } = shared(ctx), t = nicheTile(); m = tileMaterial(S, t, null, { rough: 0.35 }); m.emissive.set('#d8e4ff'); m.emissiveMap = t; m.emissiveIntensity = 0; m.side = DoubleSide; m.vertexColors = true; NM.set(ctx, m); } return m; }

// the belfry's openings (c01): eight round-headed arches between slim flat piers, flush with the dome over them
const BELL = { r: 1.58, depth: 0.13, hw: 0.53, spring: 1.58, rise: 0.5 };
const roundHead = (hw, y0, ys, rise, n) => [[-hw, y0], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * hw, ys + Math.sin(a) * rise]; }), [hw, y0]];
function belfry(y0, y1) {
  const P = [], H = y1 - y0, half = Math.PI * BELL.r / 8, A = roundHead(BELL.hw, 0, BELL.spring, BELL.rise, 14), quad = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let c = 0; c < 8; c++) { const a0 = c / 8 * Math.PI * 2, at = (x, y, d = 0) => { const a = a0 + x / BELL.r; return [Math.sin(a) * (BELL.r - d), y0 + y, Math.cos(a) * (BELL.r - d)]; };
    for (const d of [0, BELL.depth]) { for (const s of [-1, 1]) { const x0 = s < 0 ? -half : BELL.hw, x1 = s < 0 ? -BELL.hw : half; quad(at(x0, 0, d), at(x1, 0, d), at(x1, H, d), at(x0, H, d)); }
      for (let i = 1; i < A.length - 2; i++) quad(at(...A[i], d), at(...A[i + 1], d), at(A[i + 1][0], H, d), at(A[i][0], H, d)); }
    for (let i = 0; i < A.length - 1; i++) quad(at(...A[i]), at(...A[i], BELL.depth), at(...A[i + 1], BELL.depth), at(...A[i + 1])); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals();
  { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), l = Math.hypot(x, z), d = (n.getX(i) * x + n.getZ(i) * z) / l; if (Math.abs(d) > 0.95) n.setXYZ(i, Math.sign(d) * x / l, 0, Math.sign(d) * z / l); } }   // round, not faceted
  return g;
}

export function build(ctx) {
  const { M, S, U } = shared(ctx);
  const root = new Group(); root.name = 'clock-tower';
  const g = new Group(); root.add(g);
  const g0 = GATES.saa;
  // placed over the gate's pishtaq, set back from the courtyard face by half the arcade's depth
  g.position.set(COURT.x1 + CLOCK.w / 2 + 0.6, 0, g0.at);
  const w = CLOCK.w, [s0, s1] = CLOCK.shaft, [f0, f1] = CLOCK.faces;
  // the tile of the shaft, read off e05 (dead on): arches of cream brick between black and white lines, springing from feet a metre
  // apart and reaching over two bays, so that they cross: cobalt under the small arches, white kites with a turquoise heart
  // between the crossings, turquoise lozenges over them; then the line of writing in a cobalt cartouche on turquoise. The
  // clock stage over it: cobalt scrolls with turquoise corners round the dial's brick ring (e15), in frames of brick.
  const H = f1 - s0, C = { cream: '#ece6d6', gold: '#e0a93a', brick: '#d8c49c', navy: '#1f2463', turq: '#207f86', ink: '#17181f' }, TXT = ['أَشْهَدُ أَنَّ عَلِيًّا وَلِيُّ اللَّهِ', 'أَشْهَدُ أَنَّ عَلِيًّا حُجَّةُ اللَّهِ'], phone = Math.min(innerWidth, innerHeight) < 600;
  const sheet = (text) => { const P = tilePainter({ W: phone ? 768 : 1536, H: Math.round((phone ? 768 : 1536) * H / w), w, h: H, seed: 333 }), R = P.rect, F = w / 4, T0 = CLOCK.balcony - 0.72 - s0, t0 = T0 - 0.6, ap = t0 - 0.12, sp = ap - 2.6, X0 = P.X, Y0 = P.Y;
    P.fill(R(0, 0, w, H), C.cream); arab(P, R(0, 0, w, t0), { ground: C.cream, line: C.gold, line2: '#2f3a78', cols: [C.turq, C.navy, C.gold], rep: 0.36, cx: w / 2, weight: 0.8, grid: false });
    for (let i = -1; i < 5; i++) { const x = i * F, L = [[x + F / 2, ap - 0.02], [x + F * 0.9, ap - 0.33], [x + F / 2, ap - 0.68], [x + F * 0.1, ap - 0.33]].map(([a, b]) => [a + F / 2, b + 0.06]); P.fill(R(0, 0, w, t0), C.turq, L); arab(P, R(0, 0, w, t0), { ground: C.turq, line: C.cream, cols: [C.gold, C.navy, C.cream], rep: 0.3, weight: 0.8, pts: L, grid: false }); P.fill(R(0, 0, w, t0), C.cream, shamsaPts(x + F, ap - 0.29, 0.1, 0.16, 4, 0.2)); P.star(x + F, ap - 0.29, 0.06, 4, C.gold, '#8f3f38');
      const S = archPts(x, x + F, 0.12, sp + 1.0, ap - 0.8, 10); arab(P, R(x, 0, x + F, t0), { ground: C.navy, line: '#d9c58a', line2: C.turq, cols: [C.cream, C.turq, C.cream], heart: '#8f3f38', rep: 0.52, cx: x + F / 2, weight: 0.75, pts: S, grid: false }); P.fill(R(0, 0, w, t0), C.turq, shamsaPts(x + F, ap - 1.05, 0.15, 0.26, 6, 0.2)); P.star(x + F, ap - 1.03, 0.09, 7, C.cream, '#8f3f38'); }
    for (let i = -2; i < 5; i++) { const A = archPts(i * F, (i + 2) * F, 0.12, sp + 0.6, ap, 26, 2.3); P.outline(A, C.ink, 0.15); P.outline(A, C.cream, 0.125); brickEdge(P, A, 0.095, [C.brick, C.ink]); brickEdge(P, A, 0.085, [C.brick, '#c9b288']); }
    const brick = (a, b, v) => { for (let x = v ? a.y0 : a.x0; x < (v ? a.y1 : a.x1); x += 0.12) P.fill(v ? R(a.x0, x + 0.006, a.x1, x + 0.114) : R(x + 0.006, a.y0, x + 0.114, a.y1), b); }; const frame = (y0, y1) => { P.fill(R(0, y0, w, y0 + 0.08), C.ink); P.fill(R(0, y1 - 0.08, w, y1), C.ink); brick(R(0, y0 + 0.01, w, y0 + 0.07), C.brick); brick(R(0, y1 - 0.07, w, y1 - 0.01), C.brick); };
    P.fill(R(0, t0, w, T0 + 0.1), C.turq); arab(P, R(0, t0, w, T0), { ground: C.turq, line: C.navy, cols: [C.cream, C.gold, C.cream], heart: '#8f3f38', rep: 0.27, weight: 0.8, grid: false }); { const y = (t0 + T0) / 2, hh = 0.2, a = 0.52, b = w - 0.52, K = [[a, y], [a + 0.09, y + hh * 0.55], [a + 0.24, y + hh], [b - 0.24, y + hh], [b - 0.09, y + hh * 0.55], [b, y], [b - 0.09, y - hh * 0.55], [b - 0.24, y - hh], [a + 0.24, y - hh], [a + 0.09, y - hh * 0.55]]; P.fill(R(0, t0, w, T0), C.navy, K); P.outline(K, C.gold, 0.02); script(P.g, text, X0(a + 0.2), Y0(y + 0.175), X0(b - a - 0.4), Y0(0) - Y0(0.35), { fill: '#f2c766', stretch: 1.6 }); } frame(t0 - 0.04, T0 + 0.04);
    const q0 = f0 - s0 + 0.35; band(P, R(0, f0 - s0 - 0.2, w, q0), { ground: C.navy, guard: 0.05, rep: 0.27, gcol: C.brick }); arab(P, R(0, q0, w, H), { ground: C.navy, line: '#d9c56a', line2: C.cream, cols: [C.cream, C.turq, C.cream], heart: '#8f3f38', rep: 0.62, cx: w / 2, weight: 0.8, grid: false });
    const yc = (q0 + H - 0.1) / 2; scrolls(P, w, q0, H, yc);
    for (const [q, c] of [[1.22, C.cream], [1.2, C.ink], [1.18, C.brick], [1.03, C.ink]]) P.fill(R(0, 0, w, H), c, Array.from({ length: 48 }, (_, i) => [w / 2 + Math.cos(i / 48 * 6.2832) * q, yc + Math.sin(i / 48 * 6.2832) * q])); P.g.strokeStyle = C.ink; P.g.lineWidth = 2; for (let i = 0; i < 56; i++) { const a = i / 56 * 6.2832; P.g.beginPath(); P.g.moveTo(X0(w / 2 + Math.cos(a) * 1.04), Y0(yc + Math.sin(a) * 1.04)); P.g.lineTo(X0(w / 2 + Math.cos(a) * 1.17), Y0(yc + Math.sin(a) * 1.17)); P.g.stroke(); }
    for (const x of [0, w - 0.09]) { P.fill(R(x, 0, x + 0.09, H), C.ink); brick(R(x + 0.01, 0, x + 0.08, H), C.brick, true); }
    const m = tileMaterial(S, P.texture(), P.normalTexture(1.2), { rough: 0.32 }); m.emissive.set('#d8e4ff'); m.emissiveMap = m.map; m.emissiveIntensity = 0; return m; };
  const dialY = s0 + (f0 - s0 + 0.35 + H - 0.1) / 2, tiles = TXT.map(sheet);   // the two lines stand on neighbouring sides by turns (c01, e04); which pair faces the court: grade D
  const box = (x, y0, y1) => { const b = new BoxGeometry(x, y1 - y0, x); b.translate(0, (y0 + y1) / 2, 0); const uv = b.attributes.uv, p = b.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, (p.getY(i) - s0) / (f1 - s0)); return b; };
  const shaft = new Mesh(box(w, s0, f1), [tiles[0], tiles[0], tiles[0], tiles[0], tiles[1], tiles[1]]); shaft.castShadow = true; g.add(shaft);
  // the gallery: corbelled slab, gilt railing, four lanterns
  const slabM = new MeshStandardMaterial({ color: '#8a8475', roughness: 0.9 }), gal = new Mesh(new BoxGeometry(w + 1.3, 0.12, w + 1.3), slabM); gal.position.y = CLOCK.balcony; gal.castShadow = true; g.add(gal);
  const ct = corniceTile(), nm = tileMaterial(S, ct, null, { rough: 0.6 }), beadM = new MeshBasicMaterial({ color: '#cfccc2', toneMapped: false });   // rows of small bulbs hang from both eaves (e05, n03)
  nm.emissive.set('#d8e4ff'); nm.emissiveMap = ct; nm.emissiveIntensity = 0; nm.vertexColors = true; nm.side = DoubleSide;
  g.add(new Mesh(squareMuqarnas(w, w + 1.25, CLOCK.balcony - 0.72, CLOCK.balcony - 0.06, [6, 11, 12, 13]), nm), new Mesh(squareMuqarnas(w, w + 1.4, f1 - 0.1, CLOCK.cornice - 0.06, [6, 11, 12, 13, 14]), nm), new Mesh(mergeGeometries([drops(w + 1.3, CLOCK.balcony - 0.1, 64), drops(w + 1.5, CLOCK.cornice - 0.12, 68)]), beadM));
  { const cap = new Mesh(new BoxGeometry(w + 1.5, 0.14, w + 1.5), slabM); cap.position.y = CLOCK.cornice; cap.castShadow = true; g.add(cap); }
  // the rail (c01, e04): on each side two round posts with ball caps between the lantern posts, and two level bars
  { const h = (w + 1.2) / 2, y0 = CLOCK.balcony + 0.06, L = []; for (let q = 0; q < 4; q++) { const put = (geo, x, y) => L.push(geo.toNonIndexed().translate(x, y0 + y, h).rotateY(q * Math.PI / 2));
    for (const t of [-1 / 3, 1 / 3]) { put(new CylinderGeometry(0.045, 0.045, 0.68, 10), t * h, 0.34); put(new CylinderGeometry(0.06, 0.06, 0.03, 10), t * h, 0.68); put(new SphereGeometry(0.058, 10, 6), t * h, 0.735); }
    for (const y of [0.27, 0.6]) put(new CylinderGeometry(0.02, 0.02, h * 2, 6).rotateZ(Math.PI / 2), 0, y); }
    g.add(new Mesh(mergeGeometries(L), M.goldTrim)); }
  const l0y = CLOCK.cornice + 0.07, lantern = mergeGeometries([[0.055, 0.055, 0.8, 0.4], [0.15, 0.06, 0.12, 0.86], [0.17, 0.15, 0.04, 0.94], [0.15, 0.13, 0.34, 1.13], [0.18, 0.18, 0.05, 1.32], [0.04, 0.15, 0.1, 1.39], [0.008, 0.03, 0.16, 1.52]].map(([a, b, h, y]) => new CylinderGeometry(a, b, h, 6).toNonIndexed().translate(0, y, 0)));
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new Mesh(lantern, M.goldTrim); l.position.set(x * (w / 2 + 0.6), CLOCK.balcony + 0.06, z * (w / 2 + 0.6)); g.add(l); }
  // on the roof: horn loudspeakers at two corners, floodlights on short posts at each (c01)
  { const grey = new MeshStandardMaterial({ color: '#5d6468', roughness: 0.6, metalness: 0.3 }), L = []; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = Math.atan2(x, z); L.push(new CylinderGeometry(0.03, 0.03, 0.9, 5).toNonIndexed().translate(x * 2.25, l0y + 0.45, z * 2.25), new BoxGeometry(0.42, 0.32, 0.14).toNonIndexed().rotateX(0.5).rotateY(a).translate(x * 2.3, l0y + 0.95, z * 2.3), new BoxGeometry(0.55, 0.7, 0.4).toNonIndexed().rotateY(a).translate(x * 2.0, l0y + 0.4, z * 2.0)); } g.add(new Mesh(mergeGeometries(L), grey)); }
  const tubeM = new MeshBasicMaterial({ color: '#b9a572', toneMapped: false, side: DoubleSide });
  // the clock faces: one on each side
  const ft = faceTexture(), fm = new MeshStandardMaterial({ map: ft, emissiveMap: ft, roughness: 0.4, emissive: new Color('#38ff74'), emissiveIntensity: 0 });
  const hands = new MeshStandardMaterial({ color: '#141518', roughness: 0.5 });
  const fg = new CircleGeometry(0.98, 56);
  for (let s = 0; s < 4; s++) {
    const side = new Group(); side.rotation.y = s * Math.PI / 2; g.add(side);
    const y = dialY, z = w / 2 + 0.02;
    const f = new Mesh(fg, fm); f.position.set(0, y, z); side.add(f);
    const ring = new Mesh(new CylinderGeometry(1.0, 1.0, 0.07, 56, 1, true), hands); ring.rotation.x = Math.PI / 2; ring.position.set(0, y, z); side.add(ring);
    for (const [len, ang] of [[0.55, 0.7], [0.82, 2.6]]) { const h = new Mesh(new BoxGeometry(0.055, len, 0.02), hands); h.geometry.translate(0, len / 2 - 0.05, 0); h.position.set(0, y, z + 0.03); h.rotation.z = -ang; side.add(h); }
  }
  // by night green tubes outline the arches between them (n03)
  { const L = [], A = roundHead(BELL.hw, 0, BELL.spring, BELL.rise, 14); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const t = ribbon(A, 0.04, BELL.r + 0.012), p = t.attributes.position; for (let k = 0; k < p.count; k++) { const q = p.getX(k) / BELL.r, R = p.getZ(k); p.setX(k, Math.sin(q) * R); p.setZ(k, Math.cos(q) * R); } L.push(t.rotateY(a).translate(0, CLOCK.lantern[0], 0)); } const m = new Mesh(mergeGeometries(L), tubeM); m.userData.noCollide = true; g.add(m); }
  // eight gilded piers and the dome over the bells
  const [l0, l1] = CLOCK.lantern;
  g.add(new Mesh(belfry(l0, l1 + 0.33), M.goldTrim)); M.goldTrim.side = DoubleSide;
  { const par = new Mesh(new CylinderGeometry(1.42, 1.42, 0.3, 8, 1, true).rotateY(Math.PI / 8).translate(0, l0 + 0.15, 0), M.goldTrim); g.add(par); }
  // the timbers that carry the bells, across the openings under their heads (c01)
  g.add(new Mesh(mergeGeometries([0, 1, 2, 3].map((q) => new BoxGeometry(2.76, 0.11, 0.11).translate(0, l0 + 1.56, (q % 2 ? 1 : -1) * 0.42).rotateY(q < 2 ? 0 : Math.PI / 2))), new MeshStandardMaterial({ color: '#8a5f2c', roughness: 0.75 })));
  const prof = [[1.6, 0], [1.64, 0.3], [1.58, 0.7], [1.42, 1.1], [1.17, 1.46], [0.86, 1.77], [0.56, 2.0], [0.32, 2.18], [0.16, 2.36], [0.07, 2.6], [0.001, 2.75]].map(([r, y]) => new Vector2(r, y));
  const dome = new Mesh(new LatheGeometry(prof, 32), M.goldDome); dome.position.y = l1 + 0.3; dome.castShadow = true; g.add(dome);
  const bell = new Mesh(new CylinderGeometry(0.3, 0.45, 0.6, 12), new MeshStandardMaterial({ color: '#6b5a3a', metalness: 0.8, roughness: 0.4 })); bell.position.y = l0 + 1.2; g.add(bell);
// the finial (c01): a collar, a flattened ball, a long neck with a small knob and the spike
  { const f0 = l1 + 3.0, k = CLOCK.top - f0, fin = new Mesh(new LatheGeometry([[0.14, 0], [0.07, 0.07], [0.1, 0.13], [0.06, 0.19], [0.17, 0.25], [0.21, 0.31], [0.17, 0.37], [0.06, 0.43], [0.05, 0.49], [0.1, 0.53], [0.05, 0.57], [0.035, 0.62], [0.03, 0.72], [0.001, 0.725]].map(([r, y]) => new Vector2(r, f0 + y * k)), 14), M.goldTrim); g.add(fin);
    // at its top the word «الله» cut in open metal (c01 shows it plainly), and under the ball a cluster of white bulbs on short arms
    const y0 = f0 + 0.68 * k, u = 0.32 * k, bar = (P, r = 0.022) => new TubeGeometry(new CatmullRomCurve3(P.map(([a, b]) => new Vector3(0, y0 + b * u, a * u))), 14, r, 5, false), word = new Mesh(mergeGeometries([bar([[0, 0], [0.01, 0.5], [0, 1]]), bar([[0, 0.24], [-0.14, 0.18], [-0.27, 0.26], [-0.3, 0.45], [-0.34, 0.78]]), bar([[-0.15, 0.2], [-0.14, 0.45], [-0.17, 0.7]]), bar([[0, 0.24], [0.14, 0.32], [0.22, 0.56], [0.3, 0.28], [0.38, 0.12], [0.44, 0.34]], 0.017)]), M.goldTrim); word.name = 'finial-word'; g.add(word);
    const B = [], A = []; for (let i = 0; i < 26; i++) { const a = i * 2.39996, e = ((i + 0.5) / 26 - 0.5) * 1.5, r = 0.36, c = Math.cos(e) * r; B.push(new SphereGeometry(0.036, 7, 5).translate(Math.cos(a) * c, f0 + 0.17 * k + Math.sin(e) * r * 0.55, Math.sin(a) * c)); A.push(new CylinderGeometry(0.008, 0.008, r * 0.8, 4).translate(0, r * 0.5, 0).rotateZ(-Math.PI / 2 + e * 0.5).rotateY(-a).translate(0, f0 + 0.17 * k, 0)); } g.add(new Mesh(mergeGeometries(B), beadM), new Mesh(mergeGeometries(A), slabM)); }
  // lamps on the four corners of the roof and in the lantern (n01, n03)
  const lampM = new MeshBasicMaterial({ color: '#3a3226', toneMapped: false });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new Mesh(new BoxGeometry(0.35, 0.3, 0.35), lampM); l.position.set(x * 1.85, l0 + 0.2, z * 1.85); g.add(l); }
  // night: the faces lit green (n03), the bell lantern glowing green-white
  const td = new Color('#b9a572'), bd = new Color('#cfccc2'), bn = new Color('#d6d2ff'), gr = new Color('#2dff6a'), dk = new Color('#3a3226');
  root.userData.applyColors = () => { const k = U.uLamp.value; fm.emissiveIntensity = 1.0 * k; tubeM.color.copy(td).lerp(gr, k); tiles[0].emissiveIntensity = tiles[1].emissiveIntensity = nm.emissiveIntensity = 0.16 * k; lampM.color.copy(dk).lerp(gr, k); beadM.color.copy(bd).lerp(bn, k).multiplyScalar(1 + 0.8 * k); };
  return root;
}
