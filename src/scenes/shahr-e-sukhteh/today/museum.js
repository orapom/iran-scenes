// The museum by the highway, whole: the long building with its east wing, the six-sided open court, the octagonal hall, the
// house at its south end, six huts, the garden with its wall, the car park with two long roofs. Outlines from the satellite
// image (B), which lies some 10 m from OpenStreetMap's; every height, window and door is ours (D). Outside only.
import { BoxGeometry, ConeGeometry, Group } from 'three';
import { Kit } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/museum', name: { fa: 'مجموعهٔ موزه', en: 'Museum complex' }, kind: 'building', place: 'shahr-e-sukhteh', made: 'code', size: { w: 210, d: 200, h: 8.5 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 9000 } };
export const MUSEUM = {
  long: [[776, 780.6], [786, 773], [800, 779.4], [800, 790], [788.4, 786], [781.6, 792.4], [782, 801], [789.4, 807.6], [793, 806.6], [787.6, 822.2], [826, 832.6], [818.4, 858.4], [785.4, 845.2], [774.6, 883.6], [757.4, 879], [772.8, 830], [780, 806.6], [770.6, 794]],
  court: [[781.8, 792], [788.6, 786.4], [797, 788], [800.4, 795], [799, 803], [790.6, 808], [782.4, 801.4]],
  hall: [815.4, 788, 13.4], annex: [[824, 775.4], [831.6, 771.8], [835, 780], [828.6, 784.4]],
  lodge: [[743, 883], [769.6, 890.4], [766.4, 900.8], [740, 894.4]],
  huts: [[841, 809.4], [873.6, 802.6], [889, 826.4], [811.4, 898], [830.4, 918.4], [858.6, 913.8]], hut: 4.4, turn: -0.28,
  roofs: [[[694.6, 728.4], [699.4, 730], [684.4, 778], [679.6, 776.4]], [[746.2, 742.6], [752.2, 744], [737, 792.4], [731, 791]]],
  garden: [[681, 780], [719.6, 790.6], [722.6, 838], [712, 890], [652, 872]], park: [[700, 727], [746, 740], [731, 790], [719.6, 790.6], [684, 779]], yard: [[846, 829], [880, 842], [861, 895], [821, 879]],
};
// the octagonal hall can be entered: its walls stand hollow about the room of the finds (museum-room.js), a doorway 1.8 m wide in the middle of the fifth side
const oct = (r) => { const [x, z] = MUSEUM.hall; return Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4 + 0.3) * r, z + Math.sin(i * Math.PI / 4 + 0.3) * r]); }, T = 0.45;
function shellOf() { const [x, z, r] = MUSEUM.hall, O = oct(r), I = oct(r - T / Math.cos(Math.PI / 8)), m = [(O[4][0] + O[5][0]) / 2, (O[4][1] + O[5][1]) / 2], l = Math.hypot(O[5][0] - O[4][0], O[5][1] - O[4][1]), u = [(O[5][0] - O[4][0]) / l, (O[5][1] - O[4][1]) / l], k = Math.hypot(x - m[0], z - m[1]), n = [(x - m[0]) / k, (z - m[1]) / k], at = (a, b) => [m[0] + u[0] * a + n[0] * b, m[1] + u[1] * a + n[1] * b]; return { O, I, m, u, n, at, ring: [at(0.9, 0), O[5], O[6], O[7], O[0], O[1], O[2], O[3], O[4], at(-0.9, 0), at(-0.9, T), I[4], I[3], I[2], I[1], I[0], I[7], I[6], I[5], at(0.9, T)] }; }
export const innerHall = shellOf;
export const hallFloor = (height) => Math.max(...oct(MUSEUM.hall[2]).map(([x, z]) => height(x, z))) + 0.05;
export const inHall = (x, z, r = MUSEUM.hall[2]) => { const a = Math.atan2(z - MUSEUM.hall[1], x - MUSEUM.hall[0]) - 0.3, f = ((a % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4) - Math.PI / 8; return Math.hypot(x - MUSEUM.hall[0], z - MUSEUM.hall[1]) * Math.cos(f) < r * Math.cos(Math.PI / 8); };
export const hallWall = (x, z) => { if (!inHall(x, z, MUSEUM.hall[2] + 0.1) || inHall(x, z, MUSEUM.hall[2] - T - 0.1)) return false; const { m, u, n } = shellOf(), a = (x - m[0]) * u[0] + (z - m[1]) * u[1], b = (x - m[0]) * n[0] + (z - m[1]) * n[1]; return !(Math.abs(a) < 0.9 && b < 2); };
export function museum(height) {
  const k = new Kit(height), M = MUSEUM, y = k.block(M.long, 5.2, { wall: '#cbb999', roof: '#b4b6b4', rim: 0.6 }), W = (a, b, o) => k.windows(M.long[a], M.long[b], y, { h: 1.9, sill: 1.1, gap: 4, ...o });
  W(14, 15); W(15, 16, { door: 3 }); W(16, 17); W(13, 12); W(12, 11); W(11, 10); W(10, 9); W(0, 1, { door: 1 });
  k.fence(M.court, 3, 0.35, '#bfa67e'); const [x, z, r] = M.hall, S = shellOf(), E = S.O, h = k.block(S.ring, 6, { wall: '#cebd9e', roof: '#a9adae', rim: 0 }), lx = S.at(0, T / 2), ly = Math.atan2(-S.u[1], S.u[0]); k.flat(E, h + 6.015, '#a9adae'); k.fence(E, 0.3, 0.2, '#cebd9e', h + 6);
  k.put(new BoxGeometry(1.84, 3.4, T), '#cebd9e', lx[0], h + 4.3, lx[1], ly); k.flat(S.I, h + 0.05, '#b8ab94'); k.flat(S.I, h + 5.6, '#e9e4d8'); for (const e of [-1, 1]) { const p = S.at(e * 1.02, T + 0.72); k.put(new BoxGeometry(1.4, 2.5, 0.06), '#5d4a3a', p[0], h + 1.3, p[1], ly + Math.PI / 2 + e * 0.05); }
  k.put(new ConeGeometry(r * 0.97, 2.2, 8, 1, true), '#a9b0b3', x, h + 7.1, z, Math.PI / 2 - 0.3 - Math.PI / 4 * 0); for (let i = 0; i < 8; i++) if (i !== 4) { k.windows(E[i], E[(i + 1) % 8], h, { gap: 5, w: 1.6, h: 2.4, sill: 1.4 }); k.windows(S.I[i], S.I[(i + 1) % 8], h, { gap: 5, w: 1.6, h: 2.4, sill: 1.4 }); }
  k.block(M.annex, 3.4, { roof: '#d9d8d2' }); const l = k.block(M.lodge, 3.4, { roof: '#cfd0cc' }); k.windows(M.lodge[3], M.lodge[2], l, { door: 3 }); k.windows(M.lodge[0], M.lodge[1], l);
  for (const [a, b] of M.huts) { const C = Math.cos(M.turn) * M.hut, S = Math.sin(M.turn) * M.hut, R = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [a + u * C + v * S * 0.86, b - u * S + v * C * 0.86]), q = k.block(R, 2.9, { wall: '#d2c3a4', roof: '#e2e3df', rim: 0.12 }); k.windows(R[3], R[2], q, { gap: 2.6, door: 1, w: 1.1, h: 1.1 }); k.windows(R[0], R[1], q, { gap: 3 }); }
  for (const R of M.roofs) k.canopy(R, 2.6, '#e6e7e4'); k.fence(M.garden, 1.3, 0.25, '#bda988');
  return k.done('museum');
}
export function build() { const g = museum(() => 0), G = new Group(); g.position.set(-770, 0, -820); G.add(g); return G; }
