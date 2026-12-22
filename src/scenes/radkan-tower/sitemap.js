// The site map of Radkan Tower (src/lib/sitemap/README.md), north up, on three floors that are explore mode's levels: 'g' the
// tower's chamber, the yard and the plain; 'stair' the stair in the wall; 'ring' the ledge at the cone's foot. Outlines: the satellite view
// (frame.js, land/plan.js), the published plan (NOTES.md) and OpenStreetMap (ODbL). Update the `built` flags every pass, in the same commit.
import { T, DOOR_AZ, WALL, at } from './frame.js';
import { CRESCENT } from './frame.js';
import { PATH, SHEDS, HOUSES, PONDS, ROAD_LINE, FIELDS, VILLAGES, MUD_WALL, FENCE, FENCE2, GATE, along, lengthOf } from './land/plan.js';
import { STAIR, STAIR_END } from './tower/plan.js';

const r1 = (p) => [+p[0].toFixed(1), +p[1].toFixed(1)], ring = (r, n = 40, a0 = 0) => Array.from({ length: n }, (_, i) => r1(at(a0 + i * 360 / n, r)));
const yawTo = ([x, z], [a, b]) => +Math.atan2(-(a - x), -(b - z)).toFixed(3), go = (p, to, pitch = 0.05, o = {}) => ({ pos: [+p[0].toFixed(1), null, +p[1].toFixed(1)], yaw: yawTo(p, to), pitch, level: 'g', ...o });
const arc = (a, b, r0, r1_, n = 24) => [...Array.from({ length: n + 1 }, (_, i) => r1(at(a + (b - a) * i / n, r1_))), ...Array.from({ length: n + 1 }, (_, i) => r1(at(b + (a - b) * i / n, r0)))];
const oct = (r) => Array.from({ length: 8 }, (_, i) => r1(at(DOOR_AZ + 22.5 + i * 45, r / Math.cos(Math.PI / 8)))), dod = (r) => Array.from({ length: 12 }, (_, i) => r1(at(15 + i * 30, r / Math.cos(Math.PI / 12))));
const strip = (L, w, n = 24) => { const len = lengthOf(L), a = [], b = []; for (let i = 0; i <= n; i++) { a.push(r1(along(L, len * i / n, w))); b.push(r1(along(L, len * i / n, -w))); } return [...a, ...b.reverse()]; };
const box = ({ a, b, w }) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * w, nz = dx / l * w; return [a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]].map(r1); };
const door = (az, r0, r1_) => { const [ox, oz] = at(az, 1), h = T.door.w / 2, P = (r, s) => r1([ox * r - oz * s, oz * r + ox * s]); return [P(r0, -h), P(r1_, -h), P(r1_, h), P(r0, h)]; };
const IN = T.chamber.across / 2, OUT = T.plinth.across / 2, O = [0, 0], view = at(DOOR_AZ + 180, 37), se = at(DOOR_AZ, 24);
const KIND = { g: ['کشتزار', 'Sown field'], m: ['چراگاه', 'Pasture'], d: ['زمین شخم‌خورده', 'Ploughed field'], s: ['زمین هموار', 'Bare field'], p: ['زمین آیش', 'Fallow'] }, COL = { g: '#8fa56b', m: '#a8a273', d: '#9a7f63', s: '#c2a584', p: '#d3bf9b' };
// what lies outside the wall is looked at from the air, from inside it
const mid = (P) => P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]), over = (P) => { const c = mid(P), l = Math.hypot(...c), k = 44 / l, p = [c[0] * k, c[1] * k]; return { pos: [+p[0].toFixed(1), 22, +p[1].toFixed(1)], yaw: yawTo(p, c), pitch: -+Math.atan2(20, Math.max(20, l - 44)).toFixed(2), fly: true, level: 'g' }; };
const near = (P, d) => P.some((p) => Math.hypot(...p) < d);

