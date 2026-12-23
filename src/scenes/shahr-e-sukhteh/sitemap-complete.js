// The site map of the city about 2500 BC: the excavated buildings room by room, the inferred quarters as blocks, streets and squares, lake, pond,
// river, fields' belt, cemetery. What is ours, not found, says so in its name; what is known but not built yet is grey. Same frame as sitemap.js.
import { WHOLE } from './whole/known.js';
import { WAYS } from './plan/city-ways.js';
import { NAMES, makeTown } from './whole/town.js';
import { spot } from './whole/spot.js';
import { then, LAKE, POND, RIVER } from './whole/land.js';
import { NEAR } from './relief.js';
import { FINDS_LATER } from './whole/later.js';
import { YARDS } from './whole/craft/index.js';
import { TEN } from './whole/cemetery/places.js';
const f1 = (v) => +v.toFixed(1), mid = (r) => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [f1(x / r.length), f1(z / r.length)]; };
const areas = [], add = (id, fa, en, kind, poly, o = {}) => areas.push({ id, name: { fa, en }, kind, poly, floor: 'g', built: true, h: 0.3, roof: 'none', ...o }), go = (x, z, yaw = 0, up = 0, inside = 0) => ({ pos: [f1(x), up ? f1(then(x, z, 20) + up) : null, f1(z)], yaw, pitch: up ? -0.4 : inside ? -0.24 : -0.05, ...(up ? { fly: true } : {}) });
const KIND = { court: ['حیاط', 'Court'], room: ['اتاق', 'Room'] };
// known buildings: outline, rooms, and a spot before the door
const STAND = { b1: [260, -457, 0.05], cq: [292.5, -196.5, 0.08] }, LATER = new Set(['b20', 'burnt', 'a26']), town = makeTown();
for (const [id, B] of Object.entries(WHOLE)) {
  const [fa, en] = NAMES[id], big = B.env.slice().sort((a, b) => b.length - a.length)[0], court = B.rooms.map((r, i) => [r, i]).filter(([r]) => r.open).sort((a, b) => b[0].a - a[0].a)[0]?.[0] || B.rooms.slice().sort((a, b) => b.a - a.a)[0], s = STAND[id];
  add(id, fa, en, 'building', big, { h: B.H, roof: 'flat', goto: s ? go(...s) : go(...spot(court)), ...(LATER.has(id) ? { fill: '#b9a48c' } : {}) });
  B.rooms.forEach((r, i) => { if (r.a > 3 && r.box[3] > 1.1) add(`${id}-r${i}`, `${KIND[r.open ? 'court' : 'room'][0]}، ${fa}`, `${KIND[r.open ? 'court' : 'room'][1]}, ${en}`, r.open ? 'court' : 'room', r.p, { nolabel: true, h: 0.3, goto: go(...spot(r), 0, r.open ? 0 : 1) }); });
}
// the inferred houses, block by block would be thousands of outlines: each is drawn small and nameless, a few can be entered from the map
const Q = [['شمال غربی، پیشه‌وران (خانه‌ها برآوردی)', "North-west, craftsmen (houses inferred)", -80, -770], ['شمال (برآوردی)', 'North (inferred)', 190, -720], ['پیرامون ساختمان ۱ (برآوردی)', 'Round Building 1 (inferred)', 330, -540], ['کرانهٔ دریاچه (برآوردی)', 'By the lake (inferred)', 160, -330], ['بلندی شرقی (برآوردی)', 'Eastern height (inferred)', 560, -330], ['شرق (برآوردی)', 'East (inferred)', 700, -60], ['جنوب (برآوردی)', 'South (inferred)', 440, 60]], houses = town.list.filter((t) => !t.known);
Q.forEach(([fa, en, x, z], i) => { const t = houses.filter((h) => h.W > 11 && h.D > 11).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0], B = t.B, w = (u, v) => [t.ox + u * t.c + v * t.s, t.oz - u * t.s + v * t.c], c = B.rooms[0].q, m = w((c[0] + c[2]) / 2 + 0.2, c[3] - 0.75); add(`house-${i}`, `خانه‌ای در ${fa}`, `A house, ${en}`, 'building', [w(0, 0), w(t.W, 0), w(t.W, t.D), w(0, t.D)].map((p) => p.map(f1)), { h: B.H, roof: 'flat', goto: go(...m) });
  const q = B.rooms.filter((o) => !o.open && (o.k === 'living' || o.k === 'kitchen')).sort((a, b) => b.a - a.a)[0]; if (q) { const s = spot(q); add(`house-${i}-room`, `اتاق نشیمن، خانه‌ای در ${fa}`, `Living room of a house, ${en}`, 'room', q.p.map((p) => w(...p).map(f1)), { nolabel: true, goto: go(...w(s[0], s[1]), s[2] + t.turn, 0, 1) }); } });
