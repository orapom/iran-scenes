// What lies on the land beside the digs, read on the satellite image (PLAN.md, "Land"): heaps of pale spoil { x, z, half-lengths
// a (along `turn`, radians from east to south) and b, height h: ours, D }, the bare pink flat, the asphalt and paved yards.
export const HEAPS = [
  [-158, -801, 9, 5, -1.0, 0.8], [-140, -798, 9, 4.5, -0.9, 0.75], [-162, -776, 9, 5, 2.2, 0.7], [-141, -772, 5, 9, 0.1, 0.95], [-165, -790, 4, 7, 0, 0.5],   // Trench 5
  [309, -524, 7, 3.4, 0.7, 0.8], [321, -514.5, 6, 2.2, 0.8, 0.6], [341, -548, 2, 5, 0.1, 0.4],   // pale digs north-east of Building 1
  [-133, -462.5, 7, 1.7, 0.03, 0.55], [-139, -468, 1.8, 4, 0.1, 0.5],   // the west ridge
  [-17, -172, 6, 4, 0.1, 1.0], [0, -152, 4, 17, 0.12, 0.9], [-28, -107, 17, 6, 0.25, 0.7], [-46, -168, 12, 3.5, 0.05, 0.5],   // round the stripped part of the cemetery
  [7, -118, 5, 6, 0, 0.5], [81, 106, 2.4, 2, 0, 0.6], [84, 128, 7, 4, 0.2, 0.4], [432, 222, 5, 9, 0.2, 0.5],
];
// the visitors' yard is levelled into the foot of the mound (photos c-089, c2019-26: nearly flat from the building's back to the road): [ring, height in the west, x where it
// begins to fall, height in the east, x where that is reached, how far the cut runs up the slope]
export const PADS = [[[[660, 102], [672, 98], [756, 94], [753, 136], [752, 172], [700, 174], [668, 168]], 2.0, 700, 0.35, 748, 24]];
export const FLATS = [   // [ring, kind]: 0 bare pink silt, 2 asphalt, 1 gravel
  [[[143, 122], [150, 112], [160, 106], [172, 105], [180, 108], [184, 124], [184, 140], [181, 163], [166, 176], [152, 177], [141, 172], [141, 150]], 0],
  [[[727, 93.4], [756, 94], [753, 136], [752, 176], [727, 176]], 2], [[[656, 104], [664, 96], [726.4, 93.4], [726.4, 176], [672, 172], [662, 150]], 1],
  [[[500, 630], [540, 636], [528, 682], [498, 676]], 1], [[[696, 724], [752, 738], [733, 795], [731, 860], [722, 895], [712, 890], [722, 838], [719, 790], [682, 780]], 2],
];
