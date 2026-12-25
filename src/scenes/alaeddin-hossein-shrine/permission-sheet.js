// The framed permission to enter (اذن دخول): one printed sheet that hangs at two places, in a brown wooden frame beside the great iwan's door (os0571) and in a silver one beside the gilt door of a side iwan (eitaa-336-1).
// Laid out after eitaa-336-1 flattened by the frame's four corners; its proportion (1 : 1.43) by the sun of the heading, which is round. 13 lines of vocalised naskh (letters/permission.js), every name of God red, the
// heading drawn after the photo (letters/permission-head.draw). The Persian translation between the green rules is too small to be read on any photo: an even pale line. The sun's small round text is not read: a plain blue disc.
import { CanvasTexture, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three';
import { draw } from '../../lib/script/ink.js';
import { later } from '../../lib/ready.js';
import { box, face, quads } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/permission-sheet', name: { fa: 'قاب اذن دخول', en: 'The framed permission to enter' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 1.15, d: 0.045, h: 1.645 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photos eitaa-336-1, os0571 (SOURCES.md)'], budget: { tris: 80, textures: 2 },
};
export const SHEET = [1.15, 1.645];                  // the frame's outer breadth and height in metres
const H = 1430, IN = [62, 61, 938, 1371];            // the canvas is 1000 x 1430 units, the frame's outer edges; IN: the sheet's own edges, inside the frame
const WHITE = [120, 120, 878, 1312];                 // the white field
// a line of text: the height its letters stand on, its own upper and lower rule and their ends; RED: from x to x a name of God
const BASE = [327, 404, 479, 556, 632, 708, 784, 859, 934, 1028, 1113, 1188, 1265], RULE = [[352, 366], [427, 440], [502, 516], [579, 592], [655, 668], [731, 744], [806, 819], [881, 894], [956, 969], [1052, 1067], [1136, 1150], [1211, 1226], [1288, 1303]];
const ENDS = [...Array(10).fill([142, 855]), [186, 814], [310, 690], [379, 622]];
const RED = { 1: [[614.0, 643.5]], 2: [[604.0, 633.2], [362.7, 396.7], [153.8, 183.0]], 9: [[686.0, 715.5]], 11: [[580.2, 610.9]], 12: [[564.6, 596.5]], 13: [[504.7, 537.8]] };
const INK = '#2a3034', NAME = '#cf2f45', GREEN = '#36674e', GOLD = '#d3bf74';

