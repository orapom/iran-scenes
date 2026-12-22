// The measured plan of the shrine complex, as data. Metres, y up. The scene's frame is the shrine's own: the origin is
// the foot of the gold iwan of the Enghelab courtyard on its axis, +z runs out into that courtyard (true bearing 49.5
// degrees, north-east), -z toward the tomb and the Goharshad Mosque, +x along the front to the north-west.
// Outlines: OpenStreetMap (ODbL). Domes, minarets, iwans, pools and paving: measured on satellite imagery laid over
// those outlines. Heights: published where known, else from photos. Grades and sources: PLAN.md beside this file.
export const ORIGIN = { lat: 36.2882651, lon: 59.6158456, alt: 985 };
export const NORTH = 229.5;                       // compass bearing of the scene's -z axis
const M = [111320 * Math.cos(36.288 * Math.PI / 180), 110960], C = 0.650, S = 0.760;
// lat/lon -> scene metres. The gold dome's centre (36.28799, 59.61569) lies at (-14, -30.5).
const DOME_LL = [36.28795 + 4.5 / 110960, 59.61575 - 5.5 / M[0]];
export const fromLatLon = (la, lo) => { const e = (lo - DOME_LL[1]) * M[0], s = -(la - DOME_LL[0]) * M[1]; return [-(e * C + s * S) - 14, e * S - s * C - 30.5]; };
export const toLatLon = (x, z) => { const a = x + 14, b = z + 30.5, e = -a * C + b * S, s = -a * S - b * C; return [DOME_LL[0] - s / M[1], DOME_LL[1] + e / M[0]]; };

