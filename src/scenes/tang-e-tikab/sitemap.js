// The site map of the gorge (src/lib/sitemap/README.md): the park, both caves and the slot, north up; the parts come from
// site.js, so the map moves with the scene. Streets: OpenStreetMap. Update the `built` flags every pass.
import { STEPS, PLAZA, LAWN, TERRACE, RED_PAD, COURT, ROAD, WALK, WALK_W, STAIR, STAIR_W, POOL, BASIN, CHANNEL, CABIN_GREEN, CABIN_RED, GATE, TUNNEL, KIOSK, MAST, BRIDGE, MOUTH, HALL, SIDE, TWIN, EYE, GRAVEL, plazaY, LAWN_Y, TERRACE_Y, RED_Y, CAFE_Y } from './site.js';
import { offset } from './kit.js';
import { baseHeight } from './field.js';
import { CPOOL } from './cave-pool.js';
import { STREETS } from './town-data.js';

const D = Math.PI / 180, r2 = (v) => +v.toFixed(2), yaw = (bearing) => r2(-bearing * D);
const circle = (c, r, n = 28) => Array.from({ length: n }, (_, k) => [r2(c.x + r * Math.cos(k / n * 6.2832)), r2(c.z + r * Math.sin(k / n * 6.2832))]);
const band = (L, w) => [...offset(L, w / 2), ...offset(L, -w / 2).reverse()].map((p) => [r2(p[0]), r2(p[1])]);
const box = (b, w, d, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, e]) => { const x = a * (w / 2 + m), z = e * (d / 2 + m), c = Math.cos(b.turn || 0), s = Math.sin(b.turn || 0); return [r2(b.x + x * c + z * s), r2(b.z - x * s + z * c)]; });
const cave = (T) => { const at = (u, q) => [r2(MOUTH.c[0] + u * MOUTH.u[0] + q * MOUTH.n[0]), r2(MOUTH.c[2] + u * MOUTH.u[1] + q * MOUTH.n[1])]; return [...T.map((t) => at(t[0] - t[3], Math.max(0, t[1]))), ...T.map((t) => at(t[0] + t[3], Math.max(0, t[1]))).reverse()]; };
const twin = (a, q) => [r2(TWIN.c[0] + a * TWIN.u[0] + q * TWIN.n[0]), r2(TWIN.c[2] + a * TWIN.u[1] + q * TWIN.n[1])];
const go = (x, z, bearing, pitch = 2) => ({ pos: [x, null, z], yaw: yaw(bearing), pitch: r2(pitch * D) });
const A = [], add = (id, fa, en, kind, poly, goto, more = {}) => A.push({ id, name: { fa, en }, kind, floor: 'g', poly, built: !!goto, ...(goto ? { goto } : {}), ...more }), part = (p) => ({ part: 'tang-e-tikab/' + p });

