// The site map of the Masjid al-Haram (drawn by src/lib/sitemap/): the whole mosque, floor by floor, its gates, plazas and
// the buildings and streets round it. The outlines are the surveyed ones the scene itself is built from (halls/, gates/,
// masa/, plan.js), so map and scene cannot drift apart; here they are turned from the site's frame into scene metres.
import { ROT, KAABA, HIJR, MAQAM } from './plan.js';
import { polygon } from './path.js';
import { MAIN, NORTH, STAIRS_S, STAIRS_N, STAIRS_NORTH, STAIRS_UP, NORTH_UP, FAHD_DOMES, NORTH_DOMES } from './halls/outlines.js';
import { PLAZA_WEST, PLAZA_NORTH, PLAZA_EAST, OFFICES, BUILDINGS, CRESCENT, ABLUTION, WC, BRIDGES } from './gates/survey.js';
import { GATES_OLD, GATE_NEW } from './gates/index.js';
import { LOW, HIGH } from './minarets.js';
import { RING as MASA, toSite, SAFA, MARWA, GREEN, HALLS as WAYS, LIFTS } from './masa/survey.js';

const C = Math.cos(ROT), S = Math.sin(ROT);
const W = ([x, z]) => [+(x * C + z * S).toFixed(1), +(-x * S + z * C).toFixed(1)];   // site frame -> scene metres
const poly = (P) => P.map(W), site = (P) => P.map(([s, t]) => W(toSite(s, t)));
const rect = (x0, z0, x1, z1) => poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
const disc = ([x, z], r, n = 12) => poly(Array.from({ length: n }, (_, i) => [x + r * Math.cos(i / n * 6.2832), z + r * Math.sin(i / n * 6.2832)]));
// stand at `at`, look to `to` (site frame); y: null on foot, else flying at that height; fl: the floor
const go = (at, to, y = null, pitch = 0.08) => { const a = W(at), b = W(to); return { pos: [a[0], y, a[1]], yaw: +Math.atan2(a[0] - b[0], a[1] - b[1]).toFixed(3), pitch, ...(y > 30 ? { fly: true } : {}) }; };
const goS = (at, to, ...r) => go(toSite(...at), toSite(...to), ...r);
const F1 = 13.2 + 1.6, FR = 23.4 + 1.6;
const mid = (P) => [P.reduce((a, p) => a + p[0], 0) / P.length, P.reduce((a, p) => a + p[1], 0) / P.length];
// from the air, on the mosque's side of a building outside the walls
const see = (P, back = 70, y = 45) => { const m = mid(P), l = Math.hypot(...m); return go([m[0] * (1 - back / l), m[1] * (1 - back / l)], m, y, -0.12); };
const G = (P, n, fa, en) => ({ P, n, fa, en });
const gate = ([x, z, dx, dz], w, d) => { const px = -dz, pz = dx; return poly([[x + px * w - dx * d, z + pz * w - dz * d], [x + px * w + dx * 4, z + pz * w + dz * 4], [x - px * w + dx * 4, z - pz * w + dz * 4], [x - px * w - dx * d, z - pz * w - dz * d]]); };
const atGate = ([x, z, dx, dz], far = 34) => go([x + dx * far, z + dz * far], [x, z], null, 0.2);
const gates = [G(GATES_OLD[0], 'king-fahd', 'باب ملک فهد', 'King Fahd Gate'), G(GATES_OLD[1], 'king-abdulaziz', 'باب ملک عبدالعزیز', 'King Abdulaziz Gate'), G(GATES_OLD[2], 'umrah', 'باب عمره', 'Umrah Gate'), G(GATES_OLD[3], 'fath', 'باب فتح', 'al-Fath Gate')];
const cap = (id, o) => ({ id, kind: 'building', floor: 'g', built: true, ...o });
const NAMES = { 457669754: ['برج صفا (ابراج‌البیت)', 'Safa Tower (Abraj al-Bait)'], 457669755: ['برج مروه (ابراج‌البیت)', 'Marwah Tower (Abraj al-Bait)'], 457669758: ['برج زمزم (ابراج‌البیت)', 'Zamzam Tower (Abraj al-Bait)'], 457669759: ['برج هاجر (ابراج‌البیت)', 'Hajar Tower (Abraj al-Bait)'], 142133166: ['قصر صفا', 'Safa Palace'] };
const STREETS = [["First Ring Road",[[-76,437],[-94,436],[-112,439],[-125,442],[-157,456]]],["King Abdul Aziz Road",[[-31,284],[94,337]]],["Ajyad Street",[[-115,262],[-137,374]]],["Ajyad Street",[[-172,601],[-162,566],[-160,553],[-154,513],[-134,415],[-127,385],[-101,274],[-100,267]]],["King Abdul Aziz Road",[[97,328],[-26,274]]],["King Abdul Aziz Road",[[94,337],[123,350],[203,388]]],["Ajyad Street",[[-137,374],[-142,389],[-143,398],[-153,458],[-158,483]]],["Ajyad Street",[[-118,256],[-122,260],[-125,264],[-147,373],[-142,389]]],["Ajyad Street",[[-100,267],[-102,261],[-106,258],[-114,256],[-118,256]]]];
const STREET_FA = { 'First Ring Road': 'کمربندی اول', 'King Abdul Aziz Road': 'خیابان ملک عبدالعزیز', 'Ajyad Street': 'خیابان اجیاد' };
const box = (s) => rect(s.x0, s.z0, s.x1, s.z1);
const lift = (L, i, k, fl) => ({ id: `masa-lift-${i}${k}`, name: { fa: 'پله‌برقی مسعی', en: "Mas'a escalators" }, kind: 'stair', floor: fl, nolabel: true, built: true, poly: site([[L[k][0], L[k][2]], [L[k][1], L[k][2]], [L[k][1], L[k][3]], [L[k][0], L[k][3]]]), goto: goS([L[k][0] + Math.sign(L[k][0] - L[k][1]) * 3, (L[k][2] + L[k][3]) / 2], [L[k][1], (L[k][2] + L[k][3]) / 2], k === 'a' ? null : F1) });

