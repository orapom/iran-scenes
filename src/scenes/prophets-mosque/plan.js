// The site plan of the Prophet's Mosque in scene metres: x east, z south, y up, 0 at the courtyard paving. The origin is
// the map pin (24.4672 N, 39.6111 E), just south of the Ottoman mosque's south (qibla) wall. Positions come from the
// OpenStreetMap footprints (Overpass, ODbL; places/prophets-mosque/NOTES.md); heights and the facade's divisions were
// measured from the reference photos taken in the southern courtyard (day02, day09, day10, night06; see NOTES.md).
export const meta = {
  id: 'prophets-mosque/plan', name: { fa: 'نقشهٔ مسجد', en: 'Site plan' }, kind: 'terrain', place: 'prophets-mosque', made: 'code',
  size: { w: 420, d: 600, h: 104 }, sources: ['places/prophets-mosque/NOTES.md#plan'], budget: { tris: 200 },
};

// The Ottoman mosque (1849-1861) that projects south of the Saudi enlargement: its south front is the facade of the
// classic photo, 94.9 m long, with the Green Dome and the White Dome behind it.
export const OTT = { x0: -44.3, x1: 50.6, zS: -14.7, zN: -73.0, zNE: -66.1 };
export const BAY = (OTT.x1 - OTT.x0) / 25;   // 3.80 m: 25 arches along the south portico (day02: 113 px a bay at 29.7 px/m)
export const ARC = { h: 6.9, top: 7.45, depth: 5.2 };   // the portico: cornice 6.9 m, crenellation top 7.45 m, 5.2 m deep
export const UPPER = { z: OTT.zS - ARC.depth, h: 13.1 };   // the upper wall stands behind the portico, 13.1 m to the parapet

// The two domes (OSM): the Green Dome over the chamber, the White (silver) Dome west of it
export const GREEN = { x: 35.1, z: -40.5, r0: 8.3, base: 13.1, drumTop: 19.0, r: 7.0, top: 31.2, finial: 34.4 };
export const WHITE = { x: 13.0, z: -29.5, r0: 5.6, base: 13.1, drumTop: 15.4, r: 4.8, top: 21.0 };

// The ten minarets (OSM centres). The two old ones on the south wall (the main minaret by the Green Dome and the one by
// Bab as-Salam), two of the first Saudi enlargement to the north (70 m) and six of the second (104 m).
export const MINARETS = [
  { kind: 'raisiyya', x: 45.5, z: -25.0, h: 54 },
  { kind: 'salam', x: -34.5, z: -23.5, h: 54 },
  { kind: 'saudi', x: -40.0, z: -190.0, h: 70 },
  { kind: 'saudi', x: 49.0, z: -190.0, h: 70 },
  { kind: 'saudi', x: -187.5, z: -86.5, h: 104 },
  { kind: 'saudi', x: 199.5, z: -84.0, h: 104 },
  { kind: 'saudi', x: -186.5, z: -280.0, h: 104 },
  { kind: 'saudi', x: 199.5, z: -281.0, h: 104 },
  { kind: 'saudi', x: 38.0, z: -291.0, h: 104 },
  { kind: 'saudi', x: -26.5, z: -292.0, h: 104 },
];

