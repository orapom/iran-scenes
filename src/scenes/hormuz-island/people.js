// Visitors to the red beach (x62 shows about thirty, n07 as many): pairs, families and lone walkers along the strand, some
// at the water's edge, others round the stalls on the red yard above; from the shared people library, in the light
// summer clothes, manteaux and chadors of the photos. By night they have gone home.
import { makePeople } from '../../lib/people.js';

export function visitors(ctx, K) {
  const at = (e, d) => { let x = 60; for (let i = 0; i < 6; i++) x += Math.max(-60, Math.min(60, K.dist(x, -e) - d)); return [x, -e]; };
  const ground = (x, z) => K.land(x, z, undefined, 0.6);
  const strip = []; for (let e = 95; e <= 420; e += 25) strip.push(at(e, 8)); for (let e = 420; e >= 95; e -= 25) strip.push(at(e, 31));
  const sets = [
    makePeople({ count: 30, palette: 'beach', seed: 12, area: { poly: strip }, ground, camera: ctx.camera, still: ctx.STILL, flow: 0, lod: { near: 12, far: 45 }, minGap: 1.4 }),
    makePeople({ count: 14, palette: 'beach', seed: 5, area: { poly: [[-2, -14], [-24, -60], [-22, -98], [-8, -94], [8, -56], [10, -20]] }, ground, camera: ctx.camera, still: ctx.STILL, lod: { near: 12, far: 45 }, poses: { stand: 0.6, walk: 0.3, phone: 0.1 } }),
  ];
  return {
    group: (() => { const g = sets[0].group; g.add(sets[1].group); return g; })(),
    update(t, dt, cam) { if (sets[0].group.visible) for (const s of sets) s.update(t, dt, cam); },
    applyColors(col, night) { sets[0].group.visible = night < 0.5; for (const s of sets) s.applyColors(col, night); },
  };
}
