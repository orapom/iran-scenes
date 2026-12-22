// The Abbas shrine's outer wall. The plaza front as ab79, ab86, p01 show it: from the south 5 or more bays, the wide open arch of Bab al-Hasan,
// 3 bays, Bab al-Husayn, 5 bays (not seen), Bab Sahib al-Zaman with its three lattice windows, 7 bays, Bab Musa al-Kazim. Each bay: a square
// opening in pale stone, over it one tall tile panel in a turquoise cable. The same bays run round the other sides (assumed there). No lettering.
import { Path, Shape } from 'three';
import { abbasMaterials } from './abbas-tiles.js';
import { arch, box, fitPlane, join, plane, rect, scaleUV, sheet, slab } from './front-geo.js';
import { ABBAS, ABBAS_FRONT as F, behind } from './plan.js';
import { shrineWall } from './shrine-wall.js';

export const meta = {
  id: 'bayn-al-haramayn/facade', name: { fa: 'نمای بیرونی حرم حضرت عباس', en: 'Outer front of the Abbas shrine' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 141, d: 159, h: 23 }, sources: ['NOTES.md: The west front', 'plans/abbas-heights.md', 'refs ab79, ab86, p01, p03'], budget: { tris: 150000, textures: 12 },
};

export function build() {
  const { M } = abbasMaterials();
  return shrineWall('abbas', ABBAS.p, F.gates, F, M, (put, bays) => {
    const B = F.pitch, [lw, lh] = F.low, [aw, a0, a1] = F.panel, face = 0.3, T = 0.75, back = face - T, D = 3, [b0, b1] = F.band;
    const deep = (x, z) => behind.abbas([x, z]) > 4, near = bays.filter((f) => [-6, 0, 6].every((d) => deep(f.x + d * Math.cos(f.ry), f.z - d * Math.sin(f.ry)))), far = bays.filter((f) => !near.includes(f));
    put(slab(rect(new Shape(), -B / 2, B / 2, -0.1, a0 - 0.1), [rect(new Path(), -lw / 2, lw / 2, 0.001, lh)], T, back), M.stone, 'wall');
    put(join([slab(rect(new Shape(), -lw / 2 - 0.14, lw / 2 + 0.14, -0.1, lh + 0.14), [rect(new Path(), -lw / 2, lw / 2, 0.001, lh)], 0.06, face), box(B, 0.12, 0.16, 0, a0 - 0.08, face)]), M.trim, 'frames');
    const pick = (n, k) => bays.filter((f) => f.k % n === k);
    // spandrel grounds and panels by turns, as read on ab79: violet over white, yellow over violet, white over turquoise
    const ground = slab(rect(new Shape(), -B / 2, B / 2, a0 - 0.1, b0), [arch(new Path(), aw, a0, a1)], 0.4, face - 0.4), panel = sheet(arch(new Shape(), aw, a0, a1), [], 0).translate(0, -a0, 0);
    scaleUV(panel, 1, 1); { const u = panel.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / aw + 0.5, (u.getY(i) - a0) / (a1 - a0)); } panel.translate(0, a0, face - 0.22);
    for (const k of [0, 1, 2]) { put(ground.clone(), M.grounds[k], `ground-${k}`, pick(3, k)); put(panel.clone(), M.panels[k], `panel-${k}`, pick(3, k)); }
    put(join([slab(arch(new Shape(), aw + 0.44, a0 - 0.02, a1 + 0.26), [arch(new Path(), aw, a0, a1)], 0.16, face - 0.02)]), M.cable, 'cable');
    put(plane(0.45, F.strip[1] - F.strip[0], -B / 2 + 0.225, (F.strip[0] + F.strip[1]) / 2, face + 0.05), M.strip, 'strips');
    put(box(B, b1 - b0, 0.8, 0, (b0 + b1) / 2, face - 0.34), M.band, 'band');
    put(join([0, 1, 2].map((i) => box(B, 0.22, 0.8 + i * 0.13, 0, b1 + 0.11 + i * 0.215, face - 0.3 + i * 0.065))), M.cornice, 'cornice'); put(box(B, 0.08, 1.25, 0, F.h - 0.05, face - 0.2), M.cable, 'coping');
    // the ground floor: lit rooms and, by turns, carved doors (ab86); closed doors on the other sides
    const doors = [...near.filter((f) => f.k % 3 === 0), ...far.filter((f, i) => i % 2)], open = near.filter((f) => f.k % 3);
    put(fitPlane(lw + 0.05, lh + 0.05, 0, lh / 2, back + 0.25), M.door, 'doors', doors); put(sheet(rect(new Shape(), -lw / 2, lw / 2, 0, lh), [], back + 0.25), M.screen, 'screens', far.filter((f, i) => i % 2 === 0)); put(fitPlane(B, 3, 0, 1.5, back - D), M.room, 'rooms', open);
    put(join([box(B, 0.1, D, 0, 3, back - D / 2), box(0.12, 3, D, -B / 2, 1.5, back - D / 2), box(0.12, 3, D, B / 2, 1.5, back - D / 2)]), M.roomWall, 'room-walls', open);
    put(join([box(B, 0.06, D + T, 0, 0.02, back - D / 2 + T / 2), box(0.08, lh, 0.08, 0, lh / 2, back + 0.1), box(lw, 0.08, 0.08, 0, 2.05, back + 0.1)]), M.trim, 'room-shell', open);
    put(box(lw + 0.5, 0.34, 0.1, 0, lh + 0.42, face + 0.05), M.turq, 'boards', near);      // the boards over the openings, their names left out
  });
}
