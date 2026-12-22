// The site map of the citadel (src/lib/sitemap/README.md): every tower, gate, room, hall, court and pool on its floor, north up.
// The building's own parts are computed from wing-layout.js, so the map moves with the scene; the town comes from
// OpenStreetMap (sitemap-around.js). The scene against the earth: a least-squares fit of the four tower centres to those of
// OpenStreetMap way 68810561 (relation 1082541), 1.8 to 3.5 m off, because the real outline is a slight trapezoid and the scene's
// is a rectangle. The scene's -z axis (nominal west) points to 309.7 degrees.
// Update the `built` flags every pass, in the same commit as the scene.
import { WINGS, HALLS, TALAR } from './wing-layout.js';
import { TOWERS, CENTRE, CLOSET, NE_HALL, ROOM, WALLSTAIR, wayAngle } from './tower-layout.js';
import { stand } from './parts/tower-inside.js';
import { plots, channel, sidePool, bedCenter, bedWidth } from './courtyard-layout.js';
import { cutout } from './footing-layout.js';
import { around, streets } from './sitemap-around.js';
import { ISLAND, LINES, MAPPED, STOREY, WALK } from './town-layout.js';
import { ROW } from './parts/town-north-row.js';
import { ID as MUNICIPALITY, TOP as MUNICIPALITY_TOP } from './parts/town-municipality.js';
import { ID as JUSTICE, TOP as JUSTICE_TOP } from './parts/town-justice.js';

const D = Math.PI / 180, r2 = (v) => +v.toFixed(2);
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map((p) => p.map(r2));
const circle = (x, z, r, n = 24) => Array.from({ length: n }, (_, k) => [r2(x + r * Math.cos(k / n * 2 * Math.PI)), r2(z + r * Math.sin(k / n * 2 * Math.PI))]);
// yaw 0 looks along -z (west), 90 degrees along -x (south), -90 along +x (north), 180 along +z (east)
const WAY = { west: 0, south: 90, north: -90, east: 180 };
const go = (x, z, yaw, pitch = 4, more = {}) => ({ pos: [r2(x), null, r2(z)], yaw: +(yaw * D).toFixed(3), pitch: +(pitch * D).toFixed(3), ...more });
const above = (x, y, z, yaw, pitch) => ({ pos: [x, y, z], yaw: +(yaw * D).toFixed(3), pitch: +(pitch * D).toFixed(3), fly: true });
// a place on a wing: u along its face from the talar's middle, v back from the court face
const AT = { west: (u, v) => [u, -46.8 - v], north: (u, v) => [36.4 + v, u], south: (u, v) => [-36.4 - v, -u] };
const cell = (k, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => AT[k](u, v).map(r2));
const FA = { west: 'غربی', north: 'شمالی', south: 'جنوبی' }, EN = { west: 'west', north: 'north', south: 'south' };
// which way a wing's u runs on the ground: toward the north (west wing), the east (north wing), the west (south wing)
const SIDE = { west: { 1: ['شمالی', 'north'], '-1': ['جنوبی', 'south'] }, north: { 1: ['شرقی', 'east'], '-1': ['غربی', 'west'] }, south: { 1: ['غربی', 'west'], '-1': ['شرقی', 'east'] } };
const NUM = ['۱', '۲', '۳', '۴', '۵', '۶'];

const areas = [];
const add = (id, fa, en, kind, floor, poly, goto, more = {}) => areas.push({ id, name: { fa, en }, kind, floor, built: !!goto, poly, ...(goto ? { goto } : {}), ...more });

