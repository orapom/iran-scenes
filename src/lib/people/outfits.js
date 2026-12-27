// Outfits: which bodies wear them and which garments they are made of. Colour slots: TOP (shirt, manteau, chador,
// robe, ihram), BOTTOM (trousers), ACC (jacket, coat, headscarf, cloak), ACC2 (cap; the motif of a patterned chador), SHOE.
import { FARS_OUTFITS } from './fars.js';
export const OUTFITS = {
  ...FARS_OUTFITS,   // Fars about 1927, and its tribespeople today
  chador: { bodies: { woman: 0.78, oldwoman: 0.22 }, parts: ['chador'], hold: true },                 // black, held under the chin
  chadorWhite: { bodies: { woman: 0.65, oldwoman: 0.35 }, parts: ['chadorPattern'] },                  // light prayer chador with a small print
  manteau: { bodies: { woman: 1 }, parts: ['manteau', 'trousers', 'scarf'] },
  coatW: { bodies: { woman: 0.8, oldwoman: 0.2 }, parts: ['coat', 'trousers', 'scarf'] },
  shirt: { bodies: { man: 0.85, oldman: 0.15 }, parts: ['shirt', 'trousers'] },
  tshirt: { bodies: { man: 1 }, parts: ['tshirt', 'trousers'] },
  shorts: { bodies: { man: 1 }, parts: ['tshirt', 'shorts'] },
  jacket: { bodies: { man: 0.85, oldman: 0.15 }, parts: ['jacket', 'trousers'] },
  coat: { bodies: { man: 0.8, oldman: 0.2 }, parts: ['coat', 'trousers'] },
  robe: { bodies: { oldman: 1 }, parts: ['robe', 'aba', 'cap'] },                                     // long robe, open cloak, skullcap
  ihram: { bodies: { man: 0.8, oldman: 0.2 }, parts: ['izar', 'rida', 'sandals'] },                              // the pilgrim's two white cloths: wrap and shoulder cloth
  ihramCovered: { bodies: { man: 0.8, oldman: 0.2 }, parts: ['izar', 'rida', 'ridaBoth', 'sandals'] },            // the same with both shoulders covered: everywhere but in tawaf
  thobe: { bodies: { man: 0.75, oldman: 0.25 }, parts: ['robe', 'cap'] },                             // ankle-length robe and skullcap
  underRobe: { bodies: { man: 1 }, parts: ['longsleeve', 'trousers', 'cap'] },                          // close-fitting, for scenes that put a robe of their own over a person (give the person stance: false)
  thobeTurban: { bodies: { man: 0.6, oldman: 0.4 }, parts: ['robe', 'turban'] },                      // the same with a wound head cloth
  kameez: { bodies: { man: 0.75, oldman: 0.25 }, parts: ['kameez', 'trousers', 'cap'] },              // knee-long loose shirt over loose trousers, skullcap
  // ancient dress, by name only (Elamite, about 1250 BC): see the README's changes
  gown: { bodies: { woman: 0.8, oldwoman: 0.2 }, parts: ['gown', 'sash', 'coiffure', 'sandals'] },              // close gown, half sleeves, flared skirt with a fringed hem
  gownKnee: { bodies: { woman: 0.8, oldwoman: 0.2 }, parts: ['gown', 'knee', 'sash', 'coiffure', 'sandals'] },   // the same to just below the knee
  gownMan: { bodies: { man: 0.8, oldman: 0.2 }, parts: ['gown', 'sash', 'fillet', 'beard', 'sandals'] },        // the long robe with a fringed hem, belt, band round the hair
  kilt: { bodies: { man: 1 }, parts: ['kilt', 'sash', 'sandals'] },                                             // a workman's knee-long wrap
  kiltBoy: { bodies: { boy: 1 }, parts: ['kilt', 'sandals'] },
  gownGirl: { bodies: { girl: 1 }, parts: ['gown', 'sandals'] },
  // winter: a wool hat, or a coat's hood drawn up
  coatHat: { bodies: { man: 0.85, oldman: 0.15 }, parts: ['coat', 'trousers', 'woolHat'] },
  coatHood: { bodies: { man: 0.7, woman: 0.3 }, parts: ['coat', 'trousers', 'hood'] },
  // about 270 AD (Sasanian), by name or with the palette 'sasanian': see the README
  sasMan: { bodies: { man: 0.8, oldman: 0.2 }, parts: ['tunic', 'looseTrousers', 'belt', 'bushy', 'pointedCap'] },   // townsman: belted tunic, loose trousers, felt cap
  sasServant: { bodies: { man: 1 }, parts: ['tunic', 'looseTrousers', 'belt', 'bushy'] },
  sasNoble: { bodies: { man: 0.7, oldman: 0.3 }, parts: ['tunic', 'looseTrousers', 'belt', 'bushy', 'kolah', 'ribbons', 'cape'] },   // tall cap, diadem ribbons, a cloak
  sasSoldier: { bodies: { man: 1 }, parts: ['tunic', 'looseTrousers', 'belt', 'bushy', 'kolah'] },
  sasWoman: { bodies: { woman: 0.8, oldwoman: 0.2 }, parts: ['longTunic', 'girdle', 'coiffure'] },
  sasNoblewoman: { bodies: { woman: 1 }, parts: ['longTunic', 'girdle', 'coiffure', 'veil'] },
  sasBoy: { bodies: { boy: 1 }, parts: ['tunic', 'looseTrousers', 'belt'] },
  sasGirl: { bodies: { girl: 1 }, parts: ['longTunic', 'girdle'] },
  // about 500 to 330 BC (the Achaemenid court), by name or with the palette 'achaemenid': see the README. Lance, staff and shield are in the hands of those whose pose holds them ('lance', 'staff', 'shieldLance')
  perNoble: { bodies: { man: 0.75, oldman: 0.25 }, bearded: true, parts: ['courtRobe', 'sash', 'bushy', 'beard', 'fluted'] },          // a Persian of the court: robe with wide sleeves, fluted hat
  perAttendant: { bodies: { man: 1 }, parts: ['courtRobe', 'sash', 'bushy', 'twist'] },                                  // the same with a twisted band
  perUsher: { bodies: { man: 0.7, oldman: 0.3 }, bearded: true, parts: ['courtRobe', 'sash', 'bushy', 'beard', 'fluted', 'staff'] },
  perGuard: { bodies: { man: 1 }, bearded: true, parts: ['courtRobe', 'sash', 'bushy', 'squareBeard', 'fluted', 'lance', 'quiver'] },
  perArcher: { bodies: { man: 1 }, bearded: true, parts: ['courtRobe', 'sash', 'bushy', 'squareBeard', 'twist', 'lance', 'quiver'] },   // Susa's glazed guards
  perShield: { bodies: { man: 1 }, bearded: true, parts: ['courtRobe', 'sash', 'bushy', 'squareBeard', 'fluted', 'lance', 'shield'] },
  medeNoble: { bodies: { man: 0.75, oldman: 0.25 }, bearded: true, parts: ['tunic', 'trousers', 'belt', 'bushy', 'beard', 'feltCap'] }, // the riding dress: tunic to the knee, trousers, round felt cap
  medeServant: { bodies: { man: 1 }, parts: ['tunic', 'trousers', 'belt', 'bushy', 'feltCap'] },
  medeGuard: { bodies: { man: 1 }, bearded: true, parts: ['tunic', 'trousers', 'belt', 'bushy', 'squareBeard', 'feltCap', 'lance', 'bowCase'] },
  boy: { bodies: { boy: 1 }, parts: ['tshirt', 'trousers'] },
  boyLong: { bodies: { boy: 1 }, parts: ['longsleeve', 'trousers'] },
  girl: { bodies: { girl: 1 }, parts: ['longsleeve', 'trousers'] },                                   // hair in a ponytail
  girlScarf: { bodies: { girl: 1 }, parts: ['manteauShort', 'trousers', 'scarf'] },
  girlChador: { bodies: { girl: 1 }, parts: ['chadorPattern'] },
};
export const CHILD_OUTFITS = new Set(['boy', 'boyLong', 'girl', 'girlScarf', 'girlChador', 'kiltBoy', 'gownGirl', 'sasBoy', 'sasGirl', 'farsBoy', 'farsGirl']);
