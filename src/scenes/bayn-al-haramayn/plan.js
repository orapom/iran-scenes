// The plan of the site: every measured size the parts are built from. The outlines are in plan-data.js, generated from
// OpenStreetMap by make-plan.mjs; this file adds what the map does not say, each with its grade.
// Frame: metres; +x east, +y up, -z true north; the origin at the centroid of the plaza's outline (32.6165697 N,
// 44.0346232 E), y = 0 on the ground. Ground level is taken as flat (assumed).
// Grades: B measured here on the satellite picture (Esri World Imagery, zoom 18, 0.50 m a pixel, so +-1 m; both domes'
// centres agree with OSM within 0.5 m); C from OpenStreetMap (outline or tagged height); `assumed`: no source yet.
import { ABBAS as ABBAS_MAP, HUSAYN as HUSAYN_MAP } from './plan-data.js';
export { ORIGIN, PLAZA, CANOPIES, BUILDINGS, STREETS } from './plan-data.js';

// THE HEIGHTS OF THE HUSAYN SHRINE, in one place (NOTES.md, heights: five photos and the satellite's shadows agree, grade C)
const H = { wall: 10.3, gate: 11.5, court: 10.9, domeTop: 23.5, minaretTop: 30, eave: 23, finial: 3 };      // court 11.4 +-1.5 measured; 10.9 hides it as p02 does
// The dome and both minarets stand 4 m south of the map (PLAN.md). Solving p02's camera from the dome, both minarets and seven arches
// agrees: 0.6 px error with the shift (of 1300), 2.6 px without, 2.9 with the dome alone moved.
const SOUTH = 4;
export const ABBAS = { ...ABBAS_MAP, wallH: 10.4, court: { ...ABBAS_MAP.court, roofH: 10.5 } };      // C: abbas/HEIGHTS.md
export const HUSAYN = { ...HUSAYN_MAP, wallH: H.wall, court: { ...HUSAYN_MAP.court, roofH: H.court }, minarets: HUSAYN_MAP.minarets.map((m) => ({ ...m, c: [m.c[0], m.c[1] + SOUTH] })), domes: HUSAYN_MAP.domes.map((d) => ({ ...d, y0: H.court, top: H.court + 3.2 })) };

// Heights below are measured on two photos (places/bayn-al-haramayn/refs, grade D: by eye, about +-1.5 m), after finding
// the camera from the bearings of the dome and both minarets. p01 (75 mm) fits at (-2, -3): Abbas dome 28.3 m, minarets
// 35.0 and 36.1 m, dome 13.7 m across. p02 (67 mm) fits at (83, -39): Husayn dome 22.4 m, minarets 31.5 and 31.7 m.
// The Husayn sources contradict: 37 m (BOOK), 29.36 m from the sanctuary floor, 25 m with 33 m minarets (ALM-112822).
// In p02 the dome stands at 0.69 of the minarets above eye level, which rules out 37 m; OSM's 32 / 44 m are too high too.
export const HUSAYN_DOME = {
  c: [-193.74, 23.67 + SOUTH],      // way 729322253, moved as above and 1 m east (PLAN.md)
  r: 6.11, drumR: 0.94,             // A: 12.22 m across at the widest, drum 11.39 m (BOOK p.111); p02 measures 12.1 m
  y0: 10.4, spring: 14.5, top: H.domeTop, finial: H.finial,
  // C: radius at each depth below the tip, metres, measured by colour edge on p02 (upper part) and ho105 (the turn inwards below the widest)
  curve: [[0, 0.06], [0.29, 0.6], [0.68, 1.13], [1.07, 1.7], [1.46, 2.25], [2.24, 3.16], [3.02, 3.96], [3.8, 4.66], [4.58, 5.27], [5.36, 5.74], [6.0, 6.0], [6.6, 6.11], [7.3, 6.08], [8.2, 5.92], [9, 5.74]],
  band: [13.2, 14.4], flag: '#b3121d',      // A: dark blue band crowning the drum; red flag ten months of the year
};
export const ABBAS_DOME = {
  c: [171.54, -64.94],              // C, way 1063142120
  r: 7.7, drumR: 0.955,             // C: 15.5 m across (abbas-heights.md, p45)
  tiled: true,                      // the drum is blue tile, not gold (ab49, ab70)
  y0: 10.5, spring: 16.2, top: 29, finial: 4.5,    // C: abbas-heights.md, satellite and p45 agree
  // C: radius at each depth below the tip, by colour edge on p03 (from 4.6 m down), by eye above it
  curve: [[0, 0.06], [0.5, 0.95], [1.3, 2.05], [2.2, 3.1], [3.2, 4.1], [4.6, 5.16], [5.37, 5.76], [6.15, 6.25], [6.9, 6.68], [7.7, 7.07], [8.5, 7.4], [10, 7.68], [11.2, 7.7], [12.8, 7.45]],
  band: [14.2, 15.6], flag: '#b3121d',      // band's height assumed (hidden in p01); flag seen in p01
};
export const FINIAL = 2.2;          // A: about 2 m (BOOK p.11)

