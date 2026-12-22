// The courtyard's two-storey tiled arcades on all four sides (the Sahn al-Haydari), at their measured plan (p01): the
// courtyard 75.7 x 83 m inside, the wall 12.3 m high; bays of 5.1-5.3 m, each an iwan with the room behind it below
// and a gallery above (arcade.js). The great iwans (Bab al-Sa'a, Bab al-Qibla, the northern iwan) stand in the gaps
// (gates.js); Bab al-Tusi, Bab Muslim ibn Aqil and Bab al-Faraj are bays of the arcade with a way through.
import { Group, MeshBasicMaterial, Color, MathUtils } from 'three';
import { GATES, ARC_D, COURT, WALL_H, sideBays, sideFrame, gateRun } from './plan.js';
import { bayGeometries, bayMatrix, boxGeometry, meshesOf, gather } from './arcade.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/arcades', name: { fa: 'رواق‌های دوطبقهٔ صحن', en: 'The two-storey courtyard arcades' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 92.5, d: 99.8, h: 12.3 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-courtyard', 'places/imam-ali-shrine/NOTES.md#courtyard'],
  budget: { tris: 150000 },
};

// every bay of the courtyard: { side, run, w, kind, gate? }; a few are closed by the wooden screens of a02 and n13
export function allBays() {
  const out = [];
  for (const side of ['n', 'e', 's', 'w']) {
    const doors = Object.entries(GATES).filter(([, g]) => g.side === side && g.w < 6);
    sideBays(side).forEach((b, i) => {
      const gate = doors.find(([, g]) => Math.abs(b.c - gateRun(g)) < b.w / 2);
      const kind = gate ? 'door' : (side === 'n' && (i === 9 || i === 10)) || (side === 's' && (i === 2 || i === 3)) ? 'screen' : 'bay';
      out.push({ side, run: b.c, w: b.w, kind, gate: gate?.[0] });
    });
  }
  return out;
}

export function build(ctx) {
  const { M, U, I, lampUp } = shared(ctx);
  const root = new Group(); root.name = 'arcades';
  const acc = {}, cache = new Map();
  for (const b of allBays()) {
    const key = `${b.w.toFixed(3)}-${b.kind}-${b.gate || ''}`;
    if (!cache.has(key)) cache.set(key, bayGeometries(b.w, b.kind, ARC_D, b.gate ? { door: GATES[b.gate].door } : {}));
    gather(acc, cache.get(key), bayMatrix(sideFrame(b.side), b.run));
  }
  // the four corners of the building, between the last bays of two sides (rooms on p01, closed here)
  const K = COURT, Q = ARC_D; for (const [x0, z0] of [[K.x0 - Q, K.z0 - Q], [K.x1, K.z0 - Q], [K.x0 - Q, K.z1], [K.x1, K.z1]]) { acc.outer.push(boxGeometry(x0, x0 + Q, 0, WALL_H - 0.3, z0, z0 + Q)); acc.roof.push(boxGeometry(x0, x0 + Q, WALL_H - 0.3, WALL_H, z0, z0 + Q)); }
  const led = new MeshBasicMaterial({ color: new Color('#cfd8c8'), toneMapped: false });
  const meshes = meshesOf(acc, { front: M.bay, niche: M.niche, low: M.low, plaster: M.plaster, floor: M.marble, wood: M.wood, glass: M.glass, roof: M.roof, outer: M.brick, led, dark: M.darkStone, rail: M.stone, deck: M.stone, rug: I.rug }, { name: 'arcade', shadow: ['front', 'roof', 'niche', 'low', 'plaster', 'outer', 'deck'] });
  root.add(...Object.values(meshes));
  root.userData.floors = [meshes.floor];
  // night: the iwans lit warm from inside, the rooms' lamps on, the white light strips round the arches (n13, a08)
  const warm = new Color('#ffeccb'), day = new Color('#c8c4b6');
  root.userData.applyColors = () => {
    const lamp = U.uLamp.value; lampUp(lamp);
    led.color.copy(day).lerp(warm, lamp).multiplyScalar(MathUtils.lerp(0.85, 1.7, lamp));
  };
  return root;
}