function border(g) {                                 // green, a row of gold rosettes between small lozenges, a white fringe outside
  const [x0, y0, x1, y1] = IN, [a, b, c, d] = WHITE; g.fillStyle = '#e4e2d2'; g.fillRect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = GREEN; g.fillRect(x0 + 5, y0 + 5, x1 - x0 - 10, y1 - y0 - 10);
  const mx = (x0 + 5 + a) / 2, my = (y0 + 5 + b) / 2, spot = (x, y, i) => {
    g.strokeStyle = 'rgba(160,196,150,0.55)'; g.lineWidth = 1.1; for (let q = 0; q < 4; q++) { const t = q * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.arc(x + Math.cos(t) * 17, y + Math.sin(t) * 17, 8, t + 1.2, t + 5); g.stroke(); }
    if (i % 2) { g.fillStyle = '#1d4d49'; g.beginPath(); g.moveTo(x, y - 13); g.lineTo(x + 13, y); g.lineTo(x, y + 13); g.lineTo(x - 13, y); g.fill(); g.strokeStyle = '#8fb08a'; g.stroke(); return; }
    g.fillStyle = GOLD; for (let q = 0; q < 8; q++) { const t = q * Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(t) * 9, y + Math.sin(t) * 9, 6.4, 4.6, t, 0, 7); g.fill(); } g.fillStyle = '#7d8c4e'; g.beginPath(); g.arc(x, y, 4.6, 0, 7); g.fill(); g.fillStyle = '#efe4b4'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); };
  const nx = 20, ny = 30; for (let i = 0; i <= nx; i++) for (const y of [my, H - 0 - my + 2]) spot(mx + (1000 - 2 * mx) * i / nx, y, i); for (let i = 1; i < ny; i++) for (const x of [mx, 1000 - mx]) spot(x, my + (H + 2 - 2 * my) * i / ny, i);
  g.fillStyle = '#f7f5ea'; for (let x = x0 + 8; x < x1 - 4; x += 9) for (const y of [y0 + 5, y1 - 5]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } for (let y = y0 + 8; y < y1 - 4; y += 9) for (const x of [x0 + 5, x1 - 5]) { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
  const q = g.createLinearGradient(0, b, 0, d); q.addColorStop(0, '#f3f5f3'); q.addColorStop(1, '#ece9e2'); g.fillStyle = q; g.fillRect(a, b, c - a, d - b);
}
function corner(g, x, y, sx, sy, w, h, seed) {       // a green corner of scrolls whose edge breaks up into sprays of small flowers
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, E = (t) => { const c = 1 - t, u = 0.4; return [c * c * 0 + 2 * c * t * w * u + t * t * w, c * c * h + 2 * c * t * h * u]; };
  g.save(); g.translate(x, y); g.scale(sx, sy); g.fillStyle = GREEN; g.beginPath(); g.moveTo(-1, -1); g.lineTo(-1, h * 0.86); for (let i = 0; i <= 24; i++) { const [p, r] = E(i / 24), k = 0.9 + 0.05 * Math.sin(i * 1.7); g.lineTo(p * k, r * k); } g.lineTo(w * 0.86, -1); g.fill();
  g.lineCap = 'round'; for (const [p, r, z, t, e] of [[0.2, 0.2, 17, 0.6, 1], [0.42, 0.1, 14, 2.4, -1], [0.1, 0.44, 14, 4.8, 1], [0.62, 0.07, 9, 0.4, 1], [0.06, 0.66, 9, 3.6, -1], [0.08, 0.08, 9, 5, -1]]) { g.strokeStyle = '#a9c79a'; g.lineWidth = 1.7; g.beginPath(); for (let i = 0; i <= 20; i++) { const A = t + e * i / 20 * 5.2, k = z * (1 - i / 25); g.lineTo(p * w + Math.cos(A) * k, r * h + Math.sin(A) * k); } g.stroke(); g.fillStyle = '#e9ead0'; g.beginPath(); g.arc(p * w, r * h, 2.8, 0, 7); g.fill(); }
  g.fillStyle = '#d9763a'; g.beginPath(); g.ellipse(w * 0.07, h * 0.3, 4, 7, 0.5, 0, 7); g.fill();
  for (let i = 0; i < 46; i++) { const [p, r] = E(0.03 + 0.94 * (i + R() * 0.6) / 46), k = 0.86 + R() * 0.26, X = Math.max(3, p * k), Y = Math.max(3, r * k), z = 2.6 + R() * 2.6; g.strokeStyle = '#8a7a4a'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(X * 0.86, Y * 0.86); g.lineTo(X, Y); g.stroke(); g.fillStyle = ['#e2a94e', '#d98a4a', '#efe3c8', '#8fa070', '#c9b27a'][Math.floor(R() * 5)]; for (let l = 0; l < 5; l++) { const t = l * 1.257 + i; g.beginPath(); g.arc(X + Math.cos(t) * z * 0.7, Y + Math.sin(t) * z * 0.7, z * 0.55, 0, 7); g.fill(); } g.fillStyle = '#7a4a34'; g.beginPath(); g.arc(X, Y, z * 0.32, 0, 7); g.fill(); }
  g.restore();
}
function sun(g, x, y) {                              // twelve points of gold brown round a white disc
  g.fillStyle = '#b28a45'; g.beginPath(); for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12 - Math.PI / 2, r = i % 2 ? 50 : 63; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.fill(); g.strokeStyle = '#7d5c28'; g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = 'rgba(240,222,170,0.8)'; g.lineWidth = 1.2; for (let i = 0; i < 24; i++) { const t = i * Math.PI / 12; g.beginPath(); g.ellipse(x + Math.cos(t) * 44, y + Math.sin(t) * 44, 6.5, 3.6, t, 0, 7); g.stroke(); }
  g.fillStyle = '#f4f4ee'; g.beginPath(); g.arc(x, y, 36, 0, 7); g.fill(); g.strokeStyle = '#8a6a34'; g.stroke(); g.fillStyle = '#7f98a8'; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
}
// the whole sheet without its words, then the words; both on a canvas 1000 x 1430 units, `s` pixels a unit
export function paint(g, s) {
  g.save(); g.scale(s, s); g.fillStyle = '#6d6a62'; g.fillRect(0, 0, 1000, H); border(g);
  const [a, b, c, d] = WHITE; corner(g, a, b, 1, 1, 130, 118, 11); corner(g, c, b, -1, 1, 130, 118, 23); corner(g, a, d, 1, -1, 146, 184, 37); corner(g, c, d, -1, -1, 146, 184, 41); sun(g, 495, 191);
  g.fillStyle = '#6f6a55'; g.fillRect(154, 263, 690, 2.4);
  RULE.forEach(([p, q], i) => { const [x0, x1] = ENDS[i]; g.fillStyle = 'rgba(196,222,206,0.55)'; g.fillRect(x0, p, x1 - x0, q - p); g.fillStyle = '#4f9a80'; g.fillRect(x0, p, x1 - x0, 1.6); g.fillRect(x0, q - 1.6, x1 - x0, 1.6); g.fillStyle = 'rgba(70,84,84,0.4)'; g.fillRect(x0 + 8, (p + q) / 2 - 0.9, x1 - x0 - 16, 1.8); });
  g.restore();
}
export function write(g, s, T, D) {                  // T: letters/permission.js, D: letters/permission-head.js
  g.save(); g.scale(s, s); draw(g, D, 'permission-head', 240, 148, 500, 100, { ink: INK });
  BASE.forEach((y, i) => {
    const n = i + 1, big = n === 10, h = big ? 104 : 84, up = big ? 64 : 48, red = RED[n] || [], put = (ink) => draw(g, T, `permission-${n}`, 118, y - up, 760, h, { ink });
    g.save(); g.beginPath(); g.rect(0, y - 200, 1000, 400); for (const [p, q] of red) g.rect(p - 1.5, y - 100, q - p + 3, 200); g.clip('evenodd'); put(INK); g.restore();
    if (red.length) { g.save(); g.beginPath(); for (const [p, q] of red) g.rect(p - 1.5, y - 100, q - p + 3, 200); g.clip(); put(NAME); g.restore(); }
  });
  g.restore();
}
// One sheet for both frames, in two sizes: from afar a small one (700 pixels broad: more than a screen gives it at 8 m), and the fine one, 2000 broad and 29 MB on the card, only while an eye is
// within 8 m of either frame; past 14 m it is let go of. The letters are fetched within 45 m.
const NEAR = 8, FAR = 14, ASK = 45; let one = null;
function canvasOf(px, words) {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * H / 1000); const g = c.getContext('2d'), s = px / 1000; paint(g, s); if (words) write(g, s, ...words);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function sheetMaterial(fine, small) {
  const far = canvasOf(small), m = new MeshStandardMaterial({ map: far, roughness: 0.3, emissive: '#ffffff', emissiveMap: far, emissiveIntensity: 0.2 }), eye = new Vector3(), at = new Map(), PAUSE = 20000; let words = null, asked = false, near = null, busy = false, last = 0;
  const put = (t) => { m.map = m.emissiveMap = t; }, drop = () => { if (near) { put(far); near.dispose(); near.image.width = near.image.height = 1; near = null; } }, watch = () => setTimeout(() => { if (!near) return; if (performance.now() - last > PAUSE) drop(); else watch(); }, 5000);   // let go also when nobody has seen it from near for a while
  const come = () => { busy = true; later(new Promise((ok) => setTimeout(() => { near = canvasOf(fine, words); put(near); busy = false; last = performance.now(); watch(); ok(); }, 0)), 'permission to enter'); };
  m.name = 'permission-sheet';
  m.onBeforeRender = (r, scene, cam, geometry, o) => {
    if (!cam.isPerspectiveCamera || !o) return; if (!geometry.boundingSphere) geometry.computeBoundingSphere();
    if (!at.has(o)) at.set(o, geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)); eye.setFromMatrixPosition(cam.matrixWorld); const d = Math.min(...[...at.values()].map((c) => c.distanceTo(eye))); if (d < FAR) last = performance.now();
    if (d < ASK && !asked) { asked = true; later(Promise.all([import('./letters/permission.js'), import('./letters/permission-head.js')]).then((L) => { words = L; write(far.image.getContext('2d'), small / 1000, ...L); far.needsUpdate = true; }), 'permission to enter'); }
    if (words && d < NEAR && !near && !busy) come(); else if (near && d > FAR) drop();
  };
  return m;
}
// the frame: across it, from the outer edge inward: [share of its breadth, height before the wall, colour]; a row of beads on its outer and inner edge
const PROFILE = [[0, 0.004], [0.02, 0.03], [0.16, 0.036], [0.24, 0.028], [0.5, 0.04], [0.74, 0.03], [0.86, 0.026], [1, 0.014]];
const LOOK = { silver: { dark: '#5e4a38', bead: '#c9a88c', bands: ['#8a6a52', '#4d4038', '#a9a8a6', '#eceae6', '#b9aa94', '#8d7a62'], metal: 0.45 }, brown: { dark: '#2f1f12', bead: '#8a6844', bands: ['#4e3422', '#36241a', '#5f4128', '#765233', '#5a3d26', '#a98a58'], metal: 0.05 } };
function gilding(o) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); o.bands.forEach((b, i) => q.addColorStop([0, 0.2, 0.32, 0.52, 0.76, 1][i], b)); g.fillStyle = q; g.fillRect(0, 0, 32, 128);
  for (const y of [11, 118]) { g.fillStyle = o.dark; g.fillRect(0, y - 8, 32, 16); for (const x of [8, 24]) { g.fillStyle = o.bead; g.beginPath(); g.arc(x, y, 6.4, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,240,0.55)'; g.beginPath(); g.arc(x - 1.6, y - 2, 2.2, 0, 7); g.fill(); } }
  const t = new CanvasTexture(c); t.flipY = false; t.colorSpace = SRGBColorSpace; t.wrapS = RepeatWrapping; t.anisotropy = 4; return t;
}
// hung on a wall that looks to +z, its middle at x, y: a list of [material, geometry]. o: { frame: 'silver' | 'brown', w: breadth in metres, phone: a smaller fine sheet }
export function permissionFrame(x, y, z, { frame = 'silver', w = SHEET[0], phone = false } = {}) {
  const h = w * H / 1000, u = w / 1000, X = (v) => x + (v - 500) * u, Y = (v) => y + (H / 2 - v) * u, L = LOOK[frame], b = IN[0] * u, Q = [];
  const m = one ??= sheetMaterial(phone ? 1200 : 2000, phone ? 420 : 700), f = new MeshStandardMaterial({ map: gilding(L), roughness: 0.42, metalness: L.metal }); f.name = `permission-frame-${frame}`;
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = ([p, q], [d, e]) => [x + p * (w / 2 - d * b), y + q * (h / 2 - d * b), z + e];
  C.forEach((p, i) => { const q = C[(i + 1) % 4], n = [[0, -1], [1, 0], [0, 1], [-1, 0]][i], len = i % 2 ? h : w; for (let j = 0; j + 1 < PROFILE.length; j++) { const A = PROFILE[j], B = PROFILE[j + 1], dz = B[1] - A[1], dd = (B[0] - A[0]) * b, l = Math.hypot(dz, dd), r = (e, o) => o * e[0] * b / 0.018, g = len / 0.018; Q.push([at(p, A), at(q, A), at(q, B), at(p, B), [n[0] * dz / l, n[1] * dz / l, dd / l], [[0, A[0]], [g, A[0]], [g - r(B, 1), B[0]], [r(B, 1), B[0]]]]); } });
  return [[m, face([[X(IN[0]), Y(IN[3])], [X(IN[2]), Y(IN[3])], [X(IN[2]), Y(IN[1])], [X(IN[0]), Y(IN[1])]], [], { u0: x - w / 2, su: w, v0: y - h / 2, sv: h }).translate(0, 0, z + 0.014)], [f, quads(Q)], [f, box(x - w / 2, x + w / 2, y - h / 2, y + h / 2, z, z + 0.004)]];
}
export function build() { const L = permissionFrame(0, 0, 0), G = new Mesh(L[0][1], L[0][0]); for (const [m, g] of L.slice(1)) G.add(new Mesh(g, m)); return G; }
