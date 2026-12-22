// The true plan of the palace, in the scene's metres: outlines from OpenStreetMap (ODbL) put through the fit in
// places/golestan-palace/NOTES.md ("Site map"), rooms and depths from the measured plans of the UNESCO nomination file
// (maps 2-4 to 2-10 and 2-29). The site's buildings and the site map are both drawn from these numbers.
// A frame is a building's own: s along its front (left to right as you face it), y up, d out from the front (+).
const frame = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return { x, z, rot, at: (a, d) => [+(x + a * c + d * s).toFixed(2), +(z - a * s + d * c).toFixed(2)], rect(a0, a1, d0, d1) { return [this.at(a0, d0), this.at(a1, d0), this.at(a1, d1), this.at(a0, d1)]; } }; };

export const NORTH = 7.7;                              // bearing of the scene's -z axis
export const MAIN = frame(38.3, -89.9, 0.173);         // the main palace: its long south front, 130 m
export const KHALVAT = frame(36.4, -71.9, Math.PI / 2); // the Karim Khani loggia: its east front, 17.7 m
export const ARCADE = frame(224.6, -116, -Math.PI / 2 + 0.134);   // the arcade wall and Shams-ol-Emareh face west
export const SHAMS = frame(236.7, -26.2, -Math.PI / 2 + 0.134);
export const FLOOR1 = 5.9;                             // the main palace's upper floor
export const MAIN_LEN = 130, PORTICO = [46.4, 60.4], PORT_OUT = 4.4;

