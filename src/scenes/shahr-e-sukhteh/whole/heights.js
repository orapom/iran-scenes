// Heights and roofs of the city of 2500 BC, all in one place, each with its reason. No wall of the dug houses stands to its roof, so
// everything here is INFERRED from ranges in the reports (U = nomination file pp. 31-45, V3 = excavation report 3; NOTES.md).
export const Z = {
  roof: 0.26,        // beams are under it; mats, foliage and mud: V3 pp. 560-561 names the layers, the thickness is ours
  parapet: 0.17,     // a low rim of mud that keeps the rain from the wall face: as on living mud villages of Sistan, not found
  foot: 0.8,         // how deep a wall goes below its floor, so that sloping ground never shows a gap
  doorOut: 1.82, wOut: 0.95,   // outer doors 0.8-1.2 m wide (U); heads low, 1.8 m, ours
  doorIn: 1.74,      // inner doorways 0.6-0.8 m with vaulted heads (U); the crown's height is ours
  house: [2.55, 2.95],   // clear height of a room: load walls 2.5-3 m high (U)
  step: 0.165,       // stairs to a roof: riser 10-15 cm in the reports (U); a little more here, so that they end inside the courts
  pole: 0.055, poleGap: 0.42,  // poplar poles 9-12 cm thick (burnt beams, V3 fig. 7), the gap is ours
  court: 1.05,       // wall on the south of Building 1's court: its line is on the plan, its height is ours, a breast wall, so that court and stair stay open to the square
};
