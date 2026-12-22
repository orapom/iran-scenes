// Where the square's furniture stands (scene x, z; turn about y). The lawns are garden.js's; the photos show lanterns just inside the lawn
// edges and at their corners, pairs of stone seats on the paving beside the kerbs, and bins next to some of them (003, 016, 017, 049, 051, 071).
export const LAWNS = { front: [80.55, 88.05], back: [91.97, 105.27], x: [6.4, 45.6], island: { x: 15.6, z: 73.74, w: 10.6, d: 7.55 }, south: { x: -54.48, w: 5.56 }, outer: { x: -68.15, w: 5.22 } };
const both = (list) => list.flatMap((x) => [x, -x]);
// `along`: the direction of the crossbar
export const LANTERNS = [
  ...both([7.3, 19.4, 31.2, 42.8]).map((x) => ({ x, z: 80.98, along: 'x' })), ...both([13.5, 26, 38.5]).map((x) => ({ x, z: 92.42, along: 'x' })), ...both([7.3, 19.4, 31.2, 44.6]).map((x) => ({ x, z: 104.8, along: 'x' })),
  ...[48.5, 36.5, 24.5, 12.5, .5, -11.5, -23.5, -35.5, -47.5].map((z) => ({ x: -52.2, z, along: 'z' })), ...[42, 18, -6, -30].map((z) => ({ x: -66, z, along: 'z' })),
];
// a pair of seats side by side: the middle of the pair
export const SEATS = [
  ...both([13.2, 25.3, 37]).map((x) => ({ x, z: 80.02, along: 'x' })), ...both([19.6, 33]).map((x) => ({ x, z: 91.45, along: 'x' })), ...both([15.6]).map((x) => ({ x, z: 78.05, along: 'x' })),
  ...[43, 19, -5, -29].map((z) => ({ x: -51.2, z, along: 'z' })), ...[31, 7, -17, -41].map((z) => ({ x: -57.78, z, along: 'z' })),
];
export const BINS = [...both([26.6, 38.3]).map((x) => ({ x, z: 80.1 })), ...both([18.1]).map((x) => ({ x, z: 91.4 })), { x: -51.3, z: 41.6 }, { x: -51.3, z: -6.5 }, { x: -57.7, z: 29.4 }];
// low lamp posts with a wire between them, along the pebble fields' outer edge (001)
export const BOLLARDS = both([6.62]).flatMap((x) => [81.2, 84.4, 87.5, 92.6, 95.7, 98.8, 101.9, 104.7].map((z) => ({ x, z })));
