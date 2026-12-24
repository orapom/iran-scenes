// The halls' short south faces beside the shrine, after c2017-4 at 8320 px (east; the west one, dh-west-day, is its mirror image): a narrow and a wide bay between pilasters of herringbone brick with chains of glazed
// lozenges, at the outer corner two tall blind niches of raised brickwork. In each storey: a panel of scrolls with two blue medallions, a panel with a lettered violet field, windows with round heads in deep double
// rims, small fields of star brick between them; in the wide bay a belt of raised star brick stands between the storeys instead of the medallions.
// The words of the four violet fields are not read (LIST 69): the fields stay plain.
import { rng } from '../../tex.js';
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { hline, line } from './facade.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { bricks, panel, sheet } from './long-wall-sheets.js';
import { windowIn } from './long-wall.js';
import { WING } from './sheet-brick.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-wing', name: { fa: 'نمای جنوبی شبستان‌ها کنار حرم', en: "The halls' south faces beside the shrine" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 11.3, d: 0.5, h: 12.5 },
  sources: ['reference photo c2017-4 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-halls-short-south-faces'], budget: { tris: 9000, textures: 9 },
};
const TAU = Math.PI * 2, IVORY = '#ece6da';
const brick = () => sheet(1.0, 0.95, 480, '#cbbb92', (g) => bricks(g, 1.0, 0.95, 0.3));
// short raised bricks slanting left and right by turns, chains of lozenges point to point: three in dark blue-brown glaze, then two in dull turquoise; 0.85 x 9.1
const chain = () => { const w = 0.85, h = 9.1, px = 300, [c, g] = canvas(Math.round(w * px), Math.round(h * px)), R = rng(8); g.setTransform(px, 0, 0, -px, 0, h * px); g.fillStyle = '#8c774e'; g.fillRect(0, 0, w, h); const L = 0.17, b = 0.05; let i = 0;
  for (let x = 0; x < w + L; x += L * 0.72) { i++; for (let y = -0.2; y < h + 0.2; y += b * 1.36) { g.save(); g.translate(x, y); g.rotate(i % 2 ? 0.72 : -0.72); const v = 0.9 + R() * 0.2; g.fillStyle = `rgb(${206 * v | 0},${180 * v | 0},${128 * v | 0})`; g.fillRect(-L / 2, -b * 0.42, L, b * 0.84); g.fillStyle = 'rgba(255,240,196,0.3)'; g.fillRect(-L / 2, b * 0.22, L, b * 0.2); g.restore(); } }
  const dot = (x, y, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y + s); g.lineTo(x + s, y); g.lineTo(x, y - s); g.fill(); }, loz = (y, a, col, s, st) => { for (let q = 0; q < 4; q++) { const n = Math.round(a / st); for (let k = 0; k <= n; k++) { const f = k / n; dot(w / 2 + (q % 2 ? 1 : -1) * a * f, y + (q < 2 ? 1 : -1) * a * (1 - f), s, col); } } };
  let y = 0.1; for (let k = 0; y < h - 0.3; k++) { if (k % 2) { for (const [m, a] of [[0.34, 0.34], [0.9, 0.2], [1.44, 0.34]]) loz(y + m, a, '#5f8a80', 0.021, 0.048); y += 1.78; } else { for (const [m, a] of [[0.21, 0.21], [0.79, 0.36], [1.37, 0.21]]) loz(y + m, a, '#2a2230', 0.034, 0.052); for (const e of [-0.07, 0.07]) { dot(w / 2, y + 0.79 + e, 0.042, '#5f8a80'); dot(w / 2, y + 0.79 + e, 0.018, '#d8c27a'); } y += 1.58; } } return tex(c); };
