// Which way each scene's camera looks (its compass bearing, ° from north through east), so the sun, moon and stars
// stand where they really do. From the scenes' own notes; `sunAt`: the bearing of the scene's sun point (`sky.ndc`),
// from which the heading follows. A scene can also return `sky: { heading }` from build. Unknown: looking south (180°).
// `cloudFloor`: degrees above the horizon where the scene's skyline ends (clouds start there); `cap`: where a cap cloud
// stands over the main peak ([° right of the view's centre, ° up]). `preset`: a cloud preset other than the province's. `lim`: the faintest star magnitude a clear dark night shows there (city lights: lower).
export const HEADINGS = {
  damavand: { heading: 67, cloudFloor: 7, cap: [10.2, 11.6], preset: 'alborz-summer' },   // the high Lar valley: Alborz weather, not the Caspian shore's   // cap: [right of centre°, up°] of the lens over the summit
  'hormuz-island': { heading: 0 },
  'nasir-al-mulk': { heading: 67, lim: 3.5 },
  persepolis: { heading: 135 },
  sabalan: { heading: 180, cloudFloor: 6 },
  'golestan-palace': { heading: 0, lim: 3.2 },
  'akbarieh-garden': { heading: 180, lim: 5 },
  'imam-reza-shrine': { heading: 180, lim: 3.4 },
  bishapur: { sunAt: 102 },
  'persepolis-site': { sunAt: 220 },
  'si-o-se-pol': { lim: 3.6 }, 'arg-karim-khan': { lim: 3.6 }, hafezieh: { lim: 3.8 }, 'masumeh-shrine': { lim: 3.6 }, 'dowlatabad-garden': { lim: 4.2 },
  'shazdeh-garden': { lim: 5.5 }, 'mofakham-mirror-house': { lim: 4.2 }, 'taq-e-bostan': { lim: 4.5 }, 'masjid-al-haram': { lim: 3 }, 'prophets-mosque': { lim: 3.2 },
  'imam-ali-shrine': { lim: 3.5 }, 'imam-husayn-shrine': { lim: 3.5 }, kazimayn: { lim: 3.2 }, 'al-aqsa': { lim: 3.5 },
};
