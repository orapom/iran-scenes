// Inside the Apadana's towers and storerooms as built, by the finds of the 1953 report (pp. 73-75). Stores: furniture with bands and tacks of gold and bronze plaques, burnt where it stood; canteens; no doors between them, for no
// pivot was found: they are open here too. South-eastern tower: a jar and two stone mastiffs in the vestibule; pots, sheep's bones and one arrowhead in the guards' passage; small column bases, much charcoal of timber and a bowl of
// green pigment in the rooms behind. North-eastern tower: a standing ibex of pale limestone and pieces of its fellow (the 1957 report, pp. 69 f.: a pair "to embellish" the way in; where in the vestibule they stood is ours). The other towers are furnished after it (A). Rooms without a window: torches burn by day too (A; no lamp was ever found on the site).
import { terraceGroup } from './frame.js';
import { apaComplete } from './apadana-stone.js';
import { APA, floorY } from './apadana-plan.js';
import { PLAN } from './apadana-stores-plan.js';
import { Fit } from './hall-fit.js';
import { FURNITURE as F } from './harem-furniture.js';
import { throne } from './hall-throne.js';
import { GOODS as W } from './store-goods.js';
import { SOLDIER as S } from './soldier-goods.js';
import { Room, TORCH, bracket } from './quarter-room.js';
import { mastiff } from './tower-mastiff.js';
import { statue } from './beast-statues.js';
import { taPlain } from './tachara-ground.js';
import { fires } from './fire.js';
import { roomFires } from './room-torches.js';
import { SB, rnd } from './tachara-geo.js';
import { floors } from './mudworks.js';
import { gateGroundMaterial } from './gate-ground.js';
import { LOD, Mesh, Object3D } from 'three';
import { whole } from './slices.js';

