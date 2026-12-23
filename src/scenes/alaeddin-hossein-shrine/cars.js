// Which car stands or drives where in this quarter: the kinds and paints seen on the frames v-209IE-* (small boxy saloons, longer ones, hatchbacks, pickups, yellow
// taxis, mostly white). The cars themselves are the shared ones (src/lib/cars.js); this hands them our lists and our lamps.
import { makeCars } from '../../lib/cars.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/cars', name: { fa: 'خودروها', en: 'Cars' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.7, d: 4.4, h: 1.45 },
  sources: ['reference frames v-209IE-90, -97.5, -106.5, -114 (SOURCES.md)', 'src/lib/cars/README.md'],
  budget: { tris: 160000 },
};
const PAINTS = ['white', 'white', 'white', 'white', 'white', 'silver', 'silver', 'grey', 'black', 'navy', 'white', 'beige', 'cream', 'red', 'white', 'green'], SORT = ['small', 'saloon', 'saloon', 'hatch', 'small', 'modern', 'saloon', 'hatch', 'pickup', 'modern', 'small', 'taxi', 'hatch', 'old', 'small', 'van'];
// parked: { x, z, yaw, kind, paint, y }; driving: { line: [[x, z]...], speed, at, kind, paint }
export const anyCar = (r, o) => { const kind = SORT[Math.floor(r() * SORT.length)], paint = PAINTS[Math.floor(r() * PAINTS.length)]; return { kind, ...(kind === 'taxi' ? {} : { paint }), dust: 0.2 + r() * 0.5, seed: r(), ...o }; };
export function fleet(ctx, parked, driving = [], o = {}) {
  const flat = (c) => ({ ...c, line: c.line?.map((p) => (p.length > 2 ? p : [p[0], c.y || 0, p[1]])) }), cars = makeCars({ parked, driving: driving.map(flat), still: ctx.STILL, camera: ctx.camera, cap: 6, near: 13, mid: 36, shadows: 'near', mirror: { sky: '#8fa9c4', horizon: '#cfc8b8', ground: '#8d8372', dust: '#a89a82' }, ...o }), G = cars.group;
  G.userData.update = (t, dt, cam) => { const e = G.userData.eye; if (e) cars.update(t, dt, { position: e, isCamera: true }); else if (cam) cars.update(t, dt, cam); }; G.userData.applyColors = (col, night, sky) => cars.applyColors(col, night, sky); G.userData.posts = cars.posts; return G;
}
export function build(ctx) { return fleet(ctx, ['taxi', 'small', 'hatch', 'pickup', 'modern', 'old'].map((kind, i) => ({ x: i * 2.7, z: 0, yaw: 0, kind, ...(i ? { paint: PAINTS[i + 3] } : {}) }))); }
