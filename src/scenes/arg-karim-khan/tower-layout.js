// The corner towers inside and their distance from the corner halls, read from the conservation study's Figure 4 and the
// 1:500 plan. Everything is an offset from the tower's centre toward the court: `a` along the north axis, `c` along the east-west
// axis. The round room is 5 m across on both plans. No way into the north-east tower is drawn on either, so it stays shut.
// The three storeys and the winding stair between them are from the encyclopaedia article on the citadel; which way the stair
// turns, its size and the storey heights (13.1 m shared out) are inferred.
export const CENTRE = [45.2, 60.8], TOP = 13.13, ROOM = 2.5, WELL = 1.05, PASS = { half: .62, h: 2.1 };
// hall: where the inner corner of the hall or court beside it stands; aim: the point its way in runs to; z: ground floor
export const TOWERS = {
  nw: { x: 1, y: 1, lean: 0, z: 1.1, hall: [2.6, 4.2], aim: [3.4, 3.0], to: 4.9 },
  sw: { x: -1, y: 1, lean: 0, z: .1, hall: [2.7, 3.35], aim: [3.75, 3.35], to: 5.9 },
  se: { x: -1, y: -1, lean: -5.1, z: 1.1, hall: [2.8, 2.65], aim: [3.75, 3.6], to: 5.9 },
};
export const NE_HALL = [1.9, 5.7];
// the closet on the way into the north-west tower, and its door into the hall
export const CLOSET = { a: [3.2, 6.7], c: [1.9, 3.7], door: [3.5, 4.9] };
// plan angle (x north, y west) of the way in, seen from the tower's centre
export const wayAngle = (t) => Math.atan2(-t.y * t.aim[1], -t.x * t.aim[0]);
// storeys: floor heights and the arc of the stair that leaves each one, always turning the same way
export function storeys(t) {
  const z = [t.z, 5.1, 9.1, TOP], w = wayAngle(t), out = []; let at = w + .62;
  for (let i = 0; i < 3; i++) { const n = Math.round((z[i + 1] - z[i]) / .27), step = .3 / 1.8; out.push({ z: z[i], n, r: (z[i + 1] - z[i]) / n, step, from: at, to: at + n * step }); at += n * step + .62; }
  return { z, flights: out };
}
export const sector = (from, to, r0, r1, n = 14) => [...Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n).map((q) => [r1 * Math.cos(q), r1 * Math.sin(q)]),
  ...Array.from({ length: n + 1 }, (_, i) => to + (from - to) * i / n).map((q) => [r0 * Math.cos(q), r0 * Math.sin(q)])];
// the stairs in the outer wall behind the north and south talars (both sides of each shahneshin): along the wall
export const WALLSTAIR = { u0: 2.25, u1: 8.2, leaf: .75, start: 7.05, door: 7.6 };