add('grove', 'باغ درختان', 'Grove', 'garden', [[-158, 78], [-150, 100], [-114, 110], [-62, 92], [-32, 68], [-2, 44], [18, 32], [14, 6], [-8, 2], [-34, 2], [-64, 0], [-80, 2], [-112, -6], [-158, -10]], go(-88, 40, 70), { ...part('tree-pepper'), h: 0.1, detail: { trees: 120, treeH: 6 } });
add('gate', 'سردر پارک', 'Park gate', 'gate', box({ ...GATE, turn: -1.12 }, 7.8, 1.6), go(-163, 92, 64, 6), { ...part('gate'), h: 5, base: 14 });
add('forecourt', 'جلوخان سردر', 'Forecourt of the gate', 'area', [[-154, 92], [-152, 81.5], [-176, 88], [-184, 80], [-190, 104], [-176, 102]], go(-168, 95, 64, 4), { ...part('forecourt'), base: 13.7 });
add('light-tunnel', 'تونل نور', 'Tunnel of lights', 'path', band([TUNNEL.a, TUNNEL.b], TUNNEL.w), go(-140, 80.6, 64), part('light-tunnel'));
add('kiosk', 'کیوسک', 'Kiosk', 'building', box({ x: KIOSK.x, z: KIOSK.z, turn: 0.45 }, 4.2, 4.2), go(-152, 81, 20), { ...part('kiosk'), h: 2.7, roof: 'hip', fill: '#b0432f' });
add('pool-ring', 'میدانچهٔ حوض', 'Paved ring of the pool', 'court', circle(POOL, POOL.ring), go(-38, 42, 300, -4), part('plaza'));
add('pool', 'حوض گرد', 'Round pool', 'water', circle(POOL, POOL.r), go(-41.2, 38, 290, -8), part('pool'));
add('fall-court', 'حیاط سنگ‌فرش آبشار', 'Paved court before the waterfall', 'court', COURT, go(-38, 20, 340, 10), part('plaza'));
add('basin', 'حوضچهٔ پای آبشار', 'Basin under the waterfall', 'water', circle(BASIN, BASIN.r), go(-44.4, 9, 350, 16), part('pool'));
add('waterfall', 'آبشار', 'Waterfall', 'water', [[-50, -10], [-45, -10], [-45, -22], [-50, -22]], go(-42, 10.6, 340, 22), { ...part('fall-water'), h: 0.4 });
add('walk', 'راه پلکانی', 'Stepped walk with its channel', 'path', band(WALK, WALK_W), go(-72, 78.6, 60, 4), part('walk'));
add('bridge', 'پل پیاده', 'Footbridge', 'path', box(BRIDGE, BRIDGE.w, BRIDGE.l), { ...go(BRIDGE.x, BRIDGE.z, 60, 0), level: 'bridge' }, { ...part('bridge'), h: 0.4 });
add('mast', 'دکل نور', 'Light mast', 'tower', circle(MAST, 0.9, 8), go(-19.4, 39, 210, 30), { ...part('mast'), h: 27 });
add('plaza', 'میدانگاه بالا', 'Upper plaza', 'court', PLAZA, go(52, -7, 200, 6), part('plaza'));
add('road', 'راه سنگ‌فرش', 'Paved way', 'path', band(ROAD, 4.4), go(47, 1, 260, 0), part('plaza'));
add('lawn', 'چمن و سکوهای گرد', 'Lawn with round slabs', 'garden', LAWN, go(56, 4.6, 230, 0), { ...part('discs'), detail: { trees: false } });
add('terrace', 'تراس کلبه‌ها', 'Cabin terrace', 'terrace', TERRACE, go(60, 9, 200, 6), part('plaza'));
add('red-terrace', 'تراس قهوه‌خانه', 'Coffee-house terrace', 'terrace', RED_PAD, go(45.6, 13.6, 150, 8), part('plaza'));
add('steps', 'پله‌های پهن', 'Wide steps', 'stair', band([STEPS.a, STEPS.b], STEPS.w), go(36, 4.8, 135, 8), part('steps'));
add('cabin-green', 'کلبهٔ بام سبز', 'Log cabin, green roof', 'building', box(CABIN_GREEN, CABIN_GREEN.w, CABIN_GREEN.d), go(50.4, 4.4, 145, 2), { ...part('cabin-green'), h: 2.6, roof: 'gable', fill: '#7d8050' });
add('cabin-red', 'کلبهٔ بام سرخ', 'Log cabin, red roof', 'building', box(CABIN_RED, CABIN_RED.w, CABIN_RED.d), go(41.6, 12.4, 200, 4), { ...part('cabin-red'), h: 2.6, roof: 'gable', fill: '#7b4d40' });
add('twin-cave', 'غار دودهانه (قهوه‌خانه)', 'Twin-mouthed cave (coffee house)', 'area', [twin(-6, -1), twin(5, -1), twin(9, 6), twin(12, 13), twin(6, 18), twin(-5, 18), twin(-10, 12), twin(-9, 5)], go(...twin(-3, 7), 200, 6), { ...part('twin-cave'), fill: '#8a6a48' });
add('geese-pool', 'حوض غازها', 'Geese pool under the overhang', 'water', CPOOL.area, go(65, 2.6, 100, 4), part('cave-pool'));
add('gravel', 'راه شنی', 'Gravel path', 'path', band(GRAVEL, 2.4), go(45, -19.6, 95, 0), part('gravel-path'));
add('stair', 'پلکان فلزی', 'Metal stair to the cave', 'stair', band(STAIR, STAIR_W), go(61.6, -17.4, 345, 14), part('stair'));
add('cave-lip', 'آستانهٔ غار (دید آغاز)', 'Lip of the cave (the opening view)', 'terrace', [[13, -30], [22, -34], [31, -44], [38, -46], [35, -53], [23, -41.5]], go(29.6, -48.6, EYE.bearing, EYE.pitch), part('boulders'));
add('big-cave', 'غار تیکاب', 'Tikab cave', 'area', cave(HALL), go(15, -48, 136, 4), { ...part('rock'), fill: '#8a6a48' });
add('side-hall', 'شاخهٔ کوچک غار', 'Side hall of the cave', 'area', cave(SIDE), go(9, -42, 136, 4), { ...part('rock'), fill: '#8a6a48' });
add('slot', 'تنگهٔ باریک', 'The narrow slot', 'path', [[76, -20], [84, -21.5], [96, -36], [111, -51], [130, -61], [150, -66], [172, -70], [200, -74], [214, -73], [218, -69], [221, -73], [212, -79], [200, -79.5], [180, -77], [160, -76], [147, -80], [130, -64], [112, -54], [95, -40], [80, -24]], go(92, -30.4, 50, 8), part('rock'));
// known, not built yet
add('upstream', 'درهٔ بالادست', 'Upstream valley', 'area', [[222, -69], [240, -72], [262, -84], [300, -80], [326, -98], [372, -112], [400, -140], [394, -152], [364, -124], [318, -112], [296, -94], [262, -98], [236, -84], [222, -76]], null);
add('side-ravine', 'آبراههٔ جنوبی بالادست', 'Southern side ravine', 'area', [[236, -72], [258, -64], [286, -26], [292, 0], [310, 20], [372, 24], [430, 44], [430, 52], [368, 32], [304, 30], [280, 4], [270, -28], [244, -58]], null);
add('ruin', 'محوطهٔ ویران (احتمالاً قلعه دختر)', 'Ruined enclosure (possibly Qal‘eh Dokhtar)', 'area', [[335, 92], [356, 72], [408, 84], [450, 84], [450, 100], [440, 126], [408, 154], [390, 160], [378, 154]], null);
add('salman-park', 'پارک سلمان', 'Salman Park', 'park', [[-111, 171], [42, 405], [-106, 522], [-230, 419], [-162, 351], [-232, 286]], null);
add('car-park', 'پارکینگ پارک طالقانی', 'Car park of Taleghani Park', 'court', [[-252, -30], [-240, -34], [-204, 4], [-186, 38], [-164, 82], [-180, 90], [-212, 46], [-196, 28]], null);
add('boulevard-end', 'پایان بولوار آبشار', 'End of Abshar Boulevard', 'path', [[-232, 42], [-222, 40], [-180, 90], [-130, 160], [-138, 176], [-150, 164]], null);
add('promenade', 'پیاده‌راه بولوار آبشار', 'Promenade of Abshar Boulevard', 'path', [[-544, -346], [-528, -352], [-330, -132], [-222, 32], [-240, 44], [-346, -122]], null);
add('playground', 'زمین بازی', 'Playground', 'court', [[-192, 1], [-180, -5], [-170, 6], [-172, 22], [-184, 20]], null);
add('grove-clearing', 'گردی میان باغ', 'Round clearing in the grove', 'garden', [[-152, 6], [-140, 4], [-132, 14], [-134, 26], [-146, 30], [-155, 20]], null);
add('south-path', 'راه و سکوهای پای دیوار جنوبی', 'Path and platforms under the south wall', 'path', [[-6, 41], [-2, 46], [-22, 61], [-36, 72], [-54, 90], [-72, 106], [-112, 138], [-116, 132], [-74, 98], [-52, 80], [-34, 62], [-22, 54]], null);
add('south-garden', 'چمن و بنای کوچک جنوب سردر', 'South lawn with a small building', 'garden', [[-128, 110], [-112, 104], [-96, 112], [-104, 134], [-128, 136]], null);
add('south-square', 'میدانچهٔ حوض گرد (ورودی جنوبی)', 'Square with a round basin (south entrance)', 'court', [[-130, 146], [-108, 146], [-96, 158], [-62, 196], [-82, 212], [-130, 178]], null);
add('west-park-south', 'پارک طالقانی، باریکهٔ پای کوه', 'Taleghani Park, strip below the hill', 'park', [[-210, -31], [-314, -182], [-340, -170], [-300, -104], [-246, -40], [-204, 4]], null);
add('west-park-north', 'پارک طالقانی، چمن‌ها و راه‌های شمال غرب', 'Taleghani Park, north-west lawns and paths', 'park', [[-314, -182], [-430, -350], [-471, -411], [-536, -366], [-360, -180]], null);