export const sitemap = {
  meta: { id: 'masjid-al-haram/sitemap', name: { fa: 'نقشهٔ مسجدالحرام', en: 'Site map of the Masjid al-Haram' }, kind: 'sitemap', place: 'masjid-al-haram', made: 'code', sources: ['places/masjid-al-haram/SOURCES.md#plan-data', 'places/masjid-al-haram/notes/'] },
  origin: { lat: 21.422517, lon: 39.826182, alt: 277 },
  north: 0,
  floors: [
    { id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 },
    { id: 'm', name: { fa: 'ایوان پایینی', en: 'Lower balcony' }, z: 6.5 },
    { id: '1', name: { fa: 'طبقهٔ اول', en: 'First floor' }, z: 13.2 },
    { id: 'roof', name: { fa: 'بام', en: 'Roof' }, z: 23.4 },
  ],
  startFloor: 'g', miniSpan: 260,
  areas: [
    // plazas
    { id: 'plaza-west', name: { fa: 'میدان غربی', en: 'West plaza' }, kind: 'area', floor: 'g', built: true, poly: poly(PLAZA_WEST), goto: go([-300, 20], [-257, -5], null, 0.2), label: W([-290, 60]) },
    { id: 'plaza-east', name: { fa: 'میدان شرقی', en: 'East plaza' }, kind: 'area', floor: 'g', built: true, poly: poly(PLAZA_EAST), goto: go([292, -40], [200, -50], null, 0.15), label: W([285, -20]) },
    ...PLAZA_NORTH.map((P, i) => ({ id: `plaza-north-${i + 1}`, name: { fa: 'میدان شمالی', en: 'North plaza' }, kind: 'area', floor: 'g', built: true, poly: poly(P), nolabel: i > 0, goto: go([2, -425], [2, -370], null, 0.25) })),
    // the mosque
    { id: 'halls-old', name: { fa: 'تالارهای مسجد و توسعهٔ ملک فهد', en: 'The older halls and the King Fahd expansion' }, kind: 'hall', floor: 'g', built: true, poly: poly(MAIN), goto: go([-200, -4], [-150, -4]), label: W([-172, 4]) },
    { id: 'halls-old-1', name: { fa: 'تالارهای طبقهٔ اول', en: 'First-floor halls' }, kind: 'hall', floor: '1', built: true, poly: poly(MAIN), goto: go([-120, 0], [-60, 0], F1, 0), label: W([-172, 4]) },
    { id: 'roof-old', name: { fa: 'بام مسجد', en: 'The roof terrace' }, kind: 'roof', floor: 'roof', built: true, poly: poly(MAIN), goto: go([-95, 0], [0, 0], FR, -0.1), label: W([-172, 4]) },
    { id: 'halls-north', name: { fa: 'توسعهٔ سوم (شمالی)', en: 'Third (north) expansion' }, kind: 'hall', floor: 'g', built: true, poly: poly(NORTH), goto: go([0, -330], [2, -280], null, 0.15) },
    { id: 'halls-north-1', name: { fa: 'توسعهٔ سوم، طبقهٔ اول', en: 'Third expansion, first floor' }, kind: 'hall', floor: '1', built: true, poly: poly(NORTH), goto: go([20, -340], [2, -280], F1, 0.05) },
    { id: 'roof-north', name: { fa: 'بام توسعهٔ سوم', en: 'Roof of the third expansion' }, kind: 'roof', floor: 'roof', built: true, poly: poly(NORTH), goto: go([0, -215], [0, 0], FR, 0) },
    { id: 'halls-north-up', name: { fa: 'بخش بالایی توسعهٔ سوم', en: 'Third expansion, upper hall' }, kind: 'hall', floor: 'roof', built: true, poly: poly(NORTH_UP), goto: go([20, -340], [2, -300], FR, 0.05), label: W([0, -350]) },
    { id: 'expansion-ring', name: { fa: 'توسعهٔ مطاف', en: 'The mataf expansion' }, kind: 'hall', floor: 'g', built: true, nolabel: true, poly: poly(polygon(45)), goto: go([-90, 0], [0, 0]) },
    { id: 'expansion-ring-1', name: { fa: 'توسعهٔ مطاف، طبقهٔ اول', en: 'The mataf expansion, first floor' }, kind: 'hall', floor: '1', built: true, nolabel: true, poly: poly(polygon(45)), goto: go([-86, 0], [0, 0], F1, -0.1) },
    { id: 'balcony', name: { fa: 'ایوان پایینی توسعهٔ مطاف', en: 'Lower balcony of the mataf expansion' }, kind: 'hall', floor: 'm', built: true, poly: poly(polygon(15.8)), goto: go([-83.8, 5], [0, 0], 6.5 + 1.6, -0.1), label: W([-84, 5]) },
    { id: 'ottoman-arcade', name: { fa: 'رواق عثمانی', en: 'The Ottoman arcade' }, kind: 'iwan', floor: 'g', built: true, part: 'masjid-al-haram/ottoman', poly: poly(polygon(9.6)), goto: go([-74, 6], [0, 0]), label: W([0, 76]) },
    { id: 'mataf', name: { fa: 'مطاف', en: 'The mataf' }, kind: 'court', floor: '*', built: true, poly: poly(polygon(0)), goto: go([48, 14], [0, 0], null, 0.1), label: W([-35, 20]) },
    { id: 'hijr', name: { fa: 'حجر اسماعیل', en: 'Hijr Ismail' }, kind: 'wall', floor: 'g', built: true, poly: poly([[-6.4, -8.6], ...Array.from({ length: 11 }, (_, i) => { const a = Math.PI + Math.PI * i / 10; return [6.4 * Math.cos(a), -8.6 + (HIJR.reach + HIJR.t - 2.3) * Math.sin(a)]; }), [6.4, -8.6]]), goto: go([0, -26], [0, 0], null, 0.15) },
    cap('kaaba', { name: { fa: 'کعبه', en: 'The Kaaba' }, floor: '*', part: 'masjid-al-haram/kaaba', fill: '#1b1a18', poly: rect(-KAABA.dx / 2, -KAABA.dz / 2, KAABA.dx / 2, KAABA.dz / 2), goto: go([17, 5], [0, 2], null, 0.25) }),
    cap('maqam', { name: { fa: 'مقام ابراهیم', en: 'Maqam Ibrahim' }, kind: 'tower', fill: '#c9a24a', poly: disc([MAQAM.x, MAQAM.z], 1.4, 8), goto: go([MAQAM.x + 6, MAQAM.z + 2], [MAQAM.x, MAQAM.z]) }),
    // the Mas'a, on its three floors
    ...[['g', 'مسعی', "The Mas'a", null], ['1', 'مسعی، طبقهٔ اول', "The Mas'a, first floor", F1], ['roof', 'مسعی، طبقهٔ بام', "The Mas'a, top floor", FR]].map(([f, fa, en, y]) => ({ id: `masa-${f}`, name: { fa, en }, kind: 'hall', floor: f, built: true, poly: site(MASA), goto: goS([20, WAYS[0][0] + 6], [120, WAYS[0][0] + 6], y, 0.03) })),
    { id: 'masa-green', name: { fa: 'محدودهٔ هروله', en: 'The green stretch' }, kind: 'path', floor: 'g', built: true, fill: '#7fae86', poly: site([[GREEN[0], 1.8], [GREEN[1], 1.8], [GREEN[1], 42.9], [GREEN[0], 42.9]]), goto: goS([GREEN[0] - 4, 10], [GREEN[1], 10], null, 0.05) },
    { id: 'safa', name: { fa: 'کوه صفا', en: 'Safa' }, kind: 'hill', floor: 'g', built: true, poly: disc(toSite(SAFA.rock.s, SAFA.rock.t), 9), goto: goS([-6, 20], [SAFA.rock.s, SAFA.rock.t], null, 0.12) },
    { id: 'marwa', name: { fa: 'کوه مروه', en: 'Marwa' }, kind: 'hill', floor: 'g', built: true, poly: disc(toSite(MARWA.rock.s, MARWA.rock.t), 9), goto: goS([335, 22], [MARWA.rock.s, MARWA.rock.t], null, 0.12) },
    ...LIFTS.flatMap((L, i) => [lift(L, i, 'a', ['g', '1']), lift(L, i, 'b', ['1', 'roof'])]),
    // stairs of the halls
    { id: 'stairs-fahd-s', name: { fa: 'پله‌برقی جنوبی ملک فهد', en: 'King Fahd escalators, south' }, kind: 'stair', floor: ['g', '1'], built: true, nolabel: true, poly: box(STAIRS_S), goto: go([STAIRS_S.up, STAIRS_S.foot - 5], [STAIRS_S.up, STAIRS_S.turn]) },
    { id: 'stairs-fahd-n', name: { fa: 'پله‌برقی شمالی ملک فهد', en: 'King Fahd escalators, north' }, kind: 'stair', floor: ['1', 'roof'], built: true, nolabel: true, poly: box(STAIRS_N), goto: go([STAIRS_N.up, STAIRS_N.foot + 5], [STAIRS_N.up, STAIRS_N.turn], F1) },
    ...STAIRS_NORTH.map(([x0, z0, x1, z1], i) => { const l = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / l * 3, nz = (x1 - x0) / l * 3, ux = (x1 - x0) / l * 5, uz = (z1 - z0) / l * 5;
      return { id: `stairs-north-${i + 1}`, name: { fa: 'پله‌برقی توسعهٔ سوم', en: 'Third expansion escalators' }, kind: 'stair', floor: ['g', '1'], built: true, nolabel: true, poly: poly([[x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]]), goto: go([x0 - ux, z0 - uz], [x1, z1]) }; }),
    ...STAIRS_UP.map(([x0, z0, x1, z1], i) => { const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l, nx = -uz * 2, nz = ux * 2;
      return { id: `stairs-north-up-${i + 1}`, name: { fa: 'پله‌برقی بخش بالایی', en: 'Escalators to the upper hall' }, kind: 'stair', floor: ['1', 'roof'], built: true, nolabel: true, poly: poly([[x0 + nx, z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [x0 - nx, z0 - nz]]), goto: go([x0 - ux * 3, z0 - uz * 3], [x1, z1], F1) }; }),
    // domes and minarets
    ...[...FAHD_DOMES.map(([x, z]) => [x, z, 7]), ...NORTH_DOMES].map(([x, z, r], i) => ({ id: `dome-${i + 1}`, name: { fa: 'گنبد', en: 'Dome' }, kind: 'tower', floor: 'roof', built: true, nolabel: true, poly: disc([x, z], r, 16), goto: go([x + r + 14, z + 6], [x, z], FR, 0.15) })),
    ...[...LOW, ...HIGH].map((m, i) => { const [x, z] = m, far = Math.hypot(x, z) || 1, k = (far + 45) / far; return { id: `minaret-${i + 1}`, name: { fa: 'مناره', en: 'Minaret' }, kind: 'tower', floor: '*', built: true, nolabel: true, poly: disc([x, z], 4.5, 8), goto: go([x * k, z * k], [x, z], 60, 0) }; }),
    // gates
    ...gates.map(({ P, n, fa, en }) => ({ id: `gate-${n}`, name: { fa, en }, kind: 'gate', floor: 'g', built: true, part: 'masjid-al-haram/gate-block', poly: gate(P, 13, 13), goto: n === 'fath' ? go([P[0] + P[2] * 12, P[1] + P[3] * 12], [P[0], P[1]], null, 0.25) : atGate(P) })),
    { id: 'gate-king-abdullah', name: { fa: 'باب ملک عبدالله', en: 'King Abdullah Gate' }, kind: 'gate', floor: 'g', built: true, poly: gate(GATE_NEW[0], 18, 4), goto: atGate(GATE_NEW[0], 50) },
    // outside
    ...BRIDGES.map((P, i) => ({ id: `bridge-${i + 1}`, name: { fa: 'پل بام', en: 'Bridge to the upper floors' }, kind: 'path', floor: '1', built: true, nolabel: true, poly: poly(P), goto: see(P, 40, 34) })),
    ...ABLUTION.map((p, i) => ({ id: `ablution-${i + 1}`, name: { fa: 'وضوخانه', en: 'Ablution ring' }, kind: 'water', floor: 'g', built: true, nolabel: true, poly: disc(p, 10, 8), goto: go([p[0] + 16, p[1]], p) })),
    ...WC.map((P, i) => cap(`wc-${i + 1}`, { name: { fa: 'سرویس بهداشتی', en: 'Washrooms' }, nolabel: true, built: true, poly: poly(P), goto: see(P, 30, 14) })),
    cap('crescent', { name: { fa: 'ساختمان هلالی شمال', en: 'The crescent building' }, built: true, poly: poly(CRESCENT), goto: see(CRESCENT, 90) }),
    ...OFFICES.map((P, i) => cap(`office-${i + 1}`, { name: { fa: 'دفتر ویلچر', en: 'Wheelchair office' }, nolabel: true, built: true, poly: poly(P), goto: see(P, 30, 14) })),
    ...BUILDINGS.map(([id, , , P]) => cap(`building-${id}`, { name: NAMES[id] ? { fa: NAMES[id][0], en: NAMES[id][1] } : { fa: 'ساختمان', en: 'Building' }, nolabel: !NAMES[id] || id === 457669755 || id === 457669759, built: true, poly: poly(P), goto: see(P, 150, 60) })),
  ],
  paths: STREETS.map(([n, P], i) => ({ id: `street-${i + 1}`, name: { fa: STREET_FA[n], en: n }, kind: 'street', floor: 'g', line: poly(P) })),
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'places/masjid-al-haram/notes/ (halls, gates, masa)'],
};