export const POND = [[91.5, -58.1], [87.6, -61.7], [85.1, -75.1], [88.8, -79.1], [102.2, -81.0], [106.1, -77.4], [108.9, -64.3], [106.0, -60.5], [100.8, -59.2], [104.7, -35.0], [109.3, -31.9], [109.9, -27.3], [106.7, -22.5], [114.3, 22.3], [116.1, 23.1], [117.3, 23.9], [118.7, 25.4], [119.2, 27.4], [118.9, 30.0], [117.6, 31.4], [115.9, 32.5], [113.8, 33.1], [111.4, 32.5], [109.4, 31.3], [108.5, 29.3], [108.4, 26.7], [109.1, 25.0], [110.2, 23.5], [111.4, 22.3], [104.0, -22.3], [98.9, -25.4], [98.2, -29.9], [101.7, -34.9], [97.7, -58.5]];
export const FOUNT = { x: 163.2, z: 1.8, r: 3.6, ring: 8.7 };   // the round basin on the cross walks of the east garden
export const BEDS = {
  a: [[52.2, -6.3], [62.6, -9.2], [60.9, -21.5], [54, -56.5], [49.8, -51.5], [52.6, -48.5], [53.3, -45.2], [52.4, -40.9], [49.8, -38.6], [45.7, -38], [42.8, -38.1], [43.3, -16.6], [44.7, -9.9], [46.9, -6.3]],
  b: [[78.8, -18.2], [76.9, -30.8], [93.4, -33.3], [95.2, -20.6]], c: [[101.1, 2.1], [97.7, -17.5], [78.7, -14.2], [82.1, 5.4]], d: [[105.4, 36.4], [100.9, 7.2], [84.6, 9.7], [85, 12.1], [89.1, 38.9]],
  e: [[126.5, 35.5], [122.6, 10.2], [151.5, 5.8], [153.6, 9.1], [155.9, 11], [159.8, 12.9], [162.4, 30.1]], f: [[171.9, 29.5], [169.5, 12.6], [171.8, 9.9], [174.1, 6.4], [175.3, 3], [175.2, 0.1], [227.2, -8.4], [231.6, 18.8]],
  g: [[226.3, -11.5], [173.5, -2.4], [172.6, -5], [170.7, -7.4], [168.5, -9.5], [165.9, -10.2], [163.5, -10.1], [159.7, -27.4], [221.5, -38.4]], h: [[151, -0.8], [151.4, -3.8], [153.7, -6.5], [155.4, -8.2], [158.2, -9.1], [154.9, -26.5], [118.2, -20.7], [122.4, 3.9]],
  i: [[104.8, -89.1], [106.2, -84.2], [109.3, -82.7], [111, -79.5], [115.3, -61.8], [113.1, -59.5], [107.1, -59], [110.9, -36.6], [115, -33.5], [116.7, -26.4], [226.8, -44.9], [215.9, -104.2], [197.2, -100.9], [175.5, -96.6], [173.9, -103.1]],
  j: [[71.4, -60.3], [69.4, -68.6], [82.3, -71.6], [84.3, -63.3]], k: [[71, -56.2], [83.9, -60.1], [86.2, -57.5], [89.5, -56.5], [93.7, -56.3], [96.4, -37.5], [75.8, -33.8]], l: [[81.4, -74.8], [69.1, -71.9], [66.7, -82.4], [78.9, -85.3]],
  m: [[51.7, -1.7], [44.1, -1.7], [44.7, 14.7], [45.3, 20.5], [46.5, 25.7], [48.8, 30.3], [54.6, 34.9], [55.8, 33], [56.2, 28.8]],
};
// buildings not built yet, their true outlines and rough heights (plain volumes in the scene, "not built yet" on the map)
export const MASSES = {
  abyaz: { h: 13, p: [[61.9, 39.1], [55.6, -1.6], [75.8, -4.8], [82, 34.7], [79.7, 34.6], [79.1, 32.7], [78.7, 29.7], [66.1, 31.3]] },
  almas: { h: 6.5, p: [[153.4, 34.7], [155.3, 47.6], [176.3, 44.5], [174.4, 31.6]] }, chador: { h: 7, p: [[187.1, 29.7], [189.8, 47.8], [177.1, 49.7], [174.4, 31.6]] },
  badgir: { h: 10, p: [[190, 30], [240, 20.5], [248, 61], [198, 69]] }, babali: { h: 9.5, p: [[232, 20.5], [240, 20.5], [240, 11.2], [257, 11.8], [265, 50], [247, 53]] },
  elizabeth: { h: 9, p: [[166.5, -111.4], [224.4, -122.5], [226, -114.5], [168, -103.6]] },
};
// the walls round the grounds where no building stands, as runs of points
export const WALLS = [[[-33.4, -84], [-33.4, 26.5], [40, 34.5], [60, 41.5]], [[80, 40.5], [100, 44], [153.4, 41]]];
const mainLine = [MAIN_LEN, 0].map((s) => MAIN.at(s, 0));
// the paved ground east and south of the front garden (whose own paving and lawns are ../garden.js)
export const FLOOR_POLY = [[36.4, -71.7], [37, -71.7], [37, 22], [-33, 22], [-33, 26.2], [40, 34], [62, 41], [82, 40], [100, 43.5], [153.4, 40], [153.4, 34.7], [174.4, 31.6], [187.1, 29.7], [232, 20.6], [242, 11], [236.7, -26.2], [224.4, -116.5], [168, -103.6], [166.4, -111.4], ...mainLine, [36.4, -89.6]];
// where one may go on the ground: the grounds, the nook, the entrance hall, the iwan of the Marble Throne
const hall = [[PORTICO[1], 0], [PORTICO[1], -24], [PORTICO[0], -24], [PORTICO[0], 0]].map(([s, d]) => MAIN.at(s, d));
export const BOUNDS = [[-33, -73.7], ...FLOOR_POLY.slice(3, -2), ...hall, mainLine[1], [28, -89.6], [28, -73.7], [7, -73.7], [7, -83.2], [-7, -83.2], [-7, -73.7]];
// the green lamp standards of the east garden (placed along the walks as in the photos, not surveyed)
export const LAMPS = [[41, -14], [41, -34], [66, -32], [66, -60], [97, -47], [106, -45], [120, -26], [140, -29.5], [160, -33], [182, -37], [204, -40.5], [120.5, 6], [139, 3.5], [185, -5.8], [206, -9.3], [226, -12.5], [228, -60], [223, -90], [205, -106], [185, -101.5], [150, -100.5], [83.3, -92.8], [100.3, -96], [62, -88], [43, -88], [99, 5], [103, 22]];
// the upper floor one can walk on: the stair hall, the Mirror Hall and the Salam Hall
export const BOUNDS_UP = [[2, -21.5], [45, -21.5], [45, -16], [60, -16], [60, 4], [46.8, 4], [46.8, -0.5], [2, -0.5]].map(([s, d]) => MAIN.at(s, d));
// where visitors stand: [x, y, z]
export const VISITORS = [...[[44, -3, 9], [50, 5, 9], [53.5, 6.5, 9], [60, 4, 9], [30, 7, 9]].map(([s, d]) => [MAIN.at(s, d), 0]), ...[[38, -7], [36.6, -13], [28, -7.2], [15, -8.2], [12, -14], [22, -6.6]].map(([s, d]) => [MAIN.at(s, d), FLOOR1]), ...[[5, 5], [12, 7], [9.5, 3.2]].map(([s, d]) => [KHALVAT.at(s, d), 0]), ...[[18, 7], [24, 9], [30, 6]].map(([s, d]) => [SHAMS.at(s, d), 0]), ...[[163, 10], [158, 0], [172, -1], [130, -25], [146, -27.6], [190, -35], [102, -44], [96, -12], [228, -70], [229, -88]].map((p) => [p, 0])].map(([[x, z], y]) => [x, y, z]);