// ---- outside
add('plaza', 'میدان جلوی ارگ', 'Square in front of the citadel', 'area', 'g', rect(-40, 58, 66, 100), go(4, 84, 0, 8), { part: 'arg-karim-khan' });
add('approach', 'راه سنگ‌فرش دروازه', 'Paved approach to the gate', 'path', 'g', rect(-6.2, 6.2, 63.9, 105.9), go(0, 88, 0, 6), { part: 'arg-karim-khan/plaza-paving' });
add('footing', 'پی نمایان برج جنوب شرقی', 'Exposed footing of the leaning tower', 'terrace', 'g', cutout.map(([x, z]) => [r2(x), r2(z)]), go(-57.2, 72.6, -45, -4), { part: 'arg-karim-khan/footing-pit' });
for (const [id, fa, en, x, z, yaw, dx, dz] of [['ne', 'برج شمال شرقی', 'North-east tower', 45.2, 60.8, -8, -3, 19], ['nw', 'برج شمال غربی', 'North-west tower', 45.2, -60.8, 172, 8, -13],
  ['sw', 'برج جنوب غربی', 'South-west tower', -45.2, -60.8, -135, -13, -13], ['se', 'برج کج جنوب شرقی', 'Leaning south-east tower', -45.2, 60.8, 10, 4, 22]]) {
  add(`tower-${id}`, fa, en, 'tower', ['g', 'roof'], circle(x, z, 6), go(x + dx, z + dz, yaw, 16, { level: 'g' }), { part: 'arg-karim-khan' });
  // the round room on each storey and the lookout; the plans draw no way into the north-east tower
  const T=TOWERS[id], up=[['g','همکف','ground floor'],['tower1','اشکوب دوم','second storey'],['tower2','اشکوب سوم','third storey']];
  up.forEach(([floor,ffa,fen],i)=>{ const p=T&&stand(id,i), w=T&&(wayAngle(T)*180/Math.PI); add(`tower-${id}-room${i+1}`,`درون ${fa}، ${ffa}`,`Inside the ${en.toLowerCase()}, ${fen}`,'room',floor,circle(x,z,ROOM,20),p?go(p[0],p[1],w+(i?60:90),2,{level:i?id+i:'g'}):null,{nolabel:true,...(T?{part:'arg-karim-khan/tower-inside'}:{})}); });
  { const p=T&&stand(id,3); add(`tower-${id}-top`,`بالای ${fa}`,`Lookout on the ${en.toLowerCase()}`,'terrace','roof',circle(x,z,4.9),p?go(p[0],p[1],yaw,-2,{level:'roof'}):null,{nolabel:true}); }
}
add('wall-east', 'دیوار شرقی', 'East wall', 'wall', 'g', rect(-39.8, 39.8, 59.4, 62.4), go(-22, 74, 0, 10), { nolabel: true });
add('wall-west', 'دیوار غربی', 'West wall', 'wall', 'g', rect(-39.8, 39.8, -62.4, -59.4), go(0, -72, 180, 14), { nolabel: true });
add('wall-north', 'دیوار شمالی', 'North wall', 'wall', 'g', rect(43.8, 46.8, -55.2, 55.2), go(58.4, 3.6, 90, 14), { nolabel: true });
add('wall-south', 'دیوار جنوبی', 'South wall', 'wall', 'g', rect(-46.8, -43.8, -55.2, 55.2), go(-58, 0, -90, 14), { nolabel: true });

// ---- the gate range
add('gate', 'دروازه', 'Gate', 'gate', 'g', rect(-1.7, 1.7, 58.6, 62.7), go(0, 61.2, 0, 3), { part: 'arg-karim-khan/gate-door' });
add('hashti', 'هشتی', 'Hashti (octagonal hall)', 'hall', 'g', circle(0, 53.1, 5.4, 8).map(([x, z]) => [x, z]), go(1.5, 56.2, 0, 22), { part: 'arg-karim-khan/hashti-dome' });
add('east-room-basin', 'اتاق حوض‌دار شمال هشتی', 'Room with a basin, north of the hashti', 'room', 'g', rect(6.85, 16.5, 47.9, 59.4), go(14.6, 57.6, 40, -4));
add('east-room', 'اتاق شمالی هشتی', 'North room of the gate range', 'room', 'g', rect(16.5, 26.1, 47.9, 59.4), go(24.4, 57.4, 40, 2));
add('court-ne', 'حیاط کوچک شمال شرقی', 'Small north-east court', 'court', 'g', rect(26.1, 34.1, 49.4, 56.4), go(27, 50.4, -130, 6));

