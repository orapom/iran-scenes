// The site map of Si-o-se-pol (src/lib/sitemap/README.md): the bridge on its two floors, every span, pier, arch and stair, from
// the scene's own layout (kit.js); the banks as the scene has them; the squares, parks and buildings round it from OpenStreetMap.
// Fit to the earth: the middle and the bearing of the OSM bridge line (NOTES.md, "Site map"). Update the `built` flags every pass.
import { layout, bayList, deckKind, W, LENGTH, MID, BACK_D, PAVILION_SPAN, STAIR_PIER, WEIR } from './kit.js';
import { NEAR, FAR, RAMP, QUAYS } from './ground.js';
import { ROOM, OUT } from './pavilion.js';
import { STAIR } from './stairs.js';
import { OSM } from './sitemap-osm.js';
const T = -63 * Math.PI / 180, C = Math.cos(T), S = Math.sin(T), w = ([x, z]) => [+(24.3 + x * C + z * S).toFixed(2), +(-26.7 - x * S + z * C).toFixed(2)];
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(w), fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const disc = (x, z, r) => Array.from({ length: 16 }, (_, k) => w([x + Math.cos(k * Math.PI / 8) * r, z + Math.sin(k * Math.PI / 8) * r]));
// stand at (x, z) of the bridge's frame and look toward (dx, dz)
const go = (x, z, dx, dz, pitch = 0, y = null) => { const [a, b] = w([x, z]), [p, q] = [dx * C + dz * S, -dx * S + dz * C]; return { pos: [a, y, b], yaw: +Math.atan2(-p, -q).toFixed(3), pitch, ...(y == null ? {} : { fly: true }) }; };
const A = (id, f, en, kind, floor, part, poly, goto, more) => ({ id, name: { fa: f, en }, kind, floor, built: true, part: 'si-o-se-pol/' + part, poly, goto, ...more });
const { spans, piers, towers } = layout(), L = { spans, piers, end: -LENGTH, towers }, bays = bayList(L), E = -LENGTH, q = { nolabel: true };
const pa = piers[PAVILION_SPAN].c, pb = piers[PAVILION_SPAN - 1].c, sc = piers[STAIR_PIER].c, up = (d) => -d, dn = (d) => -W + d;

const areas = [
  A('river-up', 'زاینده‌رود، بالادست', 'Zayandeh river, upstream', 'water', '*', 'water', rect(FAR, NEAR, 0, 330), go(-150, 60, 0, -1, -0.12, 14)),
  A('river-down', 'زاینده‌رود، پایین‌دست', 'Zayandeh river, downstream', 'water', '*', 'weir', rect(FAR, NEAR, -W - WEIR, -340), go(-150, -75, 0, 1, -0.12, 14)),
  A('apron', 'کف سنگی و آبشار', 'Stone apron and weir', 'water', '*', 'weir', rect(FAR, NEAR, -W, -W - WEIR), go(-9, -W - 3, -1, -0.12, -0.12)),
  ...[['south', 'جنوبی', 'South', NEAR, 1], ['north', 'شمالی', 'North', FAR, -1]].flatMap(([id, f, en, x, d]) => [
    A('promenade-up-' + id, 'پیاده‌روی ' + f + '، بالادست', en + ' promenade, upstream', 'path', 'deck', 'ground', rect(x, x + d * 9, 0, 330), go(x + d * 4, 30, -d, -0.6)),
    A('promenade-down-' + id, 'پیاده‌روی ' + f + '، پایین‌دست', en + ' promenade, downstream', 'path', 'deck', 'ground', rect(x, x + d * 9, -W, -340), go(x + d * 4, -45, -d, 0.6)),
    A('approach-' + id, 'سراشیبی ' + f, en + ' approach', 'street', 'deck', 'ground', rect(d > 0 ? 0 : E, x + d * (RAMP + 2), 0, -W), go(x + d * 20, MID, -d, 0)),
    A('landing-' + id, 'پلهٔ سنگی کنار آبشار، ' + f, en + ' landing by the weir', 'terrace', 'deck', 'arcade', d > 0 ? rect(-17, 2, -W, -W - WEIR) : rect(E - 2, E + 15, -W, -W - WEIR), go(d > 0 ? -5 : E + 5, -W - 4, -d, 0.35, 0.05))]),
  ...QUAYS.map(([x0, x1, z0, z1], i) => A('quay-' + (i + 1), 'اسکلهٔ ' + ['جنوبی، پایین‌دست', 'جنوبی، بالادست', 'شمالی، پایین‌دست', 'شمالی، بالادست'][i], ['South quay, downstream', 'South quay, upstream', 'North quay, downstream', 'North quay, upstream'][i], 'terrace', 'deck', 'ground', rect(x0, x1, z0, z1), go((x0 + x1) / 2, (z0 + z1) / 2, i < 2 ? -1 : 1, i % 2 ? -0.35 : 0.35), q)),
  // ---- the deck
  A('deck', 'گذر پل', 'The deck', 'street', 'deck', 'ground', rect(E, 0, -BACK_D, -W + BACK_D), go(-20, MID, -1, 0)),
];
for (const [side, z0, z1, f, en, s] of [['west', 0, -BACK_D, 'باختری', 'west', 1], ['east', -W, -W + BACK_D, 'خاوری', 'east', -1]]) bays.forEach((b, i) => {
  const k = deckKind(L, bays, i, s > 0); if (k === 'room' || (s > 0 && b.c > pa && b.c < pb)) return;
  const kind = { blind: ['غرفهٔ بستهٔ', 'Blind bay'], open: ['غرفهٔ باز', 'Open bay'], door: ['درگاه', 'Doorway bay'], stair: ['سرِ پلکان', 'Head of the stair'], niche: ['غرفهٔ', 'Bay'] }[k];
  areas.push(A(`bay-${side}-${i + 1}`, `${kind[0]} ${f} ${fa(i + 1)}`, `${kind[1]} ${i + 1}, ${en} gallery`, 'iwan', 'deck', 'gallery', rect(b.c - b.w / 2 - 0.25, b.c + b.w / 2 + 0.25, z0, z1), go(b.c, s > 0 ? up(1.36) : dn(1.36), k === 'blind' ? -1 : 0, k === 'blind' ? 0 : s), q));
});
towers.forEach((x, i) => [[0.51, 'باختری', 'west'], [-W - 0.51, 'خاوری', 'east']].forEach(([z, f, en], j) => areas.push(A(`tower-${i + 1}-${en}`, `برج ${f} ${fa(i + 1)}`, `Tower ${i + 1}, ${en}`, 'tower', '*', 'towers', disc(x, z, 1.4), go(x, z + (j ? -16 : 16), 0, j ? 1 : -1, 0.05, 5), q))));
areas.push(
  A('pavilion', 'شاه‌نشین میان پل', 'The pavilion at mid-bridge', 'iwan', 'deck', 'pavilion', rect(pa + ROOM, pb - ROOM, 0.7, -BACK_D), go((pa + pb) / 2, -1.6, 0, 1)),
  { ...A('pavilion-room-n', 'اتاق شمالی شاه‌نشین', 'North room of the pavilion', 'room', 'deck', 'pavilion', rect(pa - ROOM, pa + ROOM, OUT, -BACK_D), undefined, q), built: false },
  { ...A('pavilion-room-s', 'اتاق جنوبی شاه‌نشین', 'South room of the pavilion', 'room', 'deck', 'pavilion', rect(pb - ROOM, pb + ROOM, OUT, -BACK_D), undefined, q), built: false });
