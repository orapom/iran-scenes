// "Real for the date": the weather a place is likely to have on a given day, from its climate. The same place and day
// always give the same weather; the next day may differ. Rough climate, by region (the sky's presets, see
// src/lib/sky/presets.js presetOf) and by the viewpoint's height above the sea:
//   - a mean temperature for the month: the region's sea-level value (January and July, a cosine between them) minus
//     6.5 °C per km of height;
//   - the chance of a day with rain or snow, by region and season; snow when the day's mean is under ~1.5 °C,
//     sleet-like light snow near it, hail on some spring storms;
//   - snow lying on the ground on dry days when the month is cold enough for it to stay (mean under -1 °C);
//   - dust storms in the deserts in spring and summer (the Lut, the Kavir) and on the Gulf coast;
//   - fog on the Caspian coast in autumn and winter mornings, mist in the high valleys.
// Sources for the numbers: Iran Meteorological Organization climate normals 1991-2020 as summarised in the English
// Wikipedia "climate" boxes for Rasht, Tehran, Isfahan, Mashhad, Kerman, Bandar Abbas, Tabriz, Ardabil (temperature and
// days with precipitation per month), checked against Weather Spark monthly summaries. Rounded; good enough to draw a day.
import { seasonOf } from '../sky/presets.js';

// region: [sea-level mean °C in January, in July, wet-day odds winter, spring, summer, autumn, dust odds spring, summer]
const REGION = {
  'caspian-humid': [9, 27, 0.42, 0.33, 0.14, 0.45, 0, 0],
  'gulf-haze': [18, 34, 0.12, 0.06, 0.01, 0.04, 0.08, 0.12],
  'desert-clear': [12, 36, 0.14, 0.12, 0.01, 0.05, 0.08, 0.06],
  'zagros-winter': [12, 36, 0.33, 0.27, 0.02, 0.12, 0.04, 0.05],
  'alborz-summer': [11, 34, 0.24, 0.2, 0.05, 0.12, 0.02, 0.02],
  arabia: [24, 37, 0.07, 0.06, 0.01, 0.05, 0.06, 0.06],   // Mecca and Medina
};
// the viewpoint's height (m) for the places whose scene is built; others: their region's typical height
const HEIGHT = {
  damavand: 2800, sabalan: 3600, 'alamut-castle': 2050, masuleh: 1050, kuhrang: 2350, 'takht-e-soleyman': 2250, kandovan: 2250,
  'uraman-takht': 1450, 'kabir-kuh': 2000, 'chalus-road': 2200, 'yasuj-waterfalls': 1900, pishkuh: 1400, 'abr-forest': 2000,
  'imam-reza-shrine': 990, 'si-o-se-pol': 1570, 'golestan-palace': 1190, 'saadabad-palace': 1650, 'lut-kaluts': 300,
  'dasht-e-kavir': 800, 'namak-lake': 790, 'hormuz-island': 15, 'qeshm-island': 20, 'kish-island': 10, siraf: 10,
  persepolis: 1610, 'persepolis-site': 1610, 'naqsh-e-rostam': 1630, hafezieh: 1500, 'nasir-al-mulk': 1500, 'arg-karim-khan': 1500,
  'taq-e-bostan': 1350, ganjnameh: 2000, soltaniyeh: 1780, 'chogha-zanbil': 70, 'falak-ol-aflak': 1150, bishapur: 830,
  'meyqan-wetland': 1700, 'gonbad-e-qabus': 50, 'tomb-of-ferdowsi': 950, 'dowlatabad-garden': 1220, 'martian-mountains': 2000,
  'akbarieh-garden': 1490, 'shazdeh-garden': 1980, 'narges-plain': 860, 'dasht-e-barm': 900, 'masjid-al-haram': 277, 'prophets-mosque': 600, 'imam-ali-shrine': 60,
};
// places whose climate is not their province's: Damavand's meadows lie on the dry inner side of the Alborz
const CLIMATE_OF = { damavand: 'alborz-summer', sabalan: 'alborz-summer', 'masjid-al-haram': 'arabia', 'prophets-mosque': 'arabia' };
// how far a place's own winter lies from its region's rule (°C): colder in Khorasan (Mashhad's January mean ~2), Kermanshah,
// Tehran's north and Masuleh; milder on the Shiraz plain (January ~6), where snow is rare
const WARMER = { 'imam-reza-shrine': -3.5, 'tomb-of-ferdowsi': -3.5, pishkuh: -2, 'taq-e-bostan': -1.5, 'golestan-palace': -1, masuleh: -1,
  'nasir-al-mulk': 3.5, hafezieh: 3.5, 'arg-karim-khan': 3.5, 'persepolis-site': 3, persepolis: 3, 'naqsh-e-rostam': 3 };
