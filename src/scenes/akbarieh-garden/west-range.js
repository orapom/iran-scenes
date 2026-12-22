// The buildings west of the mansion (itto-09, lastsecond-06, lastsecond-16): a paved terrace over an arcade of white
// niches, reached by a stair that turns on a landing; two brick blocks set back on it; and the long two-storey range
// that goes on along the entrance court, today the museums.
import { CylinderGeometry, Group } from 'three';
import { arch, Masonry, rectangle } from './geometry.js';
import { WEST as W } from './layout.js';
import { cornice, door, recess, sash } from './mansion.js';
import { kit } from './kit.js';
import { box } from './colliders.js';

export const meta = {
  id: 'akbarieh-garden/west-range', name: { fa: 'ساختمان‌های غربی و ایوان روی طاق‌نماها', en: 'West range and arcaded terrace' },
  kind: 'building', place: 'akbarieh-garden', made: 'code', size: { w: 61, d: 13, h: 8 },
  sources: ['places/akbarieh-garden/NOTES.md#the-west-side', 'refs/itto-09.jpg', 'refs/lastsecond-06.jpg', 'refs/lastsecond-16.jpg'],
  budget: { tris: 45000 },
};
const PALE = 0xf1e2cb, S = W.stair;

// one run of the arcade: brick piers, plaster panels each with a round-headed niche, a brick band and coping above
function arcade(b, m, x0, x1, count, postEvery) {
  const z = W.front, pitch = (x1 - x0) / count, pier = 0.5, head = 2.5;
  for (let i = 0; i <= count; i++) {
    const x = x0 + i * pitch, e = i === 0 ? pier / 4 : i === count ? -pier / 4 : 0;
    b.box(m.brick, x + e, head / 2, z - 0.11, e ? pier / 2 : pier, head, 0.22, PALE);
    b.box(m.brick, x + e, 0.12, z - 0.09, (e ? pier / 2 : pier) + 0.06, 0.24, 0.26, 0xc9b094);
  }
  for (let i = 0; i < count; i++) {
    const x = x0 + (i + 0.5) * pitch, w = pitch - pier, hole = arch(x, 0.14, w - 0.16, 1.62, (w - 0.16) * 0.48, false, 16);
    b.face(m.plaster, rectangle(x, 0, w, head), [hole], z - 0.12, 0xeadcc4);
    recess(b, hole, m.plaster, z - 0.12, 0.85, m.plaster, 0xe2d3ba, [], 0xd9c9b0);
    b.box(m.brick, x, 0.07, z - 0.5, w, 0.14, 0.9, 0xbfa88c);
  }
  b.box(m.brick, (x0 + x1) / 2, (head + W.top) / 2, z - 0.13, x1 - x0, W.top - head, 0.26, PALE);
  b.box(m.stone, (x0 + x1) / 2, W.top + 0.03, z - 0.13, x1 - x0, 0.06, 0.34, 0xcdbfa9);
  // the railing: thin white bars between low brick posts
  const bars = Math.round((x1 - x0) / 0.13);
  for (let i = 0; i <= count; i += postEvery) {
    const x = Math.min(x1 - 0.18, Math.max(x0 + 0.18, x0 + i * pitch));
    b.box(m.brick, x, W.top + 0.48, z - 0.13, 0.34, 0.9, 0.3, 0xe3cfb2); b.box(m.stone, x, W.top + 0.96, z - 0.13, 0.4, 0.07, 0.36, 0xcdbfa9);
    if (i) b.add(new CylinderGeometry(0.05, 0.05, W.top - 0.1, 8).translate(x + 0.02, W.top / 2, z + 0.06), m.gateSteel, true, 0x8d9092);
  }
  for (const y of [0.18, 0.84]) b.box(m.gateSteel, (x0 + x1) / 2, W.top + y, z - 0.13, x1 - x0, 0.03, 0.03);
  for (let i = 1; i < bars; i++) b.box(m.gateSteel, x0 + i * (x1 - x0) / bars, W.top + 0.5, z - 0.13, 0.014, 0.66, 0.014);
}