export const sitemap = {
  meta: { id: 'radkan-tower/sitemap', name: { fa: 'نقشهٔ برج رادکان', en: 'Site map of Radkan Tower' }, kind: 'sitemap', place: 'radkan-tower', made: 'code', sources: ['places/radkan-tower/NOTES.md#site-map', 'places/radkan-tower/SOURCES.md'] },
  origin: { lat: 36.77621, lon: 59.03128, alt: 1174 },
  north: 0,
  floors: [{ id: 'g', name: { fa: 'همکف: تالار، محوطه و دشت', en: 'Ground: chamber, yard and plain' }, z: 0 }, { id: 'stair', name: { fa: 'پلکان درون دیوار', en: 'Stair in the wall' }, z: T.plinth.h }, { id: 'ring', name: { fa: 'لبهٔ پای گنبد مخروطی', en: "Ledge at the cone's foot" }, z: STAIR.ledge }],
  startFloor: 'g', miniSpan: 150,
  areas: [
    { id: 'yard', name: { fa: 'محوطهٔ شن‌ریزی‌شده', en: 'Gravel yard' }, kind: 'court', floor: 'g', built: true, part: 'radkan-tower/yard', poly: WALL, label: [-30, 34], goto: go(view, O, 0.24) },
    { id: 'sunrise-spot', name: { fa: 'جای تماشای طلوع اول زمستان', en: 'Where the winter sunrise is watched' }, kind: 'area', floor: 'g', built: true, poly: ring(4.5, 20).map(([x, z]) => r1([x + view[0], z + view[1]])), goto: go(view, O, 0.2) },
    { id: 'apron', name: { fa: 'سکوی گرد سنگ‌فرش', en: 'Round paved apron' }, kind: 'terrace', floor: 'g', built: true, h: 0.05, part: 'radkan-tower/apron', poly: ring(14.8), label: r1(at(210, 11)), goto: go(se, O, 0.3) },
    { id: 'tower', name: { fa: 'برج رادکان', en: 'Radkan Tower' }, kind: 'tower', floor: 'g', built: true, h: T.eave.y, roof: 'cone', fill: '#c49a6c', part: 'radkan-tower/tower', detail: { rise: T.apex - T.eave.y }, poly: dod(OUT), label: r1(at(30, 8)), goto: go(at(65, 22), O, 0.35) },
    { id: 'chamber', name: { fa: 'تالار هشت‌ضلعی', en: 'Eight-sided chamber' }, kind: 'room', floor: 'g', built: true, h: 8.7, part: 'radkan-tower/chamber-walls', poly: oct(IN), goto: go(at(300, 2.4), at(120, 5), 0.05) },
    { id: 'door-se', name: { fa: 'در جنوب شرقی، رو به طلوع زمستان', en: 'South-east door, toward the winter sunrise' }, kind: 'gate', floor: 'g', built: true, h: 2, part: 'radkan-tower/doors', poly: door(120, IN, OUT), goto: go(at(120, 10.5), O, 0.02) },
    { id: 'door-nw', name: { fa: 'در شمال غربی، رو به غروب تابستان', en: 'North-west door, toward the summer sunset' }, kind: 'gate', floor: 'g', built: true, h: 2, part: 'radkan-tower/doors', poly: door(300, IN, OUT), goto: go(at(300, 10.5), O, 0.02) },
    { id: 'stair', name: { fa: 'پلکان مارپیچ درون دیوار', en: 'Winding stair in the wall' }, kind: 'stair', floor: ['stair', 'ring'], built: true, h: 1.9, part: 'radkan-tower/stair', poly: arc(STAIR.az0 - 4, STAIR_END, STAIR.r0, STAIR.r1), goto: { pos: [...at(STAIR.az0 + 2, 4.89)].reduce((s, v, i) => (i ? [s[0], T.plinth.h + 1.6, +v.toFixed(2)] : [+v.toFixed(2)]), []), yaw: yawTo(at(STAIR.az0 + 2, 4.89), at(STAIR.az0 + 22, 4.89)), pitch: 0.2, level: 'stair' } },
    { id: 'ledge', name: { fa: 'لبهٔ بالای تالار، زیر مخروط', en: 'Ledge over the chamber, inside the cone' }, kind: 'roof', floor: 'ring', built: true, h: 0.2, part: 'radkan-tower/dome-foot', poly: arc(16, 330, 4.0, 4.9, 36), goto: { pos: [+at(60, 4.5)[0].toFixed(2), STAIR.ledge + 1.6, +at(60, 4.5)[1].toFixed(2)], yaw: yawTo(at(60, 4.5), at(240, 4.5)), pitch: 0.3, level: 'ring' } },
    { id: 'path', name: { fa: 'راه شنی از خیابان', en: 'Gravel path from the road' }, kind: 'path', floor: 'g', built: true, poly: strip(PATH, 1.6, 2), goto: go(PATH[0], O, 0.15) },
    { id: 'crescent', name: { fa: 'سکوی هلالی', en: 'Crescent bench' }, kind: 'terrace', floor: 'g', built: true, h: 0.42, part: 'radkan-tower/crescent', poly: strip(CRESCENT, 1.25), goto: go([14, -46], O, 0.15) },
    { id: 'gate', name: { fa: 'دروازهٔ آهنی', en: 'Iron gate' }, kind: 'gate', floor: 'g', built: true, h: 2.2, part: 'radkan-tower/gate', poly: [[-17.2, -65.2], [-12.6, -65.7], [-12.7, -66.8], [-17.3, -66.4]], goto: go([-14, -56], [GATE[0] + 2, GATE[1]], 0.02) },
    ...SHEDS.map((s, i) => ({ id: 'shed-' + i, name: { fa: ['سالن بزرگ دامداری', 'سالن کوچک دامداری', 'انبار'][i], en: ['Long farm shed', 'Small farm shed', 'Store'][i] }, kind: 'building', floor: 'g', built: true, part: 'radkan-tower/farm', h: s.h, roof: 'gable', poly: box(s), goto: over(box(s)) })),
    ...HOUSES.map((s, i) => ({ id: 'house-' + i, name: { fa: ['خانهٔ دامداری', 'اتاقک باغ'][i], en: ['Farm house', 'Garden hut'][i] }, kind: 'building', floor: 'g', built: true, part: 'radkan-tower/farm', h: s.h, poly: box(s), goto: over(box(s)) })),
    ...PONDS.slice(0, 1).map((p, i) => ({ id: 'pond-' + i, name: { fa: 'استخر کشاورزی', en: 'Farm pond' }, kind: 'water', floor: 'g', built: true, part: 'radkan-tower/ponds', poly: p.map(r1), goto: over(p) })),
    ...FIELDS.map((f, i) => [f, i]).filter(([f]) => near(f.poly, 130)).map(([f, i]) => ({ id: 'field-' + i, name: { fa: KIND[f.k][0], en: KIND[f.k][1] }, kind: 'area', floor: 'g', built: true, part: 'radkan-tower/plain', nolabel: true, fill: COL[f.k], poly: f.poly.map(r1), goto: over(f.poly) })),
  ],
  paths: [
    { id: 'road', name: { fa: 'راه رادکان به قیاس‌آباد', en: 'Road from Radkan to Ghiasabad' }, kind: 'street', floor: 'g', width: 7, line: ROAD_LINE.filter((p) => Math.hypot(...p) < 420).map(r1) },
    { id: 'wall', name: { fa: 'دیوار آجری', en: 'Brick wall' }, kind: 'wall', floor: 'g', h: 1.9, width: 0.45, line: MUD_WALL },
    { id: 'fence', name: { fa: 'حصار توری', en: 'Chain-link fence' }, kind: 'wall', floor: 'g', h: 1.7, width: 0.1, line: FENCE },
    { id: 'fence-2', name: { fa: 'حصار توری کنار راه', en: 'Fence along the road' }, kind: 'wall', floor: 'g', h: 1.7, width: 0.1, line: FENCE2 },
  ],
  labels: VILLAGES.slice(0, 3).map((v) => { const c = v.poly.reduce((s, p) => [s[0] + p[0] / v.poly.length, s[1] + p[1] / v.poly.length], [0, 0]), k = 300 / Math.hypot(...c); return { name: { fa: 'به سوی ' + v.name.fa, en: 'To ' + v.name.en }, at: r1([c[0] * k, c[1] * k]), floor: 'g' }; }),
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Satellite view, traced by eye', 'Published plan of the tower (NOTES.md)'],
};
