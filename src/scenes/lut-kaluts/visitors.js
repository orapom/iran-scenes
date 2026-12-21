// Visitors in the corridor: small groups walk out from the cars to look at the kaluts, as in the photos (w5: groups of
// four to eight on the floor between the kaluts). People come from the shared library (src/lib/people.js), dressed as
// Iranian day-trippers: manteaus and scarves, shirts, jackets, t-shirts, a few children.
import { makePeople } from '../../lib/people.js';

export const meta = {
  id: 'lut-kaluts/visitors', name: { fa: 'بازدیدکنندگان', en: 'Visitors' }, kind: 'person', place: 'lut-kaluts', made: 'code',
  size: { w: 30, d: 60, h: 1.8 }, sources: ['refs/web/w5.jpg'], budget: { tris: 40000 },
};

export function visitors(L, ctx = {}) {
  const ground = (x, z) => L.land(x, z);
  const people = makePeople({
    points: [
      // a group of six walking down the corridor ahead, and a pair stopped to take pictures nearer the right kalut
      [-3, 0, -78], [-1.6, 0, -79.5], [-0.2, 0, -77.6], [1.2, 0, -80.2], [-2.3, 0, -81.4], [0.6, 0, -82.6],
      [22, 0, -118], [23.1, 0, -118.6],
    ].map(([x, , z], i) => ({ x, y: ground(x, z), z, rot: i < 6 ? Math.PI + (i % 3 - 1) * 0.2 : -0.9 + i * 0.3, pose: i < 6 ? 'walk' : (i === 6 ? 'phone' : 'stand') })),
    palette: 'city', mix: { manteau: 0.35, shirt: 0.2, jacket: 0.15, tshirt: 0.2, boy: 0.05, girl: 0.05 },
    seed: 23, ground, move: false, still: !!ctx.STILL,
  });
  people.group.name = 'visitors';
  return people;
}

export function build(ctx) { return visitors({ land: () => 0 }, ctx).group; }
