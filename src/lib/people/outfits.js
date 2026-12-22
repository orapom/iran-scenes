// Outfits: which bodies wear them and which garments they are made of. Colour slots: TOP (shirt, manteau, chador,
// robe, ihram), BOTTOM (trousers), ACC (jacket, coat, headscarf, cloak), ACC2 (cap; the motif of a patterned chador), SHOE.
export const OUTFITS = {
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
  thobeTurban: { bodies: { man: 0.6, oldman: 0.4 }, parts: ['robe', 'turban'] },                      // the same with a wound head cloth
  kameez: { bodies: { man: 0.75, oldman: 0.25 }, parts: ['kameez', 'trousers', 'cap'] },              // knee-long loose shirt over loose trousers, skullcap
  boy: { bodies: { boy: 1 }, parts: ['tshirt', 'trousers'] },
  boyLong: { bodies: { boy: 1 }, parts: ['longsleeve', 'trousers'] },
  girl: { bodies: { girl: 1 }, parts: ['longsleeve', 'trousers'] },                                   // hair in a ponytail
  girlScarf: { bodies: { girl: 1 }, parts: ['manteauShort', 'trousers', 'scarf'] },
  girlChador: { bodies: { girl: 1 }, parts: ['chadorPattern'] },
};
export const CHILD_OUTFITS = new Set(['boy', 'boyLong', 'girl', 'girlScarf', 'girlChador']);
