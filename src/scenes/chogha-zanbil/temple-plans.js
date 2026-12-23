// The temples' plans, each in its own frame (metres), traced from the excavation's site plan (NOTES.md#plan). Rooms' names
// follow the excavators' temples; which room was the cella is theirs where the plan shows it, else inferred. Doors' places are
// where the plan leaves the wall open, or inferred where the print does not show them.
import { M } from './mason.js';
const R = (x0, z0, x1, z1, o = {}) => ({ r: [x0, z0, x1, z1], ...o }), court = (x0, z0, x1, z1, fa, en) => R(x0, z0, x1, z1, { open: true, name: { fa, en } });

// the great north-west temples, beside the ziggurat: Kiririsha (north) and Ishnikarab (south) with the passage between them
export const KIRIRISHA = {
  outer: [[3, 31, 24, 65], [24, 27, 34, 45], [24, 45, 29, 58], [24, 58, 34, 65]],
  rooms: [court(9.5, 40, 17, 51, 'حیاط نیایشگاه کیریریشا', 'Court of the temple of Kiririsha'), R(19.5, 39.5, 22.5, 51, { name: { fa: 'اتاق پیکره', en: 'Cella' }, floor: M.gypsum }), R(5.5, 34.5, 15.5, 37.2), R(17.5, 34.5, 22.5, 37.2), R(5.2, 40.5, 7.4, 50.5),
    R(9, 53.5, 22, 56), R(5.5, 53.5, 7.5, 58), R(26, 29.5, 32, 32.5), R(26, 35, 32, 37.5), R(26, 40, 32, 43), R(25.6, 47, 27.6, 56),
    R(5.5, 60, 34, 63, { name: { fa: 'گذرگاه میان دو نیایشگاه', en: 'Passage between the two temples' }, floor: M.pave })],
  doors: [[17, 44, 19.5, 45.6, 2.5, 1], [12, 37.2, 13.6, 40, 2.3], [15.5, 35.2, 17.5, 36.6, 2.2], [7.4, 45, 9.5, 46.4, 2.2], [12.5, 51, 14, 53.5, 2.3], [7.5, 54, 9, 55.4, 2.2], [15, 56, 16.6, 60, 2.6, 1], [22.5, 35.2, 26, 36.6, 2.3], [28, 32.5, 29.4, 35, 2.2], [28, 37.5, 29.4, 40, 2.2], [3, 60.5, 5.5, 62.5, 2.8, 1], [26, 43, 27.4, 47, 2.2], [13, 63, 14.8, 65, 2.6, 1]],
};
export const ISHNIKARAB = {
  outer: [[3, 65, 23.5, 94], [5, 94, 19, 100], [1, 94, 5, 124], [5, 100, 9.8, 126]],
  rooms: [court(11, 69.5, 18, 79, 'حیاط نیایشگاه ایشنی‌کرب', 'Court of the temple of Ishnikarab'), R(12.5, 81.5, 18, 87, { name: { fa: 'اتاق پیکره', en: 'Cella' }, floor: M.gypsum }), R(6.2, 68.5, 9, 78.5), R(20, 68.5, 21.8, 80), R(6.2, 81.5, 10.6, 87), R(20, 82, 21.8, 87.5), R(7, 89.5, 21.8, 91.8), R(6.2, 95.5, 17, 97.6), R(5.4, 102, 7.4, 124, { name: { fa: 'انبار دراز', en: 'Long storeroom' } })],
  doors: [[14.6, 79, 16.2, 81.5, 2.5, 1], [9, 72, 11, 73.4, 2.2], [18, 73, 20, 74.4, 2.2], [10.6, 83.6, 12.5, 85, 2.2], [7.6, 87, 9, 89.5, 2.2], [20.2, 80, 21.5, 82, 2.1], [15, 91.8, 16.4, 95.5, 2.2], [6.2, 97.6, 7.3, 102, 2.2], [13, 65, 14.8, 69.5, 2.6, 1], [21.8, 76, 23.5, 77.6, 2.3], [20.2, 87.5, 21.4, 89.5, 2.1]],
};
// Napirisha's temple, turned on its own axis at the north end
export const NAPIRISHA = {
  outer: [[0, 0, 17.5, 20]],
  rooms: [court(7, 6, 14.5, 13, 'حیاط نیایشگاه نپیریشه', 'Court of the temple of Napirisha'), R(2.5, 6, 5, 12), R(2.6, 2.4, 14.5, 4.2), R(2.6, 15, 12.5, 17.4, { name: { fa: 'اتاق پیکره', en: 'Cella' }, floor: M.gypsum })],
  doors: [[5, 8.5, 7, 9.9, 2.2], [9.4, 13, 11, 15, 2.4, 1], [10, 4.2, 11.4, 6, 2.2], [14.5, 9, 17.5, 10.7, 2.6, 1]],
};
// the row in the east corner: a walled court each, with a buttressed cella standing free in it. Two and a half are clear on the
// plan; the plan prints them side by side against one long back wall
const unit = (o, fa, en, s = 0) => ({
  outer: [[o, 0, o + 22, 32], [o + 6.5, 3, o + 19.5, 14.5]],
  open: [court(o + 5.4, 14.5, o + 20.4, 26, fa, en), R(o + 5.4, 1.4, o + 20.4, 3, { open: true }), R(o + 5.4, 3, o + 6.5, 14.5, { open: true }), R(o + 19.5, 3, o + 20.4, 14.5, { open: true })],
  rooms: [R(o + 9, 8.6, o + 17, 11.4, { name: { fa: 'اتاق پیکره', en: 'Cella' }, floor: M.gypsum }), R(o + 9, 5, o + 17, 6.8), R(o + 1.6, 1.4, o + 3.6, 6), R(o + 1.6, 8.2, o + 3.6, 11.5), R(o + 1.6, 14.5, o + 3.6, 18.6), R(o + 1.6, 21, o + 3.6, 24.6), R(o + 1.6, 27.4, o + 3.6, 30.4), R(o + 5.4, 28, o + 14.5, 30.2)],
  doors: [[o + 12.2, 11.4, o + 13.8, 14.5, 2.6, 1], [o + 12.4, 6.8, o + 13.6, 8.6, 2.2], [o + 3.6, 16, o + 5.4, 17.4, 2.2], [o + 3.6, 22, o + 5.4, 23.4, 2.2], [o + 3.6, 9.4, o + 5.4, 10.6, 2.2], [o + 15.6 + s, 26, o + 18.2 + s, 32, 3.0, 1], [o + 9, 26, o + 10.4, 28, 2.2]],
});
const U1 = unit(24, 'حیاط نیایشگاه شیموت و مَنزَت', 'Court of the temple of Shimut and Manzat'), U2 = unit(45.6, 'حیاط نیایشگاه ادد و شَلَه', 'Court of the temple of Adad and Shala'), U3 = unit(67.2, 'حیاط نیایشگاه پی‌نی‌کیر', 'Court of the temple of Pinikir');
export const EAST = {
  outer: [[0, -2.2, 90, 1.4], ...U1.outer, ...U2.outer, ...U3.outer, [1.5, 5.2, 21, 11.4]],
  rooms: [...[U1, U2, U3].flatMap((u) => [...u.open, ...u.rooms]), ...[4, 8.4, 12.8, 17.2].map((x, i) => R(x - 1, 6.6, x + 1.4, 10.2, i ? {} : { name: { fa: 'نیایشگاه نَپرَتِپ', en: 'Temple of the Napratep' }, floor: M.gypsum }))],
  doors: [...U1.doors, ...U2.doors, ...U3.doors, ...[4, 8.4, 12.8, 17.2].map((x) => [x - 0.4, 10.2, x + 0.8, 11.4, 2.1])],
};
export const HISHMITIK = {
  outer: [[0, 0, 20.6, 23], [20.6, 0, 45.2, 22]],
  rooms: [court(5.6, 15.4, 18.8, 21, 'حیاط نیایشگاه هیشمیتیک', 'Court of the temple of Hishmitik'), R(5, 3, 11.4, 9, { name: { fa: 'اتاق پیکره', en: 'Cella' }, floor: M.gypsum, beams: 1 }), R(1.5, 3.4, 3.2, 10), R(13, 3.4, 14.6, 8), R(1.6, 11, 14.4, 13.2), R(16.4, 3.4, 18.8, 15.4, { open: true }), R(1.5, 15.4, 3.6, 21),
    court(30.8, 5, 39.4, 16.6, 'حیاط نیایشگاه روهوراتیر', 'Court of the temple of Ruhuratir'), R(21.8, 3, 24.4, 20.6, { open: true }), R(24.4, 5, 30.8, 7.4, { open: true }), R(24.4, 16, 30.8, 17.4, { open: true }), R(25.6, 9.4, 28.8, 14, { name: { fa: 'اتاق پیکره', en: 'Cella' }, floor: M.gypsum }), R(26.4, 1.6, 31.6, 3.6), R(33.6, 1.6, 39.4, 3.6), R(41.2, 1.8, 43.6, 8), R(41.2, 13, 43.6, 20.4), R(26, 18.8, 39.6, 20.4)],
  doors: [[7.6, 9, 9, 11, 2.3, 1], [3.2, 6, 5, 7.2, 2.1], [11.4, 5, 13, 6.2, 2.1], [8, 13.2, 9.6, 15.4, 2.5, 1], [3.6, 18, 5.6, 19.4, 2.2], [11, 21, 13, 23, 2.8, 1], [28.8, 11, 30.8, 12.5, 2.5, 1], [29, 3.6, 30.4, 5, 2.1], [36, 3.6, 37.4, 5, 2.1], [39.4, 6, 41.2, 7.4, 2.1], [39.4, 14, 41.2, 15.4, 2.1], [39.4, 9.4, 45.2, 11.6, 2.9, 1], [32, 16.6, 33.4, 18.8, 2.1]],
};
export const SMALL_SE = { outer: [[0, 0, 16, 16]], rooms: [court(2, 7.6, 14, 14, 'حیاط نیایشگاه کوچک', 'Court of the small temple'), R(2, 2, 14, 5.4, { name: { fa: 'اتاق پیکره', en: 'Cella' } })], doors: [[7, 5.4, 8.8, 7.6, 2.4, 1], [6.8, 14, 9.2, 16, 2.6, 1]] };
// thick walls round two narrow rooms, traced from the enlarged plan (NOTES.md#remains); a thin bent wall closes the court south-west of it (remains.js). Doorways inferred
export const WEST = { outer: [[0, 0, 18.4, 7.2], [10.1, 7.2, 16.2, 14.2], [13.4, 14.2, 15.6, 17.6]], rooms: [R(5.2, 2.5, 14, 5.1, { name: { fa: 'اتاق پیکره', en: 'Cella' }, beams: 1 }), R(12, 8.4, 14, 12)], doors: [[7, 5.1, 8.6, 7.2, 2.4, 1], [10.1, 9.6, 12, 10.8, 2.2, 1]] };
export const NUSKU = {   // a T: the wide cella across, and the long court before it with an altar in its middle
  outer: [[4, 11, 33, 26.5], [11, 26.5, 29.5, 60]],
  rooms: [court(15.4, 26.5, 26.6, 57.6, 'حیاط نیایشگاه نوسکو', 'Court of the temple of Nusku'), R(8.6, 16.2, 13.2, 23, { beams: 1 }), R(16.6, 14.6, 28.8, 22, { name: { fa: 'تالار نوسکو', en: 'Hall of Nusku' }, beams: 1, floor: M.gypsum })],
  doors: [[13.2, 18.6, 16.6, 20.2, 2.6, 1], [18.6, 22, 21.4, 26.5, 3.4, 1], [18, 11, 20.4, 14.6, 2.8, 1], [19.6, 57.6, 22.4, 60, 3.2, 1]],
};
export const NUR_KIPRAT = { outer: [[-4.4, -5.5, 4.4, 5.5]], rooms: [R(-1.9, -3.4, 1.9, 3.4, { name: { fa: 'برج نور کیپرَت', en: 'Tower of Nur-kiprat' }, beams: 1, open: false })], doors: [[-4.4, -1, -1.9, 1, 3.0, 1], [1.9, -1, 4.4, 1, 3.0, 1]] };
// two buildings of unknown use in the north corner of the city, traced from the plan over the aerial view at 1.1 m to the pixel, so
// ±1 m (NOTES.md#north-corner): a long hall with a second one at a right angle to it, and three small rooms in a thick block. Doorways inferred
export const NORTH_HOUSE = {
  outline: [[0, -2.2], [20.3, -2.2], [20.3, -14], [21.9, -14], [21.9, -5], [24.8, -5], [24.8, 4.6], [21.6, 4.6], [21.6, 16.6], [15, 16.6], [15, 4.2], [1.6, 4.2], [1.6, 10.5], [0, 10.5]],
  outer: [[0, -2.2, 22, 4.2], [15, 4.2, 21.6, 16.6], [22, -5, 24.8, 4.6], [0, 4.2, 1.6, 10.5], [20.3, -14, 21.9, -2.2]],
  rooms: [{ r: [1.6, -0.7, 20.4, 2.7] }, { r: [16.4, 4.2, 20.2, 15.2] }, { r: [22, -3.6, 23.4, 3.2] }],
  doors: [[17.4, 2.7, 19, 4.2, 2.3], [20.4, 0.4, 22, 1.6, 2.1], [17.4, 15.2, 19.2, 16.6, 2.4, 1], [7, 2.7, 8.6, 4.2, 2.3, 1]],
};
export const NORTH_STORE = {
  outline: [[0, -1.4], [16.8, -1.4], [16.8, 3.8], [17.4, 3.8], [17.4, 9.2], [3, 9.2], [3, 3.8], [0, 3.8]],
  outer: [[0, -1.4, 16.8, 3.8], [3, 3.8, 17.4, 9.2]],
  rooms: [{ r: [1.4, 0.2, 11.4, 2.2] }, { r: [4.6, 4.4, 12, 7.6] }, { r: [13, -0.2, 15.6, 3] }],
  doors: [[11.4, 0.8, 13, 1.9, 2.1], [6, 2.2, 7.2, 4.4, 2.1], [0, 0.6, 1.4, 1.8, 2.3, 1]],
};
// a building with a long range of narrow rooms inside the south-east wall of the holy quarter: its walls are on the site plan, its
// use and doorways are not known (doorways inferred)
export const EAST_HOUSE = {
  outer: [[6.3, 0, 12.2, 45], [0, 0, 6.3, 6.3], [-2, 13.9, 4, 15.4], [-2.4, 25.6, 6.3, 35.4]],
  rooms: [{ r: [7.8, 1.6, 10.7, 13.3] }, { r: [7.8, 14.7, 10.7, 16.8] }, { r: [7.8, 18.2, 10.7, 29.7] }, { r: [7.8, 31.1, 10.7, 43.6] }, { r: [1.4, 1.5, 6.3, 4.8] }, { r: [-1, 27, 6.3, 29.7] }, { r: [-1, 31.1, 6.3, 34] }],
  doors: [[8.6, 13.3, 9.9, 14.7, 2.2], [8.6, 16.8, 9.9, 18.2, 2.2], [8.6, 29.7, 9.9, 31.1, 2.2], [6.3, 2.6, 7.8, 4, 2.2], [6.3, 27.6, 7.8, 29, 2.2], [6.3, 32, 7.8, 33.4, 2.2], [10.7, 22, 12.2, 23.6, 2.4, 1]],
};
