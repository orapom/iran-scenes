// The visitor building at the south-east foot of the mound: a long north block and an east wing round a planted court, round
// sunshades on the north, the asphalt car park on the east. Outlines from the satellite image (B); heights are ours (D).
import { ConeGeometry, CylinderGeometry, Group } from 'three';
import { Kit } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/visitor-building', name: { fa: 'ساختمان بازدیدکنندگان', en: 'Visitor building' }, kind: 'building', place: 'shahr-e-sukhteh', made: 'code', size: { w: 33, d: 52, h: 4.4 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#today'], budget: { tris: 6000 } };
export const RING = [[672.2, 116.6], [700, 116.6], [700.2, 126.6], [705, 126.8], [704.4, 151.4], [695, 153.4], [693.8, 129.6], [672.6, 129.4]];
export const COURT = [[676.6, 129.6], [693.8, 129.6], [694.2, 147], [677, 147]], PARK = [[709.4, 92.8], [756, 94], [753, 136], [709, 134.8]];
export const SHADES = [[685.2, 101.6, 2.3], [690.6, 107.8, 2.8], [697.2, 104.2, 2.6], [699, 108.6, 2.3], [691.2, 113.4, 2.3], [697.5, 113.7, 2.3], [704.2, 117.2, 2.8], [704, 122.6, 2.6]];
export function visitorBuilding(height) {
  const k = new Kit(height), y = k.block(RING, 3.8, { wall: '#d1c2a4', roof: '#cfc6b4', rim: 0.5 }), w = (i, j, o) => k.windows(RING[i], RING[j], y, o);
  w(0, 1, { gap: 3.4, door: 3 }); w(3, 4, { gap: 3.2, door: 3 }); w(6, 7, { gap: 3.2, door: 2 }); w(5, 6, { gap: 3.4, door: 4 }); w(7, 0, { gap: 3.6 });
  // the court: low walls, four beds, a paved cross between them
  k.fence([COURT[3], COURT[0], COURT[3]], 0.9, 0.25, '#d1c2a4').fence([COURT[3], COURT[2], COURT[3]], 0.9, 0.25, '#d1c2a4');
  for (const [a, b, c, d] of [[677.6, 131, 684.6, 137.4], [686.6, 131, 693, 137.4], [677.6, 139.4, 684.6, 146], [686.6, 139.4, 693, 146]]) k.fence([[a, b], [c, b], [c, d], [a, d]], 0.18, 0.16, '#b7ab98');
  for (const [x, z, r] of SHADES) { const g = height(x, z); k.put(new ConeGeometry(r, 0.75, 20, 1, true), '#96664a', x, g + 2.75, z); k.put(new CylinderGeometry(r, r, 0.12, 20, 1, true), '#875840', x, g + 2.34, z); k.put(new CylinderGeometry(0.06, 0.06, 2.9, 6), '#6d5a48', x, g + 1.45, z); k.put(new CylinderGeometry(0.5, 0.5, 0.06, 12), '#b98f64', x, g + 0.72, z); for (let i = 0; i < 4; i++) k.put(new CylinderGeometry(0.19, 0.19, 0.44, 8), '#a07a55', x + Math.cos(i * 1.57 + 0.6) * 1.1, g + 0.22, z + Math.sin(i * 1.57 + 0.6) * 1.1); }
  return k.done('visitor-building');
}
export function build() { const g = visitorBuilding(() => 0), G = new Group(); g.position.set(-688, 0, -125); G.add(g); return G; }
