// The site map of Naqsh-e Rostam: the whole place, at its true plan, floor by floor. The cliff's foot, the tombs, the
// reliefs, the tower and the ground from the scene's own fitted plan (path.js, site.js); the parking, the ticket
// building, roads, the enclosure's fence and the stretches of the old wall from OpenStreetMap (ODbL 1.0); rooms from the
// excavation report's plans. What is not built yet is on the map too. Format: src/lib/sitemap/README.md.
import { at } from './path.js';
import { TOMBS, PANELS, KABA } from './site.js';
import { PLAN, inTomb } from './tomb-interior.js';
import { placeCuts } from './rock.js';
import { PAVE } from './ground.js';
import { ALTARS } from './fire-altars.js';
import { ZB } from './tomb.js';

placeCuts();
const r2 = (p) => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100];
const strip = (s0, s1, n0, n1, ds = 4) => { const a = [], b = []; for (let s = s0; ; s = Math.min(s1, s + ds)) { const p = at(s, n0), q = at(s, n1); a.push(r2([p.x, p.z])); b.unshift(r2([q.x, q.z])); if (s >= s1) break; } return a.concat(b); };
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
// standing d metres out from the foot at s, facing the rock
const front = (s, d, pitch = 0.12) => { const p = at(s, d); return { pos: [p.x, null, p.z], yaw: p.r, pitch }; };
const inT = (id, x, z) => { const p = inTomb(id, x, 0, z); return r2([p[0], p[2]]); };
const box = (id, x0, z0, x1, z1) => [inT(id, x0, z0), inT(id, x1, z0), inT(id, x1, z1), inT(id, x0, z1)];
const zf = ZB - 1.1;