const IBEX = { x: 83.95 - APA.cx, z: 74.65 - APA.cz };   // opposite the way in from the portico, the pair on either side of its axis
const uv = ([a, b, c, d]) => [a - APA.cx, b - APA.cx, c - APA.cz, d - APA.cz], mir = ([a, b, c, d]) => [-b, -a, c, d];
export const apadanaStoresInside = whole(function* apadanaStoresInside(era = 'today') {
  const site = terraceGroup('apadana-stores-inside'); if (era !== 'complete') return site; const y = floorY(0) - 0.043, k = rnd(6.6), flames = [];
  const doors = [...Object.values(PLAN).flatMap((q) => q.doors)].map(uv);
  const room = (name, r, fill, far = 30) => { const fit = new Fit({ lit: (m) => apaComplete(m), fall: (u) => floorY(u) - floorY(0), y, seed: k() * 9 }), R = new Room(fit, r, { doors, seed: 1 + k() * 60 }); fill(R, fit); const g = fit.build('apadana-' + name, { far, at: [(r[0] + r[1]) / 2, (r[2] + r[3]) / 2] }); g.position.set(APA.cx, 0, APA.cz); site.add(g); };
  // a torch on a wall: 'n' | 's' | 'e' | 'w' of the room, c along it
  const torch = (fit, r, s, c) => { const [x, z, a, dx, dz] = s === 'n' ? [c, r[2], 0, 0, 1] : s === 's' ? [c, r[3], Math.PI, 0, -1] : s === 'w' ? [r[0], c, Math.PI / 2, 1, 0] : [r[1], c, -Math.PI / 2, -1, 0]; fit.put(bracket(), x, z, a); flames.push({ x: APA.cx + x + dx * TORCH.out, y: floorY(x) - 0.043 + TORCH.y + 0.13, z: APA.cz + z + dz * TORCH.out, b: [APA.cx + r[0] - 0.8, APA.cx + r[1] + 0.8, APA.cz + r[2] - 0.8, APA.cz + r[3] + 0.8] }); };
  // ---- the towers: each room of the plan by its place in PLAN.SE / PLAN.NE; the western ones mirrored
  for (const [t, m] of [['se', 0], ['sw', 1]]) { yield; const Q = PLAN.SE.rooms.map((r) => (m ? mir(uv(r)) : uv(r))), far = m ? 'w' : 'e', near = m ? 'e' : 'w', X = (r, f) => (m ? r[1] - f * (r[1] - r[0]) : r[0] + f * (r[1] - r[0]));
    room(t + '-vestibule', Q[0], (R, f) => { const [, , c, d] = Q[0]; f.put(S.pot('water', 2, 1.05), X(Q[0], 0.95), c + 0.5, 0, 0, [0.7, 0.7]); R.taken.push([X(Q[0], 0.95) - 0.5, X(Q[0], 0.95) + 0.5, c, c + 1]); if (!m) for (const i of [0, 1]) f.put(mastiff(), Q[0][0] + 0.45 + i * 0.62, c + 0.55, 0.12 - i * 0.2, 0, [0.46, 0.76, 1]); R.taken.push([Q[0][0], Q[0][0] + (m ? 0 : 1.5), c, c + 1.2]); R.along('s', 1.9, 0.95, (i) => W.arms(1.8, 5 + i), { max: 1, h: 2 }).along('s' + far, 1.9, 0.48, () => S.bench(1.9), { max: 1, h: 0.4 }); torch(f, Q[0], 's', X(Q[0], 0.72)); void d; }, 34);
    room(t + '-passage', Q[2], (R, f) => { const r = Q[2]; R.along(near, 0.95, 2.0, (i) => S.bed(i, 7 + i), { max: 3, share: 0.8, h: 0.12, solid: false, gap: 0.7, back: 0.02 }).at(S.hearth(4), X(r, 0.68), r[2] + 6.4, 0, [0.9, 0.9, 0.35]).at(S.bones(3), X(r, 0.55), r[2] + 8.1).at(S.bones(8), X(r, 0.8), r[2] + 4.9).along(far, 0.5, 0.5, (i) => S.pot(['cook', 'tall', 'jug'][i % 3], i), { max: 5, share: 0.4, h: 0.6 }); const T = R.taken; R.taken = []; R.along(near, 2.0, 0.1, (i) => S.pegs(2.0, 21 + i * 3), { max: 3, solid: false, back: -0.05 }); R.taken = T; torch(f, r, far, r[2] + 5.2); torch(f, r, near, r[2] + 12.6); }, 40);
    room(t + '-inner', Q[1], (R, f) => { const r = Q[1]; R.along('n', 3.3, 1.25, (i) => S.timber(3.1, 9, 2 + i), { max: 2, h: 0.8 }).along(far, 1.5, 0.7, () => S.pigment(), { max: 1, h: 0.2 }).along('s', 0.7, 0.7, (i) => S.base(i), { max: 2, h: 0.35 }); torch(f, r, 's', X(r, 0.55)); });
    [3, 4, 5].forEach((i) => room(t + '-store-' + i, Q[i], (R, f) => { const r = Q[i]; if (i === 3) R.along('n', 0.72, 0.7, (q) => S.base(q), { share: 0.75, max: 9, h: 0.35, gap: 0.12 }); else if (i === 4) R.along('n', 3.3, 1.0, (q) => S.timber(3.2, 5 + q * 2, 11 + q), { max: 3, h: 0.7 }); else R.along('n', 1.6, 0.7, (q) => (q % 2 ? S.pigment() : S.sacks(4, q)), { share: 0.8, h: 0.6 }); torch(f, r, 's', X(r, 0.35)); })); }
  yield;
  for (const [t, m] of [['ne', 0], ['nw', 1]]) { yield; const Q = PLAN.NE.rooms.map((r) => (m ? mir(uv(r)) : uv(r))), far = m ? 'w' : 'e', near = m ? 'e' : 'w', T = (f, i, s, p) => { const r = Q[i], u = s === 'n' || s === 's'; torch(f, r, s, u ? r[0] + p * (r[1] - r[0]) : r[2] + p * (r[3] - r[2])); };
    room(t + '-guard', Q[0], (R, f) => { if (!m) for (const z of [-1.62, 1.62]) { const c = IBEX.z + z; R.taken.push([IBEX.x - 0.8, IBEX.x + 0.75, c - 0.4, c + 0.4]); f.block(IBEX.x, c, 1.26, 0.46, 1.7); f.shade(IBEX.x, c, 1.2, 0.42, 0, 0.55); } R.along('n', 1.9, 0.95, (i) => W.arms(1.8, 25 + i), { max: 1, h: 2 }).along(far, 2.2, 0.48, () => S.bench(2.2), { max: 1, h: 0.4 }).along(far + near, 0.5, 0.5, (i) => S.pot(['water', 'jug', 'tall'][i % 3], i), { max: 4, share: 0.5, h: 0.8 }); T(f, 0, near, 0.2); });
    room(t + '-sleep', Q[1], (R, f) => { R.along(near, 0.95, 2.0, (i) => S.bed(i + 1, 17 + i), { max: 5, gap: 0.4, h: 0.12, solid: false, back: 0.02 }).at(S.hearth(6), (Q[1][0] + Q[1][1]) / 2 + (m ? -0.9 : 0.9), Q[1][3] - 1.5, 0, [0.9, 0.9, 0.35]); T(f, 1, far, 0.55); });
    [[2, 0], [3, 1], [4, 2]].forEach(([i, q]) => room(t + '-store-' + q, Q[i], (R, f) => { R.along(far, q === 1 ? 1.9 : 0.72, q === 1 ? 0.6 : 0.7, (n) => (q === 0 ? S.pot('water', n) : q === 1 ? S.sacks(5, n + 3) : S.base(n)), { share: 0.75, h: 0.8 }); T(f, i, near, 0.3); }));
    room(t + '-long', Q[6], (R, f) => { R.along('s', 1.9, 0.6, (i) => W.rack(1.9, i % 2, 31 + i), { share: 0.6, h: 2 }); T(f, 6, 'n', 0.5); }); }
  yield;
  { const mat = apaComplete(taPlain(0xd9d0bd, 0.85)); site.userData.ready = Promise.all([-1, 1].map((q) => statue('ibex', mat, { at: [0, 0, 0], turn: Math.PI, tone: 0.5 + q * 0.1 }).then((o) => { const l = new LOD(); l.position.set(APA.cx + IBEX.x, floorY(IBEX.x) - 0.043, APA.cz + IBEX.z + q * 1.62); o.userData.noCollide = true; l.addLevel(o, 0); l.addLevel(new Object3D(), 34); site.add(l); }))); }
  // ---- the stores: the royal furniture, stacked and covered; the eastern group as found, the western alike by symmetry, the central one nearly bare in the finds
  const seats = (R, f, r, s, n) => { R.along(s, 0.86, 0.86, (i) => (i % 3 === 0 ? S.stacked(F, 0) : i % 3 === 1 ? S.stacked(F, 1) : W.bale(0.7, 0.55, 0.5, [0x7d342b, 0x36495f, 0xbfae88][i % 3])), { max: n, share: 0.85, h: 1.1, gap: 0.12 }); };
  const E = [...PLAN.ST.rooms.slice(11).map(uv)], WG = PLAN.ST.west.map(uv), one = (n, r, i) => room(n + i, r, (R, f) => { const wide = r[1] - r[0] > r[3] - r[2];
    if (i === 0) { R.along('s', 2.1, 0.9, () => F.couch([0x7a2a22, 0x2f4668][Math.floor(k() * 2)], 0x9a7a3c), { max: 3, share: 0.8, h: 0.8 }); seats(R, f, r, 'n', 5); torch(f, r, 'n', (r[0] + r[1]) / 2); torch(f, r, wide ? 'e' : 'n', wide ? (r[2] + r[3]) / 2 : (r[0] + r[1]) / 2); return; }
    const side = i % 2 ? 'e' : 'w'; if (i === 1) { R.along('s', 1.1, 1.5, () => throne(), { max: 1, h: 1.8, gap: 0 }); seats(R, f, r, side, 6); } else if (i === 2) R.along(side, 2.0, 0.55, (q) => W.rack(2.0, 0, 41 + q), { h: 2 }); else if (i === 3) R.along(side, 2.0, 0.55, (q) => W.rack(2.0, 1, 51 + q), { h: 2 }); else { R.along(side, 1.1, 0.6, () => F.chest(), { h: 0.6, share: 0.9, max: 5 }); f.put(S.canteen(1).rotateX(-1.5), (r[0] + r[1]) / 2, r[2] + 1.6, 0.6, 0.07); }
    torch(f, r, side === 'e' ? 'w' : 'e', r[2] + (r[3] - r[2]) * 0.45); });
  yield;
  for (const [i, r] of E.entries()) { one('store-e', r, i); yield; } for (const [i, r] of WG.entries()) { one('store-w', r, i); yield; }
  yield;
  [5, 6, 7, 8, 9].forEach((q, i) => { const r = uv(PLAN.ST.rooms[q]); room('store-m' + i, r, (R, f) => { if (i === 0) seats(R, f, r, 'n', 4); else if (i < 4) R.along(i % 2 ? 'e' : 'w', 1.1, 0.6, () => F.chest(), { max: 2, h: 0.6, share: 0.7 }); torch(f, r, i ? (i % 2 ? 'w' : 'e') : 's', i ? (r[2] + r[3]) / 2 : (r[0] + r[1]) / 2 + 1.5); }); });
  // the vestibules behind the hall: guards' benches, spears
  [0, 1].forEach((i) => { const r = uv(PLAN.ST.rooms[i]); room('vestibule-' + i, r, (R, f) => { R.along('s', 2.4, 0.5, () => S.bench(2.4), { max: 3, share: 0.5, h: 0.4 }).along('n', 1.9, 0.95, (q) => W.arms(1.8, 70 + q + i), { max: 2, share: 0.4, h: 2 }); for (const p of [0.15, 0.4, 0.65, 0.9]) torch(f, r, 's', r[0] + p * (r[1] - r[0]) + 0.7); }, 46); });
  // the floors: mud with a greenish-grey finish, like the hall's (the report p. 72 f.), over the platform's paving; the doorways' too
  { const b = new SB(), all = Object.values(PLAN).flatMap((q) => [...q.rooms, ...(q.west || []), ...q.doors]); floors(b, all, (x) => floorY(x - APA.cx) - 0.05, { up: 0.012, s: 3, e: 0.02 }); const o = new Mesh(b.build(), apaComplete(gateGroundMaterial('plaster', { foot: -50, top: 90, color: 0xbab5a9 }), { plaster: true })); o.name = 'apadana-rooms-floor'; o.userData.noCollide = true; site.add(o); }
  yield;
  roomFires('apadana', flames); site.add(fires(flames, { w: 0.34, h: 0.5, day: 0.8 })); return site;
});
export const meta = {
  id: 'persepolis-site/apadana-stores-inside', name: { fa: 'درون برج‌ها و انبارهای آپادانا (کامل)', en: 'Inside the Apadana\'s towers and stores as built' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 111, d: 111, h: 2.4 }, sources: ['places/persepolis-site/NOTES.md#the-soldiers-quarters-the-towers-and-the-stores'], budget: { tris: 600000 },
};
export function build(ctx = {}) { return apadanaStoresInside(ctx.era ?? 'complete'); }
