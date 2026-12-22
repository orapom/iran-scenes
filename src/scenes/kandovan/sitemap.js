// The map of Kandovan: every street, lane, bridge and house of plan.js at its true place, the belt of rock, the home one can
// enter with its room, and what is not built yet. The scene's own frame is the map's (metres; z = -d; −z looks to bearing 50).
import { FRAME, ROCK, HOME, CAM } from './plan.js';
import { heights } from './heights.js';

const T = heights(), S = (P) => P.map(([x, d]) => [+x.toFixed(1), +(-d).toFixed(1)]);
const rect = (h) => { const a = h.w / 2, b = h.dp / 2; return S([[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [h.x + h.rx * u + h.fx * v, h.d + h.rd * u + h.fd * v])); };
const G = { floor: 'g', built: true }, at = (x, d, yaw = 0, pitch = 0.05) => ({ pos: [x, null, -d], yaw, pitch });
const y = T.home.y, band = [...ROCK.top.map(([x, d]) => [x, d]), ...ROCK.bot.slice().reverse()];
const split = (P, a, b) => { const c = (Q) => { const o = []; for (let x = a; x <= b; x += (b - a) / 6) { let i = 1; while (i < Q.length - 1 && Q[i][0] < x) i++; const t = (x - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0]); o.push([x, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * Math.min(1, Math.max(0, t))]); } return o; }; return S([...c(P.top), ...c(P.bot).reverse()]); }; void band;
const rock = [['west', 'کران‌های غربی', 'Western cones', -168, -88, -116, 84], ['middle', 'کران‌های میانی', 'Middle cones', -88, 4, -30, 92], ['home', 'کران‌های خاوری', 'Eastern cones', 18, 172, 100, 90], ['upper', 'محلهٔ بالا', 'Upper quarter in the rock', 172, 250, 212, 86]];

export const sitemap = {
  meta: { id: 'kandovan/sitemap', name: { fa: 'نقشهٔ کندوان', en: 'Map of Kandovan' }, kind: 'sitemap', place: 'kandovan', made: 'code', sources: ['places/kandovan/SOURCES.md'] },
  origin: { lat: FRAME.lat, lon: FRAME.lon, alt: FRAME.alt }, north: FRAME.north, coords: 'scene', miniSpan: 150, view: { az: 50, tilt: 55 },
  relief: { box: [-460, -300, 330, 240], fn: (x, z) => T.height(x, -z) },
  floors: [{ id: 'g', name: { fa: 'روستا', en: 'Village' }, z: 0 }], startFloor: 'g',
  areas: [
    ...rock.map(([id, fa, en, a, b, gx, gd]) => ({ id: `rock-${id}`, name: { fa, en }, kind: 'hill', ...G, part: 'kandovan/karan', poly: split(ROCK, a, b), h: 1.5, detail: { rise: 0.1 }, fill: '#b08d6c', goto: at(gx, gd, 0, 0.25) })),
    { id: 'home', name: { fa: 'خانه‌ای در دل صخره', en: 'A home inside the rock' }, kind: 'room', ...G, part: 'kandovan/cave-home', poly: S([[HOME.x - 3.2, HOME.d], [HOME.x + 3.2, HOME.d], [HOME.x + 3.2, HOME.d + HOME.l], [HOME.x - 3.2, HOME.d + HOME.l]]), h: 3, fill: '#c8553d', goto: { pos: [HOME.x + 0.6, null, -(HOME.d + 1.3)], yaw: 0.12, pitch: -0.08 } },
    { id: 'viewpoint', name: { fa: 'جای تماشای روستا', en: 'The viewpoint' }, kind: 'terrace', ...G, poly: S([[CAM.x - 5, CAM.d - 5], [CAM.x + 5, CAM.d - 5], [CAM.x + 5, CAM.d + 5], [CAM.x - 5, CAM.d + 5]]), h: 0.3, goto: at(CAM.x, CAM.d, 0.27, 0.06) },
    { id: 'car-park', name: { fa: 'پارکینگ کنار رود', en: 'Riverside car park' }, kind: 'area', ...G, part: 'kandovan/cars', poly: S([[24, 25], [55, 25], [90, 19], [170, 0], [165, -6], [110, 6], [60, 15], [24, 15.5]]), h: 0.2, goto: at(60, 17, 0.1, 0.12) },
    { id: 'orchards', name: { fa: 'باغ‌های کرانهٔ جنوبی', en: 'South bank orchards' }, kind: 'garden', ...G, part: 'kandovan/trees', poly: S([[45, -72], [180, -95], [290, -120], [290, -45], [160, -30], [60, -35]]), h: 0.3, detail: { trees: 70, treeH: 7 }, goto: at(88, -67, 0.2, 0.05) },
    ...T.houses.map((h, i) => ({ id: `house-${h.id}`, name: { fa: `خانهٔ شمارهٔ ${(i + 1).toLocaleString('fa-IR', { useGrouping: false })}`, en: `House ${i + 1}` }, kind: 'building', ...G, nolabel: true, part: 'kandovan/houses', poly: rect(h), h: Math.max(3, Math.min(6, h.back - h.y + 1.5)), roof: 'flat', fill: h.kind === 'b' ? '#5a86ae' : h.kind === 'g' ? '#8f9596' : '#c2ad8c', goto: at(h.x + h.fx * (h.dp / 2 + 1.5), h.d + h.fd * (h.dp / 2 + 1.5), Math.atan2(h.fx, -h.fd), 0.1) })),
    { id: 'hotel', name: { fa: 'هتل صخره‌ای', en: 'The rock hotel' }, kind: 'area', floor: 'g', built: false, poly: S([[-299.4,-78.5],[-401.7,-101.8],[-416.4,-106.5],[-430.6,-58.4],[-429.3,-39.2],[-414.9,-18.3],[-399.8,-0.1],[-381.8,19.8],[-368.4,33.3],[-343.3,27.7],[-334.7,17.0],[-354.5,-33.7],[-348.2,-39.0],[-342.9,-50.7],[-320.0,-43.0],[-312.8,-39.6],[-303.7,-41.5],[-301.2,-47.2]]), h: 1 },
    { id: 'west-tuff', name: { fa: 'سنگ‌های توف غربی', en: 'Tuff outcrop west of the village' }, kind: 'hill', floor: 'g', built: false, poly: S([[-318, -58], [-240, -26], [-236, -6], [-290, -20], [-322, -40]]), h: 5 },
  ],
  paths: [
    ...T.roads.map((q) => ({ id: q.id, name: q.name, kind: 'street', floor: 'g', width: q.w * 2, line: S(q.line) })),
    ...T.lanes.map((q, i) => ({ id: q.id, name: { fa: `پله‌کوچهٔ ${(i + 1).toLocaleString('fa-IR')}`, en: `Stepped lane ${i + 1}` }, kind: 'stair', floor: 'g', width: 2.2, line: S(q.line) })),
    { id: 'stream', name: { fa: 'رود کندوان', en: 'Kandovan stream' }, kind: 'water', floor: 'g', width: 5, line: S(T.water.filter((_, i) => i % 4 === 0).map((w) => [w[0], w[1]])) },
  ],
  labels: [], sources: ['OpenStreetMap contributors, ODbL 1.0', 'satellite imagery (house places)', 'SRTM 1 arc-second'],
};
void y;
