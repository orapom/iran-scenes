// The site map of the Dome of Soltaniyeh (src/lib/sitemap/README.md): the mausoleum floor by floor and the citadel ground
// round it, north up. Outlines on the ground are OpenStreetMap's (ODbL), turned into the scene's metres by osm() in
// plan.js; the mausoleum's rooms are the scene's own plan (measured sources in places/soltaniyeh/NOTES.md).
// Update the `built` flags every pass, in the same commit as the scene.
import { OSM0, NORTH, OUTLINE, ACORE, AG, GT, AH, IW, ABACK, CH, C8, HG, HT, HR, DOME, DOOR, A, T8, osm, world } from './plan.js';
import { PATHS, BATH, BUILDINGS, STREET } from './osm.js';
import { WALL } from './land.js';
import { MINARETS, minaretXZ } from './minarets.js';
import { DOMES, STAIR } from './bath.js';

const W = (L) => L.map(([x, z]) => world(x, z)), oct = (r) => W(Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return [Math.sin(t) * r / C8, Math.cos(t) * r / C8]; }));
const face = (k, x, z) => { const t = k * Math.PI / 4; return world(Math.cos(t) * x + Math.sin(t) * z, -Math.sin(t) * x + Math.cos(t) * z); };
const DIR = [['شمالی', 'North'], ['شمال غربی', 'North-west'], ['غربی', 'West'], ['جنوب غربی', 'South-west'], ['جنوبی', 'South'], ['جنوب شرقی', 'South-east'], ['شرقی', 'East'], ['شمال شرقی', 'North-east']];
const out = (k) => k * Math.PI / 4 + 2.7 * Math.PI / 180;          // the way out of the building through face k, as an angle from +z
const g = ([x, z], y, yaw, pitch, more) => ({ pos: [x, y, z], yaw, pitch, ...more });
const circle = ([x, z], r) => Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * Math.PI / 8) * r, z + Math.sin(i * Math.PI / 8) * r]);
const strip = (() => { const a = WALL.a, b = WALL.b, n = WALL.n; return [[a[0], a[1]], [b[0], b[1]], [b[0] - n[0] * 1.2, b[1] - n[1] * 1.2], [a[0] - n[0] * 1.2, a[1] - n[1] * 1.2]]; })();
const ringPart = (k) => [face(k, -ACORE * T8, ACORE), face(k, ACORE * T8, ACORE), face(k, (AG - GT) * T8, AG - GT), face(k, -(AG - GT) * T8, AG - GT)];
// the scene's origin (the hall's middle) on the earth
const origin = { lat: +(OSM0.lat + OSM0.n / 110980).toFixed(6), lon: +(OSM0.lon + OSM0.e / (111320 * Math.cos(OSM0.lat * Math.PI / 180))).toFixed(6), alt: 1784 };