// raised bricks in stepped lozenges (upper niche); `s` a repeat
const basket = () => sheet(0.36, 0.36, 760, '#887250', (g) => { const step = 0.06, t = 0.052; for (let j = -1; j < 7; j++) for (let i = -1; i < 7; i++) { const x = i * step, y = j * step, m = ((i + j) % 6 + 6) % 6, n = ((i - j) % 6 + 6) % 6, up = m === 0 || n === 0; g.fillStyle = 'rgba(60,40,14,0.7)'; g.fillRect(x + 0.006, y - 0.008, t, t); g.fillStyle = up ? '#dcc596' : m === 3 && n === 3 ? '#e4d0a2' : '#b59c6c'; g.fillRect(x, y, t, t); if (up) { g.fillStyle = 'rgba(255,244,206,0.4)'; g.fillRect(x, y + t * 0.7, t, t * 0.3); } } });
// small raised stars of cut brick, cream eyes
const stars = () => sheet(0.24, 0.24, 900, '#978056', (g) => { const st = (x, y, r, q, n, col, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const t = a + i * Math.PI / n, e = i % 2 ? r * q : r; g.lineTo(x + Math.cos(t) * e, y + Math.sin(t) * e); } g.fillStyle = col; g.fill(); }; for (const [x, y] of [[0, 0], [0.12, 0], [0.24, 0], [0, 0.12], [0.12, 0.12], [0.24, 0.12], [0, 0.24], [0.12, 0.24], [0.24, 0.24]]) { st(x + 0.005, y - 0.007, 0.062, 0.6, 4, 'rgba(58,38,12,0.75)', 0.785); st(x, y, 0.06, 0.6, 4, '#d0b888', 0.785); st(x, y, 0.024, 0.8, 4, '#e6d4a6', 0); st(x + 0.06, y + 0.06, 0.03, 0.62, 4, '#b59d70', 0); } });
// a panel of ivory scrolls on dove grey with two lobed blue medallions in cream petals; w x 0.72
const medals = (w) => () => sheet(w, 0.72, 400, '#c3bcc0', (g) => {
  const R = rng(31), h = 0.72, b = 0.075, n = Math.round(w / 0.1); for (let i = 0; i < n; i++) for (const y of [b / 2, h - b / 2]) { g.fillStyle = i % 2 ? '#8a5a62' : '#5a6488'; g.beginPath(); g.arc((i + 0.5) * w / n, y, 0.02, 0, TAU); g.fill(); g.fillStyle = IVORY; g.beginPath(); g.arc((i + 0.5) * w / n, y, 0.008, 0, TAU); g.fill(); } g.fillStyle = IVORY; g.fillRect(b - 0.01, b - 0.01, w - 2 * b + 0.02, h - 2 * b + 0.02); g.fillStyle = '#74778a'; g.fillRect(b, b, w - 2 * b, h - 2 * b);
  g.save(); g.beginPath(); g.rect(b, b, w - 2 * b, h - 2 * b); g.clip(); for (const x of [0.05, 0.5, 0.95]) { g.fillStyle = 'rgba(92,150,160,0.75)'; g.beginPath(); g.ellipse(w * x, h / 2, 0.17, 0.2, 0, 0, TAU); g.fill(); }
  g.lineCap = 'round'; const curl = (x, y, r, a0, s) => { for (const [q, col] of [[0.028, '#4a4258'], [0.017, IVORY]]) { g.strokeStyle = col; g.lineWidth = q; g.beginPath(); for (let i = 0; i <= 30; i++) { const t = i / 30, e = r * (1 - 0.82 * t), a = a0 + s * t * 8; g.lineTo(x + Math.cos(a) * e, y + Math.sin(a) * e); } g.stroke(); } g.fillStyle = '#b5606c'; g.beginPath(); g.arc(x, y, 0.018, 0, TAU); g.fill(); }; const m = Math.round(w / 0.21); for (let i = 0; i <= m; i++) for (const j of [0, 1]) curl(i * w / m, h * (j ? 0.72 : 0.28), 0.115, R() * TAU, (i + j) % 2 ? 1 : -1); for (let i = 0; i < w * 60; i++) { g.fillStyle = R() < 0.6 ? IVORY : '#c98a8e'; g.beginPath(); g.arc(b + R() * (w - 2 * b), b + R() * (h - 2 * b), 0.007 + R() * 0.006, 0, TAU); g.fill(); }
  for (const f of [0.27, 0.73]) { const x = w * f, y = h / 2, lobe = (r, sx, k, e) => { g.beginPath(); for (let i = 0; i < 96; i++) { const a = i / 96 * TAU, q = r * (1 + e * Math.cos(a * k)); g.lineTo(x + Math.cos(a) * q * sx, y + Math.sin(a) * q); } g.closePath(); }; lobe(0.275, 1.1, 12, 0.07); g.fillStyle = '#6a3f4a'; g.fill(); lobe(0.26, 1.1, 12, 0.07); g.fillStyle = '#ead9bd'; g.fill(); for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; g.fillStyle = '#b0626a'; g.beginPath(); g.arc(x + Math.cos(a) * 0.225, y + Math.sin(a) * 0.205, 0.014, 0, TAU); g.fill(); } lobe(0.165, 1.12, 4, 0.1); g.fillStyle = '#1f5f8c'; g.fill(); lobe(0.15, 1.12, 4, 0.1); g.fillStyle = '#3f9cc0'; g.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillStyle = '#9fd3de'; g.beginPath(); g.ellipse(x + Math.cos(a) * 0.075, y + Math.sin(a) * 0.075, 0.03, 0.012, a, 0, TAU); g.fill(); } g.fillStyle = '#e9d9a0'; g.beginPath(); g.arc(x, y, 0.02, 0, TAU); g.fill(); } g.restore(); });
export const WING_SHEETS = { wgBrick: [brick, 1], wgChain: [chain], wgBasket: [basket, 0.36], wgStar: [stars, 0.24], wgMedN: [medals(2.65)], wgMedW: [medals(3.7)], wgWordN: [() => panel(2.65, 0.76, 0.72, 1.93, 300)], wgWordW: [() => panel(3.7, 0.76, 0.86, 2.84, 300)] };

