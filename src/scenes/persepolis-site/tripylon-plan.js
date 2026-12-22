// The Tripylon (the Central Palace, the report's Council Hall; part 7): the measured plan, in the TRIPYLON FRAME: u east, v south (terrace axes), origin at the
// measuring stone in the middle of its hall, y the site's y. Every number with its source and grade: PLAN.md, "Part 7: the Tripylon". Read from the excavation report's drawings: the plan
// of the remains and the reconstructed plan (1:300), the main stairway's elevations (1:150), the columns and the doorways (1:50), the southern stairway (1:30).
import { Group } from 'three';
import { terraceGroup } from './frame.js';

export const TP = {
  cx: 120.4, cz: 195.4,                 // the hall's centre in the terrace frame (satellite and the Apadana's platform, ±1.5 m)
  h: 7.73, c: 2.6, cv: 2.63,            // the hall inside, half; the columns off the axes
  court: 0.02, foot: 0.11, y: 2.74, west: 3.64, harem: -2.4,   // the northern court, the stair's foot, the floor, the western rooms and the southern vestibule, the street by the harem (report levels - 11.71)
  n: -17.77, edge: -20.95, face: -21.28, // the towers' north face, the portico's edge, its parapet's outer face
  beam: 10.0, roof: 12.0, low: 6.4, mid: 10.4,    // over the floor: the beams' bed, the hall's roof, the side rooms', the two corridors' beside the hall (complete state)
};
export const yF = TP.y, yW = TP.west;
export function tripylonGroup(name) { const site = terraceGroup(name), g = new Group(); g.position.set(TP.cx, 0, TP.cz); site.add(g); return { site, g }; }
export const toT = (u, v) => [u + TP.cx, v + TP.cz];

// the doorways' one kind (metres; the fields as in tachara-plan.js)
export const KIND = { A: { w: 2.8, f: [0.177, 0.177], b: 0.70, h: 6.72, up: 0.67, roll: 0.14, cav: 0.95, slab: 0.21, os: 0.48, of: 0.17, fl: 38, foot: 0.145 } };
export const halfW = 2.8 / 2 + 0.354 + 0.7, fullTop = 0.06 + 6.72 + 0.354 + 0.67 + 0.14 + 0.95 + 0.21;
// now: today. The north doorway's jambs carry a lintel put back in new stone; the south keeps its western jamb, the east both
export const FRAMES = [
  { id: 'north', k: 'A', ax: 'u', c: 0, t: -9.13, T: 2.6, rel: 'king', face: -1, now: 'lintel' },
  { id: 'south', k: 'A', ax: 'u', c: 0, t: 9.12, T: 2.6, rel: 'king', face: 1, now: 'one-' },
  { id: 'east', k: 'A', ax: 'v', c: 0, t: 9.05, T: 2.6, rel: 'dais', face: -1, now: 'jambs' },
];
export const place = (f) => (f.ax === 'u' ? (s, y, d) => [f.c + s, y, f.t + d] : (s, y, d) => [f.t + d, y, f.c - s]);

