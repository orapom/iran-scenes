// The short way from the upper hall's south-west corner door to the resting room (the visitors' walk-through, 7:54-8:10): cream walls over a panelled dado, a
// skirting and a floor of rose-honey marble, a gilt wall light. A white door in its west side leads on to the service corridor, which is not built: closed. How deep
// and wide it is follows from the rooms round it; its ceiling was never seen: plain.
import { Group } from 'three';
import { Room } from '../soup.js';
import { roomEnv } from '../light.js';
import { PAS as R, DOORS_UP } from '../plan.js';
import { sides, shift, wall, dado, casing, ceiling, floorPane, WHITE } from '../room-shell.js';
import { stuffs } from './stuffs.js';
import { bench, meshes, put } from '../props/kit.js';
import { sconce } from '../props/sconce.js';
import { giltDoor } from './gilt-door.js';

export const meta = {
  id: 'saadabad-palace/white-palace-resting-passage', name: { fa: 'راهروی اتاق استراحت', en: 'White Palace: passage to the resting room' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 3.3, d: 3.0, h: 4.2 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-first-floor', 'places/saadabad-palace/refs/white-palace (156)'], budget: { tris: 9000 },
};
const SY = 1.9, SC = [R.x1, 4.0];
let E_ = null; export const env = () => E_ ||= roomEnv({ up: true, box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf6dfb4, ambK: 0.42, dayAmb: 0.05, wall: 0xcdb48a, lamps: [[SC[0] - 0.34, SY + 0.2, SC[1], 2.6]], days: [[DOORS_UP.resting.c, 2, R.z1 + 1.5, 2.5]] });
export const halos = () => [[SC[0] - 0.2, SY + 0.14, SC[1], 1.8]];
export function room() {
  const M = stuffs(env()), g = new Group(), s = new Room(), l = new Room(), f = new Room(), o = new Room(), B = bench(), W = sides(R), hole = (sd, D) => [{ u0: sd.U(D.c) - D.w / 2, u1: sd.U(D.c) + D.w / 2, h: D.h }]; g.name = 'resting-passage';
  for (const [k, h] of [['N', hole(W.N, DOORS_UP.passage)], ['S', hole(W.S, DOORS_UP.resting)], ['W', []], ['E', []]]) { wall(s, 0xd9c49a, W[k], 0, R.ceil, h); dado(s, l, W[k], k === 'W' ? [{ u0: -0.7, u1: 0.7, h: 3 }] : h, 0.95, { ...WHITE, col: 0xddd0ae }, 0.9); }
  casing(s, l, shift(W.S.at, W.S.U(DOORS_UP.resting.c)), DOORS_UP.resting.w, DOORS_UP.resting.h, { T: 0 }); casing(s, l, W.W.at, 1.3, 2.7, { T: 0 }); giltDoor(s, l, W.W.at, 1.3, 2.7, 0.0, { line: null });
  ceiling(s, o, R, 0, 0xe2dac6); floorPane(f, R, 0xf0c8a4); put(B, SC[0], SY, SC[1], -Math.PI / 2, (Q) => sconce(Q, true));
  g.add(s.mesh(M.paint, 'passage-walls'), f.mesh(M.honeyfloor, 'passage-floor'), l.mesh(M.gilt, 'passage-handles'), ...meshes(B, M, 'passage')); return g;
}
export function build() { return room(); }