const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], D = 0.12;
export function wingFace(B, M) {
  const { W, H, wins } = WING, O = wins.flatMap(([x, w]) => [[6.35, 8.42], [1.75, 3.98]].map(([y0, top]) => { const big = w > 1, ww = big ? w * 0.94 : 0.56, t = big ? top : top - 0.28; return { x, w: ww, y0, spring: t - ww / 2, apex: t, round: true, big, up: y0 > 5 }; }));
  const bays = [[0.25, 2.9, 'N'], [4.2, 7.9, 'W']], piers = [[3.15, 4.0], [8.1, 8.95], [10.35, 11.2]], niche = [[6.55, 10.1, 'wgBasket'], [1.8, 5.4, 'wgStar']].map(([y0, y1, m]) => [{ x: 9.65, w: 0.94, y0, spring: y1 - 0.47, apex: y1, round: true }, m]);
  B.add(M.wgBrick, face(rect(0, W, 0, H), [...O.map((o) => arch(o)), ...niche.map(([o]) => arch(o))]));
  // the bays lie a hand deep between raised frames; the pilasters stand forward
  for (const [a, b] of piers) { B.add(M.wgChain, face(rect(a, b, 1.65, 10.75), [], { u0: a, su: b - a, v0: 1.65, sv: 9.1 }).translate(0, 0, D)); for (const [x, s] of [[a, -1], [b, 1]]) B.add(M.wgBrick, box(Math.min(x, x + s * 0.004), Math.max(x, x + s * 0.004), 1.65, 10.75, 0, D)); for (const x of [a - 0.09, b]) line(B, M, x, x + 0.09, 1.6, 10.75); }
  for (const [o, m] of niche) { B.add(M.wgBrick, reveal(arch(o), 0, -0.16)); B.add(M[m], face(arch(o), [], { u0: o.x }).translate(0, 0, -0.16)); B.add(M.mold, moulding(arch(o), 0.08, 0.06)); B.add(M.wgStar, face(rect(9.08, 10.24, o.spring + 0.12, o.apex + 0.42), [arch({ ...o, w: o.w + 0.17, apex: o.apex + 0.085, y0: o.spring + 0.121 })]).translate(0, 0, 0.01)); hline(B, M, 9.05, 10.26, o.apex + 0.42, o.apex + 0.5, 0.06); }
  for (const o of O) { const q = { ...o, net: o.big && !o.up }; B.add(M.wgBrick, reveal(arch(o), 0, -0.08)); windowIn(B, M, q, -0.06); }
  for (const [a, b, n] of bays) for (const [med, word] of [[9.84, 8.86], [5.36, 4.5]]) {
    const w = b - a, frame = (y0, y1) => { hline(B, M, a - 0.05, b + 0.05, y1, y1 + 0.09, 0.1); hline(B, M, a - 0.05, b + 0.05, y0 - 0.07, y0, 0.06); };
    if (n === 'W' && med < 6) { B.add(M.wgStar, face(rect(a, b, med, med + 0.76)).translate(0, 0, 0.02)); frame(med, med + 0.76); } else { B.add(M[`wgMed${n}`], face(rect(a, b, med, med + 0.72), [], { u0: a, su: w, v0: med, sv: 0.72 }).translate(0, 0, 0.012)); frame(med, med + 0.72); }
    B.add(M[`wgWord${n}`], face(rect(a, b, word, word + 0.76), [], { u0: a, su: w, v0: word, sv: 0.76 }).translate(0, 0, 0.012)); frame(word, word + 0.76);
    // star brick between the windows' heads
    const top = word - 0.08, L = O.filter((o) => o.x > a && o.x < b && o.up === med > 6).sort((p, q) => p.x - q.x), big = L.find((o) => o.big); for (const o of L) if (!o.big) { const x0 = o.x < big.x ? a + 0.04 : big.x + big.w / 2 + 0.24, x1 = o.x < big.x ? big.x - big.w / 2 - 0.24 : b - 0.04; B.add(M.wgStar, face(rect(x0, x1, o.apex + 0.24, top - 0.04)).translate(0, 0, 0.014)); }
  }
  B.add(M.plinth, box(0, W, 0, 1.6, 0, 0.12)); hline(B, M, 0, W, 10.74, 10.86, 0.14); hline(B, M, 0, W, 11.78, 11.92, 0.12);
  { const y0 = 10.86, y1 = 11.78; B.add(M.lwBand, face(rect(0.03, W - 0.03, y0, y1), [], { u0: 0.03, su: W - 0.06, v0: y0, sv: y1 - y0 }).translate(0, 0, 0.012)); }
  // two small air conditioners hung in windows (c2017-4)
  for (const [x, y, w] of [[1.35, 6.36, 0.62], [7.32, 1.62, 0.66]]) { B.add(M.cabin, box(x - w / 2, x + w / 2, y, y + 0.42, -0.1, 0.36)); B.add(M.louvreGrey, box(x - w / 2 + 0.05, x + w / 2 - 0.05, y + 0.06, y + 0.36, 0.36, 0.364)); for (let i = 0; i < 6; i++) B.add(M.cabin, box(x - w / 2 + 0.05, x + w / 2 - 0.05, y + 0.08 + i * 0.05, y + 0.1 + i * 0.05, 0.36, 0.372)); }
}
export function build(ctx) { const B = new Bag('hall-wing'); wingFace(B, shared(ctx).M); return B.group(); }
