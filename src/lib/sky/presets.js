// Weather by region and season. A preset is a list of weathers with their odds; the date (with the place) picks one,
// so the same day always has the same sky and the next day may differ. Each weather is built from these kinds:
// cumulus, towering cumulus, cumulonimbus, stratocumulus, altocumulus "mackerel" sky, cirrus, cirrostratus with its
// halo, altostratus, fog and low stratus, lenticular cap clouds, desert dust haze, coastal sea haze.
//
//   weatherFor(place, date, { clouds, preset })  →  a weather (below); `clouds`: 'fair' (default), 'auto' (the real
//   seasonal draw), 'cloudy', a preset ('caspian-humid') or a weather ('cirrus').
import { KIND, SHAPE } from './cloud-kinds.js';

// layer: [kind, height km, coverage 0..1, density, scale, darkness]; index 0 low, 1 middle, 2 high
const L = (kind, h, cov, den = 1, sc = 1, dark = 0.3) => ({ kind: KIND[kind], h, cov, den, sc, dark });
export const WEATHERS = {
  clear: { haze: 0.12 },
  cirrus: { layers: [null, null, L('cirrus', 9, 0.5, 0.85)], haze: 0.15 },
  'cirrus-thick': { layers: [null, null, L('cirrus', 9.5, 0.7, 0.95)], haze: 0.18 },
  halo: { layers: [null, null, L('cirrostratus', 8.5, 0.45, 0.55)], halo: 1, haze: 0.22 },
  mackerel: { layers: [null, L('altocumulus', 4.2, 0.6, 0.95, 1.0, 0.35), L('cirrus', 9, 0.3, 0.6)], haze: 0.15 },
  altostratus: { layers: [null, L('altostratus', 4.0, 0.8, 0.9, 1, 0.3), null], haze: 0.3, dim: 0.25 },
  stratocumulus: { layers: [L('stratocumulus', 1.6, 0.62, 1, 1, 0.55), null, null], haze: 0.3, dim: 0.15 },
  overcast: { layers: [L('stratus', 1.0, 0.98, 1, 1, 0.25), null, null], haze: 0.45, fog: 1.4, dim: 0.35 },
  fog: { layers: [L('stratus', 0.35, 0.9, 1, 1.3, 0.15), null, null], haze: 0.7, fog: 3, morning: true, dim: 0.2 },
  cumulus: { shapes: [{ kind: 'cumulus', n: 16, base: 1.5, w: [0.7, 2.2], hw: [0.4, 0.6] }], diurnal: true, haze: 0.18 },
  congestus: { shapes: [{ kind: 'congestus', n: 4, base: 1.8, w: [2.5, 4.5], hw: [0.9, 1.3] }, { kind: 'cumulus', n: 12, base: 1.6, w: [0.8, 2.2], hw: [0.4, 0.6] }], diurnal: true, haze: 0.2 },
  cumulonimbus: { shapes: [{ kind: 'cumulonimbus', n: 2, base: 1.6, w: [9, 14], hw: [0.75, 0.95], far: [45, 90] }, { kind: 'congestus', n: 3, base: 1.8, w: [2.5, 4], hw: [0.9, 1.2] }, { kind: 'cumulus', n: 8, base: 1.6, w: [0.8, 2], hw: [0.4, 0.6] }], layers: [null, null, L('cirrus', 10, 0.35, 0.7)], diurnal: true, haze: 0.25 },
  lenticular: { shapes: [{ kind: 'lenticular', n: 2, base: 5, w: [4, 8], hw: [0.16, 0.24], far: [18, 40] }], layers: [null, null, L('cirrus', 9.5, 0.35, 0.7)], haze: 0.1 },
  'stratocumulus-cap': { layers: [L('stratocumulus', 2.2, 0.45, 0.9, 1.2, 0.5), null, null], shapes: [{ kind: 'lenticular', n: 1, base: 5, w: [5, 8], hw: [0.16, 0.22], far: [20, 35] }], haze: 0.2 },
  dust: { haze: 0.9, tint: '#d4bd96', fog: 1.8, dim: 0.2 },
  'sea-haze': { haze: 0.65, tint: '#d9dbd4', fog: 1.35 },
  'humid-haze': { haze: 0.5, tint: '#cdd6dc', fog: 1.3, layers: [null, null, L('cirrus', 9, 0.3, 0.6)] },
  // the weather's skies (src/lib/weather/presets.js): rain, storm, snow and dust under a full grey lid
  nimbostratus: { layers: [L('stratus', 1.1, 1.0, 1, 0.8, 0.62), L('altostratus', 3.2, 0.95, 1, 1, 0.5), null], haze: 0.6, fog: 1.3, dim: 0.55 },
  'nimbostratus-dark': { layers: [L('stratus', 0.9, 1.0, 1, 0.7, 0.85), L('stratocumulus', 1.8, 0.8, 1, 1.2, 0.8), null], haze: 0.7, fog: 1.4, dim: 0.7 },
  storm: { layers: [L('stratocumulus', 1.4, 0.9, 1, 1.3, 0.9), L('altostratus', 3.5, 0.9, 1, 1, 0.7), null], haze: 0.5, fog: 1.2, dim: 0.72 },
  'snow-sky': { layers: [L('stratus', 1.0, 1.0, 1, 0.9, 0.38), L('altostratus', 3.0, 0.9, 1, 1, 0.3), null], haze: 0.75, tint: '#dde2e8', fog: 1.4, dim: 0.45 },
  'dust-storm': { haze: 1, tint: '#c69c6a', fog: 3, dim: 0.5, layers: [null, L('altostratus', 3.5, 0.6, 0.8, 1, 0.4), null] },
  'cumulus-haze': { shapes: [{ kind: 'cumulus', n: 12, base: 1.2, w: [0.7, 2], hw: [0.4, 0.55] }], diurnal: true, haze: 0.5, tint: '#d4d9dc', fog: 1.2 },
};

