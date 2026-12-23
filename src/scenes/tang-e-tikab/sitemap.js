// The site map of the gorge (src/lib/sitemap/README.md): the park, both caves and the slot, north up; the parts come from
// site.js, so the map moves with the scene. Streets: OpenStreetMap. Update the `built` flags every pass.
import { STEPS, PLAZA, LAWN, TERRACE, RED_PAD, COURT, ROAD, WALK, WALK_W, STAIR, STAIR_W, POOL, BASIN, CHANNEL, CABIN_GREEN, CABIN_RED, GATE, TUNNEL, KIOSK, MAST, BRIDGE, MOUTH, HALL, SIDE, TWIN, EYE, GRAVEL, plazaY, LAWN_Y, TERRACE_Y, RED_Y, CAFE_Y } from './site.js';
import { offset } from './kit.js';
import { baseHeight, polyDist } from './field.js';
import { ASPHALT, MEDIAN, ISLAND, APRON, MAT, CLEARING, RING, SOUTH_PATH, PLATFORMS, FORK, GARDEN, HOUSE, SQUARE, ROUND, FORECOURT } from './west-plan.js';
import { PASS, holeXZ } from './hole-field.js';
import { CPOOL } from './cave-pool.js';
import { STREETS } from './town-data.js';
import * as N from './north-plan.js';
import * as P from './salman-plan.js';
import { LONGWAY } from './north-field.js';
import { BRANCH_S, BRANCH_N, TRACK, RUIN } from './up-field.js';
import { BAY } from './slot-bay.js';

const D = Math.PI / 180, r2 = (v) => +v.toFixed(2), yaw = (bearing) => r2(-bearing * D);
const circle = (c, r, n = 28) => Array.from({ length: n }, (_, k) => [r2(c.x + r * Math.cos(k / n * 6.2832)), r2(c.z + r * Math.sin(k / n * 6.2832))]);
const band = (L, w) => [...offset(L, w / 2), ...offset(L, -w / 2).reverse()].map((p) => [r2(p[0]), r2(p[1])]);
const box = (b, w, d, m = 0) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, e]) => { const x = a * (w / 2 + m), z = e * (d / 2 + m), c = Math.cos(b.turn || 0), s = Math.sin(b.turn || 0); return [r2(b.x + x * c + z * s), r2(b.z - x * s + z * c)]; });
const cave = (T) => { const at = (u, q) => [r2(MOUTH.c[0] + u * MOUTH.u[0] + q * MOUTH.n[0]), r2(MOUTH.c[2] + u * MOUTH.u[1] + q * MOUTH.n[1])]; return [...T.map((t) => at(t[0] - t[3], Math.max(0, t[1]))), ...T.map((t) => at(t[0] + t[3], Math.max(0, t[1]))).reverse()]; };
const twin = (a, q) => [r2(TWIN.c[0] + a * TWIN.u[0] + q * TWIN.n[0]), r2(TWIN.c[2] + a * TWIN.u[1] + q * TWIN.n[1])];
const go = (x, z, bearing, pitch = 2) => ({ pos: [x, null, z], yaw: yaw(bearing), pitch: r2(pitch * D) });
const A = [], add = (id, fa, en, kind, poly, goto, more = {}) => A.push({ id, name: { fa, en }, kind, floor: 'g', poly, built: !!goto, ...(goto ? { goto } : {}), ...more }), part = (p) => ({ part: 'tang-e-tikab/' + p });