const r = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });
// Courtyards: the open floor inside their fronts. iwans: side (s: z0, n: z1, w: x0, e: x1 of the scene frame; the
// names are the frame's, not the compass's), at: the axis along that side, w/h: the pishtaq, d: depth, open: a way through
export const COURTS = [
  { id: 'enghelab', fa: 'صحن انقلاب (عتیق)', en: 'Enghelab (Atiq) Courtyard', rect: r(-52.25, 52.25, 0, 64), style: 'tile', paving: 'diamond', depth: 9, skip: ['s'],
    iwans: [{ side: 'n', at: 0, w: 15.6, h: 21, d: 13, open: true, look: 'abbasi' }, { side: 'e', at: 28, w: 14, h: 18, d: 17, open: true, look: 'tile', clock: true }, { side: 'w', at: 28, w: 14, h: 18, d: 17, open: true, look: 'tile', drum: true }] },
  { id: 'azadi', fa: 'صحن آزادی (نو)', en: 'Azadi (New) Courtyard', rect: r(-153.5, -66, -49.5, 2.5), style: 'tile', paving: 'marble', depth: 9,
    iwans: [{ side: 'e', at: -23.5, w: 14, h: 19, d: 14, open: true, look: 'gold' }, { side: 'w', at: -25, w: 13, h: 17, d: 10, open: true, look: 'tile', clock: true }, { side: 's', at: -110, w: 13, h: 17, d: 9, look: 'tile' }, { side: 'n', at: -109.5, w: 13, h: 17, d: 9, open: true, look: 'tile' }] },
  { id: 'goharshad', fa: 'مسجد گوهرشاد', en: 'Goharshad Mosque', rect: r(-26, 27, -124.5, -68.5), style: 'mosaic', paving: 'marble', depth: 6,
    iwans: [{ side: 's', at: 1, w: 24, h: 25, d: 14, open: true, look: 'mosaic', big: true }, { side: 'n', at: 1, w: 14, h: 18, d: 8.5, open: true, look: 'mosaic' }, { side: 'w', at: -96.5, w: 15, h: 18, d: 13, open: true, look: 'mosaic' }, { side: 'e', at: -96.5, w: 15, h: 18, d: 13, open: true, look: 'mosaic' }] },
  { id: 'jomhouri', fa: 'صحن جمهوری اسلامی', en: 'Jomhouri Eslami Courtyard', rect: r(93, 170, -50.5, -1.5), style: 'pale', storeys: 1, paving: 'pin', depth: 6,
    iwans: [{ side: 'w', at: -26, w: 13, h: 18, d: 6, open: true, look: 'pale', flank: true }, { side: 'e', at: -26, w: 13, h: 18, d: 9, open: true, look: 'pale', flank: true }, { side: 'n', at: 133, w: 13, h: 18, d: 15, open: true, look: 'pale', flank: true }, { side: 's', at: 133, w: 13, h: 18, d: 9, look: 'pale', flank: true }] },
  { id: 'quds', fa: 'صحن قدس', en: 'Quds Courtyard', rect: r(-33, 33, -207.5, -167.5), style: 'pale', storeys: 1, paving: 'pin', depth: 6,
    iwans: [{ side: 's', at: -2.5, w: 13, h: 17, d: 14.5, open: true, look: 'pale', flank: true }, { side: 'n', at: 1, w: 12, h: 15, d: 5, look: 'pale', flank: true }, { side: 'e', at: -187.5, w: 11, h: 15, d: 9, open: true, look: 'pale', flank: true }, { side: 'w', at: -187.5, w: 11, h: 15, d: 13, open: true, look: 'pale', flank: true }] },
  { id: 'razavi', fa: 'صحن پیامبر اعظم (جامع رضوی)', en: 'Payambar-e Azam (Jame Razavi) Courtyard', rect: r(-173, 163, -378, -222), style: 'razavi', paving: 'star', depth: 9,
    iwans: [{ side: 's', at: -3, w: 26, h: 31, d: 24, open: true, look: 'brick', flank: 13, big: true, towers: 58 }, { side: 'w', at: -300, w: 24, h: 28, d: 24, open: true, look: 'brick', flank: 12, big: true, towers: 58 }, { side: 'e', at: -300, w: 24, h: 28, d: 24, open: true, look: 'brick', flank: 12, big: true, towers: 58 }, { side: 'n', at: -3, w: 13, h: 19, d: 14.5, open: true, look: 'brick', flank: 9 }, { side: 'n', at: -150, w: 14, h: 15, d: 9, look: 'brick' }, { side: 'n', at: 140, w: 14, h: 15, d: 9, look: 'brick' }] },
  { id: 'kowsar', fa: 'صحن کوثر', en: 'Kowsar Courtyard', rect: r(-264, -179, -210, -80), style: 'brick', paving: 'plaza', depth: 7,
    iwans: [{ side: 'n', at: -221.5, w: 14, h: 15, d: 10, open: true, look: 'brick' }, { side: 'e', at: -150, w: 12, h: 14, d: 7, look: 'brick' }, { side: 'w', at: -150, w: 14, h: 15, d: 10, open: true, look: 'brick' }, { side: 's', at: -221.5, w: 12, h: 14, d: 7, look: 'brick' }] },
  { id: 'ghadir', fa: 'صحن غدیر', en: 'Ghadir Courtyard', rect: r(171, 254, -196, -88), style: 'brick', paving: 'plaza', depth: 7,
    iwans: [{ side: 'n', at: 212, w: 14, h: 15, d: 10, open: true, look: 'brick' }, { side: 'e', at: -145, w: 14, h: 15, d: 10, open: true, look: 'brick' }, { side: 'w', at: -145, w: 12, h: 14, d: 7, look: 'brick' }, { side: 's', at: 212, w: 12, h: 14, d: 7, look: 'brick' }] },
  { id: 'mojtaba', fa: 'صحن امام حسن مجتبی (ع)', en: 'Imam Hassan Mojtaba Courtyard', rect: r(-230, -97, 124, 222), style: 'brick', paving: 'marble', depth: 7, skip: ['e'],
    iwans: [{ side: 's', at: -164, w: 14, h: 15, d: 9, open: true, look: 'brick' }, { side: 'n', at: -164, w: 14, h: 15, d: 9, look: 'brick' }, { side: 'w', at: 172, w: 14, h: 15, d: 9, look: 'brick' }] },
];
export const courtOf = (id) => COURTS.find((c) => c.id === id);

