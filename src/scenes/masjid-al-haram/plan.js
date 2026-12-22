// The measured plan of the Masjid al-Haram round the Kaaba, in one local frame (metres) that every part shares.
// Sources and how each number was found: places/masjid-al-haram/NOTES.md.
//
// Local frame: the Kaaba's centre at the origin on the mataf floor (y = 0). Local +x is the normal of the Kaaba's
// north-east face (the face with the door), local +z the normal of its south-east face (the Black Stone corner is
// +x +z, the east corner). The whole site is turned into the world (x east, -z north) by ROT about y, so local +x points
// to a bearing of 56 degrees (the door faces north-east) and local +z to 146 degrees.
export const ROT = 34 * Math.PI / 180;
export const BEARING_X = 56;   // compass bearing of local +x

// The Kaaba: 12.86 m (NE and SW faces) by 11.03 m (NW and SE faces), 13.1 m high (Wikipedia: Kaaba).
export const KAABA = {
  dx: 11.03, dz: 12.86, h: 13.1,
  doorZ: 3.2, doorW: 1.9, doorH: 3.1, doorY: 2.13,        // door 2.13 m above the floor on the NE face, near the east corner
  beltY: 9.25, beltW: 0.95,                                // hizam two-thirds up, 95 cm wide (Wikipedia: Kiswah)
  sitaraW: 3.3, sitaraH: 6.3,                             // the door curtain (Wikipedia: Kiswah)
  shadH: 0.26, shadW: 0.42,                                // the sloping marble plinth (shadharwan)
  stoneY: 1.5,                                             // the Black Stone, east corner
};

// Hijr Ismail: the low curved wall on the NW side (-z), 1.31 m high and 1.5 m thick; its inner face 8.44 m from the
// Kaaba at the middle; the openings at both ends about 2.3 m wide (NOTES.md).
export const HIJR = { h: 1.31, t: 1.5, reach: 8.44, gap: 2.3 };

// Maqam Ibrahim: in front of the door face, a little north of the door, about 10.5 m out (NOTES.md).
export const MAQAM = { x: KAABA.dx / 2 + 10.6, z: 1.6 };

// The open mataf (inside the restored Ottoman arcade). OpenStreetMap's outline, laid over the aerial photo g01-776144
// with a solved camera, fits the arcade's foot: x -70..84, z -72..68, corners cut at about 45 degrees; along the Mas'a
// (+x +z) the edge really runs aslant from (84,-22) to (42,59) and has no Ottoman arcade. This rounded rectangle is the
// closest symmetric fit (path.js grows it); the exact outline is MATAF_EDGE in halls/outlines.js. See notes/halls.md.
export const COURT = { hx: 70, hz: 71, r: 48, cz: -1 };
// The Ottoman arcade (riwaq), one storey with a small dome over each bay; restored after the mataf expansion.
export const OTTO = { depth: 9.6, bay: 4.6, h: 8.4, archTop: 6.9 };
// Where one passes under the arcade between the mataf and the halls (its back wall is open there): OpenStreetMap's stairs
// from the gates down to the mataf, [x, z] at the court's edge; each about 14 m wide.
export const PASSAGES = [[-74, -4], [-59, -61], [1, -76], [59, -60], [75, 0], [-58, 57], [0, 74]];
// The mataf expansion building round it (2013-2020): three storeys of tall arches and the roof with its light masts.
export const RING = { gap: 2.0, depth: 34, floors: [0, 13.2, 23.4], roof: 30.6, bay: 13.85 };

// The camera: on the expansion's roof terrace on the north-east side, looking across the mataf at the door face,
// as most photos of the Kaaba from above are taken. Local coordinates.
export const CAM_LOCAL = { pos: [81.0, 25.4, 7.5], look: [0, 15.5, -3.0] };   // leaning over the roof's edge rail
