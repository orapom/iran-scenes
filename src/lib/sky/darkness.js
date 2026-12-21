// How dark each place's night sky is: its Bortle class (1 = a truly dark desert or mountain sky, 9 = a city centre),
// and from it what a clear night shows there: the faintest star, the Milky Way's strength, how much the moon washes
// both out, the orange glow of city lights on the horizon, and whether the air is dry (little haze at night).
//
//   darknessOf(place)  →  { bortle, dry, lim, sqm, mw, city, cityTint }
//   nightSky(d, moonlight, haze)  →  { lim, mw }   (the star limit and Milky Way strength for this moment)
//
// The numbers: Bortle's scale (Bortle 2001, Sky & Telescope) gives the naked-eye limiting magnitude and the zenith sky
// brightness (mag/arcsec², as a sky-quality meter reads it) for each class. A gibbous or full moon high up raises the
// sky to ~18-19 mag/arcsec² anywhere; at a dark site that is a big change (from ~21.9), in a city hardly any (the sky
// is already ~18). The star limit falls by about half the change in sky brightness in magnitudes (the eye's threshold
// grows roughly as the square root of the background), so a dark desert under a gibbous moon still shows stars to
// ~5.5 (over a thousand, and a faint Milky Way), while a city under the same moon loses little more than it had.
import { presetOf } from './presets.js';

// Bortle class → [limiting magnitude (clear, moonless, at the zenith), zenith sky brightness mag/arcsec²]
// (the limits a little under Bortle's own, as the eye of a visitor, not a dark-adapted observer, sees them)
export const BORTLE = { 1: [7.4, 21.95], 2: [7.1, 21.7], 3: [6.7, 21.4], 4: [6.2, 20.8], 5: [5.7, 20.0], 6: [5.1, 19.3], 7: [4.4, 18.6], 8: [3.7, 18.1], 9: [3.3, 17.6] };

// Each place's class, from where its camera stands (light maps of Iran and the region, and night photos of the place).
// Not listed: from its kinds and region (below).
export const DARKNESS = {
  // deserts and desert gardens: among the darkest skies on Earth (Lut, Kavir, the salt lakes), dry air
  'lut-kaluts': 1, 'dasht-e-kavir': 1, 'martian-mountains': 1, 'namak-lake': 2, 'shazdeh-garden': 2, 'akbarieh-garden': 4,
  'dowlatabad-garden': 7, 'arg-e-bam': 4, 'abr-forest': 2, 'hibis-temple': 2,
  // high mountains and remote valleys
  damavand: 2, sabalan: 2, 'alamut-castle': 3, 'takht-e-soleyman': 3, kuhrang: 2, 'kabir-kuh': 2, 'narges-plain': 3,
  'dasht-e-barm': 3, 'yasuj-waterfalls': 3, 'chalus-road': 4, 'meyqan-wetland': 4, 'saffron-fields': 4, pishkuh: 3,
  'uraman-takht': 3, 'minaret-of-jam': 1, 'bamiyan-buddhas': 2, 'tashkurgan-stone-city': 2, 'mount-nemrut': 2,
  // ruins in the open country
  persepolis: 3, 'persepolis-site': 3, 'naqsh-e-rostam': 3, pasargadae: 2, bishapur: 3, 'chogha-zanbil': 3,
  'palace-of-ardashir': 3, 'apadana-of-susa': 5, 'gonbad-e-qabus': 6, soltaniyeh: 4, hatra: 2, 'ukhaidir-fortress': 2,
  'paikuli-tower': 3, 'dura-europos': 2, varakhsha: 2, 'old-nisa': 4, 'merv-gyaur-erk-kala': 3, 'great-kyz-kala': 3,
  'sultan-sanjar-mausoleum': 3, 'konye-urgench': 4, 'abu-said-tomb-meana': 3, 'takht-i-sangin': 2, 'ancient-panjakent': 4,
  'qala-e-bost-arch': 3, 'lashkari-bazar': 3, 'erebuni-fortress': 7, 'xerxes-van-inscription': 4, sardis: 4, daskyleion: 4,
  'eshmun-temple': 6, 'balkh-bala-hisar': 4, 'tomb-of-rabia-balkhi': 4, 'afrasiyab-samarkand': 6, taxila: 5,
  'bisotun-inscription': 5, ganjnameh: 5, 'taq-e-bostan': 6, 'shushtar-hydraulic-system': 6, siraf: 4,
  // villages
  masuleh: 4, kandovan: 4, 'qutb-al-din-haydar': 5, 'tomb-of-attar': 5, 'tomb-of-sohrab-sepehri': 4,
  'tomb-of-bayazid-bastami': 5, 'shah-nematollah-vali-shrine': 5, 'gazurgah-ansari-shrine': 6, 'chor-minor': 7,
  // the sea, the islands, the Gulf
  'hormuz-island': 3, 'persian-gulf': 2, 'raffaello-wreck': 2, 'carrier-wreck': 1, 'caspian-sea': 2, 'qeshm-island': 4,
  'kish-island': 6, 'hengam-island': 3, 'larak-island': 3, 'lavan-island': 3, 'hendorabi-island': 2, 'shidvar-island': 1,
  'farur-island': 1, 'bani-farur-island': 1, 'sirri-island': 3, 'bu-musa-island': 3, 'greater-tunb-island': 2,
  'lesser-tunb-island': 1, 'kharg-island': 5, 'khargu-island': 2, 'farsi-island': 2, 'shif-island': 3,
  // town sites: lit monuments in a town, bright but not a metropolis
  'falak-ol-aflak': 7, 'tomb-of-ferdowsi': 6, 'nasir-al-mulk': 8, 'tomb-of-omar-khayyam': 7, 'tomb-of-baba-taher': 7,
  'avicenna-mausoleum': 7, 'sheikh-safi-al-din-shrine': 7, 'maqbarat-al-shoara': 8, 'mofakham-mirror-house': 7,
  // city centres: an orange glow on the horizon and only the bright stars
  'golestan-palace': 9, 'imam-reza-shrine': 8, 'si-o-se-pol': 8, 'arg-karim-khan': 8, hafezieh: 8, 'tomb-of-saadi': 7,
  'masumeh-shrine': 8, 'naqsh-e-jahan-square': 8, 'jameh-mosque-of-isfahan': 8, 'jameh-mosque-of-yazd': 7,
  'masjid-al-haram': 9, 'prophets-mosque': 9, baqi: 9, 'imam-ali-shrine': 8, 'imam-husayn-shrine': 8,
  kazimayn: 9, askariyayn: 7, 'sayyida-zaynab': 8, 'sayyida-ruqayya': 8, 'al-aqsa': 8, 'taq-kasra': 7, 'sanaa-old-city': 7,
  'rawza-sharif': 7, 'salman-al-farsi-shrine': 7,
};