const step = 3; houses.forEach((t, i) => { if (i % step) return; const w = (u, v) => [t.ox + u * t.c + v * t.s, t.oz - u * t.s + v * t.c].map(f1); areas.push({ id: `h${i}`, name: { fa: 'خانه (برآوردی)', en: 'House (inferred)' }, kind: 'building', floor: 'g', built: true, nolabel: true, h: 2.8, roof: 'none', poly: [w(0, 0), w(t.W, 0), w(t.W, t.D), w(0, t.D)] }); });
add('lake', 'دریاچهٔ درون شهر (کرانه برآوردی)', 'The lake in the city (outline inferred)', 'water', LAKE.ring, { goto: go(66, -462, 1.3) }); add('pond', 'آبگیر گودی دوم (برآوردی)', 'Pond in the second hollow (inferred)', 'water', POND.ring, { goto: go(316, -90, 1.4) });
add('landing', 'کنار آب', 'Landing by the lake (inferred)', 'area', WAYS.squares[1], { goto: go(80, -456, 1.4) }); add('square', 'میدان پیش ساختمان ۱ (برآوردی)', 'Square before Building 1 (inferred)', 'area', WAYS.squares[0], { goto: go(261.9, -449.9, 0.13) });
add('cemetery', 'گورستان', 'Cemetery', 'area', [[-122, -172], [80, -178], [116, -60], [116, 130], [-60, 134], [-122, 60]], { goto: go(-1, -9, 0.6) });
// the crafts and the ten kinds of grave: what they are is known, the exact spots are ours
for (const [id, , x, z, t, fa, en, [u0, u1, v0, v1], st] of YARDS) { const c = Math.cos(t), s = Math.sin(t), w = (u, v) => [f1(x + u * c + v * s), f1(z - u * s + v * c)], p = w((u0 + u1) / 2, v1 + 1.6); add(`craft-${id}`, `${fa} (جای آن برآوردی)`, `${en} (spot inferred)`, 'area', [w(u0, v0), w(u1, v0), w(u1, v1), w(u0, v1)], { h: 0.3, goto: st ? go(...st) : go(...p, +(t).toFixed(2), 0) }); }
for (const g of TEN) add(`grave-${g.n}`, `گور گونهٔ ${'۰۱۲۳۴۵۶۷۸۹'[g.n] || '۱۰'}: ${g.fa}`, `Grave, kind ${g.n}: ${g.en}`, 'area', [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [f1(g.x + a * g.a), f1(g.z + b * g.b)]), { nolabel: true, goto: { pos: [f1(g.x + 0.2), null, f1(g.z + g.b + 1.45)], yaw: 0.1, pitch: -0.75 } });
add('burial', 'آماده کردن یک خاک‌سپاری', 'A burial being made ready', 'area', [[-18, -31.5], [-13, -31.5], [-13, -26], [-18, -26]], { nolabel: true, goto: { pos: [-12.6, null, -25.2], yaw: 0.65, pitch: -0.2 } });
for (const [id, fa, en, poly] of FINDS_LATER) add(id, fa, en, 'area', poly, { built: false });
export const sitemap = {
  meta: { id: 'shahr-e-sukhteh/sitemap-complete', name: { fa: 'نقشهٔ شهر سوخته، حدود ۲۵۰۰ پ.م', en: 'Map of Shahr-e Sukhteh, about 2500 BC' }, kind: 'sitemap', place: 'shahr-e-sukhteh', made: 'code', sources: ['src/scenes/shahr-e-sukhteh/PLAN.md'] },
  origin: { lat: 30.5953, lon: 61.3264, alt: 478 }, north: 0, floors: [{ id: 'g', name: { fa: 'زمین', en: 'Ground' }, z: 0 }], miniSpan: 120, relief: { box: [-560, NEAR.z0 + 60, 940, 420], fn: (x, z) => then(x, z, 20) }, areas,
  paths: [{ id: 'water-pipes', name: { fa: 'خط تنبوشه‌های آب، از بلندی شرقی (مسیر برآوردی)', en: 'Line of the water pipes from the eastern height (course inferred)' }, kind: 'water', floor: 'g', width: 1, line: [[620, -202.2], [560, -229.2], [510, -251.2], [462, -265.4], [404, -265.6], [372, -263.1], [341, -263.1]] }, ...WAYS.streets.map((s, i) => ({ id: `street-${i}`, name: i === 2 ? { fa: 'گذر محدودهٔ ۲۶', en: 'Lane of Area 26' } : { fa: 'گذر (برآوردی)', en: 'Street (inferred)' }, kind: 'path', floor: 'g', width: s.w, line: s.p })), { id: 'river', name: { fa: 'شاخهٔ رود (جای آن برآوردی)', en: 'River arm (place inferred)' }, kind: 'water', floor: 'g', width: RIVER.w * 2, line: RIVER.line.slice(4, 8) }],
  sources: ['Excavation reports 2 and 3, the 1997 Central Quarters report and the nomination file (places/shahr-e-sukhteh/SOURCES.md)'],
};