// The covered halls round the tomb, wall line to wall line. Neighbours share a wall line; DOORS pierce both.
// ceiling: dome (r of the inner dome), vault, flat (on columns); t: wall thickness
export const HALLS = [
  { id: 'rawza', fa: 'روضهٔ منوره', en: 'Tomb chamber (Rawza)', rect: r(-22, -6, -38.5, -22.5), h: 11, t: 2.7, ceil: 'dome', rich: 2 },
  { id: 'towhid', fa: 'توحیدخانه', en: 'Towhid Khaneh', rect: r(-22, -6, -22.5, -9), h: 8.5, ceil: 'vault', rich: 1 },
  { id: 'link', fa: 'راهرو توحیدخانه', en: 'Passage to Towhid Khaneh', rect: r(-26, -22, -17, -11), h: 5, t: 0.4, ceil: 'vault', rich: 1, bare: true },
  { id: 'hatam', fa: 'گنبد حاتم‌خانی', en: 'Hatam Khani Dome Hall', rect: r(-38, -22, -38.5, -21), h: 9, ceil: 'dome', rich: 1 },
  { id: 'allahverdi', fa: 'گنبد الله‌وردی‌خان', en: 'Allahverdi Khan Dome Hall', rect: r(-42, -26, -21, -9), h: 10, ceil: 'dome', rich: 1, oct: true },
  { id: 'saada', fa: 'دارالسعاده', en: 'Dar al-Saada', rect: r(-52, -38, -36, -21), h: 9, ceil: 'dome', rich: 1 },
  { id: 'huffaz', fa: 'دارالحفاظ', en: 'Dar al-Huffaz', rect: r(-26, -4, -54, -38.5), h: 9, ceil: 'vault', rich: 1 },
  { id: 'siyada', fa: 'دارالسیاده', en: 'Dar al-Siyada', rect: r(-4, 14, -60, -38.5), h: 10, ceil: 'dome', rich: 1 },
  { id: 'balasar', fa: 'مسجد بالاسر', en: 'Bala Sar Mosque', rect: r(-6, 2, -38.5, -22.5), h: 7.5, ceil: 'vault', rich: 1 },
  { id: 'west', fa: 'رواق‌های غربی', en: 'Western porticos', rect: r(2, 50, -38.5, -9), h: 7, ceil: 'flat', rich: 1, bay: 6 },
  { id: 'southwest', fa: 'رواق‌های جنوب غربی', en: 'South-western porticos', rect: r(14, 50, -60, -38.5), h: 7, ceil: 'flat', rich: 1, bay: 6 },
  { id: 'velaya', fa: 'دارالولایه', en: 'Dar al-Velaya', rect: r(50, 87, -56, -18), h: 12, ceil: 'flat', rich: 1, bay: 9 },
  { id: 'maqsura', fa: 'گنبدخانهٔ گوهرشاد', en: 'Goharshad sanctuary dome chamber', rect: r(-9, 11, -157, -138.5), h: 16, t: 3, ceil: 'dome', rich: 0 },
  { id: 'shabestan-e', fa: 'شبستان شرقی گوهرشاد', en: 'Goharshad eastern prayer hall', rect: r(-46, -9, -160, -130.5), h: 7, ceil: 'flat', rich: 0, bay: 5.5 },
  { id: 'shabestan-w', fa: 'شبستان غربی گوهرشاد', en: 'Goharshad western prayer hall', rect: r(11, 45, -160, -130.5), h: 7, ceil: 'flat', rich: 0, bay: 5.5 },
  { id: 'khomeini', fa: 'رواق امام خمینی', en: 'Imam Khomeini Portico', rect: r(-115.5, -46, -202, -88.5), h: 11, ceil: 'flat', rich: 1, bay: 18.7 },
];
export const hallOf = (id) => HALLS.find((h) => h.id === id);
// doors: on a wall line (far: seen from right across the court in front). ax 'x': the wall runs along x at this z; ax 'z': along z at this x
export const DOORS = [
  { x: -14, z: -22.5, ax: 'x', w: 2.4, h: 4 }, { x: -14, z: -38.5, ax: 'x', w: 2.4, h: 4 }, { x: -22, z: -30.5, ax: 'z', w: 2.4, h: 4 }, { x: -6, z: -30.5, ax: 'z', w: 2.4, h: 4 },
  { x: -22, z: -14, ax: 'z', w: 2.6, h: 4 }, { x: -26, z: -14, ax: 'z', w: 2.6, h: 4 }, { x: -32, z: -21, ax: 'x', w: 3, h: 4.4 }, { x: -38, z: -29, ax: 'z', w: 3, h: 4.4 }, { x: -52, z: -23.5, ax: 'z', w: 3, h: 4.4, far: true },
  { x: -4, z: -46, ax: 'z', w: 3, h: 4.4 }, { x: -0.4, z: -38.5, ax: 'x', w: 2.6, h: 4 }, { x: 2, z: -30, ax: 'z', w: 2.6, h: 4 }, { x: 14, z: -48, ax: 'z', w: 4, h: 4.4 },
  { x: 1, z: -60, ax: 'x', w: 3, h: 4.4 }, { x: 15.9, z: -9, ax: 'x', w: 3.6, h: 3.8 }, { x: 32, z: -38.5, ax: 'x', w: 6, h: 4.6 }, { x: 50, z: -28, ax: 'z', w: 4, h: 4.4 }, { x: 87, z: -26, ax: 'z', w: 4, h: 4.4 },
  { x: 1, z: -138.5, ax: 'x', w: 8, h: 10, far: true }, { x: -9, z: -148, ax: 'z', w: 4, h: 5 }, { x: 11, z: -148, ax: 'z', w: 4, h: 5 },
  { x: -46, z: -145, ax: 'z', w: 5, h: 5 }, { x: -46, z: -187.5, ax: 'z', w: 4, h: 5 }, { x: -46, z: -96.5, ax: 'z', w: 4, h: 5 }, { x: -112, z: -88.5, ax: 'x', w: 5, h: 5 }, { x: 28, z: -160, ax: 'x', w: 3, h: 4 },
];
export const TOMB = { x: -14, z: -30.5 };
export const ZARIH = { w: 3.73, d: 4.78, h: 3.96 };

