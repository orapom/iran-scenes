// The test for numbers inside a line from the right (README, Changes, thirteenth version): bake it and look; every number must read as here, in every hand.
//   python3 src/lib/script/bake/bake.py src/lib/script/demo/numbers.mjs .work/numbers.js --sheet .work/numbers
const say = [['said', 'سال ۱۴۰۴ شمارهٔ ۲۷ تاریخ ۱۴۰۴/۱۰/۳ م۲۷ ١٤٤٧ 1404']], plain = [['said', 'سال ۱۴۰۴ شماره ۲۷ تاریخ ۱۴۰۴/۱۰/۳ م۲۷ ١٤٤٧ 1404']];
export const TEXTS = Object.fromEntries(['thuluth', 'naskh', 'nastaliq', 'kufic'].map((hand) => [`numbers-${hand}`, { hand, w: 3, h: 0.3, say: hand === 'thuluth' || hand === 'kufic' ? plain : say, ...(hand === 'kufic' ? { dots: true, leaf: false, blooms: false } : {}) }]));