// west of the promenade, off the satellite picture and the mapped streets: there, not built yet
add('west-garden', 'باغ کوچک غرب پیاده‌راه با چهار راه', 'Small park with four ways west of the promenade', 'garden', [[-460, -58], [-384, -118], [-352, -92], [-338, -72], [-352, -38], [-372, -32], [-398, -42]], null);
add('west-garden-round', 'میدان گرد میان باغ کوچک', 'Round middle of the small park', 'court', circle({ x: -383, z: -71 }, 6), null);
add('west-houses', 'خانه‌های میان باغ کوچک و شهر', 'Houses between the small park and the town', 'building', [[-405, -22], [-385, -28], [-362, -22], [-345, -34], [-297, 18], [-303, 40], [-318, 52]], null, { h: 0.3 });
add('grove', 'باغ درختان', 'Grove', 'garden', [[-158, 78], [-150, 100], [-114, 110], [-62, 92], [-32, 68], [-2, 44], [18, 32], [14, 6], [-8, 2], [-34, 2], [-64, 0], [-80, 2], [-112, -6], [-158, -10]], go(-88, 40, 70), { ...part('tree-pepper'), h: 0.1, detail: { trees: 120, treeH: 6 } });
add('gate', 'سردر پارک', 'Park gate', 'gate', box(GATE, 7.8, 1.6), go(-163, 92, 64, 6), { ...part('gate'), h: 5, base: 14 });
add('forecourt', 'جلوخان سردر', 'Forecourt of the gate', 'area', FORECOURT, go(-159, 91, 64, 6), { ...part('forecourt'), base: 13.7 });
add('light-tunnel', 'تونل نور', 'Tunnel of lights', 'path', band([TUNNEL.a, TUNNEL.b], TUNNEL.w), go(-140, 81.7, 62), part('light-tunnel'));
add('kiosk', 'کیوسک', 'Kiosk', 'building', box({ x: KIOSK.x, z: KIOSK.z, turn: 0.45 }, 4.2, 4.2), go(-153, 81.6, 20), { ...part('kiosk'), h: 2.7, roof: 'hip', fill: '#8f4231' });
add('pool-ring', 'میدانچهٔ حوض', 'Paved ring of the pool', 'court', circle(POOL, POOL.ring), go(-38, 42, 300, -4), part('plaza'));
add('pool', 'حوض گرد', 'Round pool', 'water', circle(POOL, POOL.r), go(-41.2, 38, 290, -8), part('pool'));
add('fall-court', 'حیاط سنگ‌فرش آبشار', 'Paved court before the waterfall', 'court', COURT, go(-38, 20, 340, 10), part('plaza'));
add('basin', 'حوضچهٔ پای آبشار', 'Basin under the waterfall', 'water', circle(BASIN, BASIN.r), go(-44.4, 9, 350, 16), part('pool'));
add('waterfall', 'آبشار', 'Waterfall', 'water', [[-50, -10], [-45, -10], [-45, -22], [-50, -22]], go(-42, 10.6, 340, 22), { ...part('fall-water'), h: 0.4 });
add('walk', 'راه پلکانی', 'Stepped walk with its channel', 'path', band(WALK, WALK_W), go(-73, 77.8, 60, 4), part('walk'));
add('bridge', 'پل پیاده', 'Footbridge', 'path', box(BRIDGE, BRIDGE.w, BRIDGE.l), { ...go(BRIDGE.x, BRIDGE.z, 60, 0), level: 'bridge' }, { ...part('bridge'), h: 0.4 });
add('mast', 'دکل نور', 'Light mast', 'tower', circle(MAST, 0.9, 8), go(-18.7, 39.4, 210, 30), { ...part('mast'), h: 27 });
add('plaza', 'میدانگاه بالا', 'Upper plaza', 'court', PLAZA, go(52, -7, 200, 6), part('plaza'));
add('road', 'راه سنگ‌فرش', 'Paved way', 'path', band(ROAD, 4.4), go(50, -3.3, 250, 0), part('plaza'));
add('lawn', 'چمن و سکوهای گرد', 'Lawn with round slabs', 'garden', LAWN, go(57.4, 0.6, 250, 0), { ...part('discs'), detail: { trees: false } });
add('terrace', 'تراس کلبه‌ها', 'Cabin terrace', 'terrace', TERRACE, go(60, 9, 200, 6), part('plaza'));
add('red-terrace', 'تراس قهوه‌خانه', 'Coffee-house terrace', 'terrace', RED_PAD, go(46.4, 13.8, 150, 8), part('plaza'));
add('steps', 'پله‌های پهن', 'Wide steps', 'stair', band([STEPS.a, STEPS.b], STEPS.w), go(36, 4.8, 135, 8), part('steps'));
add('cabin-green', 'کلبهٔ بام سبز', 'Log cabin, green roof', 'building', box(CABIN_GREEN, CABIN_GREEN.w, CABIN_GREEN.d), go(50.4, 4.4, 145, 2), { ...part('cabin-green'), h: 2.6, roof: 'gable', fill: '#7d8050' });
add('cabin-red', 'کلبهٔ بام سرخ', 'Log cabin, red roof', 'building', box(CABIN_RED, CABIN_RED.w, CABIN_RED.d), go(41.6, 12.4, 200, 4), { ...part('cabin-red'), h: 2.6, roof: 'gable', fill: '#7b4d40' });
add('twin-cave', 'غار دودهانه (قهوه‌خانه)', 'Twin-mouthed cave (coffee house)', 'area', [twin(-6, -1), twin(4.4, -1), twin(4.6, 5.4), twin(7, 9), twin(7.4, 11), twin(10, 11.6), twin(13.8, 13.6), twin(12, 16.8), twin(8.6, 15.4), twin(5.6, 12.8), twin(3, 14), twin(-1.6, 15.2), twin(-6, 12.8), twin(-6.6, 7)], go(...twin(-3, 7), 200, 6), { ...part('twin-cave'), fill: '#8a6a48' });
add('geese-pool', 'حوض غازها', 'Geese pool under the overhang', 'water', CPOOL.area, go(65.2, 4, 78, -7), part('cave-pool'));
add('gravel', 'راه شنی', 'Gravel path', 'path', band(GRAVEL, 2.4), go(45, -19.6, 95, 0), part('gravel-path'));
add('stair', 'پلکان فلزی', 'Metal stair to the cave', 'stair', band(STAIR, STAIR_W), go(61.6, -17.4, 345, 14), part('stair'));
add('cave-lip', 'آستانهٔ غار (دید آغاز)', 'Lip of the cave (the opening view)', 'terrace', [[13, -23.5], [20, -27], [27, -34], [36.5, -41.5], [34, -47], [24, -35]], go(31, -45, EYE.bearing, EYE.pitch), part('boulders'));
add('big-cave', 'غار تیکاب', 'Tikab cave', 'area', cave(HALL), go(14.7, -40.6, 142, 4), { ...part('rock'), fill: '#8a6a48' });
add('halal-haram-hole', 'سوراخ حلال حروم', 'Halal-Haram Hole', 'path', [...offset(PASS.map((p) => holeXZ(p[0], p[2])), 0.7), ...offset(PASS.map((p) => holeXZ(p[0], p[2])), -0.7).reverse()].map((p) => [r2(p[0]), r2(p[1])]), go(10.90, -29.45, 191.3, -5), { ...part('halal-haram-hole'), fill: '#c9a26a' });
add('side-hall', 'شاخهٔ کوچک غار', 'Side hall of the cave', 'area', cave(SIDE), go(9.7, -33.8, 142, 4), { ...part('rock'), fill: '#8a6a48' });
add('slot', 'تنگهٔ باریک', 'The narrow slot', 'path', [[76, -14], [84, -16], [100, -32], [120, -48], [130, -52.5], [142, -55], [160, -55], [171, -61], [182, -69.5], [200, -70.5], [214, -69.5], [221, -72], [211, -78.6], [190, -80], [181, -77.8], [171, -69], [160, -62.6], [142, -65.4], [125, -61], [110, -51.6], [100, -44.4], [90, -32.6], [80, -22]], go(92, -30.4, 50, 8), part('rock'));
add('slot-bay', 'فرورفتگی بالای تنگه (جز شکل آن، گمان)', 'Hollow above the slot (all but its outline is inference)', 'area', BAY, go(143, -79.4, 100, 2), part('slot-bay'));
// upstream: the two beds, the hollow between them, the saddle's track, the enclosure (up-field.js); what the ground looks like is inference
const bedOf = (L, a, b, w) => band(L.filter((p) => p[0] >= a && p[0] <= b).map((p) => [p[0], p[1]]), w);
add('upstream', 'درهٔ بالادست، شاخهٔ جنوبی', 'Upstream valley, southern branch', 'path', bedOf(BRANCH_S, 224, 456, 7), go(251, -57.4, 135, 12), part('up-bed'));
add('upstream-north', 'درهٔ بالادست، شاخهٔ شمالی', 'Upstream valley, northern branch', 'path', bedOf(BRANCH_N, 245, 430, 7), go(300, -92, 70, 10), part('up-bed'));
add('up-hollow', 'دامنهٔ بوته‌زار میان دو شاخه', 'Scrubby hollow between the two branches', 'area', [[296, -44], [306, -20], [316, 6], [346, 8], [380, 18], [396, 10], [396, -40], [392, -70], [394, -108], [366, -108], [336, -100], [308, -86], [294, -68]], go(340, -45, 250, -4), part('up-scrub'));
add('up-track', 'راه خاکی گردنه', 'Pale track over the saddle', 'path', band(TRACK, 2.4), go(418, 46, 180, 6), part('up-bed'));
add('ruin', 'محوطهٔ ویران (شاید قلعه دختر؛ ثابت نشده)', 'Ruined enclosure (perhaps Qal‘eh Dokhtar; not proven)', 'area', RUIN.outer, go(346, 100, 100, -2), { ...part('ruin'), h: 1.4 });
add('ruin-inner', 'حصار درونی محوطهٔ ویران', 'Inner enclosure of the ruin', 'area', [...RUIN.inner.slice(0, 5), [393, 122], [400, 116], [408, 110], [416.4, 103], [416, 97.6], [410, 89.4], [404, 82.2]], go(392, 108, 330, 0), part('ruin'));
const W = (a) => a.map((p) => [p[0], p[1]]);
// a point well inside a crooked outline
const inside = (P) => { let b = null, m = 1; for (let i = 0; i < P.length; i++) for (let j = i + 2; j < P.length; j++) { const x = (P[i][0] + P[j][0]) / 2, z = (P[i][1] + P[j][1]) / 2, d = polyDist(P, x, z); if (d < m) { m = d; b = [r2(x), r2(z)]; } } return b; };
add('car-park', 'پارکینگ پارک طالقانی', 'Car park of Taleghani Park', 'court', W([...ASPHALT.slice(0, 17), [-182, 103], ...ASPHALT.slice(-14)]), go(-193, 52, 60, 6), part('car-park'));
add('boulevard-end', 'پایان بولوار آبشار', 'End of Abshar Boulevard', 'path', W([[-182, 103], ...ASPHALT.slice(24, 48)]), go(-181.4, 108.4, 58, 6), part('street-lamps'));
add('gate-drive', 'راه سردر', 'Drive to the gate', 'path', W(ASPHALT.slice(16, 25)), go(-168.6, 98.8, 58, 6), part('car-park'));
add('median', 'باغچهٔ میان بولوار', 'Planted median of the boulevard', 'garden', MEDIAN, go(-150.6, 170, 220, 2), part('car-park'));
add('island', 'باغچهٔ میان پارکینگ', 'Planted island of the car park', 'garden', ISLAND, go(-187, 72, 300, 2), part('car-park'));
add('promenade', 'پیاده‌راه بولوار آبشار', 'Promenade of Abshar Boulevard', 'path', W([...N.PROM_NE, ...offset(N.PROM_NE, 21).reverse()]), go(-242, 13.6, 320, -2), part('promenade'));
add('prom-lane', 'کوچهٔ کنار پیاده‌راه', 'Lane beside the promenade', 'path', band(N.LANE, N.LANE_W), go(-352.6, -112.2, 318, 0), part('turning-place'));
add('turning-place', 'دورگردان بولوار', 'Turning place of the boulevard', 'court', W(N.TURNING), go(-520, -352, 290, 0), part('turning-place'));
add('lane-hut', 'بنای کوچک کنار پیاده‌راه (درون آن ساخته نشده)', 'Small building beside the promenade (inside not built)', 'building', box(N.HUT, N.HUT.w, N.HUT.d), go(-392.6, -178.4, 205, 2), { ...part('turning-place'), h: 3.3 });
add('playground', 'زمین بازی', 'Playground', 'court', APRON, go(-174.6, 13, 300, -2), part('playground'));
add('playground-mat', 'کف‌پوش زمین بازی', 'Mat of the playground', 'court', MAT, go(-186.6, 8, 60, 0), part('playground'));
add('paved-clearing', 'گشادگی سنگ‌فرش', 'Paved clearing', 'court', CLEARING, go(-167, 34, 60, 2), part('clearings'));
add('grove-clearing', 'گردی میان باغ', 'Round clearing in the grove', 'garden', circle(RING, 11), go(-134.6, 21, 290, 4), part('clearings'));
add('south-path', 'راه و سکوهای پای دیوار جنوبی', 'Path and platforms under the south wall', 'path', band(SOUTH_PATH, 3.6), go(-61.8, 91.8, 60, 4), part('south-path'));
PLATFORMS.forEach((P, i) => add('platform-' + (i + 1), 'سکوی سنگ‌فرش ' + '۱۲۳۴۵'[i], 'Paved platform ' + (i + 1), 'terrace', P, go(...P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]).map(r2), 60, 4), part('south-path')));
add('south-paving', 'سنگ‌فرش دوشاخه', 'Forked paving south of the gate', 'court', FORK, go(-128.4, 124, 200, 2), part('south-garden'));
add('south-garden', 'چمن جنوب سردر', 'South lawn', 'garden', GARDEN, go(-117, 119, 130, 2), part('south-garden'));
add('south-house', 'بنای کوچک چمن جنوبی (درون آن ساخته نشده)', 'Small building on the south lawn (inside not built)', 'building', box(HOUSE, HOUSE.w, HOUSE.d), go(-116.6, 131.6, 50, 4), { ...part('south-garden'), h: 3.2 });
add('south-square', 'میدانچهٔ حوض گرد (ورودی جنوبی)', 'Square with a round basin (south entrance)', 'court', SQUARE, go(-109, 157.4, 240, 0), part('south-square'));
add('round-basin', 'حوض گرد میدانچه', 'Round basin of the square', 'water', circle(ROUND, ROUND.r), go(-111.6, 161.6, 270, -6), part('south-square'));
add('west-park-south', 'پارک طالقانی، باریکهٔ پای کوه', 'Taleghani Park, strip below the hill', 'park', [...N.DITCH.slice(17).map((p) => [p[0] + 2, p[1] - 1]), [-262, -40], [-226, -20], [-212, -46], [-238, -84], [-279, -146], [-314, -186], [-343, -236]], go(-284.2, -107.2, 330, 2), part('north-ways'));
add('west-park-north', 'پارک طالقانی، چمن‌ها و راه‌های شمال غرب', 'Taleghani Park, north-west lawns and paths', 'park', [[-314, -130], [-358, -170], [-363, -222], [-380, -262], [-432, -350], [-471, -418], [-490, -412], [-524, -372], [-516, -340], [-440, -254], [-351, -149]], go(-452, -326, 130, 0), part('north-lawns'));
add('long-way', 'راه پای کوه', 'Long way at the mountain’s foot', 'path', W(LONGWAY), go(-430, -340, 140, 0), part('north-ways'));
add('storm-ditch', 'آبراههٔ سیلاب', 'Storm ditch', 'water', band(N.DITCH, 2.2), go(-302.6, -122, 40, -10), part('storm-ditch'));
N.LAWNS.forEach((P, i) => add('north-lawn-' + (i + 1), 'چمن شمال غربی ' + '۱۲۳۴۵۶۷۸۹'[i], 'North-west lawn ' + (i + 1), 'garden', P, go(...inside(P), 140, 0), part('north-lawns')));
add('round-slabs', 'سکوهای گرد روی چمن', 'Ring of round slabs', 'terrace', circle({ x: -415.2, z: -245 }, 5.6), go(-406.6, -252, 310, -6), part('picnic-pads'));
add('hill-track', 'راه خاکی پای کوه', 'Earth track above the ditch', 'path', band(N.TRACK, 2.8), go(-315.3, -155.8, 300, 0), part('north-ways'));

