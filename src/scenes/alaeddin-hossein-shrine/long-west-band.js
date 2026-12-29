// The closed piece of written band on the west long wall between the southern joint and the middle entrance, after four near photos of 17 Sept 2022 (52451703025, 52451528619, 52451256106, 52451525574): the basmala, sura 109 and
// «صدق الله العلي العظيم» in white thuluth on dark navy, one line running through the middle of two storeys; ends of sky-blue tile with yellow stars of flowers and pink roses, a line of gold, a white border of wine rosettes and
// blue leaves by turns. The panel was solved from the photos: 10.15 x 1.02 m, its field 12.2 times as long as high (NOTES.md, P29-52 to 55).
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { rng } from '../../tex.js';
import { rosette } from './khatai.js';
import { HALL } from './plan.js';
import { LANE } from './side-band.js';
import { shaped } from './shaped.js';
import FAR from './letters/long-west-kafirun.far.js';
import FARP from './letters/portal-buyut.far.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/long-west-band', name: { fa: 'کتیبهٔ سورهٔ کافرون بر دیوار بلند غربی', en: 'Band with sura al-Kafirun on the long west wall' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 9.06, d: 0, h: 1.02 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-west-long-walls-band-between-the-joint-and-the-middle-entrance-pass-29', 'reference photos hel2022 (SOURCES.md)'], budget: { tris: 200, textures: 2 },
};
export const PIECE = { w: 9.06, h: 1.02, from: 2.9, y0: 10.78, x: 9.06 / 10.15 };   // from: metres from the middle of the entrance to the panel's edge
const TAU = Math.PI * 2, F = { x: 1.084, y: 0.187, w: 7.92, h: 0.647 }, NAVY = '#101c5e';
// the field's lobed outline: thousandths of its height, from its upper left
const RIM = '330,0 282,82 264,140 192,194 136,254 106,336 42,422 20,482 28,562 64,626 102,670 130,760 190,826 252,870 266,926 302,1000 11628,1000 11640,984 11714,982 11742,964 11782,902 11802,842 11864,802 11924,742 11974,640 12040,552 12062,494 12050,414 12018,360 11974,310 11938,212 11872,144 11806,96 11792,44 11764,0'.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return [x / 12100 * F.w, y / 1000 * F.h]; });
export function pieceSheet(g, { w = 10.15, h = PIECE.h, F: f = F, rim = RIM, bx = 0.198, navy = NAVY, sky = '#1f84b8' } = {}) {   // metres, y up
  const R = rng(109), by = f.y - 0.006, c = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, leaf = (x, y, a, l, b, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, b * 2, l, 0); g.quadraticCurveTo(0, -b * 2, -l, 0); g.fill(); g.restore(); };
  g.fillStyle = '#eceaf0'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  // the border: a wine rosette, a blue leaf curled about a small red heart with ochre at its edges, 0.25 m a pair
  const unit = (x, y, a, i) => { g.save(); g.translate(x, y); g.rotate(a); if (i % 2) { rosette(g, 0, 0, 0.045, 8, ['#8a4a5c', '#d9cfd8', '#6f8fc0'], null); for (const s of [-1, 1]) { leaf(s * 0.066, 0.045, s * 0.7, 0.026, 0.006, '#2f4a3a'); leaf(s * 0.066, -0.045, -s * 0.7, 0.026, 0.006, '#2f4a3a'); } } else { for (const [s, col] of [[1, '#1678b0'], [-1, '#1b8cc4']]) { g.fillStyle = col; g.beginPath(); g.ellipse(s * 0.024, s * 0.012, 0.05, 0.034, 0.55, 0, TAU); g.fill(); g.strokeStyle = '#1c2a58'; g.lineWidth = 0.005; g.stroke(); leaf(s * 0.05, -s * 0.028, 0.9, 0.024, 0.006, '#d29a2e'); } c(0, 0, 0.017, '#a3503f'); } g.restore(); };
  const n = Math.round(w / 0.127); for (let i = 0; i < n; i++) for (const s of [0, 1]) unit((i + 0.5) * w / n, s ? h - by / 2 : by / 2, s ? Math.PI : 0, i); for (let j = 0; j < 5; j++) for (const s of [0, 1]) unit(s ? w - bx / 2 : bx / 2, by + (j + 0.5) / 5 * (h - 2 * by), Math.PI / 2, j);
  g.fillStyle = '#23263a'; for (const [a, b, e, f] of [[0, 0, w, 0.01], [0, h - 0.01, w, 0.01], [0, 0, 0.01, h], [w - 0.01, 0, 0.01, h]]) g.fillRect(a, b, e, f);
  g.fillStyle = '#d9a02c'; g.fillRect(bx, by, w - 2 * bx, h - 2 * by); g.save(); g.beginPath(); g.rect(bx + 0.016, by + 0.016, w - 2 * bx - 0.032, h - 2 * by - 0.032); g.clip(); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  // the flowered ends, alike above and below the middle, the right one the left one's mirror image
  for (const m of [0, 1]) for (const v of [0, 1]) { g.save(); if (m) { g.translate(w, 0); g.scale(-1, 1); } if (v) { g.translate(0, h); g.scale(1, -1); } const x0 = bx + 0.016, y0 = by + 0.016;
    for (let i = 0; i < 60; i++) leaf(x0 + R() * 1.25, y0 + R() * 0.32, R() * TAU, 0.022 + R() * 0.018, 0.007, '#1f3f2c'); for (const [x, y, r] of [[0.14, 0.085, 0.066], [0.56, 0.09, 0.062], [0.98, 0.07, 0.055], [0.62, 0.27, 0.05]]) rosette(g, x0 + x, y0 + y, r, 6, ['#edb52a', '#f4cf57', '#7d3d22'], null);
    for (const [x, y, r] of [[0.42, 0.18, 0.068], [0.86, 0.2, 0.055]]) { rosette(g, x0 + x, y0 + y, r, 12, ['#d98a9c', '#efbcc6', '#a8485e'], null); } for (const [x, y] of [[0.3, 0.05], [0.1, 0.22], [0.13, 0.3], [0.72, 0.06], [0.28, 0.3], [0.5, 0.32], [0.76, 0.3]]) { leaf(x0 + x, y0 + y, 0.3, 0.032, 0.012, '#b8475c'); leaf(x0 + x + 0.012, y0 + y + 0.004, 0.3, 0.018, 0.008, '#f0ccd2'); } for (const [x, y] of [[0.22, 0.19], [0.25, 0.27]]) rosette(g, x0 + x, y0 + y, 0.032, 5, ['#26337c', '#5668b0', '#e8d9a0'], null); g.restore(); }
  const path = () => { g.beginPath(); rim.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](f.x + x, f.y + f.h - y)); g.closePath(); }; path(); g.lineJoin = 'round'; g.lineWidth = 0.036; g.strokeStyle = '#d9a02c'; g.stroke(); g.fillStyle = navy; g.fill(); g.restore();
}
// the words, in the west wall's own frame (x southward from the halls' southern corner), never mirrored
export function kafirun(ctx) {
  const m = inscription(ctx, { from: () => import('./letters/long-west-kafirun.js'), far: FAR, id: 'long-west-kafirun', look: 'tile', ink: '#eceef4', signs: '#dfe2ee', ground: NAVY, edge: ['#0b1240', 0.0015], width: F.w, height: F.h, frame: [], near: 45, calm: 0.12, rough: 0.32, env: 0.4, lit: LANE });
  shaped(m, RIM.map(([x, y]) => [x - F.w / 2, F.h / 2 - y]), F.w, F.h); m.scale.x = PIECE.x; m.position.set(HALL.butt[1] + PIECE.from + PIECE.w / 2 - HALL.z0, PIECE.y0 + F.y + F.h / 2, 0.022); return m;
}
// the plate over the first entrance from the south (the museum and library), 52450730127: the beginning of 24:36 in white thuluth, two storeys over and under one long line; flowered ends and border like the band's, its blue nearer to violet.
// The maker's small lines in the field's lower left corner are left out (NOTES.md, P29-98)
const PF = { x: 1.311, y: 0.157, w: 2.72, h: 0.6365 }, VIOLET = '#1b1f86';
const PRIM = '410,10 330,60 275,135 190,165 150,240 158,305 95,370 45,440 20,500 45,560 95,630 158,695 150,760 190,835 275,865 330,940 410,990 4794,990 4874,940 4929,865 5014,835 5054,760 5046,695 5109,630 5159,560 5184,500 5159,440 5109,370 5046,305 5054,240 5014,165 4929,135 4874,60 4794,10'.split(' ').map((q) => { const [x, y] = q.split(',').map(Number); return [x / 5224 * PF.w, y / 1000 * PF.h]; });
export const plateSheet = (g) => pieceSheet(g, { w: 5.44, h: 0.95, F: PF, rim: PRIM, bx: 0.146, navy: VIOLET, sky: '#4fa9c6' });
export function buyut(ctx) {
  const m = inscription(ctx, { from: () => import('./letters/portal-buyut.js'), far: FARP, id: 'portal-buyut', look: 'tile', ink: '#f0f0f4', ground: VIOLET, edge: ['#0d1050', 0.0015], width: PF.w, height: PF.h, frame: [], near: 40, calm: 0.12, rough: 0.3, env: 0.4, lit: LANE });
  shaped(m, PRIM.map(([x, y]) => [x - PF.w / 2, PF.h / 2 - y]), PF.w, PF.h); m.position.set(HALL.butt[0] - HALL.z0, 10.85 + PF.y + PF.h / 2, HALL.buttD + 0.027); return m;
}
export function build(ctx) { const G = new Group(); const m = kafirun(ctx); m.position.set(0, 0, 0); G.add(m); return G; }