export function westRange(m) {
  const group = new Group(), walk = new Group(), walls = new Group(), b = new Masonry(group);
  group.name = 'West range'; walk.name = 'West range floors'; walls.name = 'West range walls';
  const { front, back, top } = W, mid = (front + back) / 2, dz = front - back, end = W.gate.x;
  arcade(b, m, W.x0, S.x0, 13, 2);
  arcade(b, m, S.x1, end, 3, 3);
  // terrace paving; the bay behind the stair's head runs back between the two blocks
  const deck = (x0, x1, z0, z1) => { b.box(m.path, (x0 + x1) / 2, top - 0.06, (z0 + z1) / 2, x1 - x0, 0.12, z0 - z1, 0xe2d2ba); box(walk, x0, x1, 0, top, z1, z0); };
  deck(W.x0, S.x0, front - 0.2, back); deck(S.x1, end, front - 0.2, back); deck(W.far.x1, W.near.x0, back, back - 4);
  const head = front - S.count * S.run;   // the stair's head: from here the terrace runs through from side to side
  deck(S.x0, S.x1, head, back);
  b.face(m.brick, rectangle((W.far.x1 + W.near.x0) / 2, top, W.near.x0 - W.far.x1, 2.6), [], back - 4, 0xe6d2b6);
  door(b, m, (W.far.x1 + W.near.x0) / 2, top + 0.04, 1.1, 2.1, back - 3.95);
  // the stair: four steps along the wall up to a landing, then a flight straight in between two brick cheeks
  const z1 = front + S.out, lx = 37.6, rise = (top - S.land) / S.count;
  b.box(m.brick, (lx + S.x1) / 2, S.land / 2 - 0.03, front + S.out / 2, S.x1 - lx, S.land - 0.06, S.out, 0xe9d7bc);
  b.box(m.stone, (lx + S.x1) / 2, S.land - 0.03, front + S.out / 2, S.x1 - lx + 0.06, 0.06, S.out + 0.06, 0xd9ccb8);
  box(walk, lx, S.x1, 0, S.land, front, z1);
  for (let i = 0; i < 4; i++) {
    const h = S.land * (4 - i) / 5, x0 = S.x1 + i * 0.35;
    b.box(m.stone, x0 + 0.175, h / 2, front + S.out / 2, 0.35, h, S.out, 0xdccfba); box(walk, x0, x0 + 0.35, 0, h, front, z1);
  }
  for (let i = 0; i < S.count; i++) {
    const h = S.land + rise * (i + 1), z = front - i * S.run;
    b.box(m.stone, (S.x0 + S.x1) / 2, h / 2, z - S.run / 2, S.x1 - S.x0, h, S.run, i % 2 ? 0xd9ccb7 : 0xe2d6c2); box(walk, S.x0, S.x1, 0, h, z - S.run - 0.02, z);
  }
  for (const [x, s] of [[S.x0, 1], [S.x1, -1]]) {
    b.box(m.brick, x - s * 0.02, top / 2, mid, 0.04, top, dz, 0xe6d3b7);
    b.box(m.gateSteel, x - s * 0.06, top + 0.84, (front + head) / 2 - 0.1, 0.03, 0.03, front - head - 0.2); for (let z = front - 0.4; z > head; z -= 0.16) b.box(m.gateSteel, x - s * 0.06, top + 0.42, z, 0.014, 0.84, 0.014);
    box(walls, x - 0.06, x + 0.06, top + 0.05, top + 1.6, head + 0.05, front);
  }
  box(walls, W.x0, S.x0, top + 0.05, top + 1, front - 0.3, front); box(walls, S.x1, end, top + 0.05, top + 1, front - 0.3, front);
  box(walls, W.x0, S.x0, 0, top - 0.4, front - 0.4, front); box(walls, S.x1, end, 0, top - 0.4, front - 0.4, front);
  // the end of the terrace, seen from the entrance court, its parapet stepping down to the pier (lastsecond-06)
  b.transform.makeRotationY(Math.PI / 2).setPosition(end, 0, 0);
  b.face(m.brick, [[-front, -0.45], [-back, -0.45], [-back, top + 0.1], [-front - (front - back) * -0.25, top + 0.1], [-front - (front - back) * -0.25, top - 0.25], [-front, top - 0.25]], [], 0, PALE);
  b.transform.identity();
  b.box(m.gateSteel, end - 0.05, top + 0.84, mid - 0.3, 0.03, 0.03, dz - 0.9); for (let z = front - 0.8; z > back; z -= 0.16) b.box(m.gateSteel, end - 0.05, top + 0.42, z, 0.014, 0.84, 0.014);
  box(walls, end - 0.12, end + 0.05, -0.5, top + 1, back, front);

  // the two blocks set back on the terrace
  const block = (x0, x1, h, openings, low = top) => {
    const c = (x0 + x1) / 2;
    b.face(m.brick, rectangle(c, low, x1 - x0, h - low), openings, back, PALE);
    for (const s of [-1, 1]) {
      b.transform.makeRotationY(s * Math.PI / 2).setPosition(s < 0 ? x0 : x1, 0, 0);
      b.face(m.brick, rectangle(-s * (back - W.depth / 2), 0, W.depth, h), [], 0, 0xdfcbb0); b.transform.identity();
    }
    b.transform.makeTranslation(c, 0, 0); cornice(b, m, x1 - x0, h, back); b.transform.identity();
    b.box(m.clay, c, h - 0.1, back - W.depth / 2 - 0.05, x1 - x0 - 0.04, 0.16, W.depth - 0.1, 0xe0c9ac);
    box(walls, x0, x1, 0, h, back - W.depth, back - 0.02);
  };
  const window = (x, y, w, h, lit) => { const o = arch(x, y, w, y + h - w * 0.36, w * 0.36, false, 12); recess(b, o, m.plaster, back, 0.3, null, 0xf3ece0); sash(b, m, x, y, w, h, back - 0.29, false, true, lit); b.box(m.stone, x, y - 0.04, back + 0.03, w + 0.16, 0.08, 0.14, 0xd9ccb8); return o; };
  const F = W.far, N = W.near, holes = [];
  for (const x of [20.6, 24.4, 28.2, 32, 35.6]) holes.push(window(x, top + 0.95, 0.75, 1.15, false));
  block(F.x0, F.x1, F.h, holes);
  b.box(m.brick, (F.x0 + F.x1) / 2, 6.1, back + 0.02, F.x1 - F.x0, 0.08, 0.08, 0xdcc6a8);
  // the long range: at the entrance court a glazed door or window below and an arched window above in every bay
  const upper = [window(44.4, top + 1.0, 0.95, 1.4, false)], lower = [], bays = 12, pitch = (N.x1 - end) / bays;
  b.transform.identity();
  for (let i = 0; i < bays; i++) {
    const x = end + (i + 0.5) * pitch;
    upper.push(window(x, 4.75, 0.95, 1.75, i % 3 === 1));
    const o = rectangle(x, -0.42, 1.36, 2.62); lower.push(o);
    recess(b, o, m.plaster, back, 0.22, m.wood, 0xe9dfd0, [], 0x8a5a3c); door(b, m, x, -0.4, 1.34, 2.58, back - 0.2, false, i % 2 === 0);
    if (i % 2 === 0) { b.box(m.brick, end + i * pitch + 0.2, 3.6, back + 0.04, 0.4, 8.0, 0.1, 0xeddcc3); b.add(new CylinderGeometry(0.055, 0.055, 7.4, 8).translate(end + i * pitch + 0.52, 3.4, back + 0.08), m.clay, true, 0xd2a58a); }
  }
  block(N.x0, N.x1, N.h, upper, top);
  b.face(m.brick, rectangle((end + N.x1) / 2, -0.45, N.x1 - end, top + 0.45), lower, back, PALE);
  for (const y of [3.7, 7.05]) b.box(m.brick, (N.x0 + N.x1) / 2, y, back + 0.025, N.x1 - N.x0, 0.1, 0.09, 0xdcc6a8);
  b.finish(true);
  return { group, walk, walls };
}

export function build(ctx) {
  const g = westRange(kit(ctx).m).group; g.position.set(-46, 0, 22);
  const holder = new Group(); holder.add(g); return holder;
}
