// The map of the whole complex, drawn from the same plan the scene is built from (plan.js, outlines.js): courts, halls,
// buildings and basts, north up. What is a plain mass in the scene stands here as not built yet.
import { BUILDINGS, COURTS, DOMES, HALLS, KIOSKS, NORTH, ORIGIN, POOLS, TOMB, WAYS, ZARIH } from './plan.js';
import { OUTLINES, ROADS } from './outlines.js';
const R = ({ x0, x1, z0, z1 }) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], sq = (x, z, w, d = w) => R({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
const circ = (x, z, r) => Array.from({ length: 20 }, (_, i) => [x + Math.cos(i / 20 * Math.PI * 2) * r, z + Math.sin(i / 20 * Math.PI * 2) * r]);
// where a click lands: near one side of the area, looking across it
const across = (r, back = 5) => { const w = r.x1 - r.x0, d = r.z1 - r.z0, cx = (r.x0 + r.x1) / 2, cz = (r.z0 + r.z1) / 2; return w > d ? { pos: [r.x1 - Math.min(back, w * 0.25), null, cz], yaw: Math.PI / 2, pitch: 0.06 } : { pos: [cx, null, r.z1 - Math.min(back, d * 0.25)], yaw: 0, pitch: 0.06 }; };
const VIEWS = { enghelab: { pos: [-12.6, null, 50], yaw: -0.2, pitch: 0.2 }, goharshad: { pos: [4, null, -72], yaw: 0, pitch: 0.18 }, rawza: { pos: [-14, null, -26], yaw: 0, pitch: 0.05 }, azadi: { pos: [-140, null, -34], yaw: -1.45, pitch: 0.1 }, razavi: { pos: [-3, null, -240], yaw: 0, pitch: 0.1 } };
const areas = [
  ...COURTS.map((c) => ({ id: c.id, name: { fa: c.fa, en: c.en }, kind: 'court', floor: 'g', poly: R(c.rect), built: true, part: 'imam-reza-shrine/courtyard', goto: VIEWS[c.id] || across(c.rect, 14) })),
  ...COURTS.flatMap((c) => c.iwans.map((i, k) => { const r = c.rect, h = i.w / 2, p = { s: [i.at - h, i.at + h, r.z0 - i.d, r.z0], n: [i.at - h, i.at + h, r.z1, r.z1 + i.d], w: [r.x0 - i.d, r.x0, i.at - h, i.at + h], e: [r.x1, r.x1 + i.d, i.at - h, i.at + h] }[i.side]; const D = 14, g = { s: { pos: [i.at, null, r.z0 + D], yaw: 0 }, n: { pos: [i.at, null, r.z1 - D], yaw: Math.PI }, w: { pos: [r.x0 + D, null, i.at], yaw: Math.PI / 2 }, e: { pos: [r.x1 - D, null, i.at], yaw: -Math.PI / 2 } }[i.side]; return { id: `${c.id}-iwan-${k}`, name: { fa: 'ایوان ' + c.fa, en: 'Iwan, ' + c.en }, kind: 'gate', floor: 'g', nolabel: true, built: true, part: 'imam-reza-shrine/iwan-kit', poly: R({ x0: p[0], x1: p[1], z0: p[2], z1: p[3] }), goto: { ...g, pitch: 0.25 } }; })),
  ...HALLS.map((h) => ({ id: h.id, name: { fa: h.fa, en: h.en }, kind: 'hall', floor: 'g', poly: R(h.rect), built: true, part: 'imam-reza-shrine/hall', goto: VIEWS[h.id] || across({ x0: h.rect.x0 + 1, x1: h.rect.x1 - 1, z0: h.rect.z0 + 1, z1: h.rect.z1 - 1 }, 3) })),
  { id: 'gold-iwan', name: { fa: 'ایوان طلای نادری', en: 'Gold iwan' }, kind: 'gate', floor: 'g', built: true, part: 'imam-reza-shrine/iwan', poly: sq(0, -3.5, 15.6, 9), goto: { pos: [0, null, 14], yaw: 0, pitch: 0.3 } },
  { id: 'zarih', name: { fa: 'ضریح مطهر', en: 'Zarih' }, kind: 'tower', floor: 'g', built: true, part: 'imam-reza-shrine/zarih', poly: sq(TOMB.x, TOMB.z, ZARIH.w, ZARIH.d), goto: VIEWS.rawza },
  { id: 'saqqakhaneh', name: { fa: 'سقاخانهٔ طلا', en: 'Golden Saqqakhaneh' }, kind: 'tower', floor: 'g', built: true, part: 'imam-reza-shrine/saqqa', poly: circ(0.5, 32.5, 4), goto: { pos: [0.5, null, 46], yaw: 0, pitch: 0.05 } },
  ...KIOSKS.map((k) => ({ id: 'kiosk-' + k.id, name: { fa: 'سقاخانه', en: 'Water pavilion' }, kind: 'tower', floor: 'g', built: true, nolabel: true, poly: circ(k.x, k.z, k.r), goto: { pos: [k.x, null, k.z + 11], yaw: 0, pitch: 0.05 } })),
  ...POOLS.map((p) => ({ id: 'pool-' + p.id, name: { fa: p.kind === 'well' ? 'گودال‌باغ دارالحجه' : 'حوض', en: p.kind === 'well' ? 'Sunken court of Dar al-Hojjah' : 'Pool' }, kind: p.kind === 'well' ? 'terrace' : 'water', floor: 'g', built: true, nolabel: true, poly: p.kind === 'round' ? circ(p.x, p.z, p.w / 2) : sq(p.x, p.z, p.w, p.d), goto: { pos: [p.x, null, p.z + p.d / 2 + 4], yaw: 0, pitch: -0.15 } })),
  ...BUILDINGS.filter((b) => OUTLINES[b.way]).map((b) => ({ id: b.id, name: { fa: b.fa, en: b.en }, kind: 'building', floor: 'g', poly: OUTLINES[b.way], built: false })),
  ...WAYS.map((w) => ({ id: w.id, name: { fa: w.fa, en: w.en }, kind: 'street', floor: 'g', poly: R(w.rect), built: true, part: 'imam-reza-shrine/fabric', goto: across(w.rect, 12) })),
  { id: 'gold-dome', name: { fa: 'گنبد طلا', en: 'Gold dome' }, kind: 'roof', floor: 'roof', built: true, part: 'imam-reza-shrine/dome', poly: circ(TOMB.x, TOMB.z, 7), goto: { pos: [-14, 34, 14], yaw: 0, pitch: -0.15, fly: true } },
  ...DOMES.map((d) => ({ id: 'dome-' + d.id, name: { fa: d.id === 'goharshad' ? 'گنبد گوهرشاد' : 'گنبد', en: d.id === 'goharshad' ? 'Goharshad dome' : 'Dome' }, kind: 'roof', floor: 'roof', built: true, nolabel: d.id !== 'goharshad', part: 'imam-reza-shrine/roof-domes', poly: circ(d.x, d.z, d.r), goto: { pos: [d.x, d.top, d.z + 40], yaw: 0, pitch: -0.2, fly: true } })),
];
export const sitemap = {
  meta: { id: 'imam-reza-shrine/sitemap', name: { fa: 'نقشهٔ حرم امام رضا (ع)', en: 'Map of the Imam Reza shrine' }, kind: 'sitemap', place: 'imam-reza-shrine', made: 'code', sources: ['src/scenes/imam-reza-shrine/PLAN.md'] },
  origin: ORIGIN, north: NORTH, miniSpan: 180, floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, { id: 'roof', name: { fa: 'بام و گنبدها', en: 'Roofs and domes' }, z: 12 }],
  areas, paths: ROADS.map((l, i) => ({ id: 'road-' + i, name: { fa: 'خیابان', en: 'Street' }, kind: 'street', floor: 'g', line: l })),
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Satellite imagery (measured by eye, not shipped)'],
};