// [weather, odds] by season (winter: Dec-Feb, spring: Mar-May, summer: Jun-Aug, autumn: Sep-Nov)
export const PRESETS = {
  'caspian-humid': {
    winter: [['overcast', 3], ['stratocumulus', 3], ['fog', 1.5], ['cirrus', 1], ['clear', 0.8], ['mackerel', 0.7]],
    spring: [['cumulus-haze', 2], ['stratocumulus', 2], ['fog', 1.5], ['overcast', 1.5], ['mackerel', 1], ['cirrus', 1]],
    summer: [['cumulus-haze', 3], ['humid-haze', 2], ['fog', 1.2], ['stratocumulus', 1], ['congestus', 1]],
    autumn: [['stratocumulus', 3], ['overcast', 2], ['fog', 2], ['cumulus-haze', 1], ['mackerel', 1]],
  },
  'gulf-haze': {
    winter: [['sea-haze', 2], ['cirrus', 2], ['mackerel', 1.2], ['cumulus', 1], ['halo', 0.6], ['clear', 1], ['dust', 0.6]],
    spring: [['sea-haze', 2], ['dust', 1.5], ['cirrus', 1.2], ['cumulus', 0.6], ['clear', 1]],
    summer: [['sea-haze', 4], ['dust', 2.5], ['humid-haze', 1.5], ['cirrus', 0.5]],
    autumn: [['sea-haze', 3], ['cirrus', 1.5], ['clear', 1], ['dust', 1], ['mackerel', 0.6]],
  },
  'desert-clear': {
    winter: [['clear', 4], ['cirrus', 2], ['mackerel', 1], ['halo', 0.8], ['dust', 0.5]],
    spring: [['clear', 3], ['dust', 1.5], ['cirrus', 1.5], ['cumulus', 0.6], ['halo', 0.5]],
    summer: [['clear', 5], ['dust', 2], ['cirrus', 0.6]],
    autumn: [['clear', 4], ['cirrus', 1.5], ['dust', 1], ['mackerel', 0.7]],
  },
  'zagros-winter': {
    winter: [['stratocumulus', 2.5], ['altostratus', 1.5], ['overcast', 1.2], ['cirrus', 1.2], ['clear', 1.5], ['halo', 0.6], ['stratocumulus-cap', 0.8]],
    spring: [['cumulus', 2.5], ['congestus', 2], ['cumulonimbus', 1.2], ['mackerel', 1], ['cirrus', 1], ['clear', 1]],
    summer: [['clear', 3], ['cumulus', 2], ['dust', 1], ['cirrus', 0.6]],
    autumn: [['clear', 2], ['cirrus', 1.5], ['mackerel', 1.2], ['cumulus', 1], ['stratocumulus', 1]],
  },
  'alborz-summer': {
    winter: [['clear', 2], ['stratocumulus', 1.5], ['lenticular', 1.2], ['mackerel', 1], ['overcast', 1], ['cirrus', 1]],
    spring: [['cumulus', 2], ['congestus', 1.5], ['cumulonimbus', 0.8], ['lenticular', 0.8], ['cirrus', 1], ['clear', 1]],
    summer: [['cumulus', 2.5], ['congestus', 1.5], ['clear', 2], ['cirrus', 1], ['lenticular', 0.6], ['cumulonimbus', 0.4]],
    autumn: [['clear', 2], ['cirrus', 1.5], ['mackerel', 1.2], ['cumulus', 1], ['lenticular', 0.8], ['stratocumulus', 0.8]],
  },
};

