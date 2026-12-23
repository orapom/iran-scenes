// The museum by the highway, whole: the long building with its east wing, the six-sided open court, the octagonal hall, the
// house at its south end, six huts, the garden with its wall, the car park with two long roofs. Outlines from the satellite
// image (B), which lies some 10 m from OpenStreetMap's; every height, window and door is ours (D). Outside only.
import { ConeGeometry, Group } from 'three';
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
export function museum(height) {
  const k = new Kit(height), M = MUSEUM, y = k.block(M.long, 5.2, { wall: '#cbb999', roof: '#b4b6b4', rim: 0.6 }), W = (a, b, o) => k.windows(M.long[a], M.long[b], y, { h: 1.9, sill: 1.1, gap: 4, ...o });
  W(14, 15); W(15, 16, { door: 3 }); W(16, 17); W(13, 12); W(12, 11); W(11, 10); W(10, 9); W(0, 1, { door: 1 });
  k.fence(M.court, 3, 0.35, '#bfa67e'); const [x, z, r] = M.hall, oct = Array.from({ length: 8 }, (_, i) => [x + Math.cos(i * Math.PI / 4 + 0.3) * r, z + Math.sin(i * Math.PI / 4 + 0.3) * r]), h = k.block(oct, 6, { wall: '#cebd9e', roof: '#a9adae', rim: 0.3 });
  k.put(new ConeGeometry(r * 0.97, 2.2, 8, 1, true), '#a9b0b3', x, h + 7.1, z, Math.PI / 2 - 0.3 - Math.PI / 4 * 0); for (let i = 0; i < 8; i++) k.windows(oct[i], oct[(i + 1) % 8], h, { gap: 5, w: 1.6, h: 2.4, sill: 1.4, door: i === 4 ? 0 : undefined });
  k.block(M.annex, 3.4, { roof: '#d9d8d2' }); const l = k.block(M.lodge, 3.4, { roof: '#cfd0cc' }); k.windows(M.lodge[3], M.lodge[2], l, { door: 3 }); k.windows(M.lodge[0], M.lodge[1], l);
  for (const [a, b] of M.huts) { const C = Math.cos(M.turn) * M.hut, S = Math.sin(M.turn) * M.hut, R = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [a + u * C + v * S * 0.86, b - u * S + v * C * 0.86]), q = k.block(R, 2.9, { wall: '#d2c3a4', roof: '#e2e3df', rim: 0.12 }); k.windows(R[3], R[2], q, { gap: 2.6, door: 1, w: 1.1, h: 1.1 }); k.windows(R[0], R[1], q, { gap: 3 }); }
  for (const R of M.roofs) k.canopy(R, 2.6, '#e6e7e4'); k.fence(M.garden, 1.3, 0.25, '#bda988');
  return k.done('museum');
}
export function build() { const g = museum(() => 0), G = new Group(); g.position.set(-770, 0, -820); G.add(g); return G; }
