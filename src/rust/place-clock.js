// The time bar's side of the Rust player: the clock's state (date, hour, weather) turned into the few numbers the player works everything out of (rust/place/src/sky). No three.js here: the site's own clock, which brings it
// (src/lib/sky.js), comes after the first picture.
import { utcOffset, localToUtc, utcToLocal } from '../lib/sky/astro.js'; import { weatherFor, presetOf } from '../lib/sky/presets.js'; import { HEADINGS } from '../lib/sky/headings.js'; import { ZERO, isClear, levelsOf, skyOf, WX_PRESETS } from '../lib/weather/presets.js'; import { offered, clampLevels, realWeather } from '../lib/weather/climate.js';
const ORDER = ['mist', 'fog', 'rain', 'snow', 'hail', 'snowCover', 'wetness', 'wind', 'storm', 'dust', 'windDir'];
// s: { date, minutes, clouds, weather: { name, over } | { levels, sky }, playing, speed }; fair: the scene's own fair sky
export function told(place, s, fair = null) {
  let w = s.weather; const country = place.country || 'IR'; if (!w?.levels) { const region = presetOf(place), can = offered(place, region), name = WX_PRESETS[w?.name] && can[w.name] ? w.name : 'fair', real = name === 'real' ? realWeather(place, s.date, region) : null, base = real?.name || name, L = Object.assign(levelsOf(base), real?.levels, w?.over); clampLevels(L, can); w = { levels: L, sky: real ? skyOf(base) || 'auto' : skyOf(name) }; }
  const k = weatherFor(place, s.date, { clouds: w.sky || (s.clouds === 'fair' ? fair || 'fair' : s.clouds), preset: HEADINGS[place.id]?.preset });
  return { day: Date.parse(s.date + 'T00:00:00Z') / 864e5, minutes: s.minutes, zone: utcOffset(country, localToUtc(s.date, s.minutes, country)), sky: k.name, seed: k.seed, haste: s.playing ? s.speed : 0, brought: !!w.sky && w.sky !== 'auto', levels: ORDER.map((n) => +w.levels[n] || 0), clear: isClear({ ...ZERO, ...w.levels }) };
}
export const nowAt = (place) => utcToLocal(Date.now(), place.country || 'IR');