// the dry places: little haze at night (deserts, the high mountains, the central plateau)
const DRY_REGION = new Set(['desert-clear']);
const DRY = new Set(['damavand', 'sabalan', 'alamut-castle', 'takht-e-soleyman', 'kuhrang', 'kabir-kuh', 'minaret-of-jam', 'bamiyan-buddhas', 'tashkurgan-stone-city', 'mount-nemrut']);

// a place not in the table: by its kinds and region
function guess(place) {
  const k = place?.kinds || [];
  if (place?.atSea) return 2;
  if (k.includes('sea')) return 3;
  if (k.includes('nature')) return presetOf(place) === 'desert-clear' ? 2 : 3;
  if (k.includes('holy')) return 7;
  if (place?.country && place.country !== 'IR') return 6;
  return 5;
}

const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// `over`: a scene's or the headings table's own `bortle` (or `lim`, the old way, which still wins for the star limit)
export function darknessOf(place, over = {}) {
  const id = place?.id;
  const bortle = Math.min(9, Math.max(1, over.bortle ?? DARKNESS[id] ?? guess(place)));
  const lo = Math.floor(bortle), hi = Math.min(9, lo + 1), f = bortle - lo;
  const lim = over.lim ?? BORTLE[lo][0] + (BORTLE[hi][0] - BORTLE[lo][0]) * f;
  const sqm = BORTLE[lo][1] + (BORTLE[hi][1] - BORTLE[lo][1]) * f;
  const dry = over.dry ?? (DRY.has(id) || (DRY_REGION.has(presetOf(place)) && !(place?.kinds || []).includes('sea') && !place?.atSea));
  return {
    bortle, lim, sqm, dry,
    mw: smooth(5.4, 1.5, bortle),           // the Milky Way: full at Bortle 1-2, faint at 4, gone by 5-6
    city: smooth(4.5, 8.5, bortle),         // the orange glow of city lights over the horizon
  };
}

// For this moment: the moon's light (0..1, `moonlight()` in atmosphere.js) adds sky brightness on top of the place's own;
// haze (0..1, already thinned at night for dry air) takes a little more. Returns the star limit and the Milky Way strength.
const MOON_SQM = 18.4;   // a high full moon's added sky light, mag/arcsec² (the same at any site); a gibbous moon's
// falls off faster than its lit fraction (the phase law), hence the power on `ml` below
export function nightSky(d, ml, haze = 0) {
  const base = Math.pow(10, -0.4 * d.sqm), moon = Math.pow(10, -0.4 * MOON_SQM) * Math.pow(ml, 1.4);
  const ratio = (base + moon) / base;   // ≥ 1: how many times brighter the sky is with the moon up
  const dl = 1.25 * Math.log10(ratio);
  return {
    lim: d.lim - dl - 1.2 * haze,
    // the Milky Way fades with the sky's brightening, but a gibbous moon over a dark desert still leaves a faint band
    mw: d.mw * Math.pow(ratio, -0.42) * (1 - 0.7 * haze),
    // how far toward a photograph's star field (denser, bolder stars, a brighter Milky Way) a dark site goes: photos of
    // Iranian deserts and mountains at night, the look people know, show far more than a visitor's eye in a narrow gap
    dense: d.mw * (0.45 + 0.55 * Math.pow(ratio, -0.35)) * (1 - haze),
    ratio,
  };
}
