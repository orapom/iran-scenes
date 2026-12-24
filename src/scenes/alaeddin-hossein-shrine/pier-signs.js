// The deep blue signs on the front's piers that part the ways in (photos os1572 and 1530-2 of the shrine's channel, mh-04, 2025): a plate with a stepped, lobed head and foot in a raised gold rim, «تشرف خواهران» on two strips
// of the left, «تشرف برادران» on two of the right, in raised title letters; between two rules the same in Arabic, the same in English below; on top the shrine's sign, «آستان» as a dome under an open arch.
// They hang over the lowest name of each strip. In the outermost lower arches hang two small white stars with the same directions (os2124, os2099).
import { Bag, box, face, moulding } from './kit.js';
import { canvas, tex } from './sheets.js';
import { LINE, WORDS, emblem, flatInk, latin, raised, word } from './sign-letters.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/pier-signs', name: { fa: 'تابلوهای ورود خواهران و برادران', en: 'The signs of the ways in' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 21.9, d: 1.0, h: 2.7 },
  sources: ['reference photos os1572, os2124, os2099, mh-04, bl09 (SOURCES.md)', 'src/scenes/alaeddin-hossein-shrine/letters/sign-type-notes.txt', 'places/alaeddin-hossein-shrine/NOTES.md#inscriptions'],
  budget: { tris: 4600, textures: 1 },
};
const W = 0.33, H = 0.6, PW = 1100, PH = 2000, STAR = 0.3;   // half the plate; its units on the flat photo; the star's radius
// the plate's edge from the head's top to the middle of the right side: points in 1100ths, * = a corner between two lobes (os1572 made flat)
const LOBES = [[[0, 0], [40, 6], [95, 32], [142, 78], [168, 122], [174, 150]], [[174, 150], [228, 153], [278, 176], [318, 222], [332, 272], [334, 322]], [[334, 322], [412, 332], [478, 368], [526, 424], [546, 490], [550, 560]]];
const round = (L) => L.flatMap((p, i) => { if (!i) return [p]; const a = L[i - 1], z = L[Math.max(0, i - 2)], n = L[Math.min(L.length - 1, i + 1)], mid = [0, 1].map((q) => (9 * (a[q] + p[q]) - z[q] - n[q]) / 16); return [mid, p]; });   // a point more between every two, on their curve
const EDGE = LOBES.flatMap((L, k) => round(L).slice(k ? 1 : 0)), IN = 42;
// the edge drawn in by `d` units: every point moved along the middle of its two sides' normals
function edge(d = 0) {
  const q = EDGE.map(([x, y]) => [x, y - PH / 2]), r = [...q, ...[...q].reverse().map(([x, y]) => [x, -y])], P = [...r, ...[...r].reverse().slice(1, -1).map(([x, y]) => [-x, y])], n = P.length; if (!d) return P;
  return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], u = Math.hypot(p[0] - a[0], p[1] - a[1]), v = Math.hypot(b[0] - p[0], b[1] - p[1]), A = [-(p[1] - a[1]) / u, (p[0] - a[0]) / u], B = [-(b[1] - p[1]) / v, (b[0] - p[0]) / v], m = [A[0] + B[0], A[1] + B[1]], k = 2 / Math.max(0.8, m[0] * m[0] + m[1] * m[1]); return [p[0] + m[0] * k * d, p[1] + m[1] * k * d]; });
}
const outline = (d = 0) => edge(d).map(([x, y]) => [x * W / 550, -y * H / 1000]);
const star = (r) => Array.from({ length: 16 }, (_, i) => { const a = i / 8 * Math.PI, q = i % 2 ? r * 0.8 : r; return [Math.sin(a) * q, Math.cos(a) * q]; });
// the sheet: the two plates side by side, under them the two stars; SHEET: its size in plate units
const SHEET = { w: PW * 2, h: PH + PW };
function plate(g, men) {
  const f = g.createLinearGradient(0, 0, 0, PH); f.addColorStop(0, '#19608f'); f.addColorStop(0.55, '#1a6a9c'); f.addColorStop(1, '#1777aa'); g.fillStyle = f; g.fillRect(0, 0, PW, PH);
  const gold = { d: 16 }, small = { face: '#e4c49a', side: '#7c4a32', edge: '#f6e4c4', d: 9 };
  for (const [d, c] of [[[9, 11], 'rgba(4,28,44,0.45)'], [[5, 6], '#7a4c36'], [[0, 0], '#e6cda6']]) emblem(g, 535 + d[0], 182 + d[1], 350, (q, p) => { q.fillStyle = q.strokeStyle = c; q.fill(p); q.lineWidth = 12; q.lineJoin = 'round'; q.stroke(p); }, 1.15);
  raised(g, WORDS.tasharrof, { x: 0, y: 752, s: 0.45 }, gold);
  if (men) raised(g, WORDS.brothers, { x: 0, y: 955, s: 0.5 }, gold); else raised(g, WORDS.sisters, { x: 0, y: 957, s: 0.52 }, gold);
  raised(g, men ? WORDS.lightRijal : WORDS.lightNisa, { x: 26, y: 1230, s: 0.92, tall: 1.02, line: LINE.light }, small);
  for (const y of [1040, 1288]) { g.fillStyle = 'rgba(4,28,44,0.4)'; g.fillRect(120, y + 9, 840, 16); g.fillStyle = '#7a4c36'; g.fillRect(114, y + 3, 840, 16); g.fillStyle = '#d8bb90'; g.fillRect(110, y - 2, 840, 15); }
  for (const [t, a, b, y, h] of [men ? ['MEN', 385, 675, 1440, 72] : ['WOMEN', 262, 806, 1440, 72], ['Entrance', 212, 852, 1576, 78]]) for (const [d, c] of [[12, 'rgba(4,28,44,0.45)'], [7, '#8a4c30'], [3, '#8a4c30'], [0, '#ecca9c']]) latin(g, t, a, b, y, h, { col: c, dx: d * 0.7, dy: d });
}
function starFace(g, men) {
  const s = PW / 520; g.fillStyle = '#e9e8f1'; g.fillRect(0, 0, PW, PW); g.save(); g.translate(PW / 2, PW / 2); g.scale(s, s); const ink = flatInk('#2a1836');   // 520 units to the star's box, as on the crop of os2124
  const row = (w, x0, x1, y, k, line) => word(g, w, { x: -(x0 + x1) / 2 * k, y, s: k, line, paint: ink });
  if (men) row(WORDS.men, 262, 2258, -84, 0.164, LINE.title); else row(WORDS.women, 250, 2322, -84, 0.158, LINE.title);
  if (men) row(WORDS.gateRijal, 1256, 1842, 38, 0.53, LINE.small); else row(WORDS.gateNisa, 1276, 1842, 38, 0.53, LINE.small);
  latin(g, men ? 'MEN Entrance' : 'WOMEN Entrance', -150, 150, 126, 25, { col: '#2a1836' }); g.restore();
}
export function pierSignSheet(k = 1) {
  const w = Math.round(1024 * k), h = Math.round(w * SHEET.h / SHEET.w), [c, g] = canvas(w, h); g.scale(w / SHEET.w, w / SHEET.w);
  for (const men of [0, 1]) { g.save(); g.translate(men * PW, 0); g.beginPath(); g.rect(0, 0, PW, PH); g.clip(); plate(g, men); g.restore(); g.save(); g.translate(men * PW, PH); g.beginPath(); g.rect(0, 0, PW, PW); g.clip(); starFace(g, men); g.restore(); }
  return tex(c, false);
}
export function pierSigns(B, M, z) {
  const v = PW / SHEET.h, m = 2 * H / PH;   // the stars' share of the sheet's height; metres to a unit of the plate
  for (const [x, men] of [[-10.62, 0], [-6.76, 0], [6.76, 1]]   /* none on the right outer pier: 3624-2 of March 2026 shows its lowest name free (os1572, older, has one there) */) { const y = 2.72;
    B.add(M.pierSign, face(outline(IN), [], { u0: -W - men * 2 * W, su: 4 * W, v0: -H - PW * m, sv: SHEET.h * m }).translate(x, y, z + 0.05));
    B.add(M.brass, moulding(outline(IN), IN * m, 0.022, true).translate(x, y, z + 0.044)); B.add(M.brass, face(outline()).translate(x, y, z + 0.044));
    for (const s of [-1, 1]) B.add(M.brass, box(x + s * 0.2 - 0.02, x + s * 0.2 + 0.02, y - 0.3, y + 0.3, z, z + 0.044)); }
  // the stars hang on two wires in the mouths of the outermost arches, 0.9 m behind the front
  for (const [x, men] of [[-8.72, 0], [8.72, 1]]) { const y = 4.36, r = STAR, q = r / 0.96, d = z - 0.9; B.add(M.pierSign, face(star(r), [], { u0: -q - men * 2 * q, su: 4 * q, v0: -q, sv: 2 * q / v }).translate(x, y, d)); B.add(M.iron, face(star(r)).rotateY(Math.PI).translate(x, y, d - 0.006)); for (const s of [-1, 1]) B.add(M.iron, box(x + s * 0.1 - 0.002, x + s * 0.1 + 0.002, y + r * 0.84, 5.05, d - 0.004, d)); }
}
export function build(ctx) { const B = new Bag('pier-signs'); pierSigns(B, shared(ctx).M, 0); return B.group(); }
