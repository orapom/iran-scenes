// The short way from the upper hall's south-west corner door to the resting room (the visitors' walk-through, 7:54-8:10): cream walls over a panelled dado, a
// skirting and a floor of rose-honey marble, a gilt wall light. A white door in its west side leads on to the service corridor, which is not built: closed. How deep
// and wide it is follows from the rooms round it; its ceiling was never seen: plain.
import { whole } from '../../../slices.js';
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv } from '../light.js';
import { PAS, DOORS_UP } from '../plan.js';
import { sides, shift, wall, dado, casing, ceiling, floorPane, WHITE } from '../room-shell.js';
import { stuffs, stuffPaints } from './stuffs.js';
import { bench, meshes, meshSteps, put } from '../props/kit.js';
import { sconce } from '../props/sconce.js';
import { giltDoor } from './gilt-door.js';

export const meta = {
  id: 'saadabad-palace/white-palace-resting-passage', name: { fa: 'راهروی اتاق استراحت', en: 'White Palace: passage to the resting room' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 3.3, d: 3.0, h: 4.2 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (156)'], budget: { tris: 9000 },
};
// make(R, north door, south door, id): the same way twice, once for each end of the hall (passage-north.js); inner: the wall with the bedroom's or resting room's door
const SY = 1.9;
export function make(R, Nd, Sd, id, inner) {
  const zm = (R.z0 + R.z1) / 2, out = inner === 'S' ? [Sd.c, 2, R.z1 + 1.5, 2.5] : [Nd.c, 2, R.z0 - 1.5, 2.5]; let E_ = null; const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf6dfb4, ambK: 0.42, dayAmb: 0.05, wall: 0xcdb48a, lamps: [[R.x1 - 0.34, SY + 0.2, zm, 2.6]], days: [out] });
  const halos = () => [[R.x1 - 0.2, SY + 0.14, zm, 1.8]];
  function* steps() {
  yield* stuffPaints();
    const M = stuffs(env()), g = new Group(), s = new Room(), l = new Room(), f = new Room(), o = new Room(), B = bench(), W = sides(R), hole = (sd, D) => [{ u0: sd.U(D.c) - D.w / 2, u1: sd.U(D.c) + D.w / 2, h: D.h }], I = inner === 'S' ? [W.S, Sd] : [W.N, Nd]; g.name = id;
    for (const [k, h] of [['N', hole(W.N, Nd)], ['S', hole(W.S, Sd)], ['W', []], ['E', []]]) { yield; yield; wall(s, 0xd9c49a, W[k], 0, R.ceil, h); yield; dado(s, l, W[k], k === 'W' ? [{ u0: -0.7, u1: 0.7, h: 3 }] : h, 0.95, { ...WHITE, col: 0xddd0ae }, 0.9); }
    yield; casing(s, l, shift(I[0].at, I[0].U(I[1].c)), I[1].w, I[1].h, { T: 0 }); yield; casing(s, l, W.W.at, 1.2, 2.7, { T: 0 }); yield; giltDoor(s, l, W.W.at, 1.2, 2.7, 0.0, { line: null });
    yield; ceiling(s, o, R, 0, 0xe2dac6); yield; floorPane(f, R, 0xf0c8a4); yield; put(B, R.x1, SY, zm, -Math.PI / 2, (Q) => sconce(Q, true));
    yield; g.add(s.mesh(M.paint, id + '-walls')); yield; g.add(f.mesh(M.honeyfloor, id + '-floor')); yield; g.add(l.mesh(M.gilt, id + '-handles')); g.add(...(yield* meshSteps(B, M, id))); return g; } const room = () => whole(steps());
  return { env, halos, room, steps };
}
export const { env, halos, room, steps } = make(PAS, DOORS_UP.passage, DOORS_UP.resting, 'resting-passage', 'S');
export function build() { return room(); }