// ---- the court
add('court', 'حیاط', 'Courtyard', 'court', 'g', rect(-36.4, 36.4, -46.8, 46.8), go(3, 44, 0, 3), { label: [0, 45] });
plots.forEach(({ east, west }, i) => { for (const s of [-1, 1]) { const x = s * bedCenter; add(`garden-${s > 0 ? 'n' : 's'}${i + 1}`, `باغچهٔ ${s > 0 ? 'شمالی' : 'جنوبی'} ${NUM[i]}`, `${s > 0 ? 'North' : 'South'} garden bed ${i + 1}`, 'garden', 'g', rect(x - bedWidth / 2, x + bedWidth / 2, -west, -east), go(x, (-east - west) / 2 + .9, s > 0 ? -90 : 90, 6), { nolabel: i === 1 }); } });
add('channel', 'جوی میانی', 'Central water channel', 'water', 'g', rect(-channel.width / 2, channel.width / 2, -channel.west, -channel.east), go(2.75, 40, 4, -4));
add('basin-west', 'حوض بزرگ', 'Great basin', 'water', 'g', rect(-channel.basinWidth / 2, channel.basinWidth / 2, -channel.west - channel.basinDepth, -channel.west), go(8, -40.5, 60, -12));
for (const s of [1, -1]) add(s > 0 ? 'pool-north' : 'pool-south', s > 0 ? 'حوض شمالی' : 'حوض جنوبی', s > 0 ? 'North pool' : 'South pool', 'water', 'g', [[s * sidePool - 2.3, -4], [s * sidePool, -6.5], [s * sidePool + 2.3, -4], [s * sidePool + 2.3, 4], [s * sidePool, 6.5], [s * sidePool - 2.3, 4]].map((p) => p.map(r2)), go(s * 34.9, 7.5, 180 - s * 150, -10));