// which preset a place gets (from its province or country, or the sea it is in)
const REGION = {
  'caspian-humid': ['gilan', 'mazandaran', 'golestan'],
  'gulf-haze': ['hormozgan', 'bushehr', 'khuzestan'],
  'desert-clear': ['yazd', 'kerman', 'semnan', 'south-khorasan', 'sistan-and-baluchestan', 'esfahan', 'qom', 'razavi-khorasan'],
  'zagros-winter': ['kermanshah', 'kordestan', 'lorestan', 'ilam', 'chahar-mahall-and-bakhtiari', 'kohgiluyeh-and-buyer-ahmad', 'fars', 'hamadan', 'markazi'],
  'alborz-summer': ['tehran', 'alborz', 'qazvin', 'zanjan', 'ardebil', 'east-azarbaijan', 'west-azarbaijan', 'north-khorasan'],
};
const COUNTRY = { IQ: 'gulf-haze', SA: 'desert-clear', YE: 'desert-clear', AE: 'gulf-haze', SY: 'desert-clear', PS: 'desert-clear', LB: 'zagros-winter', EG: 'desert-clear',
  AF: 'desert-clear', PK: 'desert-clear', IN: 'gulf-haze', TM: 'desert-clear', UZ: 'desert-clear', TJ: 'alborz-summer', KZ: 'desert-clear', AZ: 'caspian-humid', AM: 'alborz-summer', GE: 'caspian-humid', TR: 'zagros-winter', RU: 'caspian-humid', CN: 'desert-clear' };
export function presetOf(place) {
  if (place?.sea?.en && /Caspian/.test(place.sea.en)) return 'caspian-humid';
  if (place?.atSea || place?.sea) return 'gulf-haze';
  if (place?.province) { for (const [k, v] of Object.entries(REGION)) if (v.includes(place.province)) return k; }
  return COUNTRY[place?.country] || 'desert-clear';
}
export const seasonOf = (date) => { const m = Number(date.slice(5, 7)); return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; };

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// Fair weathers: what a place's good days look like (never overcast, fog, low stratus, a grey sheet, dust, or the
// milky cirrostratus of a halo day, which washes the sky white and leaves a bare arc when the sun is out of view).
export const FAIR = new Set(['clear', 'cirrus', 'cirrus-thick', 'mackerel', 'cumulus', 'cumulus-haze', 'congestus', 'lenticular', 'sea-haze', 'humid-haze']);
const CLOUDY = new Set(['stratocumulus', 'altostratus', 'overcast', 'congestus', 'cumulonimbus', 'stratocumulus-cap']);
// The modes a page offers (the weather picker): fair (default), auto (real for the date), clear, cloudy, fog.
export const MODES = ['fair', 'auto', 'clear', 'cloudy', 'fog'];

function draw(list, seed) {
  const r = mulberry(seed)(); let tot = 0; for (const [, w] of list) tot += w;
  let x = r * tot, name = list[0][0];
  for (const [n, w] of list) { if ((x -= w) <= 0) { name = n; break; } }
  return name;
}

// The weather for a place and day. opts.clouds: 'fair' (default: the region's typical fair weather for the season),
// 'auto' (the real seasonal draw, grey days and fog included), 'cloudy' (the region's cloudy kinds), a preset name
// (its real draw), or a weather name. opts.preset: the preset to draw from instead of the province's.
export function weatherFor(place, date, opts = {}) {
  const want = opts.clouds || 'fair';
  const seed = hash(`${place?.id || 'x'}|${date}`);
  if (WEATHERS[want]) return { name: want, preset: null, mode: want, seed, ...WEATHERS[want] };
  const preset = PRESETS[want] ? want : PRESETS[opts.preset] ? opts.preset : presetOf(place);
  const all = PRESETS[preset][seasonOf(date)];
  let list = all;
  if (want === 'fair') list = all.filter(([n]) => FAIR.has(n));
  else if (want === 'cloudy') list = all.filter(([n]) => CLOUDY.has(n));
  if (!list.length) list = [[want === 'cloudy' ? 'stratocumulus' : 'cirrus', 1]];
  const name = draw(list, seed);
  return { name, preset, mode: PRESETS[want] ? 'auto' : want, seed, ...WEATHERS[name] };
}
export { SHAPE };
