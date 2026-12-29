// The inscriptions of the east face, read on photo c2017-4 at 8320 px (NOTES.md#inscriptions): the long band, sura al-Insan from the
// middle of verse 11, where it comes round from the halls, to its end and «صدق الله العلي العظيم»; and in the three long panels the
// end of sura as-Saffat. The west face: westBand below.
import { Group } from 'three';
import { arab } from '../../lib/shrine/ornament.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { Bag, face } from './kit.js';
import { shared } from './context.js';
import { HALL, SIDE } from './plan.js';
import { canvas, tex } from './sheets.js';
import { inscription } from '../../lib/script/inscription.js';
import FAR from './letters/east-band.far.js';
import WEST from './letters/west-band.far.js';
import WING from './letters/insan-wing.far.js';

// by night the court's white lamps reach the bands from below (os1183)
export const NIGHT = { from: 'below', color: '#dbe5ff', strength: 1, out: 1.6, off: 1.4 };
export const LANE = { ...NIGHT, color: '#ffe0ae', strength: 0.3 };   // the halls' long walls: only the lane's own weak, warm lamps
export const meta = {
  id: 'alaeddin-hossein-shrine/side-band', name: { fa: 'کتیبهٔ نمای شرقی', en: 'The inscriptions of the east face' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18.4, d: 0.02, h: 5.9 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inscriptions', 'reference photo c2017-4 (SOURCES.md)'],
  budget: { tris: 10, textures: 1 },
};
// the panel of turquoise scrolls a line begins or ends with, the navy ground rounded into it (bl18, c2017-4)
function endPanel(g, x, y, w, h, right = false) { const P = tilePainter({ W: Math.round(w), H: Math.round(h), w: w / h, h: 1, seed: 9 }); arab(P, P.rect(0, 0, w / h, 1), { ground: '#5f9aa2', line: '#8fb7b8', cols: ['#8c4a3a', '#d8c27a', '#2c4a86'], rep: 0.5, weight: 0.8, grid: false }); g.save(); g.beginPath(); if (right) { g.moveTo(x + w, y); g.lineTo(x, y); g.quadraticCurveTo(x + h * 0.32, y + h / 2, x, y + h); g.lineTo(x + w, y + h); } else { g.moveTo(x, y); g.lineTo(x + w, y); g.quadraticCurveTo(x + w - h * 0.32, y + h / 2, x + w, y + h); g.lineTo(x, y + h); } g.clip(); g.drawImage(P.cv, x, y); g.restore(); }
const T0 = 1.12, T1 = 19.5, MID = (T0 + T1) / 2, H = 1024;
export function sideBandSheet(k = 1) {
  const W = Math.round(4096 * k), h = Math.round(H / 3 * k), [c, g] = canvas(W, h * 3), ink = '#eef0f4', P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 6 });
  arab(P, P.rect(0, 0, W / h, 1), { ground: '#12229a', line: '#1c2ea6', cols: ['#2436ac', '#1c2ea6', '#2a3cb2'], rep: 0.4, weight: 0.8, grid: false }); for (const i of [0, 1, 2]) g.drawImage(P.cv, 0, i * h);
  endPanel(g, 0, h, h * 0.86, h);      // the words themselves stand before it, drawn after the original (longBand)
  return tex(c, false);
}
// the band on the halls' south face beside the east side: the verses before those (which words: proven by its long strokes, NOTES.md): ground and end panel only
export function wingBandSheet(k = 1) {
  const W = Math.round(3584 * k), h = Math.round(208 * k), [c, g] = canvas(W, h), P = tilePainter({ W, H: h, w: W / h, h: 1, seed: 7 }); arab(P, P.rect(0, 0, W / h, 1), { ground: '#12229a', line: '#2034a8', cols: ['#2a3eb0', '#2034a8', '#3448b8'], rep: 0.4, weight: 0.8, grid: false }); g.drawImage(P.cv, 0, 0);
  endPanel(g, W - W / 11.08 * 0.85, 0, W / 11.08 * 0.85, h, true); return tex(c, false);      // the words stand before it (wingBand)
}
// the long band's words, drawn stroke by stroke after the original (letters/insan.draw): 17.8 m from the corner of the halls to the panel of scrolls
// the west face's band, sura 62, drawn after the flat picture of 2020 and a night photo (letters/west-jumua.draw): from the halls to «بئس مثل القوم» (62:5), and at the minaret the basmala and the beginning of 62:1.
// What lies between, 5.3 m, no picture shows word by word: plain ground
// the flower panel's lobed rim at the band's north end, read off the flat picture of 2022
const RIM = [[0, 1], [0, 0], [0.9896, 0.000], [0.9932, 0.064], [0.9943, 0.144], [0.9966, 0.204], [0.9978, 0.260], [0.9974, 0.350], [0.9998, 0.480], [0.9994, 0.598], [0.9977, 0.688], [0.9970, 0.778], [0.9940, 0.870], [0.9920, 0.940], [0.9900, 1.000]];
// the west face: the basmala and sura 62 as far as «آمنوا» of its ninth verse, one band from the flower panel at the north end to the halls' corner, where jumua9 goes on
export function westBand(ctx) {
  const G = new Group(), [y0, y1] = SIDE.band, w = 17.846; G.name = 'west-band';
  const m = inscription(ctx, { from: () => import('./letters/west-band.js'), far: WEST, id: 'west-band', look: 'tile', ink: '#eceef4', signs: '#a9b0d2', ground: '#12229a', edge: ['#17183e', 0.0015],
    width: w, height: 0.7124, frame: [], near: 60, calm: 0.12, rough: 0.32, env: 0.4, lit: NIGHT, outline: RIM });
  m.rotation.y = -Math.PI / 2; m.position.set(-SIDE.x - 0.014, (y0 + y1) / 2, 11.5 - (T1 - 0.02 - w / 2)); G.add(m); return G;
}
export function longBand(ctx) {
  const w = 17.8, m = inscription(ctx, { from: () => import('./letters/east-band.js'), far: FAR, id: 'insan', look: 'tile', ink: '#eceef4', signs: '#a9b0d2', ground: '#12229a', edge: ['#17183e', 0.0015], width: w, height: 0.7124, frame: [], near: 60, calm: 0.12, rough: 0.32, env: 0.4, lit: NIGHT }), [y0, y1] = SIDE.band;
  m.rotation.y = Math.PI / 2; m.position.set(SIDE.x + 0.014, (y0 + y1) / 2, 11.5 - (T1 - 0.02 - w / 2)); return m;
}
// the halls' south face, east wing: the basmala and 76:1 to 76:10, from the panel of scrolls to the inner corner, where longBand goes on (letters/insan-wing.draw: which strokes follow the photo and which are ours)
export function wingBand(ctx) {
  const w = 10.23, m = inscription(ctx, { from: () => import('./letters/insan-wing.js'), far: WING, id: 'insan-wing', look: 'tile', ink: '#eceef4', under: { dim: '#a9b0d2' }, ground: '#12229a', edge: ['#17183e', 0.0015], width: w, height: 0.66, frame: [], near: 60, calm: 0.12, rough: 0.32, env: 0.4, lit: NIGHT });
  m.position.set(SIDE.x + 0.12 + w / 2, 11.31, HALL.z0 + 0.028); return m;
}
// in the wall's own frame (sides.js): x along the wall from the minaret, the face at z = 0
export function sideBand(B, m, z = 0.012) {
  const [y0, y1] = SIDE.band, a = y0 + 0.14, b = y1 - 0.14, put = (x0, x1, p, q, u0, u1, row) => B.add(m, face([[x0, p], [x1, p], [x1, q], [x0, q]], [], { u0: x0 - u0 * (x1 - x0) / (u1 - u0), su: (x1 - x0) / (u1 - u0), v0: p - (2 - row) * (q - p), sv: 3 * (q - p) }).translate(0, 0, z));
  put(MID, T1, a, b, 0, 1, 0); put(T0, MID, a, b, 0, 1, 1);
}
export function build(ctx) { const B = new Bag('side-band'); sideBand(B, shared(ctx).M.sideBand, 0); return B.group(false); }
