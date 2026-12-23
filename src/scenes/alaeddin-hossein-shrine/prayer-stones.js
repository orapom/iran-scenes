// The clay tablet (mohr) a Shia worshipper lays the forehead on: one before everybody at prayer, and the long green runner laid
// before each row in the great hall, the tablets on it (dh-hall-prayer: round, buff, about 65 mm across and 20 mm thick; runner about 0.35 m).
import { BoxGeometry, LatheGeometry, Matrix4, Vector2 } from 'three';
import { inside } from './inside.js';
import { FLOOR } from './inner-plan.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/prayer-stones', name: { fa: 'مهر نماز و پارچهٔ سبز جلوی صف‌ها', en: 'Clay prayer tablets and the green runner before the rows' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.065, d: 0.065, h: 0.02 },
  sources: ['NOTES.md#people-at-prayer', 'dh-hall-prayer'],
  budget: { tris: 14000 },
};
// where the forehead comes down, metres before the person's own point: kneeling already, or still on the feet
export const REACH = { sujud: 0.53, ruku: 0.95, prayStand: 0.95 };
const R = 0.0325, H = 0.02, LIFT = 0.011;
// a pressed tablet: bevelled edge, a raised rim, a shallow dished face
const turn = (L) => new LatheGeometry(L.map(([x, y]) => new Vector2(x, y)).reverse(), 20).toNonIndexed();
const rim = () => { const g = turn([[R * 0.8, H - 0.003], [R * 0.84, H], [R * 0.93, H], [R, H - 0.003], [R, 0.002], [R * 0.94, 0]]); g.computeVertexNormals(); return g; };
const dish = () => { const g = turn([[0, H - 0.0026], [R * 0.3, H - 0.0014], [R * 0.36, H - 0.003], [R * 0.8, H - 0.003]]); g.computeVertexNormals(); return g; };

// people: [x, z, rot, pose][]; rows: [x, z (the row's middle), rot, length][]
export function prayerStones(ctx, people, rows = []) {
  const { M } = inside(ctx), B = new Bag('prayer-stones'), T = rim(), I = dish(), at = (x, z, rot, d, side = 0, y = 0) => new Matrix4().makeRotationY(rot).setPosition(x + Math.sin(rot) * d + Math.cos(rot) * side, y, z + Math.cos(rot) * d - Math.sin(rot) * side);
  for (const [x, z, rot, len] of rows) B.add(M.runner, new BoxGeometry(len, LIFT, 0.35), at(x, z, rot, REACH.prayStand + 0.02, 0, FLOOR + LIFT / 2));
  people.forEach(([x, z, rot, pose], i) => { const j = Math.sin(i * 12.99 + x * 7.1) * 0.5; if (!REACH[pose]) return; const m = at(x, z, rot, REACH[pose] + (pose === 'sujud' ? 0 : j * 0.07), pose === 'sujud' ? 0 : Math.sin(i * 4.7 + z) * 0.03, FLOOR + (rows.length ? LIFT : 0.001)); B.add(M.mohr, T.clone(), m); B.add(M.mohrIn, I.clone(), m); });
  return B.group(false);
}
export function build(ctx) { return prayerStones(ctx, [[0, 0, 0, 'prayStand'], [0.7, 0, 0, 'prayStand']], [[0.35, 0, 0, 1.6]]); }
