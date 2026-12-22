// Where the cast-iron posts and the porch's lanterns stand, and the light they throw after dark: one small function for the
// stone and paving (white-palace/stone.js, in the building's frame) and one for the leaves (foliage.js, in the site's). The
// falloff is by distance only; warm, as in night-001. Posts from white-palace-166 and 167 by their solved cameras.
import { toSite, FLOOR_Y, XC, ZC, PIERS } from '../white-palace/plan.js';
import { localLevel } from '../white-palace/levels.js';

export const meta = {
  id: 'saadabad-palace/night-lamps', name: { fa: 'نور چراغ‌ها در شب', en: 'The lamps\' light at night' },
  kind: 'material', place: 'saadabad-palace', made: 'code', sources: ['places/saadabad-palace/refs/night (001)', 'places/saadabad-palace/refs/white-palace (051, 166, 167)'],
};
export const LAMPS = [[46.8, 8.6], [46.5, -21], [43, 29], [-2.4, 46.5], [-13.7, 45.6], [15.6, 46]];   // building frame
const post = LAMPS.map(([x, z]) => [x, localLevel(x, z) + 3.2, z]);
const porch = [1, 2].map((i) => [XC + 0.56, 3.75, ZC + (PIERS[i][0] + PIERS[i][1]) / 2]);
const f = (v) => v.toFixed(3), v3 = (p) => `vec3(${p.map(f).join(', ')})`, site = ([x, y, z]) => { const [a, b] = toSite(x, z); return [a, y + FLOOR_Y, b]; };
const sum = (P, S) => [...P.map((p) => `q = p - ${v3(p)}; k += 7.5 / (1.0 + dot(q, q));`), ...S.map((p) => `q = p - ${v3(p)}; k += 0.36 / (0.18 + dot(q, q));`)].join('\n  ');
const fn = (P, S) => `float lampGlow(vec3 p) { vec3 q; float k = 0.0;\n  ${sum(P, S)}\n  return min(k, 2.2); }`;
export const GLOW_LOCAL = fn(post, porch), GLOW_SITE = fn(post.map(site), []);
export function build() { return null; }
