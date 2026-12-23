// The old cypresses (commons-28, -30, fawiki-garden): the pair behind the pool 13-15 m high, ragged spires of dull grey-green, made of upright
// plumes with deep notches between them, side tops breaking out of the outline, brown trunks bare for the first two metres; by the building younger, closed cones.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/cypress', name: { fa: 'سرو', en: 'Cypress' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 4.6, d: 4.6, h: 14 }, sources: ['places/bagh-e-nazar/NOTES.md#sizes'], budget: { tris: 165000 },
};
function tree(seed, { h, w, bare, rag, dry, plumes = 74 }) {
  const r = rng(seed), list = [], ends = [], prof = (t) => Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)), 0.75) * (1 - t * 0.62) * 1.18, bend = (y) => new Vector3(0.1 * Math.sin(y * 0.5 + seed), y, 0.1 * Math.cos(y * 0.4));
  // the plumes: each rises from the trunk to the outline, some well out of it, and ends in a top of its own
  for (let i = 0; i < plumes; i++) { const t = Math.pow((i + r()) / plumes, 0.9), a = i * 2.4 + r() * 0.9, R = w * prof(t) * (1 - rag * 0.5 + rag * r() * 1.05) * (1 + rag * 0.42 * Math.sin(t * 19 + a * 2 + seed) * Math.sin(t * 8 + seed * 3)), l = (0.75 + 0.55 * r()) * (1 - 0.45 * t), s = (0.3 + 0.2 * r()) * (1 - 0.35 * t) * w / 1.7, y = bare + 0.5 + (h - bare - 0.9) * t; list.push({ c: new Vector3(Math.cos(a) * Math.max(0.08, R - s * 0.6), y, Math.sin(a) * Math.max(0.08, R - s * 0.6)).add(bend(y).setY(0)), r: new Vector3(s, l, s) }); ends.push(list[i].c); }
  for (let y = bare + 0.9; y < h - 1.5; y += 0.8) list.push({ c: bend(y), r: new Vector3(w * prof((y - bare) / (h - bare)) * 0.55, 0.9, w * prof((y - bare) / (h - bare)) * 0.55), dark: true });
  // the top is one plume with what is under it
  list.push({ c: bend(h - 0.6), r: new Vector3(0.2, 0.75, 0.2) }, { c: bend(h - 1.35), r: new Vector3(0.3, 0.8, 0.3) }, { c: bend(h - 2.1), r: new Vector3(0.38, 0.8, 0.38) });
  const n = 12, trunk = Array.from({ length: n + 1 }, (_, i) => bend(i / n * h * 0.93 - (i ? 0 : 0.15))), G = grow([{ pts: trunk, r: trunk.map((_, i) => 0.12 * w * (1 - 0.85 * i / n)), from: 2 }], ends, r, { gnarl: 0.06, tip: 0.008, turn: 0.2 });
  const tone = (q, open) => { const l = 0.78 + 0.42 * q(); return q() < dry ? [1.35 * l, 1.12 * l, 1 * l] : [l * (0.95 + 0.12 * open), l, l * 0.98]; };
  const C = crown(r, list, new Vector3(0, h * 0.4, 0), new Vector3(0.3, 1, 0.3), bare * 0.85, { twig: INDEX.cypress, bough: INDEX.cypressBough, twigs: 3000, size: 1.25, inner: 0.1, tone, deep: 0.5, pick: true, about: (b) => new Vector3(0, b.c.y - b.r.y * 0.8, 0), aim: (a, t, j, q) => { a.copy(t).multiplyScalar(0.5).addScaledVector(j, 0.5); a.y = 0.45 + 0.55 * q() + 0.3 * t.y; a.x += (q() - 0.5) * 0.6; a.z += (q() - 0.5) * 0.6; }, far: [[900, 1, 0.13], [420, 1.4, 0.14], [190, 1.95, 0.16]] });
  const lods = C.levels.map((L, k) => ({ card: L.geometry(k > 1), wood: wood(G, { sides: [14, 8, 5, 4][k], least: [0, 0.02, 0.05, 0.08][k], relief: k ? 0 : 1, skip: [1, 1, 2, 4][k], ribs: 5, seed }) }));
  return { lods, twigs: C.levels[0].list, w: w * 1.5, r: h * 0.52, y: h / 2, foot: 0.32 * w / 2 };
}
export const kinds = () => [tree(501, { h: 13.2, w: 2.1, bare: 1.7, rag: 0.62, dry: 0.07 }), tree(517, { h: 13.8, w: 1.95, bare: 1.9, rag: 0.72, dry: 0.08 }), tree(533, { h: 12, w: 1.8, bare: 0.9, rag: 0.3, dry: 0.05, plumes: 70 })];
export const looks = { card: { name: 'cypress', gloss: 0.02, through: 0.8, bend: 0.5, sway: 0.07, fat: 0.2, soft: 0.6, tint: [1.02, 1.08, 1.02] }, leaf: {}, bark: 'cypress', sway: 0.07, flutter: 0, dist: [13, 28, 58] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