export const sitemap = {
  meta: { id: 'soltaniyeh/sitemap', name: { fa: 'نقشهٔ گنبد سلطانیه', en: 'Site map of the Dome of Soltaniyeh' }, kind: 'sitemap', place: 'soltaniyeh', made: 'code', sources: ['OpenStreetMap (ODbL): ways 235374489, 474873697, 602143630, 1394086467, 410678235, 235377779, 602143575-602143595, 602143609-602143614, 602143626-602143628', 'places/soltaniyeh/NOTES.md'] },
  origin, north: NORTH, miniSpan: 120, startFloor: 'ground',
  floors: [
    { id: 'ground', name: { fa: 'همکف و محوطه', en: 'Ground floor and site' }, z: 0 },
    { id: 'tribune', name: { fa: 'شاه‌نشین‌ها', en: 'Tribunes' }, z: HT },
    { id: 'gallery', name: { fa: 'ایوان‌های بیرونی', en: 'Open gallery' }, z: HG },
    { id: 'roof', name: { fa: 'بام و مناره‌ها', en: 'Roof and minarets' }, z: HR },
  ],
  areas: [
    { id: 'mausoleum', name: { fa: 'بدنهٔ آرامگاه', en: 'The mausoleum' }, kind: 'building', floor: 'ground', built: true, nolabel: true, part: 'soltaniyeh/lower-storeys', h: HR, poly: W(OUTLINE), goto: g(world(3, 47), null, 0.05, 0.3) },
    { id: 'hall', name: { fa: 'تالار زیر گنبد', en: 'The great hall' }, kind: 'hall', floor: 'ground', built: true, part: 'soltaniyeh/hall', poly: oct(AH), goto: g(world(0.3, 10), null, 0, 0.18) },
    ...DIR.map(([fa, en], k) => ({ id: 'iwan-' + k, name: k === 0 ? { fa: 'ایوان ورودی', en: 'Entrance bay' } : { fa: 'ایوان ' + fa, en: en + ' bay' }, kind: 'iwan', floor: 'ground', built: true, part: 'soltaniyeh/hall', poly: [face(k, -IW, AH), face(k, IW, AH), face(k, IW, ABACK), face(k, -IW, ABACK)], goto: g(face(k, 0.6, 8.6), null, out(k) + Math.PI, 0.16) })),
    { id: 'entrance', name: { fa: 'ورودی', en: 'Entrance' }, kind: 'gate', floor: 'ground', built: true, part: 'soltaniyeh/lower-storeys', poly: W([[-DOOR.w, ABACK], [DOOR.w, ABACK], [2.7, A], [-2.7, A]]), goto: g(world(0, 25), null, 0.05, 0.25) },
    { id: 'chapel', name: { fa: 'تربت‌خانه', en: 'Burial chapel' }, kind: 'room', floor: 'ground', built: true, part: 'soltaniyeh/chapel', poly: W([[-CH.hx, CH.z0], [CH.hx, CH.z0], [CH.hx, CH.z1], [-CH.hx, CH.z1]]), goto: g(world(0, -22.8), null, 0.05, 0.25) },
    { id: 'chapel-walls', name: { fa: 'بنای تربت‌خانه', en: 'The chapel block' }, kind: 'building', floor: 'ground', built: true, nolabel: true, part: 'soltaniyeh/chapel', h: CH.h, poly: W([[-CH.ox, -A], [CH.ox, -A], [CH.ox, CH.oz], [-CH.ox, CH.oz]]), goto: g(world(26, -44), 5, 2.45, 0.2, { fly: true }) },
    { id: 'crypt', name: { fa: 'سرداب', en: 'The crypt' }, kind: 'room', floor: 'ground', built: false, poly: W([[4.6, -25.6], [8.4, -25.6], [8.4, -29], [4.6, -29]]) },
    ...[1, 7].map((k) => ({ id: 'stair-' + k, name: { fa: 'پلکان ' + DIR[k][0], en: DIR[k][1] + ' stair' }, kind: 'stair', floor: ['ground', 'gallery'], built: false, poly: [face(k, -2.6, 24.6), face(k, 2.6, 24.6), face(k, 1.6, 21.6), face(k, -1.6, 21.6)] })),
    ...DIR.map(([fa, en], k) => ({ id: 'tribune-' + k, name: { fa: 'شاه‌نشین ' + fa, en: en + ' tribune' }, kind: 'iwan', floor: 'tribune', built: true, part: 'soltaniyeh/hall', poly: [face(k, -IW, AH), face(k, IW, AH), face(k, IW, ABACK), face(k, -IW, ABACK)], goto: g(face(k, 0.4, 14.3), HT + 1.6, out(k), 0.05, { level: 'tribune' }) })),
    { id: 'tribune-hall', name: { fa: 'فضای تالار', en: 'The hall below' }, kind: 'hall', floor: 'tribune', built: true, part: 'soltaniyeh/hall', poly: oct(AH), goto: g(world(0.3, 10), null, 0, 0.18, { level: 'ground' }) },
    ...DIR.map(([fa, en], k) => ({ id: 'gallery-' + k, name: { fa: 'ایوان بیرونی ' + fa, en: en + ' gallery' }, kind: 'iwan', floor: 'gallery', built: true, part: 'soltaniyeh/gallery', poly: ringPart(k), goto: g(face(k, -2.0, 16.9), HG + 1.6, out(k) + Math.PI - 0.7, 0.05, { level: 'gallery' }) })),
    ...MINARETS.map((m, k) => ({ id: 'minaret-' + k, name: { fa: 'منارهٔ ' + (k + 1).toLocaleString('fa'), en: 'Minaret ' + (k + 1) }, kind: 'tower', floor: 'roof', built: true, h: m.h, part: 'soltaniyeh/minarets', poly: circle(world(...minaretXZ(k)), 1.4), goto: (() => { const [x, z] = minaretXZ(k), t = Math.atan2(x, z), p = world(x + Math.sin(t) * 13, z + Math.cos(t) * 13); return g(p, HR + 7, t + 0.047, 0, { fly: true }); })() })),
    { id: 'dome', name: { fa: 'گنبد فیروزه‌ای', en: 'The turquoise dome' }, kind: 'roof', roof: 'dome', floor: 'roof', built: true, h: DOME.y1 + DOME.h - HR, fill: '#4fb3b0', part: 'soltaniyeh/dome', poly: circle([0, 0], DOME.r), goto: g(world(6, 46), 40, 0.12, 0, { fly: true }) },
    { id: 'bath', name: { fa: 'حمام تاریخی، بام', en: 'The historic bath, roof' }, kind: 'building', floor: 'ground', built: true, part: 'soltaniyeh/bath', h: 3, poly: BATH, goto: g([STAIR[0] + 1, STAIR[1] - 5], null, Math.PI + 0.29, 0.02) },
    ...DOMES.map(([x, z, r], i) => ({ id: 'bath-dome-' + i, name: { fa: 'گنبدچهٔ حمام', en: 'Bath dome' }, kind: 'roof', floor: 'ground', built: true, nolabel: true, part: 'soltaniyeh/bath', poly: circle([x, z], r), goto: g([STAIR[0] + 1, STAIR[1] - 5], null, Math.PI + 0.29, 0.02) })),
    { id: 'bath-inside', name: { fa: 'درون حمام', en: 'Inside the bath' }, kind: 'room', floor: 'tribune', built: false, poly: BATH },
    { id: 'citadel-wall', name: { fa: 'دیوار شمالی ارگ، جای عکس معروف', en: 'Citadel north wall, the classic view' }, kind: 'wall', floor: 'ground', built: true, part: 'soltaniyeh/citadel-wall', poly: strip, goto: g([-1, 288], null, 0, 0.1) },
    { id: 'citadel-gate', name: { fa: 'برج دروازهٔ ارگ', en: 'Citadel gate bastion' }, kind: 'tower', floor: 'ground', built: true, part: 'soltaniyeh/citadel-wall', poly: [[51.9, 267], [51.9, 280], [74.2, 280], [74.2, 267]].map((p) => osm(...p)), goto: g([16, 9, 312], null, 0.05, -0.1) },
    { id: 'octagon', name: { fa: 'بنای هشت‌ضلعی', en: 'Octagonal building' }, kind: 'building', floor: 'ground', built: false, poly: [[-61.1, 114.4], [-60.5, 118.7], [-57, 121.2], [-52.7, 120.6], [-50.1, 117.1], [-50.8, 112.8], [-54.3, 110.2], [-58.6, 110.9]].map((p) => osm(...p)) },
    { id: 'forecourt', name: { fa: 'بنای جلوی در', en: 'Structure before the door' }, kind: 'building', floor: 'ground', built: false, poly: [[-7.4, 35.5], [-3, 51], [13.4, 46.3], [9, 30.9]].map((p) => osm(...p)) },
    ...BUILDINGS.map((P, i) => ({ id: 'out-' + i, name: { fa: 'ساختمان جنبی', en: 'Outbuilding' }, kind: 'building', floor: 'ground', built: false, nolabel: i > 0, poly: P })),
    { id: 'east-houses', name: { fa: 'خانه‌های خشتی شرق محوطه', en: 'Houses on the east side' }, kind: 'building', floor: 'ground', built: false, poly: [[100.9, 60.1], [101.3, 49.9], [121.4, 43.1], [136.9, 40.6], [140.4, 62.3], [140.1, 79.7], [126.3, 80.8], [124.9, 64.8]].map((p) => osm(...p)) },
  ],
  paths: [
    ...PATHS.map((line, i) => ({ id: 'walk-' + i, name: i ? { fa: 'راه شنی', en: 'Gravel walk' } : { fa: 'راه اصلی محوطه', en: 'Main walk' }, kind: 'path', floor: 'ground', line })),
    { id: 'street', name: { fa: 'خیابان گنبد', en: 'Gonbad Street' }, kind: 'street', floor: 'ground', line: STREET },
    { id: 'wall-east', name: { fa: 'دیوار ارگ', en: 'Citadel wall' }, kind: 'wall', floor: 'ground', line: [[136.8, 267.3], [153.7, 275.4]].map((p) => osm(...p)) },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'World Heritage nomination 1188 (the hall, the walls, the chapel, the minarets)', 'A published section of the tomb (the levels)'],
};
