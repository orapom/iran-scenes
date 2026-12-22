// The castle's plan about 1200 in the scene's own metres (x along the crest, east +; z across it, the south face +;
// y up), shared by the parts, the walk and the site map: the courts' levels, the rooms' inner sizes, the stairs.
// Known from the survey plan and the descriptions (places/alamut-castle/NOTES.md, "Plan"): the gatehouse in the east
// wall, white-plastered inside; the row of small rooms along the wall; the biggest room, about 15 x 9.5 m on the plan;
// the open cistern of 8 x 5 m with a vine. The courts' levels follow the scene's rock and are invented.
export const F = {            // floor levels: each clears the rock under it
  gate: 185.7, c1: 184, c2: 181.4, c3: 179.4, c4: 182, up: 188.6, u1: 190.2, u2: 193.2, u3: 196.7, u4: 190.8, west: 182.4,
};
// courts (terraces of beaten earth and cobbles on fill): [x0, x1, z0, z1, y]
export const COURTS = [
  [4, 14.4, -680.4, -657, F.c1], [-12, 4, -681.6, -656.4, F.c2], [-34, -12, -682.4, -656.4, F.c3], [-46.6, -34, -683.4, -656.8, F.c4],
  [-70.6, -65.2, -685.6, -657, F.u1], [-65.2, -61.8, -685.6, -670.4, F.u1], [-65.2, -61.8, -667.6, -657.4, F.u1], [-79, -70.6, -686.4, -676.4, F.u1],
  [-92, -79, -687.4, -677.4, F.u2], [-112.8, -92, -687.8, -684.6, F.u3], [-95.6, -92, -684.6, -678.6, F.u3], [-134.8, -112.8, -687.8, -673, F.u3],
  [-146.8, -134.8, -686, -673.4, F.u4], [-146.8, -143.4, -673.4, -657.5, F.u4], [-143.4, -134.6, -668.2, -657.5, F.u4], [-135.4, -134.6, -673.4, -668.2, F.u4],
];
// flights of steps: [x at the foot, x at the head, z0, z1, y at the foot, y at the head]
export const STAIRS = [
  [28.6, 24.6, -670.6, -667.4, 183.1, F.gate], [11.2, 14.4, -670.6, -667.4, F.c1, F.gate], [-0.4, 4, -671, -668, F.c2, F.c1], [-15.6, -12, -668, -665, F.c3, F.c2],
  [-29.2, -34, -661.8, -658.8, F.c3, F.c4], [-46.6, -58.2, -670.4, -667.6, F.c4, F.up], [-62.8, -65.2, -670.4, -667.6, F.up, F.u1],
  [-73.4, -79, -683, -680, F.u1, F.u2], [-85.8, -92, -686.6, -683.8, F.u2, F.u3], [-142.8, -134.8, -676.8, -674, F.u4, F.u3], [-163.4, -150.2, -671.8, -669, F.west, F.u4],
];
export const POOL = { x0: -143.4, x1: -135.4, z0: -673.4, z1: -668.2, y: F.u4, depth: 1.9 };
// buildings: outer rectangle, wall thickness and top
export const GATEHOUSE = { x0: 14.4, x1: 24.6, z0: -674.6, z1: -663.4, th: 1.2, y: F.gate, top: 194.2 };
export const HALL = { x0: -134.6, x1: -111.4, z0: -673.1, z1: -656.9, th: 1.5, y: F.u3 + 0.12, top: 216.6 };
export const STORES = { x0: -33.6, x1: -12.4, z0: -680.6, z1: -671.6, th: 1, y: F.c3 + 0.12, top: 185.4, n: 4 };
export const QUARTERS = { x0: -9.6, x1: 1.6, z0: -680.2, z1: -672.6, th: 0.9, y: F.c2 + 0.12, top: 186 };
// gateways through the upper castle's east and west walls: x0 x1 z0 z1, floor, top
export const UPGATE = { x0: -62.8, x1: -58.2, z0: -671.6, z1: -666.4, y: F.up, top: 197 };
export const WESTGATE = { x0: -150.2, x1: -146.8, z0: -672.4, z1: -668.4, y: F.u4, top: 199.5 };