// the walls: r [u0, u1, v0, v1], ax their run, o plain openings [centre, width, height if steps climb through it], f the stone doorway in them; fl the floor beside them, H the height as built; low: today's height over that floor
// (0: nothing left). The western half is restored in low clay walls; of the eastern only traces lay in the ground.
export const WALLS = (() => {
  const L = [], w = (r, ax, o = [], p = {}) => L.push({ r, ax, o, H: TP.low, low: 1.25, fl: yW, ...p }), hall = { H: TP.roof, fl: yF };
  w([-10.53, -7.73, -10.5, 10.48], 'v', [], { ...hall, low: 1.75 }); w([7.73, 10.37, -10.5, 10.48], 'v', [], { ...hall, f: 'east', low: 0.4 });
  w([-7.73, 7.73, -10.5, -7.77], 'u', [], { ...hall, f: 'north', low: 0.42 }); w([-7.73, 7.73, 7.77, 10.48], 'u', [], { ...hall, f: 'south', low: 1.3, lowE: 0.5 });
  for (const s of [-1, 1]) {
    const east = s > 0, q = (a, b) => (east ? [a, b] : [-b, -a]), O = (l) => l.map(([c, ...x]) => [s * c, ...x]), e = { low: east ? 0 : 1.6, fl: yF }, e2 = { low: east ? 0 : 1.35, fl: yF };
    w([...q(7.9, 16.94), TP.n, -14.8], 'u', [], { ...e, H: TP.roof + 1.2, tower: 1 }); w([...q(7.9, 10.53), -14.8, -10.5], 'v', [[-12.65, 1.25]], { ...e, H: TP.roof });
    w([...q(14.33, 16.94), -14.8, 17.9], 'v', east ? [[-13.0, 1.4]] : [[-13.9, 1.35, 3.6], [0.3, 1.5], [14.9, 1.4]], { ...e, H: TP.mid }); w([...q(10.53, 14.33), -11.6, -10.4], 'u', O([[12.4, 1.3]]), { ...e2, H: TP.mid });
    w([...q(7.73, 10.53), 10.48, 17.9], 'v', [], { ...e, H: TP.roof - 1.6 }); w([...q(10.53, 14.33), 9.3, 10.48], 'u', O([[12.5, 1.3]]), { ...e2, H: TP.mid }); w([...q(10.53, 14.33), 16.5, 17.9], 'u', O([[12.6, 1.4, 3.6]]), { ...e2, H: TP.mid });
  }
  w([-17.0, -15.05, 17.9, 32.16], 'v', [[23.2, 1.5, 3.6]], { fl: yF, low: 1.7 }); w([12.96, 15.13, 17.9, 29.47], 'v', [], { fl: yF, low: 0 });
  w([-15.05, 2.4, 28.4, 29.47], 'u', [[0, 2.06]], { fl: yW, low: 0.95 }); w([2.4, 12.96, 28.4, 29.47], 'u', [], { fl: yW, low: 0.3 }); w([-15.05, 15.13, 32.16, 33.4], 'u', [], { fl: yW, low: 1.0 }); w([-2.73 - 1.2, -2.73, 29.47, 32.16], 'v', [[30.8, 1.2]], { low: 0.95 }); w([-33.2, -15.05, 32.16, 33.4], 'u', [[-30.4, 1.4]], { low: 1.0 });
  // the western rooms
  w([-33.2, -31.5, -3.4, 33.4], 'v', []); w([-29.26, -27.6, -3.4, 32.0], 'v', [[1.9, 1.2], [14.9, 1.2]]); w([-27.6, -17.0, 16.6, 18.15], 'u', [[-24.9, 1.2]]); w([-27.6, -17.0, 27.6, 29.0], 'u', []);
  w([-27.6, -16.94, 11.85, 13.5], 'u', [[-22.3, 1.25]]); w([-27.6, -16.94, 3.8, 5.05], 'u', []); w([-25.0, -23.7, -3.4, 3.8], 'v', [[0.2, 1.2]]); w([-45.9, -16.94, -4.66, -3.4], 'u', [[-26.4, 1.2]]);
  w([-27.6, -26.3, -11.6, -4.66], 'v', []); w([-45.9, -16.94, -12.96, -11.6], 'u', [[-21.5, 1.3], [-34.8, 1.4]]); w([-43.0, -42.0, -11.6, -4.66], 'v', [[-8.1, 1.2]]); w([-45.9, -45.0, -11.6, -4.66], 'v', []); w([-35.9, -34.8, -11.6, -4.66], 'v', [[-6.0, 1.2]]);
  return L;
})();
// the columns: hall and porticoes in stone; the courtyard's two porches smaller, under horned beasts; the western rooms' wooden shafts
export const COLS = [...[-1, 1].flatMap((i) => [-1, 1].map((j) => [i * TP.c, j * TP.cv, 'hall'])), ...[-1, 1].map((i) => [i * TP.c, -15.5, 'north']), ...[-1, 1].map((i) => [i * TP.c, 15.8, 'south'])];
export const PORCH = [-1, 1].flatMap((i) => [21.3, 25.0].map((v) => [i * 9.45, v]));
export const WOOD = [[-24.3, 20.9], [-20.6, 20.9], [-24.3, 24.6], [-20.6, 24.6], [-24.0, 8.45], [-20.5, 8.45], [-23.2, -8.1], [-19.8, -8.1], [-32.6, -8.1], [-29.8, -8.1], [-40.1, -8.1], [-37.6, -8.1]];
// the floors: [u0, u1, v0, v1, y, today: 1 here, 0 washed away]
export const FLOORS = [[-7.9, 7.9, TP.edge, -10.5, yF, 1], [-7.8, 7.8, -10.5, 10.5, yF, 1], [-7.8, 7.8, 10.48, 17.95, yF, 1], [7.75, 10.4, -1.4, 1.4, yF, 1], [-15.1, 13.0, 17.9, 28.45, yF, 1], [-14.4, -10.4, -14.85, -10.5, yF, 1], [-14.4, -10.4, -10.5, 16.6, 3.69, 1], [-17, 15.1, 28.4, 32.2, yW, 1],
  [-33, -16.9, -3.5, 33.4, yW, 1], [-45.9, -16.9, -11.7, -3.5, 3.75, 1], [-45.9, -16.9, -15.85, -11.6, 3.83, 1], [10.4, 14.4, -14.85, 16.6, 3.0, 0]];