const TYPICAL = { 'caspian-humid': 100, 'gulf-haze': 20, 'desert-clear': 1100, 'zagros-winter': 1500, 'alborz-summer': 1300 };
const DUSTY = new Set(['lut-kaluts', 'dasht-e-kavir', 'namak-lake', 'martian-mountains']);   // more dust than their region
const NO_SNOW_EVER = new Set(['hormuz-island', 'qeshm-island', 'kish-island', 'siraf', 'chogha-zanbil', 'raffaello-wreck', 'carrier-wreck', 'masjid-al-haram', 'prophets-mosque']);
// inside a hall: the opening view hardly sees the weather and the scene's own sunbeams would shine on through a storm
const INDOOR = new Set(['nasir-al-mulk']);
// what the library must know of a scene that does not say it itself (a scene's own `weather` hints win):
// waterline: the view is partly under water; nothing falls, wets or fogs below that height
const HINTS = { 'raffaello-wreck': { waterline: 0 } };
export const hintsOf = (place) => HINTS[place?.id] || null;

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rnd(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// mean temperature (°C) on a date at the place (day of year → cosine between January and July)
export function meanTemp(region, height, date) {
  const R = REGION[region] || REGION['desert-clear'];
  const d = new Date(date + 'T12:00:00Z'), doy = (d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  const k = 0.5 - 0.5 * Math.cos((doy - 15) / 365 * 2 * Math.PI);   // 0 mid-January, 1 mid-July
  return R[0] + (R[1] - R[0]) * k - 6.5 * height / 1000;
}

// → { name, levels } (a preset name from presets.js and any level overrides), the sky name the preset brings
export function realWeather(place, date, region) {
  const id = place?.id || 'x'; region = CLIMATE_OF[id] || region; const R = REGION[region] || REGION['desert-clear'];
  const h = HEIGHT[id] ?? TYPICAL[region] ?? 1000, T = meanTemp(region, h, date) + (WARMER[id] || 0), season = seasonOf(date);
  const r = rnd(hash(`${id}|${date}|wx`)), x = r(), y = r(), z = r();
  const wet = R[{ winter: 2, spring: 3, summer: 4, autumn: 5 }[season]] * (DUSTY.has(id) ? 0.3 : 1);   // the open deserts: far drier than their towns
  let dust = season === 'spring' ? R[6] : season === 'summer' ? R[7] : 0.01;
  if (DUSTY.has(id)) dust = Math.min(0.3, dust * 2.5 + 0.04);
  const out = { T: Math.round(T * 10) / 10, height: h, region };
  if (x < wet) {   // a day with rain or snow
    const heavy = y > 0.72, light = y < 0.35;
    if (T < 1.5 && !NO_SNOW_EVER.has(id)) return { ...out, name: heavy ? (z > 0.6 ? 'blizzard' : 'snow') : light ? 'light-snow' : 'snow' };
    if (season === 'spring' && z > 0.8) return { ...out, name: z > 0.93 ? 'hail' : 'thunderstorm' };
    if (season === 'summer' && z > 0.5) return { ...out, name: 'thunderstorm' };
    return { ...out, name: heavy ? 'heavy-rain' : light ? (region === 'caspian-humid' ? 'drizzle' : 'light-rain') : 'rain' };
  }
  if (x < wet + dust) return { ...out, name: 'dust-storm' };
  // the day after a wet day is often still wet underfoot; lying snow where it is cold enough to stay
  const yesterdayWet = rnd(hash(`${id}|${dayBefore(date)}|wx`))() < wet;
  if (T < -1 && !NO_SNOW_EVER.has(id) && (yesterdayWet || y < 0.75)) return { ...out, name: 'snow-lying', levels: { snowCover: Math.min(1, 0.55 + -T * 0.04) } };
  if (yesterdayWet && T >= 1.5 && y < 0.45) return { ...out, name: 'wet-after-rain' };   // dries in a day, often sooner
  if (region === 'caspian-humid' && (season === 'autumn' || season === 'winter') && y < 0.25) return { ...out, name: y < 0.1 ? 'fog' : 'mist' };
  if (h > 1800 && y < 0.12) return { ...out, name: 'mist' };
  if (z < 0.08) return { ...out, name: 'windy' };
  return { ...out, name: 'fair' };
}
function dayBefore(date) { const t = new Date(date + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() - 1); return t.toISOString().slice(0, 10); }

// Which presets the picker offers at a place, from the same climate: { name: 'usual' | 'rare' }; what cannot happen there
// is left out (and is not shown from the address either). Snow: usual where January's mean is under 2.5 °C, rare to 9 °C.
const memo = new Map();
export function offered(place, region) {
  const id = place?.id || 'x', key = `${id}|${region}`; if (memo.has(key)) return memo.get(key);
  region = CLIMATE_OF[id] || region; const R = REGION[region] || REGION['desert-clear'], h = HEIGHT[id] ?? TYPICAL[region] ?? 1000;
  const T = meanTemp(region, h, '2026-01-15') + (WARMER[id] || 0), dusty = DUSTY.has(id), hot = region === 'gulf-haze' || region === 'arabia';
  const wet = Math.max(R[2], R[3], R[5]) * (dusty ? 0.3 : 1), dust = Math.max(R[6], R[7]) + (dusty ? 0.1 : 0);
  const o = { fair: 'usual', clear: 'usual', real: 'usual', haze: 'usual', windy: 'usual' };
  const put = (k, v) => { if (v) for (const n of k.split(' ')) o[n] = v; };
  if (!INDOOR.has(id)) {
    const dry = region === 'desert-clear' && !(WARMER[id] < 0);   // Khorasan's springs have their storms
    const rain = wet >= 0.1 ? 'usual' : 'rare', foggy = region === 'caspian-humid' || h > 1800;
    put('drizzle light-rain rain wet-after-rain', rain); put('heavy-rain thunderstorm', region === 'arabia' || dry ? 'rare' : rain);
    put('hail', hot || dusty || dry ? 'rare' : 'usual');
    put('mist', dusty || region === 'arabia' ? 'rare' : 'usual'); put('fog', foggy || (region !== 'desert-clear' && region !== 'arabia') ? 'usual' : 'rare'); put('dense-fog', foggy ? 'usual' : 'rare');
    const snow = NO_SNOW_EVER.has(id) || T > 9 ? null : T < 2.5 ? 'usual' : 'rare';
    put('light-snow snow snow-lying', snow); put('blizzard', !snow || T > 5 ? null : T < 0 ? 'usual' : 'rare');
    put('dust-storm', region === 'caspian-humid' || h > 2000 ? null : dust >= 0.05 ? 'usual' : 'rare');
  } else { delete o.haze; delete o.windy; delete o.real; }
  memo.set(key, o); return o;
}
// the levels a place can have: the sliders and the address cannot bring snow to Hormuz either
export function clampLevels(lv, can) {
  if (!can.snow) lv.snow = lv.snowCover = 0;
  if (!can['dust-storm']) lv.dust = Math.min(lv.dust, 0.1);
  if (!can.rain) for (const k in lv) if (k !== 'windDir') lv[k] = k === 'wind' ? Math.min(lv[k], 0.08) : 0;
  if (!can.hail) lv.hail = 0;
}