const tombs = TOMBS.flatMap((T) => {
  const R = PLAN[T.id], out = at(T.s, 40), zb = zf - R.ves[2];
  const stand = inTomb(T.id, T.id === 'darius1' ? -2 : 0.6, 0, zf - R.ves[2] / 2);
  return [
    { id: T.id, name: T.name, kind: 'building', floor: 'g', built: true, part: 'naqsh-e-rostam/tomb-facade', poly: strip(T.s - 9.4, T.s + 9.4, 2.5, -8, 5), goto: { pos: [out.x, null, out.z], yaw: out.r, pitch: 0.3 } },
    { id: T.id + '-porch', name: { fa: 'ایوان', en: 'Porch' }, kind: 'iwan', floor: T.id, built: true, part: 'naqsh-e-rostam/tomb-facade', poly: box(T.id, -7.9, 0.04, 7.9, ZB), goto: { pos: [...inTomb(T.id, 1.6, 0, -0.55)], yaw: T.rot + Math.PI, pitch: -0.05, level: T.id } },
    { id: T.id + '-vestibule', name: { fa: 'دهلیز', en: 'Vestibule' }, kind: 'hall', floor: T.id, built: true, part: 'naqsh-e-rostam/tomb-interior', poly: box(T.id, R.ves[0], zf, R.ves[1], zb), goto: { pos: stand, yaw: T.rot + (T.id === 'darius1' ? 0.9 : 0.35), pitch: 0, level: T.id } },
    ...R.vaults.map((v, i) => ({ id: `${T.id}-vault-${i + 1}`, name: { fa: `دخمهٔ ${['یکم', 'دوم', 'سوم'][i]}`, en: `Vault ${i + 1}` }, kind: 'room', floor: T.id, built: true, part: 'naqsh-e-rostam/tomb-interior', poly: box(T.id, v.c - v.w / 2, zb, v.c + v.w / 2, zb - v.d),
      goto: { pos: [...inTomb(T.id, v.c, 0, zb + 0.9)], yaw: T.rot, pitch: R.gable ? 0.05 : -0.2, level: T.id } })),
    { id: T.id + '-door', name: { fa: 'درگاه', en: 'Doorway' }, kind: 'gate', floor: T.id, built: true, nolabel: true, part: 'naqsh-e-rostam/tomb-interior', poly: box(T.id, -0.7, ZB, 0.7, zf), goto: { pos: [...inTomb(T.id, 0.5, 0, -0.55)], yaw: T.rot, pitch: 0, level: T.id } },
  ];
});
const k = KABA, hs = k.side / 2, py = -k.pit.depth;
const LL = 'latlon', ALT = at(ALTARS.s + 1.5, ALTARS.n + 5.2), ALTAR_POLY = strip(ALTARS.s - 3, ALTARS.s + 3, ALTARS.n + 1.5, ALTARS.n - 2, 6);
const WALL = [[-87.3, 80.1], [-65.4, 70.9], [-53.4, 76.2], [-45.3, 72.3], [-26.2, 79.7], [-12.2, 76.7], [6.8, 81.7], [11.4, 79.2], [34.9, 80.5], [67.0, 87.2], [71.4, 81.1], [97.3, 82.3], [100.0, 89.2], [108.0, 85.4], [134.0, 88.9], [139.6, 81.6], [137.2, 55.8], [148.8, 53.0]];   // the old wall's line from the report's air map (fig. 4)
export const sitemap = {
  meta: { id: 'naqsh-e-rostam/sitemap', name: { fa: 'نقشهٔ محوطه', en: 'Site map' }, kind: 'sitemap', place: 'naqsh-e-rostam', made: 'code', sources: ['NOTES.md#site-map'] },
  origin: { lat: 29.989018, lon: 52.874333, alt: 1625 }, north: 342, miniSpan: 150, startFloor: 'g',
  floors: [{ id: 'g', name: { fa: 'محوطه', en: 'Ground' }, z: 0 }, { id: 'kaba', name: { fa: 'کعبهٔ زرتشت', en: "Ka'ba" }, z: 12 },   // really at 3.0 m: set above the set view's camera, so the map opens on the ground
    ...TOMBS.map((T) => ({ id: T.id, name: { fa: T.name.fa.replace('آرامگاه ', ''), en: T.name.en.replace('Tomb of ', '') }, z: T.y + 6.8 }))],
  areas: [
    { id: 'hill', name: { fa: 'کوه حسین', en: 'Husain Kuh' }, kind: 'hill', floor: 'g', built: true, part: 'naqsh-e-rostam/cliff', poly: [...strip(-86, 196, 0, 0, 6).slice(0, 48), [262, 15], [262, -200], [-60, -200]], goto: { pos: [40, 110, 60], yaw: 0, pitch: -0.45, fly: true }, label: [60, -90] },
    { id: 'west-crag', name: { fa: 'صخرهٔ باختری', en: 'West crag' }, kind: 'hill', floor: 'g', built: true, part: 'naqsh-e-rostam/cliff', poly: [...strip(-222, -118, 0, 0, 6).slice(0, 19), [-108, -60], [-190, -60]], goto: front(-170, 34, 0.25) },
    { id: 'plaza', name: { fa: 'میدان پای صخره', en: 'Plaza' }, kind: 'court', floor: 'g', built: true, part: 'naqsh-e-rostam/ground', poly: [...strip(-86, 128, 3, 3, 6).slice(0, 37), [128, 62], [96, 88], [-10, 92], [-84, 84]], goto: { pos: [16, null, 66], yaw: 0, pitch: 0.2 }, label: [30, 52] },
    { id: 'cone', name: { fa: 'خاکریز علفی', en: 'Grassy cone' }, kind: 'park', floor: 'g', built: true, part: 'naqsh-e-rostam/ground', poly: [[-128, 6], [-112, 20], [-96, 24], [-80, 12], [-90, -4], [-104, -10]], goto: { pos: [-98, null, 14], yaw: -2.4, pitch: -0.05 } },
    { id: 'bank', name: { fa: 'پشتهٔ دیدگاه', en: 'Viewing bank' }, kind: 'park', floor: 'g', built: true, part: 'naqsh-e-rostam/ground', poly: [[-120, 118], [150, 118], [170, 205], [-140, 205]], goto: { pos: [18, null, 190], yaw: 0, pitch: 0.05 } },
    { id: 'pave', name: { fa: 'سکوی سایبان‌ها', en: 'Shade terrace' }, kind: 'terrace', floor: 'g', built: true, part: 'naqsh-e-rostam/fittings', poly: rect(PAVE.x0, PAVE.z0, PAVE.x1, PAVE.z1), goto: { pos: [12, null, 100], yaw: 0, pitch: 0.1 } },
    ...tombs,
    ...PANELS.map((p) => ({ id: 'relief-' + p.id, name: p.name, kind: 'wall', floor: 'g', built: true, part: 'naqsh-e-rostam/reliefs', poly: strip(p.s - p.w / 2, p.s + p.w / 2, 3.2, 0, 3), goto: front(p.s, 11, 0.08) })),
    { id: 'faint-panel', name: { fa: 'نگارهٔ محو بالای نبرد هرمز دوم', en: 'Faint relief above the joust of Hormizd II' }, kind: 'wall', floor: 'g', built: false, poly: strip(-7, 1, 5, 3.4, 4), nolabel: true },
    { id: 'pit', name: { fa: 'گودال کاوش', en: 'Excavated pit' }, kind: 'court', floor: 'g', built: true, part: 'naqsh-e-rostam/pit', poly: rect(k.x - 13, k.z - 12.5, k.x + 13, k.z + 12.5), goto: { pos: [k.x + 8, null, k.z + 8.5], yaw: 0.8, pitch: 0.25 }, label: [k.x + 8, k.z + 9] },
    { id: 'kaba', name: { fa: 'کعبهٔ زرتشت', en: "Ka'ba-ye Zartosht" }, kind: 'building', floor: 'g', built: true, part: 'naqsh-e-rostam/kaba', poly: rect(k.x - hs, k.z - hs, k.x + hs, k.z + hs), goto: { pos: [k.x + 17, null, k.z + 20], yaw: 0.7, pitch: 0.12 } },
    { id: 'kaba-stair', name: { fa: 'پلکان', en: 'Stair' }, kind: 'stair', floor: 'g', built: true, part: 'naqsh-e-rostam/kaba', poly: rect(k.x - 1.05, k.z - hs - 8.5, k.x + 1.05, k.z - hs), goto: { pos: [k.x, null, k.z - hs - 9.4], yaw: Math.PI, pitch: 0.3 } },
    { id: 'kaba-chamber', name: { fa: 'اتاق درون برج', en: 'Chamber' }, kind: 'room', floor: 'kaba', built: true, part: 'naqsh-e-rostam/kaba-chamber', poly: rect(k.x - 1.86, k.z - 1.87, k.x + 1.86, k.z + 1.87), goto: { pos: [k.x + 0.5, py + 6.02, k.z + 0.9], yaw: 0.2, pitch: 0.05, level: 'kaba' } },
    // not built yet
    { id: 'cistern', name: { fa: 'آب‌انبار سنگی', en: 'Rock-cut cistern' }, kind: 'water', floor: 'g', built: false, coords: LL, poly: [[29.98856, 52.8732122], [29.9885469, 52.8732151], [29.988554, 52.8732571], [29.9885671, 52.8732542]] },
    { id: 'fire-altars', name: { fa: 'دو آتشدان سنگی', en: 'The two fire altars' }, kind: 'building', floor: 'g', built: true, part: 'naqsh-e-rostam/fire-altars', poly: ALTAR_POLY, goto: { pos: [ALT.x, null, ALT.z], yaw: ALT.r + 0.35, pitch: 0.02 } },
    { id: 'elamite', name: { fa: 'نگارهٔ ایلامی', en: 'Elamite relief' }, kind: 'wall', floor: 'g', built: false, nolabel: true, poly: strip(-203, -196, 4.6, 3.4, 4) },
    { id: 'sasanian-wall', name: { fa: 'باروی ساسانی', en: 'Sasanian wall' }, kind: 'wall', floor: 'g', built: false, poly: WALL.concat(WALL.slice().reverse().map(([x, z]) => [x + 0.3, z + 2.4])) },
    { id: 'tickets', name: { fa: 'ساختمان بلیت', en: 'Ticket building' }, kind: 'building', floor: 'g', built: false, coords: LL, poly: [[29.9877982, 52.8752511], [29.9877246, 52.8752822], [29.9877738, 52.8754422], [29.9878474, 52.8754111]] },
    { id: 'parking', name: { fa: 'پارکینگ', en: 'Car park' }, kind: 'area', floor: 'g', built: false, coords: LL, poly: [[29.9867731, 52.8761724], [29.9876679, 52.8756793], [29.9872504, 52.8742182]] },
  ],
  paths: [
    { id: 'walk', name: { fa: 'راه پای صخره', en: 'Walk along the cliff' }, kind: 'path', floor: 'g', line: Array.from({ length: 34 }, (_, i) => { const p = at(-196 + i * 10, 17); return r2([p.x, p.z]); }) },
    { id: 'fence-east', name: { fa: 'حصار محوطه', en: 'Site fence' }, kind: 'wall', floor: 'g', coords: LL, line: [[29.9879826, 52.8753981], [29.988005, 52.875463], [29.9882137, 52.8760664], [29.9894151, 52.8766156]] },
    { id: 'fence-south', name: { fa: 'حصار محوطه', en: 'Site fence' }, kind: 'wall', floor: 'g', coords: LL, line: [[29.9884487, 52.8723397], [29.9882069, 52.8724279], [29.9879011, 52.8734728], [29.9874796, 52.874551], [29.9877479, 52.8755001]] },
    { id: 'road', name: { fa: 'جادهٔ نقش رستم', en: 'Naqsh-e Rostam road' }, kind: 'street', floor: 'g', coords: LL, line: [[29.9880433, 52.8721727], [29.9879052, 52.8723283], [29.9877638, 52.8725866], [29.9876446, 52.872925], [29.9873084, 52.8738794], [29.9872294, 52.8741181], [29.9866457, 52.8763203]] },
  ],
  labels: [],
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Persepolis III: The Royal Tombs and Other Monuments (OIP 70)'],
};
