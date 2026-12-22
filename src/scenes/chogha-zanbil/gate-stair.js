// The stair inside each gate of the ziggurat: from the round-arched doorway in the middle of a side, a vaulted flight
// of fired-brick steps climbs straight in through the first stage to its terrace (the stairs were reached through the
// gates and not seen from outside; NOTES.md#stairs), and from there a second, open flight between brick cheek walls
// goes on up to the top of the second stage, as the south-east stairway does today. Written into the ziggurat's own
// geometry builders, in a side's frame (xo out from the centre, s along the side): `b` takes everything that stands on
// the ground (steps, side walls), `over` what hangs over a hollow (the vault), so that explore mode can walk under it.
//
//   stairY(xo, s)  the height of the stair's tread at a point (null outside the stairway), for the mud core to be cut
//   addGateStair(b, over, k)  one gate's stair on side k
//   build(ctx)  the stair alone (for the part viewer)
import { Mesh, Group, MeshStandardMaterial } from 'three';
import { Builder } from './ziggurat.js';   // used only when called, so the circular import is safe

export const meta = {
  id: 'chogha-zanbil/gate-stair', name: { fa: 'پلکان درون دروازه', en: 'Stair inside the gate' },
  kind: 'building-part', place: 'chogha-zanbil', made: 'code',
  size: { w: 3.2, d: 13.2, h: 12.4 },
  sources: ['NOTES.md#stairs', 'NOTES.md#south-east stairway'],
  budget: { tris: 3000 },
};

// first flight: from the threshold (1.0 m) to the first terrace (6.8 m) in 26 steps of 22.3 x 28.4 cm;
// second flight: from the terrace to the top of the second stage (12.4 m) in 22 steps of 25.5 cm
export const S = {
  door: 52.0, y0: 1.0, n1: 26, rise1: 5.8 / 26, run1: 0.284, y1: 6.8,
  n2: 22, rise2: 5.6 / 22, run2: 0.255, y2: 12.4, half: 1.15, wall: 0.45,
};
S.mid = S.door - S.n1 * S.run1;     // 44.6: where the first flight comes out on the terrace
S.top = S.mid - S.n2 * S.run2;      // 39.0: the top of the second flight

export function stairY(xo, s) {
  if (Math.abs(s) > S.half + S.wall || xo > S.door + 0.25 || xo < S.top - 0.3) return null;
  if (xo >= S.mid) return S.y0 + Math.min(S.n1, Math.ceil((S.door - xo) / S.run1 - 1e-6)) * S.rise1;
  return S.y1 + Math.min(S.n2, Math.ceil((S.mid - xo) / S.run2 - 1e-6)) * S.rise2;
}

export function addGateStair(b, over, k) {
  const h = S.half, w = S.wall;
  // the first flight's steps, solid down to the ground
  for (let q = 0; q < S.n1; q++) {
    const xa = S.door - (q + 1) * S.run1, xb = S.door - q * S.run1 + (q === 0 ? 0.3 : 0), y = S.y0 + (q + 1) * S.rise1;
    b.box(k, xa, xb, 0, y, -h, h, 0, 'ot');
  }
  // the second flight
  for (let q = 0; q < S.n2; q++) {
    const xa = S.mid - (q + 1) * S.run2, xb = S.mid - q * S.run2, y = S.y1 + (q + 1) * S.rise2;
    b.box(k, xa, xb, S.y1 - 0.3, y, -h, h, 0, 'ot');
  }
  // the side walls of the first flight: brick, flush with the terrace
  for (const sg of [-1, 1]) {
    const s0 = sg < 0 ? -h - w : h, s1 = sg < 0 ? -h : h + w;
    b.box(k, S.mid - 0.2, S.door + 0.4, 0, S.y1, s0, s1, 0, sg < 0 ? 'tb' : 'ta');
    // the cheeks of the second flight: stepping up with it, their tops broken
    for (let q = 0; q < 6; q++) {
      const xb = S.mid + 0.2 - q * (S.mid - S.top + 0.2) / 6, xa = xb - (S.mid - S.top + 0.2) / 6;
      const yt = Math.min(S.y2 + 0.4, S.y1 + 0.9 + (S.mid - xa) / S.run2 * S.rise2 - (q % 2) * 0.25);
      b.box(k, xa, xb, S.y1 - 0.3, yt, s0, s1, 0, (sg < 0 ? 'tb' : 'ta') + (q === 0 ? 'o' : ''));
    }
  }
  // the vault over the lower steps: a barrel of brick courses following the flight up, until it meets the terrace
  const steps = 7;
  for (let q = 0; q < S.n1; q++) {
    const xa = S.door - (q + 1) * S.run1, xb = S.door - q * S.run1, spring = S.y0 + q * S.rise1 + 2.25;
    if (spring + h > S.y1 - 0.2) break;
    for (let c = 0; c < steps; c++) {
      const a0 = (c / steps) * Math.PI / 2, a1 = ((c + 1) / steps) * Math.PI / 2;
      const yA = spring + Math.sin(a0) * h, yB = spring + Math.sin(a1) * h, hw = Math.cos(a1) * h;
      over.box(k, xa, xb + 0.01, yA, yB, -h, -hw, 0, 'bu' + (q === 0 ? '' : 'o'));
      over.box(k, xa, xb + 0.01, yA, yB, hw, h, 0, 'au' + (q === 0 ? '' : 'o'));
    }
    over.box(k, xa, xb + 0.01, spring + h, S.y1, -h, h, 0, 'tu');
    over.box(k, xa, xb, spring - 0.01, spring + 0.01, -h, -h + 0.01, 0, 'o');
  }
}

export function build() {
  // the stair alone, on side 0, moved so its foot is at the origin
  const b = new Builder(), over = new Builder();
  addGateStair(b, over, 0);
  const g = new Group(), mat = new MeshStandardMaterial({ color: 0xb07a50, roughness: 0.95 });
  g.add(new Mesh(b.geometry(), mat), new Mesh(over.geometry(), mat));
  g.position.x = -S.door;
  return g;
}