// ---- the three wings: talar, shahneshin, entrance passages, rooms, corner halls
for (const [k, w] of Object.entries(WINGS)) {
  const back = k === 'west' ? 8.85 : 7.4, look = WAY[k], P = (u, v) => AT[k](u, v), h = w.talar;
  add(`talar-${k}`, `تالار ${FA[k]}`, `${EN[k][0].toUpperCase()}${EN[k].slice(1)} talar`, 'iwan', 'g', cell(k, -h, h, 0, TALAR.back), go(...P(0, 1.3), look, 14), { part: 'arg-karim-khan/talar-walls' });
  add(`shahneshin-${k}`, `شاه‌نشین ${FA[k]}`, `${EN[k][0].toUpperCase()}${EN[k].slice(1)} shahneshin`, 'room', 'g', cell(k, -w.alcove, w.alcove, TALAR.back, TALAR.back + (k === 'west' ? 2.5 : 2.2)), go(...P(0, 6), look + 180, 8), { part: 'arg-karim-khan/shahneshin', nolabel: true });
  for (const b of w.bays) {
    const [sf, se] = SIDE[k][b.s], n = Math.floor(b.j / 2), wide = b.kind === 'wide', x0 = b.j ? Math.abs(b.u) - b.half + .23 : h + .85, x1 = Math.abs(b.u) + b.half - .23, poly = cell(k, b.s * x0, b.s * x1, wide ? .4 : 0, back - .34);
    const id = `${k}-${se}-${wide ? 'room' : 'entry'}-${n + 1}`, shows = k === 'west' && b.s < 0 && b.j === 1, wingEn = `${EN[k]} wing, ${se} side`;
    if (wide) add(id, shows ? 'اتاق نمایش پیکره‌ها' : `اتاق ${NUM[n]} ${sf} بال ${FA[k]}`, shows ? 'Room with the wax figures' : `Room ${n + 1}, ${wingEn}`, 'room', 'g', poly, shows ? go(...P(b.u + .4, 4.6), 0, -2) : go(...P(b.u, back - 1.4), look + 180, 14), { part: shows ? 'arg-karim-khan/court-tableau' : 'arg-karim-khan/room-vault' });
    else add(id, `درگاه ${NUM[n]} ${sf} بال ${FA[k]}`, `Entrance ${n + 1}, ${wingEn}`, 'room', 'g', poly, go(...P(b.u, 2.3), look, 2), { part: 'arg-karim-khan/door-bay', nolabel: true });
    // the light over each entrance belongs to a small upper room that is not built
    if (!wide) add(`${id}-upper`, `اتاق بالای درگاه ${NUM[n]} ${sf} بال ${FA[k]}`, `Upper room over entrance ${n + 1}, ${wingEn}`, 'room', 'upper', poly, null, { nolabel: true });
  }
  for (const s of [1, -1]) {
    const [sf, se] = SIDE[k][s], e = w.end[s] + .36, u = s * (e + w.L) / 2;
    add(`${k}-${se}-hall`, `تالار گوشهٔ ${sf} بال ${FA[k]}`, `Corner hall, ${EN[k]} wing, ${se} end`, 'hall', 'g', cell(k, s * e, s * (w.L - .36), 1.1, back - .34), HALLS[k][s] ? go(...P(u, 4), look + 90, 2) : null);
  }
  // the pairs of stairs beside each shahneshin on the plan
  for (const s of [1, -1]) { const [sf, se] = SIDE[k][s], W = WALLSTAIR, wst = k === 'west'; add(`stair-${k}-${se}`, `پلکان بام ${sf} تالار ${FA[k]}`, `Roof stair, ${EN[k]} talar, ${se} side`, 'stair', ['g', 'roof'], wst ? cell(k, s * 2.85, s * 9.2, 8.95, 11.45) : cell(k, s * W.u0, s * W.u1, 7.4, 9.65), go(...(wst ? P(s * 8.5, 9.45) : P(s * 7.55, 8.95)), look + s * 90, 14, { level: 'g' }), { nolabel: true }); }
}
const inner = (k) => [CENTRE[0] - TOWERS[k].hall[0], CENTRE[1] - TOWERS[k].hall[1]], [NWX, NWZ] = inner('nw'), [SWX, SWZ] = inner('sw'), [SEX, SEZ] = inner('se');
add('corner-nw', 'اتاق گوشهٔ شمال غربی', 'North-west corner room', 'room', 'g', rect(36.4, NWX, -NWZ, -46.8), go(40, -48.6, 0, 3));
add('corner-ne', 'اتاق گوشهٔ شمال شرقی', 'North-east corner room', 'room', 'g', rect(36.4, CENTRE[0] - NE_HALL[0], 46.8, CENTRE[1] - NE_HALL[1]), go(40, 48.6, 180, 3));
add('corner-se', 'اتاق گوشهٔ جنوب شرقی', 'South-east corner room', 'room', 'g', [[-36.4, 46.8], [-SEX, 46.8], [-SEX, SEZ - 1.9], [-SEX + 1.9, SEZ], [-36.4, SEZ]], go(-40, 48.6, 180, 3));
add('closet-nw', 'پستوی برج شمال غربی', 'Closet on the way into the north-west tower', 'room', 'g', rect(CENTRE[0] - CLOSET.a[1], CENTRE[0] - CLOSET.a[0], CLOSET.c[0] - CENTRE[1], CLOSET.c[1] - CENTRE[1]), go(CENTRE[0] - 4.4, CLOSET.c[0] + .9 - CENTRE[1], -45, 0), { nolabel: true });
add('court-sw', 'حیاط خدمات جنوب غربی', 'South-west service court', 'court', 'g', rect(-SWX, -36.9, -SWZ, -47.3), go(-40.2, -48.5, 0, 2));
add('basin-sw', 'حوض حیاط جنوب غربی', 'Basin of the service court', 'water', 'g', rect(-42.15, -38.05, -56.1, -49.1), go(-40.2, -48.5, 0, -12), { nolabel: true });