// Salman Park, south of the square; the street round it and the open ground to its south-east are the coarse land only
const sp = (n) => part('salman-' + n);
add('salman-park', 'پارک سلمان', 'Salman Park', 'park', P.PARK, go(-97, 294, 340, 0), sp('ground'));
add('salman-place', 'میدانگاه پارک سلمان', 'Paved place of Salman Park', 'court', [[-107, 278], [-100, 252], [-94, 276], [-80, 285], [-66, 296], [-66, 336], [-78, 336], [-91, 330], [-108, 314], [-116, 291]], go(-96, 291, 170, 0), sp('ground'));
add('salman-stair', 'پلهٔ سنگی پارک سلمان', 'Stone stair of Salman Park', 'stair', band([P.PSTAIR.a, P.PSTAIR.b], P.PSTAIR.w), go(-118.4, 226.6, 325, 4), sp('stair'));
P.SEATS.forEach((L, i) => add('salman-seats-' + (i + 1), 'سکوهای سنگی خمیده ' + '۱۲'[i], 'Curved stone seats ' + (i + 1), 'stair', [...L, ...offset(L, 4.8).reverse()].map((p) => [r2(p[0]), r2(p[1])]), i ? go(-86, 322, 220, 0) : go(-104, 303, 260, 0), sp('seats')));
add('salman-playground', 'زمین بازی گرد', 'Round playground', 'court', circle(P.PLAYRING, P.PLAYRING.r), go(-95, 262, 115, 0), sp('playground'));
add('salman-promenade', 'گردشگاه نخل‌ها', 'Promenade of the palms', 'path', P.PROM_STONE[0], go(-84, 520, 50, 2), sp('promenade'));
add('salman-pitch', 'زمین فوتبال (درون تور)', 'Football pitch', 'court', P.PITCH, go(-34, 396, 215, -2), sp('pitch'));
add('salman-bowl', 'گودی خاکی', 'Bowl of bare earth', 'area', [[-70, 350], [-58, 352], [-46, 364], [-38, 380], [-44, 396], [-66, 416], [-77, 396], [-79, 372]], go(-60, 362, 190, -4), sp('ground'));
P.COURTS.forEach((C, i) => add('salman-court-' + (i + 1), ['محوطهٔ بازی با سایه‌بان آبی', 'محوطهٔ کلبهٔ سفید', 'محوطهٔ دستگاه‌های ورزشی', 'محوطهٔ سایه‌بان سفید'][i], ['Play court with a blue roof', 'Court of the white hut', 'Court with exercise machines', 'Court with a white canopy'][i], 'court', C, go(...[[-24, 347], [-6, 361], [5.6, 374], [12.6, 385]][i], 55, 0), sp('courts')));
P.HUTS.forEach((h, i) => add('salman-hut-' + (i + 1), 'کلبهٔ کوچک ' + '۱۲۳'[i] + ' (درون آن ساخته نشده)', 'Small hut ' + (i + 1) + ' (inside not built)', 'building', box(h, h.w, h.d), go(h.x + 4.6 * Math.sin(h.turn + 0.3), h.z + 4.6 * Math.cos(h.turn + 0.3), 320, 0), { ...sp('courts'), h: h.h }));
add('salman-orchard', 'باغ دیواردار پارک سلمان (کاربری نامعلوم)', 'Walled orchard of Salman Park (use not known)', 'garden', [[-178, 249], [-149, 278], [-124, 293], [-117, 306], [-110, 317], [-94, 332], [-104, 356], [-157, 409], [-190, 440], [-226, 419], [-164, 351], [-228, 292]], go(-129, 339, 225, 0), sp('garden'));
P.LAWN_LIST.forEach((L, i) => add('salman-lawn-' + (i + 1), 'چمن پارک سلمان ' + String(i + 1).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]), 'Lawn of Salman Park ' + (i + 1), 'garden', L, go(...inside(L), 0, 0), sp('ground')));
P.RED_BEDS.forEach((L, i) => add('salman-bed-' + (i + 1), 'باغچهٔ بوته‌های سرخ ' + '۱۲۳'[i], 'Bed of red bushes ' + (i + 1), 'garden', L, go(...[[-84.4, 352], [-84.6, 372], [-84.6, 438]][i], 180, 0), sp('trees')));
add('salman-track', 'راه خاکی پای کوه جنوبی', 'Earth track under the south slope', 'path', [[-70, 201], [-58, 207], [-50, 225], [-44, 245], [-30, 268], [-15, 286], [3, 301], [25, 329], [45, 356], [61, 386], [68, 407], [54, 408], [44, 398], [33, 378], [6, 340], [-16, 312], [-44, 273], [-70, 226], [-76, 210]], go(-30, 282, 140, 0), sp('ground'));

