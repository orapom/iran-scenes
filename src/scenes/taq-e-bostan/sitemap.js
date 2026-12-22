// The site map of Taq-e Bostan (src/lib/sitemap/README.md): the two iwans at the foot of the cliff, the spring's channel,
// the pond, the park and the streets round them. Built parts are in the scene's own metres, as the scene builds them; what is
// not built yet is OpenStreetMap's outline (ODbL) turned into the same frame. Against the earth: the monument's outline in
// OSM (way 327300864) lies along the scene's x axis within ~1 m when the camera's way (-z) points to 41° and (0, 0, 0) is the
// foot of the big iwan's front. OSM's pond (way 327309516) lies further right and 15 m further out than the scene's, which
// follows the photos from the classic viewpoint: a gap for the next pass (NOTES.md, "Site map").
export const sitemap = {
  meta: { id: 'taq-e-bostan/sitemap', name: { fa: 'نقشهٔ طاق بستان', en: 'Site map of Taq-e Bostan' }, kind: 'sitemap', place: 'taq-e-bostan', made: 'code',
    sources: ['OpenStreetMap contributors (ODbL 1.0): ways 327300864, 327309516, 327309517, 407269914, 296783381, 377629780, 287139972, 984636163, 700031584, 489332415', 'the scene\'s own parts (src/scenes/taq-e-bostan/site.js)'] },
  origin: { lat: 34.387639, lon: 47.132067, alt: 1330 },
  north: 41,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }],
  miniSpan: 170,
  areas: [
    { id: 'cliff', name: { fa: 'صخره', en: 'The cliff' }, kind: 'hill', floor: 'g', built: true, part: 'taq-e-bostan/cliff', poly: [[-125, 2], [-62, 1], [-20, -1], [-9, 1], [31, 1], [45, -8], [58, -20], [40, -40], [10, -60], [-40, -75], [-125, -80]], label: [-30, -34], goto: { pos: [2, 34, 52], yaw: 0, pitch: -0.05, fly: true } },
    { id: 'walk', name: { fa: 'گذر کنار آبگیر', en: 'The walk' }, kind: 'path', floor: 'g', built: true, part: 'taq-e-bostan/ground', poly: [[-62, 7.6], [40, 7.6], [70, 4], [92, 6], [92, 16], [60, 14], [40, 16], [-62, 16]], label: [-30, 11.5], goto: { pos: [3, null, 13.6], yaw: 0, pitch: 0.12 } },
    { id: 'near-bank', name: { fa: 'جای عکس معروف', en: 'The classic viewpoint' }, kind: 'garden', floor: 'g', built: true, part: 'taq-e-bostan/ground', poly: [[-50, 80], [76, 80], [76, 92], [-50, 92]], goto: { pos: [6, null, 84], yaw: 0, pitch: 0.08 } },
    { id: 'pond', name: { fa: 'آبگیر', en: 'The pond' }, kind: 'water', floor: 'g', built: true, poly: [[-50, 19], [-60, 25], [-62, 40], [-62, 62], [-57, 74], [-48, 79], [76, 78], [86, 72], [88, 60], [88, 36], [85, 25], [76, 19]], goto: { pos: [8, 16, 74], yaw: 0, pitch: -0.12, fly: true } },
    { id: 'channel', name: { fa: 'جوی چشمه', en: 'The spring\'s channel' }, kind: 'water', floor: 'g', built: true, poly: [[-21, 2], [-9, 2.9], [11.5, 2.9], [14.5, 3.8], [40, 3.8], [40, 7], [-10, 7], [-21, 5.8]], nolabel: true, goto: { pos: [-6, null, 9.4], yaw: -0.5, pitch: -0.12 } },
    { id: 'bench', name: { fa: 'سکوی سنگی', en: 'Rock bench' }, kind: 'terrace', floor: 'g', built: true, part: 'taq-e-bostan/bench', poly: [[-8.9, 0], [19, 0.8], [19, 3.2], [-8.9, 2.9]], nolabel: true, goto: { pos: [15.4, null, 1.9], yaw: 1.35, pitch: 0.05 } },
    { id: 'big-iwan', name: { fa: 'ایوان بزرگ', en: 'The big iwan' }, kind: 'iwan', floor: 'g', built: true, part: 'taq-e-bostan/big-iwan', poly: [[-5.95, 0], [-3.85, 0], [-3.85, -7.6], [3.85, -7.6], [3.85, 0], [5.95, 0], [5.95, 0.6], [-5.95, 0.6]], label: [0, -4], goto: { pos: [0, null, 0.2], yaw: 0, pitch: 0.2 } },
    { id: 'small-iwan', name: { fa: 'ایوان کوچک', en: 'The small iwan' }, kind: 'iwan', floor: 'g', built: true, part: 'taq-e-bostan/small-iwan', poly: [[6.95, 0.85], [6.95, -2.95], [12.85, -2.95], [12.85, 0.85]], goto: { pos: [9.9, null, 1.5], yaw: 0, pitch: 0.14 } },
    { id: 'relief-panel', name: { fa: 'سنگ‌نگارهٔ تاج‌ستانی', en: 'Investiture relief' }, kind: 'wall', floor: 'g', built: true, part: 'taq-e-bostan/relief-panel', poly: [[23.5, 0.7], [28.5, 0.7], [28.5, 1.8], [23.5, 1.8]], goto: { pos: [26, null, 8.6], yaw: 0, pitch: 0.08 } },
    { id: 'culvert', name: { fa: 'آبگذر سنگی', en: 'Stone culvert' }, kind: 'path', floor: 'g', built: true, part: 'taq-e-bostan/culvert', poly: [[37.3, 3.6], [46.7, 3.6], [46.7, 8.4], [37.3, 8.4]], nolabel: true, goto: { pos: [42, null, 13], yaw: 0, pitch: -0.05 } },
    { id: 'hill', name: { fa: 'تپهٔ کاج‌ها', en: 'Pine hill' }, kind: 'hill', floor: 'g', built: true, poly: [[50, 2], [72, -7], [92, 5], [98, -20], [92, -36], [62, -34]], goto: { pos: [64, null, 5], yaw: -0.4, pitch: 0.15 } },
    // ---- on the ground, not in the scene yet
    { id: 'west-pool', name: { fa: 'آبگیر کوچک غربی', en: 'The small west pool' }, kind: 'water', floor: 'g', built: false, poly: [[-52.4, 87.5], [-58.7, 82.6], [-57, 73.9], [-45.9, 55.2], [-41.6, 43.6], [-34.8, 40.9], [-29.2, 41.3], [-28, 53.3], [-32.3, 64.8], [-35, 69.4], [-38.6, 75.6]], nolabel: true },
    { id: 'west-park', name: { fa: 'پارک غربی', en: 'West park' }, kind: 'park', floor: 'g', built: false, poly: [[-598.1, 86.3], [-517.9, 110.2], [-331.7, 99.4], [-104.4, 21.3], [-90.4, 84.2], [-168.4, 250.6], [-387.4, 482.7], [-438.5, 509.2], [-473.4, 488.2], [-555.5, 365.4], [-661.4, 171.3], [-637.5, 136.5]] },
    { id: 'east-park', name: { fa: 'پارک جنگلی (پارک شرقی)', en: 'East forest park' }, kind: 'park', floor: 'g', built: false, poly: [[1094.1, 23.6], [982, -306.5], [744.9, -362.1], [549.4, -318.9], [391.4, -340.1], [328.1, -381.9], [185.2, -303.7], [110, -172.9], [110, -60], [143.9, -69.7], [186.8, -83], [301.7, -69], [353.2, -53.3], [426.6, 28.2], [482.8, 87.4], [493, 153.1]] },
  ],
  paths: [
    { id: 'street-east', name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', line: [[396.9, 181.9], [345.7, 172.2], [293.5, 169.9], [270.1, 161.3], [223.4, 127.3], [181.5, 93.8], [155.8, 66.9], [138.6, 46.9], [124.1, 35.7]] },
    { id: 'street-side', name: { fa: 'کوچه', en: 'Lane' }, kind: 'street', floor: 'g', line: [[107.4, 11.6], [129.5, 19.8], [149, 25.4], [162.2, 21.8]] },
    { id: 'path-south', name: { fa: 'پیاده‌راه طاق بستان', en: 'Taq-e Bostan footway' }, kind: 'path', floor: 'g', line: [[-19.2, 111], [42.1, 115.8], [136.4, 136.5], [164.5, 151.5], [186.6, 166.2], [213.1, 193.4]] },
    { id: 'street-west', name: { fa: 'خیابان طاق بستان', en: 'Taq-e Bostan Street' }, kind: 'street', floor: 'g', line: [[-92.7, 130.8], [-86.5, 117.3], [-80.1, 111.2], [-61.5, 109.9], [-31.1, 110.1], [-19.2, 111]] },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0'],
};