const near = STREETS.filter((s) => { for (let i = 1; i < s.length; i += 2) if (Math.hypot(s[i], s[i + 1]) < 620) return true; return false; });
export const sitemap = {
  meta: { id: 'tang-e-tikab/sitemap', name: { fa: 'نقشهٔ تنگ تیکاب', en: 'Map of Tang-e Tikab' }, kind: 'sitemap', place: 'tang-e-tikab', made: 'code', sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/SOURCES.md'] },
  origin: { lat: 29.6353, lon: 51.6770, alt: 900 }, north: 0, floors: [{ id: 'g', name: { fa: 'زمین', en: 'Ground' }, z: 0 }], startFloor: 'g', miniSpan: 150, view: { az: 60, tilt: 55 },
  relief: { box: [-190, -150, 250, 150], fn: baseHeight }, areas: A,
  paths: [{ id: 'channel', name: { fa: 'جوی آبشار', en: 'Channel from the waterfall' }, kind: 'water', floor: 'g', line: CHANNEL.map((p) => [p[0], p[1]]), width: 1.5 }, ...near.map((s, i) => ({ id: 'street-' + i, name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', width: s[0], line: Array.from({ length: (s.length - 1) / 2 }, (_, k) => [s[1 + k * 2], s[2 + k * 2]]) }))],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (streets)', 'Satellite picture with a 10 m grid (plan)', 'Photos solved in NOTES.md (heights)', 'Terrarium elevation tiles, SRTM (relief)'],
};