const near = STREETS.filter((s) => { for (let i = 1; i < s.length; i += 2) if (Math.hypot(s[i], s[i + 1]) < 620) return true; return false; });
export const sitemap = {
  meta: { id: 'tang-e-tikab/sitemap', name: { fa: 'نقشهٔ تنگ تیکاب', en: 'Map of Tang-e Tikab' }, kind: 'sitemap', place: 'tang-e-tikab', made: 'code', sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/SOURCES.md'] },
  origin: { lat: 29.6353, lon: 51.6770, alt: 900 }, north: 0, floors: [{ id: 'g', name: { fa: 'زمین', en: 'Ground' }, z: 0 }], startFloor: 'g', miniSpan: 150, view: { az: 60, tilt: 55 },
  relief: { box: [-600, -450, 470, 545], fn: baseHeight }, areas: A,
  paths: [{ id: 'channel', name: { fa: 'جوی آبشار', en: 'Channel from the waterfall' }, kind: 'water', floor: 'g', line: CHANNEL.map((p) => [p[0], p[1]]), width: 1.5 }, ...near.map((s, i) => ({ id: 'street-' + i, name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', width: s[0], line: Array.from({ length: (s.length - 1) / 2 }, (_, k) => [s[1 + k * 2], s[2 + k * 2]]) }))],
  sources: ['OpenStreetMap contributors, ODbL 1.0 (streets)', 'Satellite picture with a 10 m grid (plan)', 'Photos solved in NOTES.md (heights)', 'Terrarium elevation tiles, SRTM (relief)'],
};
