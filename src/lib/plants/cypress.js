// The Persian cypress: the slim closed column of the gardens (sarv-e naz), 10 to 14 m high and hardly 2 m wide, and the old ragged spire, made of upright
// plumes with deep notches between them, side tops breaking out of the outline; brown fibrous trunks.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { crown } from './foliage/crown.js';
import { grow, wood } from './foliage/limbs.js';
import { INDEX } from './foliage/twigs.js';
import { treePart } from './forest.js';
import { shared } from './stage.js';

export const meta = {
  id: 'shared/tree-cypress', name: { fa: 'سرو', en: 'Cypress' }, kind: 'tree', place: 'shared', made: 'code',
  size: { w: 17, d: 4.6, h: 14 }, sources: ['src/lib/plants/README.md'], budget: { tris: 165000 },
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
  const C = crown(r, list, new Vector3(0, h * 0.4, 0), new Vector3(0.3, 1, 0.3), bare * 0.85, { twig: INDEX.cypress, bough: INDEX.cypressBough, twigs: w < 1.2 ? 4300 : 3000, size: w < 1.2 ? 1.12 : 1.25, inner: 0.1, tone, deep: 0.5, pick: true, about: (b) => new Vector3(0, b.c.y - b.r.y * 0.8, 0), aim: (a, t, j, q) => { a.copy(t).multiplyScalar(0.5).addScaledVector(j, 0.5); a.y = 0.45 + 0.55 * q() + 0.3 * t.y; if (w < 1.2) a.y += 0.5; a.x += (q() - 0.5) * 0.5; a.z += (q() - 0.5) * 0.5; }, far: w < 1.2 ? [[1100, 0.95, 0.12], [560, 1.3, 0.13], [280, 1.75, 0.15]] : [[900, 1, 0.13], [420, 1.4, 0.14], [190, 1.95, 0.16]] });
  // the farther levels take their pictures here and there: the slim top always gets its own, or its tip hangs free in the air
  for (const [k, s, step] of [[1, 0.8, 0.45], [2, 1.05, 0.55], [3, 1.3, 0.7]]) for (let d = 2.9; d > 0.5; d -= step) { const p = bend(h - d), o = new Vector3(r() - 0.5, 0.6, r() - 0.5).normalize(); C.levels[k].add(INDEX.cypressBough[Math.floor(r() * INDEX.cypressBough.length)], p, new Vector3((r() - 0.5) * 0.25, 1, (r() - 0.5) * 0.25), s * (0.72 + 0.12 * d), o, 0.8, [0.95, 0.95, 0.93], 0.01 * r()); }
  const lods = C.levels.map((L, k) => ({ card: L.geometry(k > 1), wood: wood(G, { sides: [14, 8, 5, 4][k], least: [0, 0.02, 0.05, 0.08][k], relief: k ? 0 : 1, skip: [1, 1, 2, 4][k], ribs: 5, seed }) }));
  return { lods, h, twigs: C.levels[0].list, w: w * 1.5, r: h * 0.52, y: h / 2, foot: 0.32 * w / 2 };
}
export const kinds = () => [tree(541, { h: 12.5, w: 0.98, bare: 0.35, rag: 0.16, dry: 0.03, plumes: 96 }), tree(557, { h: 10.8, w: 0.9, bare: 0.3, rag: 0.2, dry: 0.04, plumes: 88 }), tree(501, { h: 13.2, w: 1.6, bare: 1.7, rag: 0.78, dry: 0.12 }), tree(517, { h: 13.8, w: 1.62, bare: 1.9, rag: 0.88, dry: 0.13 })];
export const looks = { card: { name: 'cypress', gloss: 0.07, through: 0.9, bend: 0.5, sway: 0.07, fat: 0.2, soft: 0.6, thru: [1.12, 1.28, 1.05], tint: [1.4, 1.5, 1.3] }, leaf: {}, bark: 'cypress', sway: 0.07, flutter: 0, dist: [13, 28, 58] };
export function build(ctx) { return treePart(shared(ctx), { kinds: kinds(), looks }); }
