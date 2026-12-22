// The weather's state and its named presets. One state drives everything (src/lib/weather.js): what falls, how wet
// or snowy the ground is, the air, the wind and the storm. Every level is 0..1; `windDir` is the compass bearing the
// wind blows FROM (degrees). `sky` names the sky weather (src/lib/sky/presets.js) that goes with the preset; null
// keeps the sky the picker's cloud mode gives.
//
//   levelsOf('heavy-rain') → { mist, fog, rain, snow, hail, snowCover, wetness, wind, windDir, storm, dust }
export const LEVELS = ['mist', 'fog', 'rain', 'snow', 'hail', 'snowCover', 'wetness', 'wind', 'storm', 'dust'];
// the address's short names for the levels (?weather=heavy-rain&cover=0.6&wind=0.8&wdir=270)
export const URL_KEYS = { mist: 'mist', fog: 'fog', rain: 'rain', snow: 'snow', hail: 'hail', snowCover: 'cover', wetness: 'wet', wind: 'wind', storm: 'storm', dust: 'dust', windDir: 'wdir' };

export const ZERO = Object.freeze({ mist: 0, fog: 0, rain: 0, snow: 0, hail: 0, snowCover: 0, wetness: 0, wind: 0.08, windDir: 250, storm: 0, dust: 0 });

// name → [fa, en, levels, sky]
export const WX_PRESETS = {
  fair: ['هوای خوش', 'Fair', {}, null],
  clear: ['صاف', 'Clear', {}, 'clear'],
  haze: ['غبارآلود رقیق', 'Haze', { mist: 0.3 }, 'humid-haze'],
  mist: ['مه رقیق', 'Mist', { mist: 0.65, fog: 0.08, wetness: 0.15 }, 'altostratus'],
  fog: ['مه', 'Fog', { mist: 0.3, fog: 0.55, wetness: 0.25 }, 'fog'],
  'dense-fog': ['مه غلیظ', 'Dense fog', { mist: 0.45, fog: 1, wetness: 0.35 }, 'fog'],
  drizzle: ['نم‌نم باران', 'Drizzle', { rain: 0.14, wetness: 0.55, mist: 0.35, fog: 0.1, wind: 0.12 }, 'overcast'],
  'light-rain': ['باران ملایم', 'Light rain', { rain: 0.3, wetness: 0.65, mist: 0.2, wind: 0.2 }, 'nimbostratus'],
  rain: ['باران', 'Rain', { rain: 0.6, wetness: 0.85, mist: 0.25, fog: 0.08, wind: 0.3 }, 'nimbostratus'],
  'heavy-rain': ['باران شدید', 'Heavy rain', { rain: 1, wetness: 1, mist: 0.35, fog: 0.15, wind: 0.45, storm: 0.15 }, 'nimbostratus-dark'],
  thunderstorm: ['توفان تندری', 'Thunderstorm', { rain: 0.85, wetness: 1, mist: 0.2, fog: 0.1, wind: 0.7, storm: 1 }, 'storm'],
  hail: ['تگرگ', 'Hail', { hail: 0.85, rain: 0.35, wetness: 0.85, wind: 0.5, storm: 0.55, snowCover: 0.05 }, 'storm'],
  'light-snow': ['برف سبک', 'Light snow', { snow: 0.3, snowCover: 0.3, wind: 0.12, mist: 0.15 }, 'snow-sky'],
  snow: ['برف', 'Snow', { snow: 0.65, snowCover: 0.7, wind: 0.2, mist: 0.25, fog: 0.08 }, 'snow-sky'],
  blizzard: ['کولاک', 'Blizzard', { snow: 1, snowCover: 0.9, wind: 1, mist: 0.45, fog: 0.4, storm: 0.3 }, 'snow-sky'],
  'snow-lying': ['برف نشسته', 'Snow lying', { snowCover: 0.85, wind: 0.05 }, 'clear'],
  'wet-after-rain': ['خیس پس از باران', 'Wet after rain', { wetness: 0.8, mist: 0.15 }, 'stratocumulus'],
  windy: ['باد تند', 'Windy', { wind: 0.85, dust: 0.08 }, 'cumulus'],
  'dust-storm': ['توفان گرد و خاک', 'Dust storm', { dust: 1, wind: 0.9, fog: 0.15 }, 'dust-storm'],
  real: ['باران و برف واقعی روز', 'Real rain, snow, fog', {}, null],
};
export const PRESET_NAMES = Object.keys(WX_PRESETS);

export function levelsOf(name) {
  const p = WX_PRESETS[name] || WX_PRESETS.fair;
  return Object.assign({}, ZERO, p[2]);
}
export const skyOf = (name) => WX_PRESETS[name]?.[3] ?? null;
// a state is "clear" when nothing at all is happening: no material, particle or air work is done
export const isClear = (lv) => !(lv.mist > 0.01 || lv.fog > 0.01 || lv.rain > 0.01 || lv.snow > 0.01 || lv.hail > 0.01 || lv.snowCover > 0.01 || lv.wetness > 0.01 || lv.wind > 0.3 || lv.storm > 0.01 || lv.dust > 0.01);