// ---- under the deck
spans.forEach((s, i) => areas.push(A(`span-${i + 1}`, `دهانهٔ ${fa(i + 1)}`, `Span ${i + 1}`, 'water', 'low', 'arcade', rect(s.xa, s.xb, 0, -W), { ...go(i ? s.xb + 0.25 : s.xa + 0.3, MID + (i ? 0 : -3), -1, i ? 0 : 0.3), level: 'low' })));
piers.forEach((p, i) => areas.push(A(`passage-${i + 1}`, `راهروی پایهٔ ${fa(i + 1)}`, `Passage through pier ${i + 1}`, 'hall', 'low', 'corridor', rect(p.xa, p.xb, MID - 1.62, MID + 1.62), { ...go(p.c, MID, -1, 0), level: 'low' }, q)));
for (const [id, f, en, a, b] of [['west', 'باختری', 'West', 0, STAIR.z1], ['east', 'خاوری', 'East', -W, MID - 1.62]]) areas.push(A('stair-' + id, 'پلکان ' + f, en + ' stair', 'stair', ['low', 'deck'], 'stairs', rect(sc - 0.55, sc + 0.55, a, b), { ...go(sc, id === 'west' ? -4.4 : -W + 4.4, 0, id === 'west' ? 1 : -1, 0.3), level: 'low' }));
for (const [id, f, en, kind, poly] of OSM) areas.push({ id, name: { fa: f, en }, kind, floor: 'deck', built: false, poly, coords: 'latlon', ...(/^(باغچه|آب‌نما|سبزه)/.test(f) ? q : {}) });

export const sitemap = {
  meta: { id: 'si-o-se-pol/sitemap', name: { fa: 'نقشهٔ سی‌وسه‌پل', en: 'Site map of Si-o-se-pol' }, kind: 'sitemap', place: 'si-o-se-pol', made: 'code', sources: ['NOTES.md#site-map'] },
  origin: { lat: 32.643181, lon: 51.666889, alt: 1569 }, north: 33.53,
  floors: [{ id: 'low', name: { fa: 'راهروی زیر پل', en: 'Under the deck' }, z: 0.14 }, { id: 'deck', name: { fa: 'گذر و غرفه‌ها', en: 'Deck and galleries' }, z: 4.4 }],
  startFloor: 'deck', miniSpan: 150, areas,
  paths: [{ id: 'stones', name: { fa: 'سنگ‌های گام', en: 'Stepping stones' }, kind: 'path', floor: 'low', line: [[spans[1].xb, MID], [spans.at(-2).xa, MID]].map(w) }],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Published plan and survey elevation of the bridge (places/si-o-se-pol/SOURCES.md)'],
};
