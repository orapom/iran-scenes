// Pilgrims, from the shared people library (src/lib/people.js, palette 'shrine'): Iraqi and Iranian pilgrims, women
// in black abaya or chador, men in dishdasha and keffiyeh or in shirts and trousers, families, some sitting on the
// carpets of the platform, some praying toward the qibla (bearing 201.8 degrees from Najaf), most walking to and from
// the gold iwan and the gates; a few in the riwaqs. Small, modest figures; no faces up close.
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { COURT, PLATFORM, BLOCK, RIWAQ, RAWDA, SIDE } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/visitors', name: { fa: 'زائران', en: 'Pilgrims' },
  kind: 'person', place: 'imam-ali-shrine', made: 'code',
  size: { w: 78, d: 83, h: 1.8 },
  sources: ['src/lib/people/README.md', 'reference photos b02, b09, n09 (SOURCES.md)'],
  budget: { tris: 150000 },
};

// the qibla, as a rotation about y in the scene frame (bearing 201.8 deg; facing direction -z is north)
export const QIBLA = Math.PI - (201.8 - 180) * Math.PI / 180;

export function build(ctx) {
  const { S } = shared(ctx);
  const C = COURT, P = PLATFORM;
  const ground = (x, z) => (x > P.x0 && x < P.x1 && Math.abs(z) < SIDE.in ? P.h : 0);
  const common = { palette: 'shrine', still: ctx.STILL, ground, qibla: QIBLA };
  const sets = [
    // the east court, between the platform and the clock gate
    makePeople({ ...common, seed: 71, count: 70, area: { x: [P.x1 + 1, C.x1 - 1.5], z: [C.z0 + 2, C.z1 - 2] }, poses: { walk: 0.6, stand: 0.3, prayStand: 0.1 } }),
    // the platform: sitting on the carpets, praying, walking to the iwan
    makePeople({ ...common, seed: 72, count: 50, area: { x: [P.x0 + 6.6, P.x1 - 1], z: [-SIDE.in + 1, SIDE.in - 1] }, poses: { sitCross: 0.45, walk: 0.3, stand: 0.15, prayStand: 0.1 } }),
    // the north and south courts
    makePeople({ ...common, seed: 73, count: 45, area: { x: [C.x0 + 2, C.x1 - 2], z: [C.z0 + 2, BLOCK.z0 - 2] } }),
    makePeople({ ...common, seed: 74, count: 45, area: { x: [C.x0 + 2, C.x1 - 2], z: [BLOCK.z1 + 2, C.z1 - 2] } }),
    // the riwaqs
    makePeople({ ...common, seed: 75, count: 26, ground: () => 0, area: { x: [RAWDA.outer + 0.5, RIWAQ.x1 - 0.5], z: [RIWAQ.z0 + 0.6, RIWAQ.z1 - 0.6] }, poses: { walk: 0.4, stand: 0.3, sitCross: 0.2, prayStand: 0.1 } }),
  ];
  // round the zarih, and in the north and south riwaqs
  const inside = [sets[4],
    makePeople({ ...common, seed: 76, count: 14, ground: () => 0, area: { x: [-5.6, 5.6], z: [3.3, 5.8] }, poses: { stand: 0.5, prayStand: 0.35, walk: 0.15 } }),
    makePeople({ ...common, seed: 77, count: 14, ground: () => 0, area: { x: [RIWAQ.x0 + 0.6, RAWDA.outer], z: [RAWDA.outer + 0.5, RIWAQ.z1 - 0.6] }, poses: { walk: 0.4, stand: 0.3, sitCross: 0.3 } })];
  sets.push(inside[1], inside[2]);
  const G = new Group(); G.name = meta.id; G.userData.inside = inside.map((s) => s.group); for (const s of sets) G.add(s.group);
  G.userData.update = (t, dt, camera) => { for (const s of sets) if (s.group.visible) s.update(t, dt, camera); };
  G.userData.applyColors = (col, night) => { const lamp = S.U.uLamp.value; for (const s of sets) { s.applyColors(col, night); s.setFill?.(...(inside.includes(s) ? [0.42, 0.36, 0.28] : [0.5 * lamp, 0.42 * lamp, 0.32 * lamp])); } };
  return G;
}