// ---- the bath
add('bath-entry', 'ورودی گرمابه', 'Bath entrance and stair', 'stair', 'g', [[-34.2, 46.8], [-36, 46.8], [-36, 49.3], [-33.6, 51.6], [-32.3, 50.3], [-34.2, 48.4]], go(-35.1, 47.3, 180, -4));
add('bath-sarbineh', 'سربینهٔ گرمابه', 'Bath: changing hall', 'hall', 'g', circle(-30.7, 53.2, 4.6, 8), go(-28.3, 50.8, 142, 4), { part: 'arg-karim-khan/bath-relief' });
add('bath-warm', 'گرمخانه', 'Bath: warm room', 'hall', 'g', rect(-20.45, -8.15, 48.4, 57.7), go(-14.3, 49.3, 180, 8), { part: 'arg-karim-khan/bath-column' });
add('bath-reservoir', 'خزینه', 'Bath: hot reservoir', 'room', 'g', rect(-20.45, -8.15, 57.9, 59.2), go(-14.3, 55.4, 180, -2), { nolabel: true });
add('bath-link', 'میان‌در گرمابه', 'Bath: passage between the halls', 'path', 'g', [[-20.4, 49.2], [-22.2, 48], [-26.7, 48], [-29.1, 50.3], [-27.8, 51.5], [-25.9, 49.6], [-23.8, 49.6], [-20.4, 50.9]], go(-24.6, 48.8, -90, 0), { nolabel: true });
add('bath-service', 'تون و انبار گرمابه', 'Bath: furnace and stores', 'room', 'g', rect(-26.8, -21, 52, 59.2), null, { nolabel: true });

// ---- the roofs
const roofGo = (x, z, yaw, pitch = -4) => go(x, z, yaw, pitch, { level: 'roof' });
add('roof-west', 'بام غربی', 'West roof', 'roof', 'roof', rect(-36.4, 43.8, -59.4, -47.2), roofGo(16, -52, 150));
add('roof-north', 'بام شمالی', 'North roof', 'roof', 'roof', rect(36.8, 43.8, -47.2, 47.2), roofGo(40, 0, 90));
add('roof-south', 'بام جنوبی', 'South roof', 'roof', 'roof', rect(-43.8, -36.8, -46.8, 47.2), roofGo(-40, 0, -90));
add('roof-east', 'بام شرقی و گنبدهای گرمابه', 'East roof and the bath cupolas', 'roof', 'roof', rect(-43.8, 43.8, 47.2, 59.4), roofGo(-3.5, 49, 30));
add('windcatcher', 'بادگیر', 'Windcatcher', 'tower', 'roof', rect(2.26, 8.16, -56, -52.2), roofGo(13.5, -50.5, 60, 14));
for (const [id, fa, en, poly, x, z, yaw] of [['west', 'غربی', 'west', rect(-39.8, 39.8, -62, -59.4), 12, -60.7, 90], ['north', 'شمالی', 'north', rect(43.8, 46.3, -55, 55), 45, 10, 0], ['south', 'جنوبی', 'south', rect(-46.3, -43.8, -55, 55), -45, 10, 0], ['east', 'شرقی', 'east', rect(-39.8, 39.8, 59.4, 62), 18, 60.7, 90]])
  add(`walk-${id}`, `راه باروی ${fa}`, `Wall-walk, ${en} side`, 'path', 'roof', poly, roofGo(x, z, yaw, 0), { nolabel: true });

// ---- heights for the map's model, from the scene itself (sculta/build.mjs, wing-layout.js, tower-layout.js): [what, wall height, more]
const HIGH = [[/^tower-..$/, 15], [/^tower-.*room/, 4, { base: .1 }], [/^tower-.*top/, 1.2, { base: 4 }], [/^wall-/, 12], [/^gate$/, 5.6], [/^hashti$/, 6, { roof: 'dome' }], [/^east-room/, 6.4], [/^corner-(ne|nw|se)|-hall$/, 6.6], [/^talar-/, 7, { base: 1.1 }], [/^shahneshin-/, 6, { base: 1.1 }],
  [/-room-\d|-entry-\d$/, 6.6, { base: 1.1, roof: 'vault' }], [/-upper$/, 2.8], [/^closet/, 3], [/^stair-/, 8], [/^bath-(sarbineh|warm)$/, 3.6, { roof: 'dome' }], [/^bath-/, 3], [/^roof-/, .4], [/^windcatcher$/, 5.6], [/^walk-/, .3], [/^(plaza|approach|footing|court)/, .1], [/^(channel|basin|pool)/, .25], [/^garden-/, .25, { detail: { trees: 26, treeH: 4.4 } }]];
for (const a of areas) { const r = HIGH.find(([t]) => t.test(a.id)); if (r) Object.assign(a, { h: r[1] }, r[2]); }