// ---------------------------------------------------------------- the main stairway: x from the axis outward (both wings alike), z northward from the hall's middle
export const NS = {
  R: (TP.y - TP.foot) / 30, x0: 3.63, x1: 10.5, x2: 13.52, x3: 13.85, xh: 7.9,        // the lower flight's foot and head, the landing's end inside and out, the upper flight's head
  zA: 17.77, zB: 20.95, zC: 21.28, zD: 24.35, zE: 24.7, par: 0.70,                      // the tower's face, the portico parapet, the lower flight, the outer parapet; the parapet over the steps
  low: 20, mid: 22, all: 30,
};
NS.T = (NS.x1 - NS.x0) / 19; NS.L1 = TP.foot + 20 * NS.R; NS.L2 = TP.foot + 22 * NS.R;
export const step = (n) => TP.foot + n * NS.R;
// ---------------------------------------------------------------- the southern stairway, six steps up from the courtyard to the vestibule
export const SS = { half: 1.225, par: 0.265, foot: 25.45, head: 27.6, wall: 28.4, n: 6, R: (yW - yF) / 6 };
export const meta = {
  id: 'persepolis-site/tripylon-plan', name: { fa: 'پلان کاخ سه‌دروازه', en: 'The Tripylon, its plan' }, kind: 'terrain', place: 'persepolis-site', made: 'code',
  size: { w: 63, d: 58, h: 0.1 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-7-the-tripylon'],
};
// the plan drawn flat, for the part viewer
export async function build() {
  const { BoxGeometry, Mesh, MeshStandardMaterial, CylinderGeometry } = await import('three'), g = new Group(), m = new MeshStandardMaterial({ color: 0x9a8f7c });
  for (const { r: [a, b, c, d] } of WALLS) g.add(new Mesh(new BoxGeometry(b - a, 0.1, d - c).translate((a + b) / 2, 0.05, (c + d) / 2), m));
  for (const [u, v] of [...COLS, ...PORCH, ...WOOD]) g.add(new Mesh(new CylinderGeometry(0.5, 0.5, 0.1, 16).translate(u, 0.05, v), m));
  return g;
}
