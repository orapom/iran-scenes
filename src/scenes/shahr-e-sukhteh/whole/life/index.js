// The life of the city about 2500 BC: people in the square, the streets, courts, rooms and on the roofs, at the shore and in the fields; their animals;
// the birds of the lake and the marsh. Two casts, one of the day and one of the evening. Made in slices after the first picture.
import { Group, Mesh } from 'three';
import { makePeople } from '../../../../lib/people.js';
import { geometryFor } from '../../../../lib/people/crowd.js';
import { makeBirds } from '../../../../lib/birds.js';
import { DRESS, robe, tailor } from './dress.js';
import './poses.js';
import { refuse } from './refuse.js';
import { hash } from '../mesh.js';
import { WAYS } from '../../plan/city-ways.js';
import { loads } from './loads.js';
import { herds } from './herds.js';
import { along } from './path.js';
import { homeFolk } from './home.js';
import { square, streets, waterside, FIRE_AT } from './cast.js';
import { tutan } from '../things/tutan.js';
import { LAKE, RIVER } from '../land.js';
import { Stuff } from '../mesh.js';
import { Z } from '../heights.js';
export function* life({ town, G, walk, mats, fires, lamps, eye, phone, still, night0 = false, work = [], stock = [] }) {
  const group = new Group(), D = [], N = [], B = [], free = (x, z) => !town.over(x, z, 0.4), H = (x, z) => walk.ground.height(x, z); group.name = 'life';
  const b1 = town.list.find((t) => t.id === 'b1'), S = square(b1, phone), W = streets(free), L = waterside(free, H); D.push(...S.day, ...work, ...W.day, ...L.day); N.push(...S.night); B.push(...S.beasts, ...W.beasts, ...L.beasts, ...stock);
  for (const p of [...D, ...N]) if (p.y === undefined) p.y = G.height(p.x, p.z) + (town.over(p.x, p.z) ? 0 : 0); for (const b of B) if (!b.path) b.y = G.height(b.x, b.z); yield;
  // those of the square stand there from the first picture on: by day the people at work, by night the ones round the fire; everybody else comes after it
  // dress: men at work in the short wrap; women half in the bronze woman's knee-long dress, a few with a fringed cloth over the shoulder; some men of standing in a long wrap and cloth
  const wear = (p) => { const h = hash(p.x * 3.7, p.z * 5.3), idle = /^(stand|talk|armsFolded|shsSpin)$/.test(p.pose); if (p.outfit === 'kilt' && p.body === 'man') p.outfit = /Pick$/.test(p.pose) ? 'shsLoin' : 'shsWrap'; else if (p.outfit === 'gown' && /woman/.test(p.body)) p.outfit = h < 0.22 && idle && p.body === 'woman' ? 'shsDrape' : h < 0.72 ? 'shsDress' : 'gown'; else if (p.outfit === 'gownMan' && h < 0.3 && /^(stand|talk|armsFolded|sitCross)$/.test(p.pose)) p.outfit = 'shsCloak'; }; for (const p of [...D, ...N]) wear(p);
  const lod = phone ? { close: 2.5, near: 6, far: 20, dot: 32, max: 90 } : { close: 2.9, near: 7.4, far: 19, dot: 36, max: 150 }, col = (p) => ({ ...p, variant: 0, colors: robe(p.outfit) });
  // every shape is cut to our dress as it is made (dress.js), here ahead of time, a few at a time, and in `fit` those the crowds make as one comes near
  const shaped = function* (K) { let t0 = performance.now(); for (const k of K) { tailor(geometryFor(...k.split('|'), 0), k); if (performance.now() - t0 > 8) { yield; t0 = performance.now(); } } }, fit = (g) => { for (const m of g.children) if (m.isInstancedMesh && /\|/.test(m.name)) tailor(m.geometry, m.name); };
  { const K = new Set(); for (const p of night0 ? S.night : S.day) { const d = Math.hypot(p.x - eye.x, p.z - eye.z); for (const l of ['far', 'tiny', 'dot', ...(d < lod.near + 1 ? ['near'] : []), ...(d < lod.close ? ['close'] : [])]) K.add([p.body, p.outfit, p.pose, l].join('|')); } yield* shaped(K); }
  const crowds = [], make = (P, o, into = group) => { const c = makePeople({ points: P.map(col), palette: DRESS, seed: 731 + crowds.length, camera: eye, folds: true, lod, variants: 1, still, ...o }), l = loads(P.map((p, i) => ({ ...p, rec: c.people[i] })).filter((p) => p.load), mats.stuff), g = new Group(); g.add(c.group, l.group); into.add(g); fit(c.group); const q = { c, l, g, n: 0 }; crowds.push(q); return q; };
  const front = new Group(), first = make(night0 ? S.night : S.day, { move: false }, front); front.name = 'life-first'; first.n = -1;
  yield { group: front, update(t, dt, cam) { first.c.update(t, dt, cam); fit(first.c.group); if (front.children[0].children[0].children.length !== first.n) { first.n = front.children[0].children[0].children.length; first.g.traverse((o) => { if (o.isMesh && o.name !== 'people-shadows' && o.name !== 'people-batch') o.castShadow = true; }); return true; } return false; }, colors(col, night_, sky) { first.c.applyColors(col, night_, sky); first.c.setFill(0.03 * night_, 0.032 * night_, 0.045 * night_); } };
  let n = 0; for (const T of town.list) {   // those at home
    const f = homeFolk(T), out = T.known ? (x, z) => [x, z] : (x, z) => [T.ox + x * T.c + z * T.s, T.oz - x * T.s + z * T.c], turn = T.known ? 0 : T.turn, fl = (i) => T.base + T.B.y[T.B.rooms[i]?.l ?? 0] + 0.014;
    for (const p of f.people) { const [x, z] = out(p.x, p.z), q = { x, z, y: p.y === 'r' ? T.base + T.B.H + Z.roof + 0.01 : fl(p.n), rot: p.rot + turn, pose: p.pose, body: p.body, outfit: p.outfit, load: p.load }; wear(q); if (p.when !== 'night') D.push(q); if (p.when !== 'day') N.push({ ...q }); } for (const a of f.beasts) { const [x, z] = out(a.x, a.z); B.push({ kind: a.kind, pose: a.pose, x, z, y: fl(a.n), rot: a.rot + turn }); } if (++n % 300 === 0) yield; }
  for (const w of [...S.walkers, ...W.walkers]) { const q = { x: w.path.s, z: w.path.v, pose: w.who[0] || 'walk', body: w.who[1], outfit: w.who[2] }; wear(q); w.who = [w.who[0], w.who[1], q.outfit]; }
  yield;
  // the figures are shaped first, a few at a time, so that no crowd stops the page when it is put together
  { const K = new Set(), pose = (w) => (w[0] ? 'walk' + w[0][0].toUpperCase() + w[0].slice(1) : 'walk'), add = (b, o, p, l) => K.add([b, o, p, l].join('|')); for (const p of [...D, ...N]) for (const l of ['far', 'tiny', 'dot']) add(p.body, p.outfit, p.pose, l); for (const w of [...S.walkers, ...W.walkers]) for (const l of ['far', 'tiny', 'dot']) add(w.who[1], w.who[2], pose(w.who), l);
    for (const p of [...S.day, ...S.night]) { const d = Math.hypot(p.x - eye.x, p.z - eye.z); if (d < lod.near + 1) add(p.body, p.outfit, p.pose, 'near'); if (d < lod.close) add(p.body, p.outfit, p.pose, 'close'); } yield* shaped(K); } yield;
  const far = D.slice(S.day.length), other = make(night0 ? S.day : S.night, { move: false }), day = [night0 ? other : first]; if (night0) other.g.visible = false; yield; day.push(make(far, { move: false })); yield; const night = [night0 ? first : other, make(N.slice(S.night.length), { move: false })]; night[1].g.visible = false; if (!night0) other.g.visible = false; yield;
  let waste = null; const paths = [...S.walkers, ...W.walkers].map((w) => ({ x: 0, z: 0, rot: 0, path: w.path, load: w.load, w })); for (const p of paths) { along(p, 0.001); p.rot = 0; along(p, 9); }
  const go = make(paths.map((p) => ({ x: p.x, z: p.z, y: H(p.x, p.z), rot: p.rot, speed: p.path.v, pose: p.w.who[0] ? 'walk' + p.w.who[0][0].toUpperCase() + p.w.who[0].slice(1) : 'walk', body: p.w.who[1], outfit: p.w.who[2], load: p.load, scale: 1 })), { ground: H, sunShadow: { strength: 0.42 } }); go.c.people.forEach((r, i) => { r.speed = paths[i].path.v; paths[i].rec = r; }); day.push(go); yield;
  { const near = [...D, ...B.filter((b) => !b.path)]; group.add(waste = yield* refuse(H, WAYS.streets, (x, z, m) => town.over(x, z, m), mats.stuff, (x, z) => near.some((p) => Math.abs(p.x - x) < 1 && Math.abs(p.z - z) < 1 && Math.hypot(p.x - x, p.z - z) < 0.95))); } yield;
  const beasts = herds(B, H, phone); group.add(beasts.group); yield;
  { const Q = new Stuff(); for (const [x, z, t] of L.boats) tutan(Q, x, LAKE.y - 0.02, z, t, Math.round(x)); const m = new Mesh(Q.geometry(), mats.stuff); m.castShadow = m.receiveShadow = true; m.name = 'boats'; group.add(m); } yield;
  // birds named among the bones of the site: ducks and coots above all, geese, cormorants (nomination file p. 129); herons and egrets are ours. Terns, swallows left out
  const flocks = [], birds = (o) => { const b = makeBirds({ still, camera: eye, ...o }); flocks.push(b); group.add(b.group); }, lakeH = () => LAKE.y;
  birds({ species: { mallard: 4, cormorant: 1 }, mode: 'swim', count: 34, area: { center: [-22, -540], r: 48 }, water: LAKE.y, ground: lakeH, seed: 4 }); yield; birds({ species: { greyHeron: 1, littleEgret: 2 }, mode: 'wade', count: 12, area: { center: [36, -596], r: 14 }, ground: (x, z) => Math.max(LAKE.y - 0.18, G.height(x, z)), seed: 6 }); yield;
  birds({ species: 'greylagGoose', mode: 'flock', formation: 'v', count: 22, area: { x: [-500, 700], y: [60, 95], z: [-1500, -500] }, interval: [15, 45], seed: 8 }); yield; birds({ species: { mallard: 3, greyHeron: 1 }, mode: 'flock', count: 18, area: { x: [-160, 120], y: [16, 40], z: [-700, -400] }, seed: 9 }); void RIVER; yield;
  // the light of the nearest fires on people and animals (walls and things have their own: fire-light.js)
  let dark = 0, tick = 0;
  return { group, day, night, beasts, go, lamps, count: { day: D.length, night: N.length, walking: paths.length, beasts: B.length }, fire: FIRE_AT,
    update(t, dt, cam) {
      let cast = false; const p = cam.position; waste.userData.follow(p); const evening = dark > 0.6; dt = Math.min(dt, 0.1); for (const q of day) if (q.g.visible === evening) { q.g.visible = !evening; cast = true; } for (const q of night) if (q.g.visible !== evening) { q.g.visible = evening; cast = true; }
      if (!still && !evening) for (const a of paths) { along(a, dt); const r = a.rec; r.rot = a.rot; r.x = a.x - Math.sin(a.rot) * r.speed * dt; r.z = a.z - Math.cos(a.rot) * r.speed * dt; }
      for (const q of evening ? night : day) { q.c.update(t, dt, cam); fit(q.c.group); if (q.l.follow(cam.position)) cast = true; if (q === go) q.l.update(); const g = q.c.group; if (q !== go && g.children.length !== q.n) { q.n = g.children.length; g.traverse((o) => { if (o.isMesh && o.name !== 'people-shadows' && o.name !== 'people-batch') o.castShadow = true; }); cast = true; } }
      if (beasts.update(still ? 0 : dt, cam)) cast = true; for (const b of flocks) b.update(t, dt, cam);
      if (--tick < 0) { tick = 20; const f = fires.figures; lamps.forEach((l, i) => { const a = f[i]; if (a) l.position.set(a[0], a[1], a[2]); l.userData.k = a ? a[3] : 0; }); } for (const l of lamps) l.intensity = l.userData.k * 2.2 * (0.12 + 0.88 * dark) * (0.92 + 0.08 * Math.sin(t * 8.1 + l.position.x));
      return cast;
    },
    colors(col, night_, sky) { dark = night_; for (const q of crowds) { q.c.applyColors(col, night_, sky); q.c.setFill(0.03 * night_, 0.032 * night_, 0.045 * night_); } for (const b of flocks) b.applyColors(col, night_); },
  };
}
