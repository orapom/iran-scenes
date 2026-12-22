// The site map of the Kaluts (src/lib/sitemap/README.md): the whole traced ground, 2.8 x 4.3 km, at its true plan: every
// castle from plan-data.js with its height, the larger salt crusts, the corridor of the opening view, the road, and the
// ruined caravanserai wall by wall with its vaulted room. Scene metres; -z looks along bearing 157.
import { castles, salt, BOX } from './plan-data.js';
import { unpackPolys } from './plan.js';
import { road } from './road-line.js';
import { relief } from './relief.js';
import { PARKED } from './car.js';
import { A, B, C, D, AB, BC, CD, DA, GATE, VAULT as V, TOWER, WALL_H, LEVEL, MID } from './caravanserai/plan.js';

const r1 = (v) => Math.round(v * 10) / 10, fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const area = (p) => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0) / 2);
const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const near = (p, x, z) => Math.min(...p.map((q) => Math.hypot(q[0] - x, q[1] - z)));
const mid = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const facing = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));   // the yaw that looks from one point at another

const K = castles.map(([f, h]) => { const p = []; for (let i = 0; i < f.length; i += 2) p.push([f[i], f[i + 1]]); return { p, h, c: mid(p) }; });
// where a click on a castle puts you: on foot, about two heights from its wall, clear of every other castle
function stand(k) {
  const want = 8 + k.h * 1.9; let best = null;
  for (let a = 0; a < 24; a++) for (const add of [0, 10, 22]) {
    const t = (a / 24) * Math.PI * 2, s = [Math.sin(t), Math.cos(t)], e = Math.max(...k.p.map((q) => (q[0] - k.c[0]) * s[0] + (q[1] - k.c[1]) * s[1]));
    const x = Math.min(BOX[2] - 70, Math.max(BOX[0] + 70, k.c[0] + s[0] * (e + want + add))), z = Math.min(BOX[3] - 70, Math.max(BOX[1] + 70, k.c[1] + s[1] * (e + want + add))); if (inside(k.p, x, z)) continue;
    const room = Math.min(...K.map((o) => (o === k ? 99 : inside(o.p, x, z) ? -50 : near(o.p, x, z) - o.h)));
    const score = Math.min(room, 25) - add * 0.5 + s[1] * 6; if (!best || score > best[0]) best = [score, x, z];   // rather from up the wind, where the heads face
  }
  const [, x, z] = best; return { pos: [r1(x), null, r1(z)], yaw: +facing(x, z, ...k.c).toFixed(3), pitch: 0.12 };
}
const kaluts = K.map((k, i) => ({
  id: `kalut-${i + 1}`, name: { fa: `کلوت ${fa(i + 1)} · ${fa(Math.round(k.h))} متر`, en: `Kalut ${i + 1} · ${Math.round(k.h)} m` }, kind: 'tower', floor: 'g', built: true, part: 'lut-kaluts/castle',
  poly: k.p, h: k.h, roof: 'flat', fill: '#b98552', nolabel: k.h < 19, goto: stand(k),
}));
const crusts = unpackPolys(salt).map((p) => [area(p), p]).sort((a, b) => b[0] - a[0]).slice(0, 12).map(([, p], i) => {
  const q = p.filter((_, j) => j % Math.ceil(p.length / 60) === 0), c = p[0];
  return { id: `salt-${i + 1}`, name: { fa: `پوستهٔ نمک ${fa(i + 1)}`, en: `Salt crust ${i + 1}` }, kind: 'area', floor: 'g', built: true, part: 'lut-kaluts/material', poly: q, fill: '#f3efe6', nolabel: true, goto: { pos: [c[0], null, c[1]], yaw: +facing(...c, ...mid(p)).toFixed(3), pitch: -0.2 } };
});
const ring = ([x, z], r) => Array.from({ length: 16 }, (_, i) => [x + Math.cos((i / 16) * Math.PI * 2) * r, z + Math.sin((i / 16) * Math.PI * 2) * r]);
const slab = (s, u0, u1, o0, o1) => [s.at(u0, o0), s.at(u1, o0), s.at(u1, o1), s.at(u0, o1)];
const vaultAt = (u, o) => BC.at(V.u + u, o), out = Math.atan2(-BC.n[0], -BC.n[1]), o0 = V.depth + V.back;
const foot = ([x, z]) => [r1(x), null, r1(z)];
const court = { pos: [MID[0], null, MID[1]], yaw: +out.toFixed(3), pitch: 0.05 };
const wall = (id, faN, en, s, u0, u1) => ({ id, name: { fa: faN, en }, kind: 'wall', floor: 'g', built: true, part: 'lut-kaluts/caravanserai-wall', poly: slab(s, u0, u1, -0.31, 0.31), h: WALL_H, nolabel: true, goto: { pos: foot(s.at((u0 + u1) / 2, 5)), yaw: +Math.atan2(s.n[0], s.n[1]).toFixed(3), pitch: 0 } });
const towers = [[A, 'جنوب‌شرقی', 'south-east'], [B, 'جنوب‌غربی', 'south-west'], [C, 'شمال‌غربی', 'north-west'], [D, 'شمال‌شرقی', 'north-east']].flatMap(([p, f, e], i) => {
  const d = Math.hypot(p[0] - MID[0], p[1] - MID[1]), x = p[0] + ((p[0] - MID[0]) / d) * 7, z = p[1] + ((p[1] - MID[1]) / d) * 7;
  return [{ id: `tower-${i + 1}`, name: { fa: `برج ${f}`, en: `The ${e} tower` }, kind: 'tower', floor: 'g', built: true, part: 'lut-kaluts/caravanserai-tower', poly: ring(p, TOWER.r0), h: TOWER.h + TOWER.merlon, roof: 'flat', nolabel: true, goto: { pos: [r1(x), null, r1(z)], yaw: +facing(x, z, ...p).toFixed(3), pitch: 0.18 } }];
});
const park = (id, list) => { const c = [list.reduce((s, q) => s + q[2], 0) / list.length, list.reduce((s, q) => s + q[3], 0) / list.length]; return { id, name: { fa: 'جای خودروها', en: 'Parked cars' }, kind: 'area', floor: 'g', built: true, part: 'lut-kaluts/car', poly: ring(c, 10), nolabel: true, fill: '#b9ab97', goto: { pos: [r1(c[0]), null, r1(c[1] + 14)], yaw: 0, pitch: 0 } }; };

