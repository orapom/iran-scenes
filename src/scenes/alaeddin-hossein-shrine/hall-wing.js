// The halls' short south faces beside the shrine, after c2017-4 at 8320 px (east; the west one, dh-west-day, is its mirror image): a narrow and a wide bay between pilasters of herringbone brick with chains of glazed
// lozenges, at the outer corner two tall blind niches of raised brickwork. In each storey: a panel of scrolls with two blue medallions, a panel with a lettered violet field, windows with round heads in deep double
// rims, small fields of star brick between them; in the wide bay a belt of raised star brick stands between the storeys instead of the medallions.
// Anew in pass 19 after os2282, which shows the west one. The words of the violet fields are not drawn yet: the fields stay plain.
import { chainSheet } from './wing-chains.js';
import { belt, dots, fanDark, lettered, medals } from './wing-sheets.js';
import { rng } from '../../tex.js';
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { hline, line } from './facade.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { bricks, sheet } from './long-wall-sheets.js';
import { WING } from './sheet-brick.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-wing', name: { fa: 'نمای جنوبی شبستان‌ها کنار حرم', en: "The halls' south faces beside the shrine" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 11.3, d: 0.5, h: 12.5 },
  sources: ['reference photos c2017-4, os2282, os2095 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-halls-short-south-faces'], budget: { tris: 9000, textures: 9 },
};
const TAU = Math.PI * 2, IVORY = '#ece6da';
const brick = () => sheet(1.0, 0.95, 480, '#cbbb92', (g) => { bricks(g, 1.0, 0.95, 0.12); const b = 0.0475; for (let j = 0; j < 20; j++) { g.fillStyle = 'rgba(112,138,112,0.5)'; g.fillRect(0, j * b, 1, 0.009); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(84,142,132,0.8)'; g.fillRect((i + (j & 1) / 2) * 0.2 - 0.006, j * b, 0.012, b); } } });   // thin turquoise joints between buff bricks (os2282)
// raised bricks in stepped lozenges (upper niche); `s` a repeat
const basket = () => sheet(0.36, 0.36, 760, '#887250', (g) => { const step = 0.06, t = 0.052; for (let j = -1; j < 7; j++) for (let i = -1; i < 7; i++) { const x = i * step, y = j * step, m = ((i + j) % 6 + 6) % 6, n = ((i - j) % 6 + 6) % 6, up = m === 0 || n === 0; g.fillStyle = 'rgba(60,40,14,0.7)'; g.fillRect(x + 0.006, y - 0.008, t, t); g.fillStyle = up ? '#dcc596' : m === 3 && n === 3 ? '#e4d0a2' : '#b59c6c'; g.fillRect(x, y, t, t); if (up) { g.fillStyle = 'rgba(255,244,206,0.4)'; g.fillRect(x, y + t * 0.7, t, t * 0.3); } } });
// small raised stars of cut brick, cream eyes
const stars = () => sheet(0.24, 0.24, 900, '#978056', (g) => { const st = (x, y, r, q, n, col, a = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const t = a + i * Math.PI / n, e = i % 2 ? r * q : r; g.lineTo(x + Math.cos(t) * e, y + Math.sin(t) * e); } g.fillStyle = col; g.fill(); }; for (const [x, y] of [[0, 0], [0.12, 0], [0.24, 0], [0, 0.12], [0.12, 0.12], [0.24, 0.12], [0, 0.24], [0.12, 0.24], [0.24, 0.24]]) { st(x + 0.005, y - 0.007, 0.062, 0.6, 4, 'rgba(58,38,12,0.75)', 0.785); st(x, y, 0.06, 0.6, 4, '#d0b888', 0.785); st(x, y, 0.024, 0.8, 4, '#e6d4a6', 0); st(x + 0.06, y + 0.06, 0.03, 0.62, 4, '#b59d70', 0); } });
export const WING_SHEETS = { wgBrick: [brick, 1], wgChain: [() => chainSheet(false)], wgChainW: [() => chainSheet(true)], wgBasket: [basket, 0.36], wgStar: [stars, 0.24], wgMedN: [medals(2.65)], wgMedW: [medals(3.7)], wgWordN: [lettered(2.65, 0.76, 0.72, 1.93)], wgWordW: [lettered(3.7, 0.76, 0.78, 2.92)], wgBelt: [belt], wgDots: [dots, 0.13], wgFan: [fanDark] };

const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], D = 0.12;
// a window in the wall's depth (os2282): brown timber, a dark fan of coloured glass; below, a bright steel net in a steel frame; above, two leaves with brown blinds behind their panes
function window(B, M, o, z) {
  const w = o.w / 2, sp = o.spring, zi = z - 0.2; B.add(M.wgBrick, reveal(arch(o), z, zi)); B.add(M.mold, moulding(arch(o, 14), 0.09, 0.05)); B.add(M.wgFan, face(arch({ ...o, y0: sp }), [], { u0: o.x - w, su: o.w, v0: sp, sv: w }).translate(0, 0, zi)); B.add(M.semDoor, moulding(arch({ ...o, w: o.w - 0.12, y0: o.y0 + 0.06, apex: o.apex - 0.06 }), 0.06, 0.07, true).translate(0, 0, zi)); B.add(M.semDoor, box(o.x - w, o.x + w, sp - 0.05, sp + 0.04, zi, zi + 0.08));
  if (o.up) { B.add(M.wgBlind, face(rect(o.x - w, o.x + w, o.y0, sp)).translate(0, 0, zi)); if (o.big) B.add(M.semDoor, box(o.x - 0.035, o.x + 0.035, o.y0, sp, zi, zi + 0.075)); for (const y of [0.33, 0.66]) B.add(M.semDoor, box(o.x - w, o.x + w, o.y0 + (sp - o.y0) * y - 0.01, o.y0 + (sp - o.y0) * y + 0.01, zi, zi + 0.02)); return; }
  B.add(M.dark, face(rect(o.x - w, o.x + w, o.y0, sp)).translate(0, 0, zi)); const x0 = o.x - w + 0.02, x1 = o.x + w - 0.02, y0 = o.y0 + 0.02, y1 = sp - 0.03, zn = zi + 0.12, nx = Math.round((x1 - x0) / 0.085), ny = Math.round((y1 - y0) / 0.085); for (const [a, b, c, d] of [[x0, x1, y0, y0 + 0.05], [x0, x1, y1 - 0.05, y1], [x0, x0 + 0.05, y0, y1], [x1 - 0.05, x1, y0, y1]]) B.add(M.wgSteel, box(a, b, c, d, zn - 0.02, zn + 0.02));
  for (let i = 1; i < nx; i++) B.add(M.wgSteel, box(x0 + (x1 - x0) * i / nx - 0.009, x0 + (x1 - x0) * i / nx + 0.009, y0, y1, zn - 0.006, zn + 0.006)); for (let i = 1; i < ny; i++) B.add(M.wgSteel, box(x0, x1, y0 + (y1 - y0) * i / ny - 0.009, y0 + (y1 - y0) * i / ny + 0.009, zn - 0.006, zn + 0.006));
}
export function wingFace(B, M, west = false) {   // west: its mirror image, with the words of its own pilasters (wing-chains.js)
  const { W, H, wins } = WING, O = wins.flatMap(([x, w]) => [[6.35, 8.42], [1.75, 3.98]].map(([y0, top]) => { const big = w > 1, ww = big ? w * 0.94 : 0.56, t = big ? top : top - 0.28; return { x, w: ww, y0, spring: t - ww / 2, apex: t, round: true, big, up: y0 > 5 }; }));
  const bays = [[0.25, 2.9, 'N'], [4.2, 7.9, 'W']], piers = [[3.15, 4.0], [8.1, 8.95], [10.35, 11.2]], niche = [[6.55, 10.1, 'wgBasket'], [1.8, 5.4, 'wgStar']].map(([y0, y1, m]) => [{ x: 9.65, w: 0.94, y0, spring: y1 - 0.47, apex: y1, round: true }, m]);
  B.add(M.wgBrick, face(rect(0, W, 0, H), [...O.map((o) => arch(o)), ...niche.map(([o]) => arch(o))]));
  // the bays lie a hand deep between raised frames; the pilasters stand forward
  for (const [i, [a, b]] of piers.entries()) { B.add(west ? M.wgChainW : M.wgChain, face(rect(a, b, 1.65, 10.75), [], west ? { u0: b + (2 - i) * (b - a), su: -3 * (b - a), v0: 1.65, sv: 9.1 } : { u0: a, su: b - a, v0: 1.65, sv: 9.1 }).translate(0, 0, D)); B.add(M.wgTie, box(a - 0.1, b + 0.1, 6.18, 6.218, D + 0.05, D + 0.085)); for (const x of [a - 0.06, b + 0.06]) B.add(M.wgTie, box(x - 0.015, x + 0.015, 6.185, 6.213, 0, D + 0.06)); for (const [x, s] of [[a, -1], [b, 1]]) B.add(M.wgBrick, box(Math.min(x, x + s * 0.004), Math.max(x, x + s * 0.004), 1.65, 10.75, 0, D)); for (const x of [a - 0.09, b]) line(B, M, x, x + 0.09, 1.6, 10.75); }
  for (const [o, m] of niche) { B.add(M.wgBrick, reveal(arch(o), 0, -0.16)); B.add(M[m], face(arch(o), [], { u0: o.x }).translate(0, 0, -0.16)); B.add(M.mold, moulding(arch(o), 0.08, 0.06)); B.add(M.wgStar, face(rect(9.08, 10.24, o.spring + 0.12, o.apex + 0.42), [arch({ ...o, w: o.w + 0.17, apex: o.apex + 0.085, y0: o.spring + 0.121 })]).translate(0, 0, 0.01)); hline(B, M, 9.05, 10.26, o.apex + 0.42, o.apex + 0.5, 0.06); }
  for (const o of O) window(B, M, o, 0);
  for (const [a, b, n] of bays) for (const [med, word] of [[9.84, 8.86], [5.36, 4.5]]) {
    const w = b - a, frame = (y0, y1) => { hline(B, M, a - 0.05, b + 0.05, y1, y1 + 0.09, 0.1); hline(B, M, a - 0.05, b + 0.05, y0 - 0.07, y0, 0.06); };
    if ((n === 'W' || west) && med < 6) { B.add(M.wgBelt, face(rect(a, b, med, med + 0.76), [], { u0: a, v0: med, su: 0.44, sv: 0.38 }).translate(0, 0, 0.02)); frame(med, med + 0.76); } else { B.add(M[`wgMed${n}`], face(rect(a, b, med, med + 0.72), [], { u0: a, su: w, v0: med, sv: 0.72 }).translate(0, 0, 0.012)); frame(med, med + 0.72); }
    B.add(M[`wgWord${n}`], face(rect(a, b, word, word + 0.76), [], { u0: a, su: w, v0: word, sv: 0.76 }).translate(0, 0, 0.012)); frame(word, word + 0.76);
    // star brick between the windows' heads
    const top = word - 0.08, L = O.filter((o) => o.x > a && o.x < b && o.up === med > 6).sort((p, q) => p.x - q.x), big = L.find((o) => o.big); for (const o of L) if (!o.big) { const x0 = o.x < big.x ? a + 0.04 : big.x + big.w / 2 + 0.24, x1 = o.x < big.x ? big.x - big.w / 2 - 0.24 : b - 0.04; const y0 = o.apex + 0.14, y1 = top - 0.04; B.add(M.wgDots, face(rect(x0, x1, y0, y1)).translate(0, 0, 0.014)); for (const [p, q, t, v] of [[x0, x1, y1 - 0.02, y1], [x0, x0 + 0.02, y0, y1], [x1 - 0.02, x1, y0, y1]]) B.add(o.up ? M.redBrick : M.stripe, box(p, q, t, v, 0, 0.022)); }
  }
  B.add(M.plinth, box(0, W, 0, 1.6, 0, 0.12)); hline(B, M, 0, W, 10.74, 10.86, 0.14); hline(B, M, 0, W, 11.78, 11.92, 0.12);
  { const y0 = 10.86, y1 = 11.78; B.add(M.lwBand, face(rect(0.03, W - 0.03, y0, y1), [], { u0: 0.03, su: W - 0.06, v0: y0, sv: y1 - y0 }).translate(0, 0, 0.012)); }
  // two small air conditioners hung in windows (c2017-4)
  for (const [x, y, w] of [[1.35, 6.36, 0.62], [7.32, 1.62, 0.66]]) { B.add(M.cabin, box(x - w / 2, x + w / 2, y, y + 0.42, -0.1, 0.36)); B.add(M.louvreGrey, box(x - w / 2 + 0.05, x + w / 2 - 0.05, y + 0.06, y + 0.36, 0.36, 0.364)); for (let i = 0; i < 6; i++) B.add(M.cabin, box(x - w / 2 + 0.05, x + w / 2 - 0.05, y + 0.08 + i * 0.05, y + 0.1 + i * 0.05, 0.36, 0.372)); }
}
export function build(ctx) { const B = new Bag('hall-wing'); wingFace(B, shared(ctx).M); return B.group(); }