// the minarets; centres in plan-data.js (C)
export const HUSAYN_MINARET = {
  r: 1.7, foot: 9, top: H.minaretTop, eave: H.eave, finial: H.finial,      // C: all radii and levels measured on p02 (0.03 m a pixel); the 4 m of BOOK is at the foot
  neck: 27.8, upR: 1.1, capR: 1.36, eaveR: 2.6, gallery: 21.8, parapet: 20.5, parapetR: 2.22, corbel: 18.6, band: [17.4, 18.5],
};
export const ABBAS_MINARET = {
  r: 1.85, top: 37, eave: 28.6, finial: 3,      // C: abbas-heights.md; radii and the levels between D, from p01, p03, ab70
  neck: 34.3, upR: 1.25, capR: 1.5, eaveR: 2.85, gallery: 27.3, parapet: 26, parapetR: 2.45, corbel: 23.9, band: [22.5, 23.8],
  panels: 3,                        // D: ab70, rows of dark diamonds below the balcony
  foot: 10,
};

// the Husayn front, bay by bay (NOTES.md, front; C): gates by their corners on the map, south to north; arch = width, tip
export const HUSAYN_FRONT = {
  pitch: 3.93, h: H.wall, low: [2.8, 3.45], arch: [2.35, 4.42, 8.45], window: [0.92, 5.34, 7.4], strip: [0.7, 8.6], band: [8.9, 9.65], proud: 2.2,
  gates: [
    { id: 'qadi-al-hajat', s: [-124.77, 71.74], n: [-122.46, 64.16], h: 10.9, arch: [4.6, 8.3], flat: true, through: true },      // no arch, no sign (ho51 only, GATES.md): not seen close
    { id: 'bab-al-shuhada', s: [-118.47, 44.9], n: [-115.76, 33.53], h: H.gate, arch: [5.95, 9.15], open: 4.15, face: 'shuhada', sign: true, through: true },
    { id: 'bab-al-karama', s: [-114.05, -5.92], n: [-117.48, -15.02], h: H.gate, arch: [5.95, 9.15], open: 5, columns: true, sign: true, through: true },
  ],
};
// the gates of the Husayn shrine's other sides, corners from the map (C); names by place (NOTES.md, gates). No measured front: forms simple, assumed
export const HUSAYN_GATES = [
  { id: 'bab-al-salam', s: [-171.63, -43.87], n: [-186.54, -47.17], arch: [7.5, 9.2] }, { id: 'bab-al-sidra', s: [-204.05, -50.6], n: [-218.03, -52.17], arch: [5, 8.6] },
  { id: 'bab-al-sultaniyya', s: [-249.72, -21.76], n: [-252.22, -12.21], arch: [4.4, 8.6] }, { id: 'bab-al-ras', s: [-254.83, 8.06], n: [-257.4, 19.68], arch: [5, 8.8] },
  { id: 'bab-al-zaynabiyya', s: [-266.43, 42.06], n: [-268.16, 51.56], arch: [4.4, 8.6] }, { id: 'bab-al-qibla', s: [-219.14, 99.29], n: [-203.19, 103.33], arch: [7, 9.4], clock: 22 },
  { id: 'bab-al-raja', s: [-167.04, 115.82], n: [-151.73, 111.02], arch: [5.5, 8.8] },
].map((g) => ({ h: H.gate, simple: true, ...g }));
// the Abbas front on the plaza, south to north (ab79, ab86, p01, p03; heights abbas-heights.md; corners C). Bays between the gates: 3 counted,
// 5 from the length (not seen), 7 counted. Levels read on ab79 at 25 px a metre (C, +-10 %)
export const ABBAS_FRONT = {
  pitch: 3.75, h: 10.5, low: [2.1, 2.65], panel: [2.3, 3.55, 8.05], strip: [0.4, 8.5], band: [8.8, 9.75], proud: 1.6,
  // count: the bays on each gate's south side, as the wall is laid out anticlockwise
  gates: [
    { id: 'bab-al-hasan', s: [94.82, -15.4], n: [94.66, -33.39], h: 12.5, arch: [8.9, 8.6], open: true, piers: 'squares', sign: true },
    { id: 'bab-al-husayn', s: [97.13, -43.77], n: [99.26, -53.46], h: 12.1, arch: [6, 9], lintel: 3.7, piers: 'strips', sign: true, count: 3 },
    { id: 'bab-sahib-al-zaman', s: [102.78, -71.65], n: [105.61, -84.68], h: 12.3, arch: [7, 9.4], lintel: 3.8, piers: 'lattice', sign: true, count: 5 },
    { id: 'bab-musa-al-kazim', s: [111.34, -111.75], n: [115.65, -121.55], h: 12, arch: [5, 8.4], lintel: 3.6, piers: 'strips', sign: true, count: 7 },
    // the other sides: corners C, forms assumed
    { id: 'bab-al-jawad', s: [176.21, -125.34], n: [192.48, -121.69], arch: [6, 9], simple: true }, { id: 'bab-al-hadi', s: [210.63, -117.66], n: [218.19, -116.05], arch: [3.8, 7.6], simple: true },
    { id: 'bab-al-amir', s: [228.55, -59.67], n: [224.8, -41.98], arch: [7, 9.2], simple: true }, { id: 'bab-al-qibla', s: [146.93, 11], n: [161.12, 14.4], arch: [6.5, 9.2], simple: true, clock: 23 },
  ].map((g) => ({ h: 12, ...g })),
};
// how far the plain mass stands behind the detailed wall: room for halls on the plaza side, a wall's thickness elsewhere
export const behind = { husayn: (p) => (p[0] > -136 && Math.abs(p[1]) < 100 ? 8 : 0.8), abbas: (p) => (p[0] < 117 && p[1] < 12 ? 8 : 0.8) };
// the roof over the Abbas court: pixels of an enlarged crop of ho49 (D), laid on the court by the middle of the four large
// domes, 0.167 m a pixel (from the distance between the two great domes); 34 tents and 14 small domes as in NOTES.md (A)
export const ABBAS_ROOF = {
  from: [540, 537], to: [166.4, -57.1], m: 0.167, turn: -0.245, axis: 0.46,
  large: [[472, 252], [800, 425], [277, 645], [612, 825]], largeR: 5.8, largeH: 7.5,    // height D: ab49
  small: [[422, 313], [388, 378], [357, 444], [324, 507], [294, 570], [562, 282], [627, 317], [690, 349], [757, 385], [783, 498], [757, 565], [724, 628], [694, 692], [662, 755]], smallR: 3, smallH: 3.4,   // A: 6 m across, 3 m high, on a low drum
  tent: 5.8, tentH: 2.2,            // D: ho49, ab49
  tents: [[472, 385], [454, 421], [435, 457], [417, 493], [398, 529], [380, 565], [577, 352], [607, 367], [637, 383], [668, 399], [700, 416], [737, 520], [719, 556], [701, 592], [683, 628], [665, 664], [647, 700],
    [402, 637], [434, 653], [387, 668], [419, 684], [371, 699], [403, 715], [512, 655, 11.5, 9], [487, 712], [468, 750], [549, 712], [581, 728], [533, 744], [565, 760], [517, 776], [549, 792], [525, 360, 4, 4], [728, 462, 4, 4]],
};


export const FLOOR_H = 3.3;         // assumed: metres per storey where OSM gives levels only
export const BLOCK_H = 9;           // assumed: height of a surrounding building OSM says nothing about
// assumed: street widths by OSM class where no width is tagged
export const STREET_W = { trunk: 14, trunk_link: 7, secondary: 11, secondary_link: 7, tertiary: 9, tertiary_link: 6, residential: 6, living_street: 5, service: 4.5, pedestrian: 8 };

// the set view: an eye on the plaza's middle axis, between the two long roofs, looking west at the Husayn shrine
// C: from p02: distance and lens solved (see SOUTH above); across the plaza the solution (z -13.7) falls inside the garden, map
// and satellite being up to 5 m apart, so z follows the rib rows and the floor ornament in the photo (1: near the ornament's axis), the heading the dome and minaret
export const VIEW = { pos: [22, 1.65, 1], look: [-174.7, 12.95, 37.2], fov: 25.7 };
