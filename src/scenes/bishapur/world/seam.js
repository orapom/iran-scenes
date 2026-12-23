// The seam between the city's land and the cave's across the valley, some 600 m beyond the last relief. W of it the city's rings of land are drawn, E of it
// the cave's 30 m sheet; between them the ground passes from the one height to the other, and its look fades across (valley.js). No imports.
export const SEAM = { from: 1980, cut: 2130, to: 2280 };     // the look fades from..cut, the height passes cut..to (world x)
export const EAST = [SEAM.cut, 7080, -5560, 1400];           // what the cave's land covers: the city's rings give way there [x0, x1, z0, z1]
export const REACH = { cave: 1700, near: 420 };              // metres from the mouth: the cave is drawn at all; its inside too