// Domes seen over the roofs: r outer radius, y the foot, top the crown (satellite for place and r; photos for heights)
export const DOMES = [
  { id: 'goharshad', x: 1, z: -148, r: 10.5, drum: 25, top: 41, col: 'turquoise', shape: 'bulb' },
  { id: 'allahverdi', x: -34, z: -13, r: 9, drum: 11.4, top: 18.6, col: 'copper', shape: 'low' },
  { id: 'hatam', x: -30, z: -29.5, r: 5.4, drum: 12, top: 17, col: 'grey', shape: 'low' },
  { id: 'saada', x: -45.5, z: -28, r: 5.2, drum: 12, top: 17, col: 'grey', shape: 'low' },
  { id: 'siyada', x: 3.5, z: -41.5, r: 5.5, base: 13.4, drum: 14.4, top: 19.6, col: 'grey', shape: 'low' },
  { id: 'quds-gate', x: -3, z: -216.5, r: 5.6, drum: 18, top: 27.5, col: 'turquoise', shape: 'round' },
];
export const MINARETS = [
  { id: 'gold-abbasi', x: 0, z: 70.5, r: 1.95, foot: 20, top: 44, look: 'gold' },
  { id: 'jomhouri-n', x: 133, z: 9, r: 1.95, foot: 8, top: 46, look: 'goldtile' }, { id: 'jomhouri-s', x: 133, z: -58, r: 1.95, foot: 8, top: 46, look: 'goldtile' },
  { id: 'goharshad-e', x: -13.4, z: -126, r: 2.1, foot: 0, top: 41, look: 'mosaic' }, { id: 'goharshad-w', x: 15.4, z: -126, r: 2.1, foot: 0, top: 41, look: 'mosaic' },
];
export const POOLS = [
  { id: 'jomhouri', x: 133, z: -9.5, w: 16, d: 9, kind: 'fountain' },
  { id: 'azadi', x: -109, z: -22.5, w: 24, d: 14, kind: 'garden' }, { id: 'goharshad', x: 1.5, z: -95, w: 9, d: 9, kind: 'pool' },
  { id: 'razavi', x: -3, z: -268, w: 26, d: 26, kind: 'round' }, { id: 'razavi-e', x: -104, z: -292, w: 32, d: 32, kind: 'well' }, { id: 'razavi-w', x: 91, z: -292, w: 32, d: 32, kind: 'well' },
  { id: 'kowsar', x: -221, z: -146, w: 14, d: 14, kind: 'pool' }, { id: 'ghadir', x: 213, z: -146, w: 14, d: 14, kind: 'pool' }, { id: 'mojtaba', x: -164, z: 170, w: 24, d: 24, kind: 'round' },
];
// Water pavilions like the Saqqakhaneh: Quds and Jomhouri courtyards
export const KIOSKS = [{ id: 'quds', x: -0.5, z: -187.5, r: 4, gold: true }, { id: 'jomhouri', x: 130.5, z: -28, r: 2.8, gold: false }];
// Prayer carpets laid in the courtyards (satellite)
export const CARPETS = [
  [-42, -19, 5, 17], [-9, 17, 5, 17], [22, 48, 4, 28], [-41, -10, 42, 53], [12, 43, 42, 58], [-143, -68, -45, -32], [-85, -69, -29, -3], [-140, -115, -9, -3],
  [-11, 3, -117, -98], [6, 24, -117, -104], [-11, 1, -84, -72], [111, 162, -43, -33], [98, 120, -18, -5], [-19, 10, -358, -306],
];
// Other buildings: outlines in lat/lon from OpenStreetMap (outlines.js), what they are, their height, inner courts
export const BUILDINGS = [
  { way: 55955756, id: 'museum', fa: 'موزهٔ آستان قدس رضوی', en: 'Astan Quds Razavi Museum', h: 14, maxX: -116 },
  { way: 387009980, id: 'university', fa: 'دانشگاه علوم اسلامی رضوی', en: 'Razavi University of Islamic Sciences', h: 12, minZ: 47, courts: [[-57, -24, 82, 139]] },
  { way: 387009981, id: 'library', fa: 'کتابخانهٔ مرکزی', en: 'Central Library', h: 13, courts: [[72, 104, 55, 70], [50, 84, 86, 117, 'oct']] },
  { way: 385252770, id: 'guesthouse', fa: 'مهمانسرای حضرت', en: 'Shrine guesthouse (dining hall)', h: 11 },
  { way: 391919811, id: 'bast-navvab', fa: 'ورودی باب‌الرضا به سوی نواب صفوی', en: 'Navvab Safavi approach gate range', h: 9 },
  { way: 391919812, id: 'bast-shirazi', fa: 'سردر بست شیخ طوسی', en: 'Sheikh Tousi approach gate range', h: 9 },
  { way: 391919813, id: 'gate-tabarsi', fa: 'سردر بست شیخ طبرسی', en: 'Sheikh Tabarsi approach gate range', h: 9 },
  { way: 55955753, id: 'ghadir-bazaar', fa: 'بازار غدیر', en: 'Ghadir Bazaar', h: 10 },
  { way: 55956141, id: 'kowsar-bazaar', fa: 'بازار کوثر', en: 'Kowsar Bazaar', h: 10 },
  { way: 390482711, id: 'clinic', fa: 'دارالشفاء امام رضا (ع)', en: 'Dar al-Shafa clinic', h: 14 },
  { way: 1052232409, id: 'naim', fa: 'رواق نعیم رضوان', en: 'Naim Rezvan', h: 9 },
];
// Open ways between the courts (paved, walked): the four basts and the street behind the mosque
export const WAYS = [
  { id: 'bast-tousi', fa: 'بست شیخ طوسی', en: 'Sheikh Tousi bast', rect: r(69, 176, 14, 45) }, { id: 'bast-ameli', fa: 'بست شیخ حرعاملی', en: 'Sheikh Horr-e Ameli bast', rect: r(-177, -69, 17, 46) },
  { id: 'bast-tabarsi', fa: 'بست شیخ طبرسی', en: 'Sheikh Tabarsi bast', rect: r(-10, 13, 77, 210) }, { id: 'bast-bahai', fa: 'بست شیخ بهاءالدین', en: 'Sheikh Bahai bast', rect: r(47, 68, -205, -62) },
  { id: 'esplanade-w', fa: 'محوطهٔ غربی', en: 'Western esplanade', rect: r(180, 230, -78, 110) }, { id: 'esplanade-e', fa: 'محوطهٔ شرقی', en: 'Eastern esplanade', rect: r(-246, -168, -78, 109) },
];
export const BOUNDS = [[-268, -214], [-268, 226], [260, 226], [260, -200], [186, -400], [-196, -400]];
export const VIEW = { pos: [-12.6, 1.6, 50], look: [-3.0, 15.8, 0], fov: 52 };
