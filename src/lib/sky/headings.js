// Which way each scene's camera looks (its compass bearing, ° from north through east), so the sun, moon and stars
// stand where they really do. From the scenes' own notes; `sunAt`: the bearing of the scene's sun point (`sky.ndc`),
// from which the heading follows. A scene can also return `sky: { heading }` from build. Unknown: looking south (180°).
// `cloudFloor`: degrees above the horizon where the scene's skyline ends (clouds start there); `cap`: where a cap cloud
// stands over the main peak ([° right of the view's centre, ° up]). `preset`: a cloud preset other than the province's. `bortle`: the sky's darkness class there, instead of darkness.js's table (`lim`, the faintest star, still forces the old way). `keep`: the scene's old hand-made look kept in the real sky (navy night, dense stars and Milky Way even under the moon, pale sun glow; see README). `exact: 'sun'`: a view to the north, the sun drawn at its true place behind the eye, not turned into the frame.
export const HEADINGS = {
  damavand: { heading: 67, cloudFloor: 7, cap: [10.2, 11.6], preset: 'alborz-summer' },   // the high Lar valley: Alborz weather, not the Caspian shore's   // cap: [right of centre°, up°] of the lens over the summit
  'hormuz-island': { heading: 0 },
  'nasir-al-mulk': { heading: 67 },
  persepolis: { heading: 135, keep: true },   // keep: its old starry navy night (owner, 22 Dec)
  sabalan: { heading: 180, cloudFloor: 6 },
  'golestan-palace': { heading: 0 },
  'akbarieh-garden': { heading: 180 },
  'imam-reza-shrine': { heading: 180, trueHeight: true },
  'imam-ali-shrine': { trueHeight: true },
  bishapur: { sunAt: 102 },
  'persepolis-site': { sunAt: 220 },
  'chogha-zanbil': { exact: 'sun' },
  'alaeddin-hossein-shrine': { exact: 'sun' },
};
