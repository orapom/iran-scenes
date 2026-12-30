// The two ways that leave the roundabout toward the south-west, in the frame of plan.js: Hosseini street going south and the lane (Alamdar street) that runs west past the shopping building. Middle lines: OpenStreetMap ways
// 67600176 and 231552219, brought into this frame by the shopping building's outline (0.11 m off at most); the house fronts: outlines of quarter-data.js (30.9 and 31.6 m west of the axis, 130.5 to 133.6 south of it), on the east side of
// the street, where the map has no outline, the same breadth is taken (D). Read by lanes.js, traffic.js, yard-trees.js, city.js and sitemap.js.
export const SOUTH_ST = [[-21.6, 121], [-21.4, 131.9], [-19.8, 166.7], [-18.6, 176.4], [-17.5, 184.3], [-14.5, 208.2], [-8.4, 255.1]];
export const LANE = [[-31, 131.9], [-70.2, 128.7], [-107.3, 125.9], [-120.2, 125.3]];
const D = 13, row = (i, p, q, low = false, depth = D) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-u[1], u[0]]; return { p, u, n, l, ry: Math.atan2(u[1], -u[0]), low, i, depth, poly: [p, q, [q[0] + n[0] * depth, q[1] + n[1] * depth], [p[0] + n[0] * depth, p[1] + n[1] * depth]] }; };
// shop rows as in shops-plan.js: along the west side of the street, along its east side (told from south to north), and the corner opposite the square
export const SHOPS = [row(1, [-31, 146.6], [-30.3, 164.3]), row(4, [-28.6, 167.2], [-28.6, 186.7]), row(3, [-27.8, 187.2], [-26.3, 206]), row(0, [-3.9, 206], [-6.2, 188.4]), row(5, [-8.6, 174.4], [-9.6, 160]), row(7, [-9.7, 159.8], [-10.4, 146.6]), row(4, [-8.2, 127.7], [2.6, 121.1], false, 12), row(0, [-10.4, 146.5], [-10.7, 133.4], false, 6)];
export const CORNER = [[-31, 133], [-31, 146.4], [-50, 146.2], [-50.2, 133.6]];   // the office with its blue board: its front to the street, its long side to the lane
export const RED = [[-68.5, 132.4], [-101, 130.5], [-102.7, 152.8], [-89.4, 154.3], [-64.5, 155.9], [-64, 144.8], [-69.2, 144.3]];   // outline 54 of quarter-data.js
export const LOW = [[-50.4, 133.6], [-50.4, 145.4], [-63.3, 144.9], [-62.4, 133]];
export const TAKEN = [54, 56, 55, 60, 29, 30, 32, 33];   // outlines of quarter-data.js built here instead
// half the breadth kept free of houses along the street
export const inStreet = (x, z, k = 11.4) => { if (z < 116 || z > 256) return false; let i = 0; while (i < SOUTH_ST.length - 2 && SOUTH_ST[i + 1][1] < z) i++; const [a, b] = [SOUTH_ST[i], SOUTH_ST[i + 1]], t = (z - a[1]) / (b[1] - a[1]); return Math.abs(x - a[0] - (b[0] - a[0]) * t) < k; };