// The Saudi enlargement (OSM outline, 1985-1994 and 1951-1955), its south fronts set back to z -61..-73 either side of
// the Ottoman projection. Kept as the outline polygon; the Ottoman part is drawn by facade.js.
export const SAUDI = [
  [164.5, -305.3], [96.8, -305.0], [96.8, -294.8], [32.2, -294.6], [32.2, -305.5], [-15.0, -304.4], [-25.0, -295.1],
  [-85.7, -291.5], [-85.7, -300.5], [-155.0, -303.9], [-150.8, -293.7], [-186.4, -293.4], [-199.3, -286.0],
  [-199.2, -269.4], [-196.5, -252.2], [-200.2, -235.1], [-200.1, -214.2], [-201.2, -194.0], [-201.1, -172.0],
  [-201.5, -155.6], [-197.5, -135.9], [-197.3, -96.2], [-201.1, -96.2], [-201.0, -77.1], [-189.4, -77.1],
  [-189.4, -71.4], [-139.5, -71.6], [-139.4, -61.3], [-101.0, -61.4], [-101.0, -72.9],
  [-44.4, -73.0], [50.5, -66.1], [45.1, -66.1], [45.1, -71.1], [122.2, -71.3], [122.2, -62.9], [157.1, -62.9],
  [157.1, -70.3], [194.9, -70.4], [204.0, -67.7], [203.9, -91.8], [215.4, -91.8], [215.3, -99.3], [212.6, -119.0],
  [216.1, -139.3], [216.0, -151.8], [201.9, -151.7], [201.8, -171.7], [213.4, -171.8], [213.3, -197.9],
  [201.6, -197.8], [201.5, -215.3], [212.2, -215.3], [209.1, -223.7], [208.8, -270.6], [211.3, -270.6],
  [211.2, -281.7], [204.8, -281.7], [197.8, -286.5], [197.8, -295.3],
];
export const SAUDI_H = 13.6;

// The classic view: standing in the southern courtyard ~95 m from the qibla wall, eye height 1.6 m, looking north
// (heading 0) a little up, the portico square on, the White Dome, the Green Dome and the main minaret on the right
// half, the Bab as-Salam minaret on the left (day02, day10, night06).
export const CAM = { pos: [6, 1.6, 82], look: [6, 17.5, -30], fov: 46 };
export const HEADING = 0;

// The courtyard: white marble, the paving of the whole precinct (x, z bounds), and where things stand on it
export const YARD = { x0: -340, x1: 360, z0: -420, z1: 230 };
// Lamp columns of the south plaza (granite shafts with brass lanterns), in rows parallel to the wall
export const LAMPS = (() => {
  const L = [];
  for (const z of [-4.5, 21, 46, 71]) for (let x = -38; x <= 50; x += 22) if (!(z === 71 && Math.abs(x - 6) < 12)) L.push([x + (z === 21 || z === 71 ? 11 : 0), z]);
  return L;
})();
// The umbrellas: 25.5 m squares on the courtyards before the Saudi fronts, west and east of the Ottoman projection,
// and over the south-west and south-east courtyards (OSM paving and the aerial photos air01-air04)
export const UMBRELLAS = (() => {
  const U = [], s = 25.5;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) {
    const xW = -60 - i * s, xE = 66 + i * s, z = -48 + j * s;
    if (z < -62 + 12) continue;
    U.push([xW, z], [xE, z]);
  }
  return U;
})();

// alone: the outlines on the ground (the Saudi enlargement, the Ottoman mosque, the domes and minarets) as thin slabs
import { Shape, ExtrudeGeometry, Mesh, MeshStandardMaterial, Group, CylinderGeometry } from 'three';
export function build() {
  const g = new Group(), slab = (pts, h, c) => { const s = new Shape(pts.map(([x, z]) => ({ x, y: -z }))); const e = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); g.add(new Mesh(e, new MeshStandardMaterial({ color: c }))); };
  slab(SAUDI, 0.3, 0xd9cfbd); slab([[OTT.x0, OTT.zS], [OTT.x1, OTT.zS], [OTT.x1, OTT.zNE], [OTT.x0, OTT.zN]], 0.6, 0xc9a782);
  for (const d of [GREEN, WHITE]) { const m = new Mesh(new CylinderGeometry(d.r0, d.r0, 1, 24), new MeshStandardMaterial({ color: d === GREEN ? 0x2f6a3a : 0xdddddd })); m.position.set(d.x, 0.8, d.z); g.add(m); }
  for (const mm of MINARETS) { const m = new Mesh(new CylinderGeometry(2.5, 2.5, 2, 8), new MeshStandardMaterial({ color: 0x886644 })); m.position.set(mm.x, 1, mm.z); g.add(m); }
  return g;
}
