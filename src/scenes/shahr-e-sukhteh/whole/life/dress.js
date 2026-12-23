// What the people of the city wear, as far as the site tells (NOTES.md, "Dress"): the small bronze woman carrying a vessel on her head wears a plain, close,
// long dress and her hair gathered behind with a ribbon; cloth in the graves is of wool and plant fibre. Colours are those of undyed wool and hair
// with a few in ochre red (ours). Men are not shown clothed anywhere: the short wrap and the plain long shirt are inferred. Barefoot or in sandals (ours).
// Cut and folds come from the people library's ancient dress, by its names; its fringed hems are given the colour of the cloth, so that they do not show.
const SKIN = ['#b48c6c', '#a67c5e', '#987058', '#8b6650', '#ae8464'], WOOL = ['#d9ccb2', '#c8b694', '#b59f7c', '#8f765a', '#6e5743', '#e0d6c0'], RED = ['#9c5a3e', '#8a4a36'], BELT = ['#5a4030', '#6e4536', '#3d3026', '#a8926e'];
const cloth = (L) => ({ top: L, acc: L, acc2: BELT, shoe: SKIN });
export const DRESS = { skin: SKIN, hair: ['#15110e', '#1c1511', '#241a13'], grey: ['#6f6a66', '#a9a49d'], mix: { gown: 0.45, gownMan: 0.2, kilt: 0.35 }, poses: { stand: 1 }, groups: {},
  colors: { gown: cloth([...WOOL, ...RED]), gownMan: cloth(WOOL), kilt: cloth(WOOL), kiltBoy: cloth(WOOL), gownGirl: cloth([...WOOL, ...RED]) } };
// one colour for cloth and hem of a person
let n = 0; export const robe = (of) => { const L = DRESS.colors[of].top, c = L[(n = (n * 7 + 3) % 101) % L.length]; return { top: c, acc: c }; };
