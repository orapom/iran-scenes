// The Mas'a's lamps and fans: bell lamps on rods, three rows to a hall and one over the central lanes, one to a bay
// (masa-01, 07, 12); a bright box lamp at every capital; ceiling fans turning between them (masa-13).
import { Group, CylinderGeometry, LatheGeometry, Vector2 } from 'three';
import { ROWS, BAY, BAYS, PIER } from './survey.js';
import { merge, box, repeat } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-lamps', name: { fa: 'چراغ‌ها و پنکه‌های مسعی', en: "Lamps and fans of the Mas'a" }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 306, d: 44, h: 3 }, sources: ['places/masjid-al-haram/notes/masa.md#lamps'], budget: { tris: 60000 },
};
export const LAMP_T = [4.3, 9.5, 14.7, 29.65, 34.85, 40.05];
const cyl = (r0, r1, h, y, n = 10) => { const g = new CylinderGeometry(r0, r1, h, n, 1); g.translate(0, y, 0); return g; };
// one pendant hanging from y = 0
export const pendant = (drop) => ({
  metal: merge([cyl(0.025, 0.025, drop, -drop / 2, 5), cyl(0.12, 0.12, 0.34, -drop - 0.15)]),
  bell: new LatheGeometry([[0.09, 0], [0.13, -0.08], [0.2, -0.24], [0.225, -0.36], [0.0, -0.38]].map(([r, y]) => new Vector2(r, y - drop - 0.3)), 12),
});
export function build({ I }, F) {
  const G = new Group(); G.name = `masa-lamps-${F.id}`;
  const P = pendant(F.id === 'roof' ? 0.9 : 1.6), Q = pendant(0.7), H = F.ceil + 0.5, at = [], lane = [], fans = [], sc = [];
  for (let i = 0; i < BAYS; i++) { const s = (i + 0.5) * BAY; for (const t of LAMP_T) at.push([s, H, t]); lane.push([s, F.strip, 22]); for (const t of [6.9, 12.1, 32.25, 37.45]) fans.push([i * BAY + 2.2, F.ceil - (F.id === 'roof' ? 0.8 : 2.0), t]); }
  for (let i = 0; i <= BAYS; i++) for (const [t, k] of [[ROWS[0], -1], [ROWS[1], 1]]) sc.push([i * BAY, F.strip - 0.95, t + k * (PIER.t / 2 + 0.16)]);
  G.add(repeat(P.metal, I.metal, at, 'lamp-rods'), repeat(P.bell, I.glow, at, 'lamp-bells'), repeat(Q.metal, I.metal, lane, 'lane-rods'), repeat(Q.bell, I.glow, lane, 'lane-bells'));
  G.add(repeat(box(-0.42, 0.42, 0, 0.3, -0.14, 0.14), I.glow, sc, 'capital-lamps'));
  const blade = [0, 1, 2].map((k) => { const g = box(0.16, 0.95, -0.012, 0.012, -0.075, 0.075); g.rotateY(k * Math.PI * 2 / 3); return g; });
  G.add(repeat(merge([...blade, cyl(0.13, 0.15, 0.16, 0.06, 10)]), I.fan, fans, 'fans'));
  G.add(repeat(cyl(0.018, 0.018, F.ceil + 0.5 - fans[0][1], (F.ceil + 0.5 - fans[0][1]) / 2, 4), I.metal, fans, 'fan-rods'));
  return G;
}