// ---- the town: what the scene has of it. One stands before a near building; to a farther one one flies up and looks down on it.
const BOUND = { x: [-76, 75], z: [-88, 105] }, clamp = (v, [a, b]) => Math.min(b, Math.max(a, v)), towards = (x, z, X, Z) => Math.atan2(x - X, z - Z) / D;
const level = new Map(MAPPED.map((b) => [b.id, b.levels]));
const heightOf = (id) => (id === MUNICIPALITY ? MUNICIPALITY_TOP : id === JUSTICE ? JUSTICE_TOP : ROW[id]?.h ?? (level.get(id) ?? 1) * STOREY);
const town = around.map((a) => {
  const X = a.poly.reduce((s, p) => s + p[0], 0) / a.poly.length, Z = a.poly.reduce((s, p) => s + p[1], 0) / a.poly.length;
  if (a.id === 'osm-464941173') return { ...a, built: true, h: .4, part: 'arg-karim-khan/town-roundabout', goto: go(-75.5, -62, towards(-75.5, -62, ISLAND.x, ISLAND.z), 0) };
  if (a.kind !== 'building') return a;   // the two gardens have trees only: not built yet
  const x = clamp(X, BOUND.x), z = clamp(Z, BOUND.z), near = Math.hypot(X - x, Z - z) < 48, part = a.id === MUNICIPALITY ? 'town-municipality' : a.id === JUSTICE ? 'town-justice' : a.id in ROW ? 'town-north-row' : 'town-buildings';
  const sx = X > 76 ? 61.5 : x;   // before the north row one stands on the wall's side of the street
  return { ...a, built: true, h: heightOf(a.id), roof: 'flat', part: `arg-karim-khan/${part}`, goto: near ? go(sx, z, towards(sx, z, X, Z), 8) : above(r2(x), 34, r2(z), towards(x, z, X, Z), -14) };
});
add('fountain', 'فوارهٔ میدان شهرداری', 'Fountain of the roundabout', 'water', 'g', circle(ISLAND.x, ISLAND.z, 8.1), go(-75.5, -66, towards(-75.5, -66, ISLAND.x, ISLAND.z), 0), { part: 'arg-karim-khan/town-roundabout', h: .6, base: .4 });
add('tunnel-walk', 'سنگ‌فرش روی زیرگذر', 'Paving over the underpass', 'path', 'g', rect(...WALK.x, ...WALK.z), go(-75.5, 20, 90, 0), { part: 'arg-karim-khan/town-roundabout', h: .1 });
// The boulevard's underpass (tunnel=yes in OpenStreetMap) is no way on foot: it is left off the map's paths.
const ground = streets.filter((s, i) => !['osm-28367058', 'osm-28367075'].includes(s.id)).map((s, i) => ({ ...s, width: 2 * LINES[i].half }));

// A click on water, a wall or a tower takes one to stand before it; everything else lands inside the area.
export const sitemap = {
  meta: { id: 'arg-karim-khan/sitemap', name: { fa: 'نقشهٔ ارگ کریم‌خان', en: 'Site map of the Arg of Karim Khan' }, kind: 'sitemap', place: 'arg-karim-khan', made: 'code',
    sources: ['OpenStreetMap (ODbL): relation 1082541, way 68810561', 'conservation study, Figure 4 ground plan', '1:500 plan of the citadel and hammam'] },
  origin: { lat: 29.617603, lon: 52.54471, alt: 1490 },
  north: 309.74,
  floors: [{ id: 'g', name: { fa: 'همکف', en: 'Ground' }, z: 0 }, { id: 'upper', name: { fa: 'اتاق‌های بالا', en: 'Upper rooms' }, z: 4.4 }, { id: 'tower1', name: { fa: 'اشکوب دوم برج‌ها', en: 'Towers, second storey' }, z: 5.1 }, { id: 'roof', name: { fa: 'بام و بارو', en: 'Roofs and ramparts' }, z: 8.85 }, { id: 'tower2', name: { fa: 'اشکوب سوم برج‌ها', en: 'Towers, third storey' }, z: 9.1 }],
  startFloor: 'g',
  miniSpan: 90,
  areas: [...areas, ...town],
  paths: ground,
  sources: ['OpenStreetMap contributors, ODbL 1.0', 'Conservation study of the citadel, Figure 4', 'Plan of the citadel and hammam, 1:500'],
};
