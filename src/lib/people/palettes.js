// Per-scene presets: what people wear (the mix of outfits), what they do (the mix of poses) and the colours, as
// photos of such places show them. Colours are sRGB hex. A scene may pass its own palette or override any part.
import { farsColors, farsPalette } from './fars.js';
const SKIN = ['#f1d2bb', '#ecc9ae', '#e6bf9f', '#e0b595', '#dbae8d', '#d6a786', '#cc9a78', '#c08b69', '#a9765a'];
const HAIR = ['#15110e', '#1c1511', '#241a13', '#2e2118', '#3a2a1e', '#4a3627', '#5c4532'];
const GREY = ['#6f6a66', '#8d8882', '#a9a49d', '#c4c0ba', '#dcd9d3'];
const BLACKS = ['#141416', '#17171a', '#121315', '#1a191c', '#111113'];
const SHOES = ['#1a1817', '#24201d', '#2f2925', '#3d342c', '#18191c', '#4a3f35'];

const common = { skin: SKIN, hair: HAIR, grey: GREY };

export const PALETTES = {
  // a shrine courtyard: most women in black chadors (some in light printed prayer chadors), men in light shirts or dark
  // jackets, older men in robes, families with children
  shrine: {
    ...common,
    mix: { chador: 0.56, chadorWhite: 0.06, manteau: 0.04, shirt: 0.12, jacket: 0.1, robe: 0.03, boy: 0.04, girlScarf: 0.03, girlChador: 0.02 },
    poses: { walk: 0.5, stand: 0.28, phone: 0.04, sitCross: 0.1, prayStand: 0.03, ruku: 0.02, sujud: 0.03 },
    groups: { family: 0.12, pair: 0.18, knot: 0.2 },
    colors: {
      chador: { top: BLACKS, shoe: SHOES },
      chadorWhite: { top: ['#f2efe9'], pattern: ['#eeebe4', '#f3f0ea', '#e8e6e2', '#eae4da'], motif: ['#8aa2c4', '#c98d9d', '#8fae8d', '#b9a27a', '#9b8fbf', '#7f9aa8'], shoe: SHOES },
      girlChador: { pattern: ['#f0ede7', '#ebe7f0', '#f3ece6'], motif: ['#e08aa0', '#8ab0d8', '#a7c78b', '#d9b36a'], shoe: SHOES },
      manteau: { top: ['#1d1e22', '#2a2a2e', '#3a3530', '#232a33'], bottom: ['#141416', '#1f2024'], acc: BLACKS, shoe: SHOES },
      shirt: { top: ['#ecebe7', '#e2e4e6', '#d3d9df', '#c9cfc4', '#b9c3cc', '#dcd5c8', '#9da9b6', '#f1efe8'], bottom: ['#25272b', '#2f2e2b', '#3a3c42', '#1d1e21', '#45423c'], shoe: SHOES },
      jacket: { top: ['#e8e7e3', '#cfd5db', '#efede6'], acc: ['#1f2023', '#2b2c30', '#3a3b3f', '#2c2a27', '#3b3630'], bottom: ['#1f2023', '#2a2b2f', '#35332f'], shoe: SHOES },
      robe: { top: ['#d8d2c3', '#c9c2b2', '#e4e0d6', '#a9a395'], acc: ['#1b1a19', '#2d2620', '#3b3128', '#4a3f33'], acc2: ['#f2f0ea', '#e8e4da'], shoe: SHOES },
      boy: { top: ['#dfe3e6', '#5d7a99', '#a33f3a', '#3e6b4e', '#e1c35a', '#f0ede6'], bottom: ['#2c3445', '#3b3f47', '#4d4a44'], shoe: ['#e8e6e2', '#30343a', '#5a4a3c'] },
      girlScarf: { top: ['#2a2d33', '#5a4a6a', '#3d4d5e'], bottom: ['#1c1d20', '#2c3445'], acc: ['#f2efe9', '#e9c9d3', '#d2dbe8', '#1c1c1f'], shoe: SHOES },
    },
  },
  // the Masjid al-Haram in Mecca: men in ihram (two white cloths) or white robes, women in black abayas (as chadors) or
  // white prayer dress, from every country, so the widest range of skin; most walking (tawaf), some standing or praying
  haram: {
    ...common,
    skin: ['#f1d2bb', '#e0b595', '#d6a786', '#c08b69', '#b07a5a', '#9c6a4c', '#86583e', '#6e4630', '#5a3826', '#43291c'],
    mix: { ihram: 0.5, thobe: 0.1, chador: 0.24, chadorWhite: 0.12, robe: 0.04 },
    poses: { walk: 0.82, stand: 0.1, prayStand: 0.04, ruku: 0.02, sujud: 0.02 },
    groups: { pair: 0.15 },
    colors: {
      ihram: { top: ['#f4f3ef', '#efeee9', '#f7f6f1', '#ebe9e3', '#f2f1ec'], bottom: ['#f4f3ef'], shoe: ['#3a2f27', '#2a2420', '#5a4636', '#1c1a18'] },
      thobe: { top: ['#f4f3ef', '#eeeeea', '#f1efe8', '#e6e2d8', '#dcd6c8'], acc2: ['#f6f5f1', '#ffffff', '#e9e6df'], shoe: SHOES },
      chador: { top: BLACKS, shoe: SHOES },
      chadorWhite: { top: ['#f2f1ed'], pattern: ['#f2f1ed', '#efeee9', '#f4f3ef', '#eceae5'], motif: ['#e6e4df', '#dcdad4', '#e9e5dc'], shoe: SHOES },
      robe: { top: ['#e9e6de', '#d8d2c3', '#c9c2b2'], acc: ['#1b1a19', '#2d2620', '#3b3128'], acc2: ['#f2f0ea'], shoe: SHOES },
    },
  },
  // a city street or bridge: manteaus and headscarves in many colours, some chadors, men in shirts, jackets and T-shirts
  city: {
    ...common,
    mix: { manteau: 0.3, chador: 0.12, shirt: 0.18, jacket: 0.12, tshirt: 0.12, coatW: 0.04, boy: 0.05, girl: 0.04, robe: 0.03 },
    poses: { walk: 0.58, stand: 0.12, talk: 0.03, armsFolded: 0.04, holdBag: 0.03, phone: 0.1, lean: 0.0, sitLedge: 0.06, sitCross: 0.04 },
    groups: { family: 0.08, pair: 0.25, knot: 0.1 },
    colors: {
      chador: { top: BLACKS, shoe: SHOES },
      manteau: { top: ['#3b4a5c', '#6b5a4a', '#8c7f70', '#2f3a35', '#a39b8a', '#5a3c3c', '#1e1f24', '#c2b8a3', '#4c5a3f', '#7a6a8a', '#b9a58a', '#2a3440'], bottom: ['#1d1e22', '#2b3140', '#3d3a36', '#141416', '#454a52'], acc: ['#b0303a', '#d8c9a8', '#4a6a8a', '#e0d7cc', '#7a5a8a', '#2b2b2b', '#c98b5a', '#5e7d6a', '#e7b7a5', '#8c2f4c', '#d9c46a', '#f0ece4'], shoe: SHOES },
      coatW: { acc: ['#2a2c31', '#4a3b30', '#5d5a55', '#1f2328'], bottom: ['#1d1e22', '#2b3140'], acc2: [], top: ['#ddd'], shoe: SHOES },
      shirt: { top: ['#ecebe7', '#d3d9df', '#9fb3c8', '#c9cfc4', '#e8d9c0', '#8c9aa6', '#5d6f86', '#f2efe8', '#a8b49a'], bottom: ['#2b3140', '#3c4a63', '#25272b', '#4a4e57', '#5b5245', '#384152'], shoe: SHOES },
      jacket: { top: ['#e8e7e3', '#cfd5db', '#2d2d30'], acc: ['#1f2023', '#2b2c30', '#3e4a5a', '#4a4036', '#5a5a52', '#283040'], bottom: ['#1f2023', '#2a2b2f', '#3c4a63'], shoe: SHOES },
      tshirt: { top: ['#e9e7e2', '#2a2b2e', '#3d5f86', '#8b2f2f', '#5f7e60', '#c9b27a', '#7a7f87', '#f0efe9', '#1f3550'], bottom: ['#2b3140', '#3c4a63', '#4b5a73', '#2a2a2c', '#5b5245'], shoe: ['#e8e6e2', '#2a2b2e', '#5a4a3c', '#3b4250'] },
      robe: { top: ['#d8d2c3', '#c9c2b2', '#a9a395'], acc: ['#2d2620', '#3b3128', '#4a3f33'], acc2: ['#f2f0ea'], shoe: SHOES },
      boy: { top: ['#dfe3e6', '#5d7a99', '#a33f3a', '#3e6b4e', '#e1c35a'], bottom: ['#2c3445', '#3b3f47'], shoe: ['#e8e6e2', '#30343a'] },
      girl: { top: ['#e9a8b8', '#f2e6c8', '#8fb3d9', '#c7d9a6', '#d9a7e0'], bottom: ['#2c3445', '#4d5a73', '#e8e4dc'], shoe: ['#e8e6e2', '#d98aa0', '#30343a'] },
    },
  },
  // a beach in summer: light manteaus and scarves, men in T-shirts with trousers or knee shorts
  beach: {
    ...common,
    mix: { manteau: 0.28, chador: 0.08, tshirt: 0.26, shorts: 0.16, shirt: 0.08, boy: 0.08, girl: 0.06 },
    poses: { walk: 0.45, stand: 0.3, sitCross: 0.15, phone: 0.1 },
    groups: { family: 0.15, pair: 0.25, knot: 0.12 },
    colors: {
      chador: { top: BLACKS, shoe: SHOES },
      manteau: { top: ['#e8e2d4', '#9cc0d8', '#d8a0a8', '#f2efe6', '#c8d8b8', '#e6d3a8', '#a9b8c9', '#efe0e6'], bottom: ['#e8e4dc', '#3c4a63', '#c9c2b2', '#2b3140'], acc: ['#f4efe6', '#e3a46a', '#6aa0c8', '#e8c8d0', '#f0d98a', '#8fbfa8', '#ffffff'], shoe: ['#e8e6e2', '#c9a27a', '#3b3430'] },
      tshirt: { top: ['#e3e0d6', '#3d6e9e', '#c94f3d', '#f0c94a', '#5a8f6a', '#222225', '#f4f2ec', '#e8836a', '#79b0d0'], bottom: ['#3c4a63', '#c9c2b2', '#2b3140', '#e8e4dc'], shoe: ['#e8e6e2', '#c9a27a', '#2a2b2e'] },
      shorts: { top: ['#e3e0d6', '#3d6e9e', '#c94f3d', '#f0c94a', '#5a8f6a', '#f4f2ec', '#79b0d0'], bottom: ['#3c4a63', '#c9c2b2', '#7a8f6a', '#2b3140', '#d9c9a8'], shoe: ['#c9a27a', '#2a2b2e', '#e8e6e2'] },
      shirt: { top: ['#f4f2ec', '#cfe0ea', '#e8dcc6'], bottom: ['#c9c2b2', '#3c4a63'], shoe: ['#c9a27a', '#2a2b2e'] },
      boy: { top: ['#f0c94a', '#3d6e9e', '#c94f3d', '#5a8f6a', '#f4f2ec'], bottom: ['#3c4a63', '#c9c2b2'], shoe: ['#e8e6e2', '#30343a'] },
      girl: { top: ['#e9a8b8', '#f2e6c8', '#8fb3d9', '#c7d9a6'], bottom: ['#e8e4dc', '#4d5a73'], shoe: ['#e8e6e2', '#d98aa0'] },
    },
  },
  // winter in a city or the mountains: coats and dark scarves
  winter: {
    ...common,
    mix: { coat: 0.17, coatHat: 0.09, coatHood: 0.05, coatW: 0.24, chador: 0.15, jacket: 0.15, boyLong: 0.08, girlScarf: 0.07 },
    poses: { walk: 0.65, stand: 0.18, talk: 0.03, armsFolded: 0.04, phoneUp: 0.03, phone: 0.07 },
    groups: { family: 0.1, pair: 0.2, knot: 0.12 },
    colors: {
      chador: { top: BLACKS, shoe: SHOES },
      coat: { top: ['#d8d8d4', '#3a3c40'], acc: ['#1f2023', '#2b2c30', '#3e3a36', '#4a4036', '#2a3140', '#504a44', '#5d4a3a'], bottom: ['#1f2023', '#2a2b2f', '#3c4a63'], shoe: SHOES },
      coatHat: { top: ['#d8d8d4', '#3a3c40'], acc: ['#1f2023', '#2b2c30', '#3e3a36', '#2a3140', '#4d5538', '#5d4a3a', '#6a2f2c'], acc2: ['#22242a', '#3a4152', '#6b2f33', '#7d7a72', '#2f4438', '#c9c2b2'], bottom: ['#1f2023', '#2a2b2f', '#3c4a63'], shoe: SHOES },
      coatHood: { top: ['#d8d8d4', '#3a3c40'], acc: ['#23252b', '#2a3140', '#4d5538', '#7a2f2c', '#30505e'], bottom: ['#1f2023', '#2a2b2f', '#3c4a63'], shoe: SHOES },
      coatW: { top: ['#ddd'], acc: ['#2a2c31', '#4a3b30', '#5d5a55', '#1f2328', '#6a3a3a', '#3a4a5a', '#7a6a5a'], bottom: ['#1d1e22', '#2b3140'], shoe: SHOES },
      jacket: { top: ['#e8e7e3', '#2d2d30', '#8c9aa6'], acc: ['#1f2023', '#2b2c30', '#3e4a5a', '#4a4036'], bottom: ['#1f2023', '#2a2b2f', '#3c4a63'], shoe: SHOES },
      boyLong: { top: ['#3d5f86', '#8b2f2f', '#2a2b2e', '#5f7e60'], bottom: ['#2c3445', '#3b3f47'], shoe: ['#30343a', '#5a4a3c'] },
      girlScarf: { top: ['#8b2f4c', '#3d4d5e', '#5a4a6a'], bottom: ['#1c1d20', '#2c3445'], acc: ['#e9c9d3', '#d2dbe8', '#f2efe9'], shoe: SHOES },
    },
  },
  // a village: older men in robes and caps, women in chadors or long manteaus, children
  village: {
    ...common,
    mix: { chador: 0.22, chadorWhite: 0.05, manteau: 0.13, robe: 0.15, shirt: 0.18, jacket: 0.12, boy: 0.08, girlScarf: 0.07 },
    poses: { walk: 0.45, stand: 0.27, talk: 0.04, armsFolded: 0.04, sitLedge: 0.1, sitCross: 0.1 },
    groups: { family: 0.1, pair: 0.2, knot: 0.12 },
    colors: {
      chador: { top: ['#1a1a1d', '#202022', '#2a2427'], shoe: SHOES },
      chadorWhite: { top: ['#efe9dc'], pattern: ['#efe9dc', '#e6dccb', '#dfd7e2', '#3a3440'], motif: ['#b8455a', '#7a8f5c', '#5a6fa0', '#c98d3a', '#a05a86'], shoe: SHOES },
      manteau: { top: ['#3a3530', '#4c4a40', '#2a2a2e', '#5a4a3c', '#6a4a4a'], bottom: ['#1d1e22', '#2b2b2b'], acc: ['#8c2f4c', '#2b2b2b', '#e0d7cc', '#5e7d6a', '#b0303a', '#d9c46a'], acc2: ['#e8d9b0', '#c0455a', '#3f5a48', '#2b2f4a'], print: { top: [0, 0, 3], acc: [3, 3, 0] }, shoe: SHOES },
      robe: { top: ['#d8d2c3', '#c9c2b2', '#a9a395', '#6d6a60'], acc: ['#2d2620', '#3b3128', '#4a3f33', '#5a4c3a'], acc2: ['#f2f0ea', '#e8e4da', '#2b2b2b'], shoe: SHOES },
      shirt: { top: ['#d3d9df', '#c9cfc4', '#e8d9c0', '#8c9aa6', '#a8b49a', '#9a5a4a'], acc2: ['#3a4a63', '#5a2f2c', '#3f5a48', '#2b2b30'], print: { top: [0, 1, 1, 2] }, bottom: ['#25272b', '#3a3c42', '#45423c'], shoe: SHOES },
      jacket: { top: ['#e8e7e3', '#cfd5db'], acc: ['#2b2c30', '#4a4036', '#3b3630', '#3e4a3a'], bottom: ['#1f2023', '#35332f'], shoe: SHOES },
      boy: { top: ['#dfe3e6', '#5d7a99', '#a33f3a', '#3e6b4e'], bottom: ['#2c3445', '#3b3f47'], shoe: ['#30343a', '#5a4a3c'] },
      girlScarf: { top: ['#5a4a6a', '#3d4d5e', '#6a3a3a'], bottom: ['#1c1d20', '#2c3445'], acc: ['#e9c9d3', '#f2efe9', '#d9c46a'], acc2: ['#b8455a', '#5a6fa0', '#5e7d6a'], print: { acc: [3, 3, 0] }, shoe: SHOES },
    },
  },
};
// about 270 AD, a royal city of the Sasanians: madder, indigo, weld, undyed wool and linen; caps of felt. See the README, "Sasanian dress"
PALETTES.sasanian = {
  ...common, hair: ['#15110e', '#1c1511', '#241a13', '#2e2118'],
  mix: { sasMan: 0.34, sasServant: 0.16, sasWoman: 0.26, sasNoble: 0.05, sasNoblewoman: 0.03, sasSoldier: 0.05, sasBoy: 0.06, sasGirl: 0.05 },
  poses: { walk: 0.45, stand: 0.3, talk: 0.07, armsFolded: 0.03, sitCross: 0.1, carry: 0.02, walkCarry: 0.03 },
  groups: { family: 0.06, pair: 0.2, knot: 0.12 },
  colors: {
    sasMan: { top: ['#8a3f2e', '#b08a4e', '#c9b893', '#5f6a4a', '#7a5a3c', '#a86b3a', '#4a5566'], bottom: ['#b9a888', '#8c7a5e', '#5a4a3a', '#6b5648'], acc: ['#6b5238', '#8a6f4e', '#4a3a2c', '#7a4a34'], acc2: ['#4a2f22', '#c9b48a', '#6b2f28'], shoe: ['#4a3626', '#5f4630', '#3a2b20'] },
    sasServant: { top: ['#b8a684', '#9a8868', '#8c7a5e', '#a89878'], bottom: ['#8c7a5e', '#6b5a46', '#a89878'], acc2: ['#5a4030', '#8a7452'], shoe: ['#5f4630', '#4a3626'] },
    sasNoble: { top: ['#7a2230', '#2f4a6b', '#c09a3e', '#5a2f58', '#e0d6bc'], bottom: ['#c9b48a', '#7a2230', '#2f4a6b', '#e0d6bc'], acc: ['#5a1f2a', '#24405a', '#8a6a2a', '#e6dfcf'], acc2: ['#e8dcc0', '#c0453a', '#d9b45a'], shoe: ['#7a2a26', '#4a3626'] },
    sasSoldier: { top: ['#7a3a2c', '#5f6a4a', '#8a6f4e'], bottom: ['#8c7a5e', '#6b5648'], acc: ['#6f6a62', '#5a4632'], acc2: ['#3a2b20', '#7a2a26'], shoe: ['#4a3626'] },
    sasWoman: { top: ['#a8553c', '#c9a45a', '#6f7f5a', '#8a4a58', '#c9b893', '#5a6f86', '#b98a6a'], bottom: ['#b9a888'], acc2: ['#d9c79a', '#6b2f28', '#4a5566'], shoe: ['#5f4630', '#4a3626'] },
    sasNoblewoman: { top: ['#8a2a3a', '#2f5a6b', '#c9a03e', '#6a3a6a'], bottom: ['#e0d6bc'], acc: ['#efe6d0', '#e0c9a8', '#d9b0a0'], acc2: ['#e8c860', '#efe6d0'], shoe: ['#7a2a26'] },
    sasBoy: { top: ['#b08a4e', '#8a3f2e', '#c9b893', '#5f6a4a'], bottom: ['#8c7a5e', '#b9a888'], acc2: ['#5a4030'], shoe: ['#5f4630'] },
    sasGirl: { top: ['#c9a45a', '#a8553c', '#8fa07a', '#c9b893'], bottom: ['#b9a888'], acc2: ['#6b2f28', '#d9c79a'], shoe: ['#5f4630'] },
  },
};
// the court of the Achaemenids, about 500 to 330 BC: robes yellow, brown, white, red and blue with woven rosettes, hats of pale felt; yellow, red and blue shoes. See the README, "Achaemenid dress"
{
  const ROBE = ['#d9ccb0', '#c2954a', '#a9502f', '#e3d9c2', '#7d4a30', '#4f6a86', '#b98a52'], FALL = ['#c98f3e', '#d9ccb0', '#b8803a'], EDGE = ['#4a2c22', '#35506a', '#7a2a22'], FELT = ['#cdbd94', '#d9ccae', '#b9a274'], LEATHERS = ['#b9853a', '#8c4030', '#4a5c74', '#7a5a3a'];
  const per = { top: ROBE, bottom: FALL, acc: FELT, acc2: EDGE, print: { top: [0, 0, 0, 3] }, shoe: LEATHERS }, mede = { top: ['#7f3b2c', '#6c6848', '#b8955a', '#4c607c', '#8a6a48'], bottom: ['#8a4a3a', '#6a6650', '#b39460', '#53678a', '#7e6244'], acc: ['#a9906a', '#8d7450', '#c2ae88'], acc2: ['#5a3a26', '#3a2b20'], shoe: LEATHERS };
  PALETTES.achaemenid = { ...common, hair: ['#15110e', '#1c1511', '#241a13'],
    mix: { perNoble: 0.36, perAttendant: 0.16, medeNoble: 0.3, medeServant: 0.18 }, poses: { stand: 0.45, talk: 0.25, armsFolded: 0.1, walk: 0.2 }, groups: { pair: 0.25, knot: 0.15 },
    colors: { perNoble: per, perAttendant: { ...per, acc2: ['#b88a44', '#7f8f55', '#8c4a34'] }, perUsher: per, perGuard: per, perArcher: { ...per, print: { top: [3] }, acc2: ['#6f7f45', '#4a2c22'] }, perShield: per, medeNoble: mede, medeServant: mede, medeGuard: mede } };
}
// colours an outfit uses when a palette does not list it
export const FALLBACK = {
  top: ['#d8d8d4', '#8c9aa6', '#3a3c40'], bottom: ['#25272b', '#3c4a63'], under: ['#1b1b1f', '#222226', '#2a2624', '#1d2028', '#2c3448', '#3a3436'], acc: ['#2b2c30', '#4a4036'], acc2: ['#efede6'], shoe: SHOES,
  pattern: ['#efece6'], motif: ['#8aa2c4', '#c98d9d'],
};

// the same mosque away from tawaf (the halls, the Mas'a, the plazas): the ihram over both shoulders, more of them in robes
PALETTES.haramHalls = {
  ...PALETTES.haram,
  mix: { ihramCovered: 0.38, thobe: 0.2, chador: 0.24, chadorWhite: 0.12, robe: 0.06 },
  poses: { walk: 0.6, stand: 0.15, prayStand: 0.08, sitCross: 0.09, ruku: 0.04, sujud: 0.04 },
  colors: { ...PALETTES.haram.colors, ihramCovered: PALETTES.haram.colors.ihram },
};

// a bazaar town of Fars about 1919 to 1927 (fars.js); today's older tribespeople take their colours from any palette by `farsColors`
PALETTES.fars1927 = { ...farsPalette(common), colors: { ...PALETTES.village.colors, ...farsColors } };
Object.assign(PALETTES.city.colors, { qashqaiElder: farsColors.qashqaiElder, qashqaiWoman: farsColors.qashqaiWoman });
