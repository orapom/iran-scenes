// The map's projection: plain equirectangular, squeezed by cos(32.5°) so Iran keeps its shape. SVG units.
export const VIEW = { w: 1000, h: 900 };
const LON0 = 43.8, LAT0 = 39.9, K = Math.cos(32.5 * Math.PI / 180), S = 1000 / ((63.6 - 43.8) * K);
export const project = (lon, lat) => [(lon - LON0) * K * S, (LAT0 - lat) * S];
export const unproject = (x, y) => [x / (K * S) + LON0, LAT0 - y / S];