export const sitemap = {
  meta: { id: 'lut-kaluts/sitemap', name: { fa: 'نقشهٔ کلوت‌های لوت', en: 'Site map of the Kaluts of the Lut' }, kind: 'sitemap', place: 'lut-kaluts', made: 'code', sources: ['places/lut-kaluts/SOURCES.md', 'places/lut-kaluts/NOTES.md#site-map'] },
  origin: { lat: 30.80661, lon: 57.77786, alt: 325.5 },
  north: 157,
  floors: [{ id: 'vault', name: { fa: 'اتاق تاق‌دار کاروانسرا', en: 'Caravanserai vault' }, z: LEVEL + V.sill }, { id: 'g', name: { fa: 'روی زمین', en: 'On the ground' }, z: 0 }],
  startFloor: 'g',
  miniSpan: 420,
  view: { az: 157, tilt: 50 },
  relief,
  areas: [
    { id: 'field', name: { fa: 'میدان کلوت‌ها', en: 'The kalut field' }, kind: 'area', floor: 'g', built: true, part: 'lut-kaluts/terrain', poly: [[BOX[0], BOX[1]], [BOX[2], BOX[1]], [BOX[2], BOX[3]], [BOX[0], BOX[3]]], nolabel: true, fill: '#d3bd9f', goto: { pos: [0, 150, 420], yaw: 0, pitch: -0.3, fly: true } },
    { id: 'viewpoint', name: { fa: 'دالان ماسه‌ای، جای عکس', en: 'The sand corridor, the classic view' }, kind: 'terrace', floor: 'g', built: true, part: 'lut-kaluts/terrain', poly: [[-52, 40], [-58, -40], [-46, -120], [-34, -190], [36, -190], [30, -110], [40, -40], [46, 40]], fill: '#e6cda6', goto: { pos: [0, null, 0], yaw: -0.026, pitch: 0.1 } },
    ...crusts, ...kaluts,
    park('cars-corridor', PARKED.slice(0, 3)), park('cars-road', PARKED.slice(3, 5)),
    { id: 'silt-plain', name: { fa: 'دشت سیلتی کاروانسرا', en: 'The silt plain of the caravanserai' }, kind: 'terrace', floor: 'g', built: true, part: 'lut-kaluts/terrain', poly: ring(MID, 62), nolabel: true, fill: '#dcc6a4', goto: { pos: [-1290, null, 2060], yaw: +facing(-1290, 2060, ...MID).toFixed(3), pitch: 0 } },
    { id: 'court', name: { fa: 'حیاط کاروانسرای ویران', en: 'Court of the ruined caravanserai' }, kind: 'court', floor: 'g', built: true, part: 'lut-kaluts/caravanserai', poly: [A, B, C, D], goto: court },
    ...towers,
    wall('wall-gate-e', 'دیوار دروازه، نیمهٔ شرقی', 'Gate wall, east half', AB, 1, GATE[0]), wall('wall-gate-w', 'دیوار دروازه، نیمهٔ غربی', 'Gate wall, west half', AB, GATE[1], AB.L - 1),
    wall('wall-west-s', 'دیوار غربی، سوی دروازه', 'West wall, by the gate', BC, 1, V.u - V.half - V.pier), wall('wall-west-n', 'دیوار غربی، سوی شمال', 'West wall, north part', BC, V.u + V.half + V.pier, BC.L - 1),
    wall('wall-north', 'دیوار شمالی', 'North wall', CD, 1, CD.L - 1), wall('wall-east', 'دیوار شرقی', 'East wall', DA, 1, DA.L - 1),
    { id: 'gate', name: { fa: 'دروازهٔ ویران', en: 'The broken gate' }, kind: 'terrace', floor: 'g', built: true, part: 'lut-kaluts/caravanserai-wall', poly: slab(AB, GATE[0], GATE[1], -0.6, 0.6), nolabel: true, goto: { pos: foot(AB.at(10.3, 9)), yaw: +Math.atan2(AB.n[0], AB.n[1]).toFixed(3), pitch: 0 } },
    { id: 'iwan', name: { fa: 'ایوان نیمه‌ریخته', en: 'The half-fallen iwan' }, kind: 'iwan', floor: 'g', built: true, part: 'lut-kaluts/caravanserai-vault', poly: slab(BC, V.u - V.half - V.pier, V.u + V.half + V.pier, -0.3, o0), h: V.crown + 0.3, roof: 'none', goto: { pos: foot(vaultAt(0, -5)), yaw: +out.toFixed(3), pitch: 0.08 } },
    { id: 'vault-room', name: { fa: 'اتاق تاق‌دار', en: 'The vaulted room' }, kind: 'room', floor: 'vault', built: true, part: 'lut-kaluts/caravanserai-vault', poly: slab(BC, V.u - V.w, V.u + V.w, o0, o0 + V.len), h: V.h, roof: 'vault', goto: { pos: [vaultAt(0, o0 + 2)[0], LEVEL + V.sill, vaultAt(0, o0 + 2)[1]], yaw: +out.toFixed(3), pitch: 0, level: 'vault' } },
    // seen from outside through their openings only; nobody can climb in yet
    ...[A, B, C, D].map((p, i) => ({ id: `tower-room-${i + 1}`, name: { fa: `اتاقک درون برج ${fa(i + 1)}`, en: `Chamber in tower ${i + 1}` }, kind: 'room', floor: 'g', built: false, poly: ring(p, 0.8), base: LEVEL + TOWER.floor, h: 1.2, nolabel: true })),
  ],
  paths: [{ id: 'road', name: { fa: 'جادهٔ شهداد – نهبندان', en: 'Shahdad – Nehbandan road' }, kind: 'street', floor: 'g', line: road.line, width: road.width }],
  labels: [{ name: { fa: 'کاروانسرای ویران', en: 'Ruined caravanserai' }, at: [MID[0] + 60, MID[1] + 70], floor: 'g' }, { name: { fa: 'جای عکس', en: 'The classic view' }, at: [0, 90], floor: 'g' }, { name: { fa: 'به شهداد', en: 'To Shahdad' }, at: [1060, -1000], floor: 'g' }, { name: { fa: 'به نهبندان', en: 'To Nehbandan' }, at: [-1640, 2300], floor: 'g' }],
  sources: ['Plan traced from satellite pictures', 'SRTM 1 arc-second heights', 'places/lut-kaluts/NOTES.md'],
};
