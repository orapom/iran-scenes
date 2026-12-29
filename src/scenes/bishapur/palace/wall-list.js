// The palace's masses of wall by name: whose plan (plan.js), which heights, which grain. One list for both who work them out: the page (part.js) and the workers beside it (../ahead/jobs.js).
//   era: only in that state; coat: laid in the plaster's material, without face stones
import { COURT, HALL, IWAN, IWAN_270, NROOMS, RING, SEWING, WROOMS, topOf } from './plan.js';
import { numbers, lay, ruinColour, wholeColour } from './masonry.js';

export const meta = { id: 'bishapur/palace-wall-list', name: { fa: 'فهرست دیوارهای کاخ', en: 'List of the palace\'s walls' }, kind: 'building-part', place: 'bishapur', made: 'code', sources: ['places/bishapur/NOTES.md#palace'] };
const T = 'today', C = 'complete', whole = (era) => era === C, side = (q) => q.r[1] < 13;
export const WALLS = {
  'palace-hall': { key: 'hall', ops: HALL },
  'palace-ambulatory': { key: 'ring', ops: RING },
  'palace-north-rooms': { key: 'nrooms', ops: NROOMS },
  'palace-mosaic-iwan': { era: T, key: 'iwan', ops: () => IWAN() },
  'palace-mosaic-iwan-rooms': { era: C, key: 'iwan', ops: () => IWAN(true) },
  'palace-mosaic-iwan-hall': { era: C, key: 'iwan270', ops: IWAN_270, step: 0.5, round: true },
  'palace-court': { key: 'court', ops: () => COURT().walls },
  // the piers keep their gypsum coat. Today the SE row stands high in it under the shed, the four at the sides about 1 m, of squared stones laid anew (section B-B: +1.65 over a floor at +0.7; f190)
  'palace-court-piers': { key: 'piers', ops: (era) => (whole(era) ? COURT().piers : COURT().piers.filter((q) => !side(q))), coat: true, step: 0.35, row: 0.35, colour: (p, n, d, kind) => ruinColour(p, n, d, kind === 'top' ? 'top' : 'coat') },
  'palace-court-side-piers': { era: T, key: 'piers', ops: () => COURT().piers.filter(side).map((q) => (q.s ? { ...q, neat: true } : q)) },
  'palace-west-rooms': { key: 'wrooms', ops: WROOMS },
  'palace-se-wing': { key: 'sewing', ops: SEWING },
};
export const wallNames = (era) => Object.keys(WALLS).filter((k) => !WALLS[k].era || WALLS[k].era === era);
// the numbers of one: { w, p: { P, N, U, C } (rubble or plaster, and the coat), faces, tops }, typed arrays and plain lists
export function wallWork(name, era) {
  const S = WALLS[name], complete = whole(era), w = numbers(), p = numbers(), faces = complete || S.coat ? null : [], tops = complete ? null : [];
  lay(S.ops(era), topOf(S.key, era), { walls: w, plaster: p, complete, colour: complete ? wholeColour : S.colour || ruinColour, faces, tops, step: S.step, row: S.row, round: S.round });
  return { w: w.arrays(), p: p.arrays(), faces, tops };
}
