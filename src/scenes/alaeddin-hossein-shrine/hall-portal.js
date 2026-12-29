// The tall entrance of the great hall in the middle of the halls' long face, after irantarh-3 (its upper wall, straight on), irantarh-4 (whole) and irantarh-5: a recess 2.72 m wide between ribs of brick and strips of tile; in it a
// glazed door under a pointed fan of coloured glass, over that a turquoise field, a green band with Quran 33:35 (4.80 to 5.30 m over the ground), a panel with the basmala in a green heart, and the vault. The three doors 4.36 m apart
// of the picture are those of the mirrored hall's end wall: so this is the middle buttress (C). The side doors: long-west-door.js. Its breadth, 5.68 m, and its jambs: hall-portal-jamb.js.
// Two such entrances: the band of the east one ends with 33:35 «والذاكرين» (the golden palmette over the basmala is the same on irantarh-3 and 52451710190), that of the west one bears the end of 59:22, 59:23 and 59:24 as far as «ما في»
// (52451706765) and turns round the niche's corners: there it stands plain, no photo shows those two ends from the front. In the west entrance's jambs five of the six shields bear a petition of the prayer of the Mission's day (portal-shields.draw).
import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { shared } from './context.js';
import { eave, hline } from './facade.js';
import { Bag, arch, box, face, moulding, post, quads } from './kit.js';
import { hood } from './long-wall.js';
import { HP, SHIELDS } from './hall-portal-jamb.js';
import { BAND_Y, HEART_Y, PW, PY } from './hall-portal-sheets.js';
import { HALL } from './plan.js';
import { LANE } from './side-band.js';
import FAR33 from './letters/portal33.far.js';
import FARB from './letters/portal-basmala.far.js';
import FARH from './letters/portal-hashr.far.js';
import FARS from './letters/portal-shields.far.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-portal', name: { fa: 'درگاه بلند شبستان امام رضا', en: 'Tall entrance of the great hall' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 5.68, d: 1.5, h: 13.1 },
  sources: ['reference photos irantarh-3, irantarh-4, irantarh-5 (SOURCES.md)', 'Quran 33:35, Tanzil'], budget: { tris: 9000, textures: 1 },
};
const DEEP = 1.05, rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const NICHE = { x: 0, w: PW, y0: 0.001, spring: 8.3, apex: 10.1 }, DOOR = { x: 0, w: 2.44, y0: 0.36, spring: 3.05, apex: 4.3 };
export function portal(M) {
  const S = new Bag(), w = HP.half, d = HALL.buttD, h = HALL.h2 - 0.5, b = d - DEEP, at = (m, g) => S.add(m, g.translate(0, 0, d));
  at(M.lwBrick, face(rect(-w, w, 0, h), [arch(NICHE)])); { const q = new Bag(); q.add(M.lwEdge, moulding(arch({ ...NICHE, y0: 1.6 }, 16), 0.12, 0.07)); for (const [x0, x1] of [[HP.slim[1], HP.broad[0]], [HP.broad[1], w]]) for (const [a, c] of [[x0, x1], [-x1, -x0]]) q.add(M.lwEdge, post(a, c, 1.6, 11.15, 0.07)); hline(q, M, -w, w, 11.16, 11.28, 0.08); hline(q, M, -w, w, 12.27, 12.4, 0.08); for (const [m, L] of q.m) for (const g of L) at(m, g); }
  for (const e of [-1, 1]) { const f = (a, c) => (e > 0 ? [a, c] : [-c, -a]); { const [p, q] = f(...HP.slim); at(M.lwJambS, face(rect(p, q, ...HP.y), [], { u0: p, v0: HP.y[0] }).translate(0, 0, 0.012)); const [s, t] = f(...HP.broad); at(M.lwJambP, face(rect(s, t, ...HP.y), [], { u0: s, su: t - s, v0: HP.y[0], sv: HP.y[1] - HP.y[0] }).translate(0, 0, 0.012)); at(M.lwEdge, box(Math.min(p, s), Math.max(q, t), 1.6, HP.y[0], 0, 0.05)); }
    const x = e * PW / 2, y1 = NICHE.spring + 0.02; S.add(M.lwNiche, quads([[[x, 1.6, d], [x, 1.6, b], [x, y1, b], [x, y1, d], [-e, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]]));
    S.add(M.plinth, box(Math.min(e * PW / 2, e * w), Math.max(e * PW / 2, e * w), 0, 1.6, d, d + 0.09)); S.add(M.plinth, box(Math.min(x, x - e * 0.01), Math.max(x, x - e * 0.01), 0, 1.6, b, d + 0.09));
    const X = e * w; S.add(M.lwBrick, quads([[[X, 0, 0], [X, 0, d], [X, h, d], [X, h, 0], [e, 0, 0], [[0, 0], [d, 0], [d, h], [0, h]]]])); S.add(M.plinth, box(Math.min(X, X + e * 0.09), Math.max(X, X + e * 0.09), 0, 1.6, 0.02, d + 0.09)); }
  // the corners over the arch: cream tile with flowers (52450736187)
  { const P = arch({ ...NICHE, w: PW + 0.24, apex: NICHE.apex + 0.14 }, 16), n = (P.length - 1) / 2, X = HP.slim[0], top = HP.y[1]; for (const e of [-1, 1]) { const L = (e > 0 ? P.slice(n) : P.slice(0, n + 1)).filter((p) => p[1] >= NICHE.spring - 0.4), q = L[e > 0 ? L.length - 1 : 0][1]; at(M.lwCream, face(e > 0 ? [[0, top], ...L, [X, q], [X, top]] : [[-X, top], [-X, q], ...L, [0, top]], [], { u0: 0, v0: top }).translate(0, 0, 0.01)); } }
  hood(S, M, NICHE, d, DEEP);
  // the back wall: tile from the door's shoulder up, stone beside the door, three steps
  const back = { u0: -PW / 2, su: PW, v0: PY[0], sv: PY[1] - PY[0] }, top = arch(DOOR, 14).filter(([, y]) => y > PY[0]), hole = [[DOOR.w / 2, PY[0] + 0.001], ...top.reverse(), [-DOOR.w / 2, PY[0] + 0.001]].reverse();
  S.add(M.lwPortal, face(rect(-PW / 2, PW / 2, PY[0], PY[1]), [hole], back).translate(0, 0, b)); for (const e of [-1, 1]) S.add(M.plinth, box(Math.min(e * DOOR.w / 2, e * PW / 2), Math.max(e * DOOR.w / 2, e * PW / 2), 0, PY[0], b - 0.2, b + 0.004));
  S.add(M.plinth, box(-PW / 2, PW / 2, 0, 0.12, b, d + 0.3)); S.add(M.plinth, box(-PW / 2, PW / 2, 0.12, 0.24, b, d)); S.add(M.plinth, box(-PW / 2, PW / 2, 0.24, 0.36, b - 0.3, d - 0.3));
  // the door: brown frame, two glazed leaves with bars, one curtain, the fan of coloured lozenges
  const z = b - 0.14, W = DOOR.w / 2; S.add(M.semDoor, moulding(arch(DOOR, 14), 0.09, 0.1).translate(0, 0, b)); S.add(M.dark, face(arch(DOOR, 14)).translate(0, 0, z)); S.add(M.semDoor, box(-W, W, 3.0, 3.12, z, z + 0.12)); S.add(M.semDoor, box(-W, W, 0.36, 1.0, z, z + 0.05));
  for (const x of [-W + 0.05, -0.84, 0, 0.84, W - 0.05]) S.add(M.semDoor, box(x - 0.045, x + 0.045, 0.36, 3.0, z, z + 0.08)); for (const y of [1.0, 1.4, 1.8, 2.2, 2.6]) S.add(M.semDoor, box(-W, W, y - 0.02, y + 0.02, z, z + 0.05)); for (const x of [-0.42, -0.21, -0.63, 0.21, 0.42, 0.63]) S.add(M.semDoor, box(x - 0.012, x + 0.012, 1.0, 3.0, z, z + 0.04));
  const cols = [M.cellPale, M.cellTurq, M.cellOchre, M.cellNavy], y0 = 3.12, A = arch({ ...DOOR, w: DOOR.w - 0.16, apex: DOOR.apex - 0.1 }, 14).filter(([, y]) => y > DOOR.spring), half = (y) => { let m = 0; for (let i = 1; i < A.length; i++) { const [p, q] = [A[i - 1], A[i]]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) m = Math.max(m, Math.abs(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]))); } return m; };
  for (let j = 0; j < 6; j++) for (let i = -5; i < 6; i++) { const s = 0.2, c = i * s, y = y0 + 0.02 + j * s; if ((i + j) & 1) continue; const L = [[c, y - s + 0.03], [c + s - 0.03, y], [c, y + s - 0.03], [c - s + 0.03, y]].map(([a, q]) => [a, Math.max(q, y0)]); if (L[2][1] <= y0 + 0.02 || L.some(([a, q]) => q > DOOR.spring && Math.abs(a) > half(q))) continue; const F = L[0][1] === L[1][1] ? L.slice(1) : L; S.add(cols[(Math.abs(i) + j * 3) % 4], face(F).translate(0, 0, z + 0.03)); }
  for (let i = 0; i < 9; i++) { const x = -W + 0.12 + i * 0.075; S.add(M.curtainBlue, box(x, x + 0.07, 0.45, 2.96, z + 0.13 + (i % 2) * 0.03, z + 0.17 + (i % 2) * 0.03)); }
  at(M.lwPlate, face(rect(-w + 0.12, w - 0.12, 11.3, 12.25), [], { u0: -w + 0.12, su: 2 * w - 0.24, v0: 11.3, sv: 0.95 }).translate(0, 0, 0.02)); eave(S, M, -w, w, h, d + 0.6, 2.0, 0.6); return S;
}
// the words, in the wall's own frame (x along the wall, z outward): 33:35 on the east entrance (`verse`), 59:22-24 and the shields on the west one, the basmala on both
export function portalWords(ctx, x, verse) {
  const G = new Group(), z = HALL.buttD - DEEP, INK = '#e3ddcc', GROUND = '#31503f'; G.name = 'portal-words';
  const m = inscription(ctx, { from: () => import('./letters/portal-basmala.js'), far: FARB, id: 'portal-basmala', look: 'tile', tile: 0, ink: INK, ground: null, edge: ['#1f3a30', 0.001], width: 0.753, height: 0.635, frame: [], near: 40, rough: 0.3, env: 0.4, lit: LANE }); m.position.set(x, HEART_Y, z + 0.004); G.add(m);
  if (verse) { const b = inscription(ctx, { from: () => import('./letters/portal33.js'), far: FAR33, id: 'portal33', look: 'tile', ink: INK, ground: GROUND, edge: ['#1f3a30', 0.001], width: 2.655, height: 0.5, frame: [[0.012, '#ddd8c0'], [0.018, '#141a1c']], near: 40, rough: 0.3, env: 0.4, lit: LANE }); b.position.set(x, BAND_Y, z + 0.004); G.add(b); }
  else {
    const green = '#2f5f4b', b = inscription(ctx, { from: () => import('./letters/portal-hashr.js'), far: FARH, id: 'portal-hashr', look: 'tile', ink: '#ead9c6', ground: green, edge: ['#1f3a30', 0.001], width: 2.655, height: 0.488, frame: [[0.016, '#efe3b4'], [0.012, '#2b7f92']], near: 40, rough: 0.3, env: 0.4, lit: LANE }); b.position.set(x, BAND_Y, z + 0.004); G.add(b);
    const mat = new MeshStandardMaterial({ color: green, roughness: 0.32, envMapIntensity: 0.4 }), cream = new MeshStandardMaterial({ color: '#efe3b4', roughness: 0.4, envMapIntensity: 0.4 });
    for (const e of [-1, 1]) for (const [m, h, y] of [[mat, 0.488, 0], [cream, 0.016, 0.252], [cream, 0.016, -0.252]]) { const q = new Mesh(new PlaneGeometry(DEEP, h), m); q.rotation.y = -e * Math.PI / 2; q.position.set(x + e * (PW / 2 - 0.004), BAND_Y + y, z + DEEP / 2); q.receiveShadow = true; q.name = 'portal-band-side'; G.add(q); }
    for (const [i, f] of SHIELDS.entries()) for (const e of [-1, 1]) { const id = `jamb-${e < 0 ? 'L' : 'R'}${i + 1}`; if (!FARS[id]) continue;
      const m = inscription(ctx, { from: () => import('./letters/portal-shields.js'), far: FARS, id, look: 'tile', tile: 0, ink: '#f0e2cf', ground: null, edge: ['#141c4c', 0.001], width: 0.4264, height: 0.5966, frame: [], near: 25, calm: 0.16, rough: 0.32, env: 0.4, lit: LANE }); m.position.set(x + e * (HP.broad[0] + HP.broad[1]) / 2, HP.y[1] - f * (HP.y[1] - HP.y[0]), HALL.buttD + 0.016); G.add(m); }
  }
  return G;
}
export function build(ctx) { const g = portal(shared(ctx).M).group((m) => m !== shared(ctx).M.render); g.add(portalWords(ctx, 0, true)); return g; }
