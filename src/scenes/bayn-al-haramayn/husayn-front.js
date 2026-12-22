// The Husayn shrine's outer wall. The plaza front at its measured layout (NOTES.md, front): from the south, the gate Qadi al-Hajat, 5 bays, Bab
// al-Shuhada, 10 bays, Bab al-Karama; the same bay, with closed ground-floor openings, runs on round the other sides (assumed there). Every
// arch has depth: a stalactite hood, a tiled back with a lattice window; on the plaza lit rooms or gilt screens below. No lettering.
import { CylinderGeometry, Path, Shape } from 'three';
import { frontMaterials } from './front-tiles.js';
import { arch, box, fitPlane, flatArch, hood, join, plane, rect, sheet, slab } from './front-geo.js';
import { HUSAYN, HUSAYN_FRONT as F, HUSAYN_GATES, behind } from './plan.js';
import { runNight } from './night.js';
import { shrineWall } from './shrine-wall.js';

export const meta = {
  id: 'bayn-al-haramayn/husayn-front', name: { fa: 'نمای بیرونی حرم امام حسین', en: 'Outer front of the Husayn shrine' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 156, d: 169, h: 22 }, sources: ['NOTES.md#front', 'plan.js'], budget: { tris: 250000, textures: 14 },
};

export function build() {
  const { M } = frontMaterials(), gates = [{ ...F.gates[0] }, { ...F.gates[1] }, { ...F.gates[2] }, ...HUSAYN_GATES]; gates[0].count = 5; gates[1].count = 10; for (const g of gates) g.lintel ??= typeof g.open === 'number' ? g.open : 3.9;
  const G = shrineWall('husayn', HUSAYN.p, gates, F, M, (put, bays) => {
    const B = F.pitch, [lw, lh] = F.low, [aw, a0, a1] = F.arch, [ww, w0, w1] = F.window, T = 0.75, face = 0.3, back = face - T, D = 3;
    const plaza = (f) => behind.husayn([f.x, f.z]) > 4 && behind.husayn([f.x - 4 * Math.sin(f.ry) + 6 * Math.cos(f.ry), f.z - 6 * Math.sin(f.ry)]) > 4 && behind.husayn([f.x - 6 * Math.cos(f.ry), f.z + 6 * Math.sin(f.ry)]) > 4;
    const near = bays.filter(plaza), far = bays.filter((f) => !near.includes(f)), gilt = near.filter((f) => f.after === 'bab-al-shuhada' && (f.k < 2 || f.k === 7)), open = near.filter((f) => !gilt.includes(f));
    put(slab(rect(new Shape(), -B / 2, B / 2, -0.1, F.band[0]), [flatArch(new Path(), lw, lh), arch(new Path(), aw, a0, a1)], T, back), M.stone, 'wall');
    put(join([slab(arch(new Shape(), aw + 0.72, a0 - 0.3, a1 + 0.34), [arch(new Path(), aw + 0.16, a0 - 0.02, a1 + 0.08)], 0.16, face), slab(arch(new Shape(), aw + 0.16, a0 - 0.02, a1 + 0.08), [arch(new Path(), aw, a0, a1)], 0.07, face), box(aw + 1, 0.16, 0.34, 0, a0 - 0.32, face + 0.1), slab(flatArch(new Shape(), lw + 0.36, lh + 0.18), [flatArch(new Path(), lw, lh)], 0.08, face)]), M.trim, 'frames');
    put(sheet(arch(new Shape(), aw, a0, a1), [arch(new Path(), ww, w0, w1)], back + 0.06), M.floral, 'arch-back');
    put(join(hood(aw, a1, 4, 1.05, face - 0.06, 0.15)), M.hood, 'hood', near); put(join(hood(aw, a1, 2, 0.9, face - 0.1, 0.25)), M.hood, 'hood-far', far);
    put(slab(arch(new Shape(), ww + 0.24, w0 - 0.12, w1 + 0.14), [arch(new Path(), ww, w0, w1)], 0.12, back + 0.06), M.trim, 'window-frame');
    put(sheet(arch(new Shape(), ww, w0, w1), [], back + 0.02), M.lattice, 'window');
    put(plane(0.45, F.strip[1] - F.strip[0], -B / 2 + 0.225, (F.strip[0] + F.strip[1]) / 2, face + 0.03), M.strip, 'strips');      // the strip at each bay's left edge
    put(box(B, F.band[1] - F.band[0], 0.8, 0, (F.band[0] + F.band[1]) / 2, face - 0.34), M.band, 'band');
    put(join([0, 1, 2].map((i) => box(B, 0.22, 0.8 + i * 0.13, 0, F.band[1] + 0.11 + i * 0.215, face - 0.3 + i * 0.065))), M.cornice, 'cornice');
    put(box(B, 0.07, 1.25, 0, F.h, face - 0.2), M.trim, 'coping');
    // ground floor: rooms with light in them on the plaza; two gilt screens beside Bab al-Shuhada (ho135); doors and tile elsewhere (assumed)
    put(fitPlane(B, 3.9, 0, 1.95, back - D), M.room, 'rooms', open.filter((f) => f.k % 4 === 2)); put(fitPlane(B, 3.9, 0, 1.95, back - D), M.hall, 'halls', open.filter((f) => f.k % 4 !== 2));
    put(join([-0.8, 0.8].flatMap((x) => [new CylinderGeometry(0.16, 0.05, 0.3, 8).translate(x, 2.9, back - 1.4), new CylinderGeometry(0.02, 0.02, 0.9, 4).translate(x, 3.4, back - 1.4)])), M.lamp, 'room-lamps', open);
    put(join([box(B, 0.1, D, 0, 3.9, back - D / 2), box(0.12, 3.9, D, -B / 2, 1.95, back - D / 2), box(0.12, 3.9, D, B / 2, 1.95, back - D / 2)]), M.roomWall, 'room-walls', open);
    put(join([box(B, 0.06, D + T, 0, 0.02, back - D / 2 + T / 2), box(0.09, lh, 0.09, -lw / 6, lh / 2, back + 0.1), box(0.09, lh, 0.09, lw / 6, lh / 2, back + 0.1), box(lw, 0.09, 0.09, 0, 2.5, back + 0.1)]), M.trim, 'room-shell', open);
    put(sheet(flatArch(new Shape(), lw, lh), [], back + 0.35), M.screen, 'screens', gilt);
    put(fitPlane(lw + 0.1, lh + 0.1, 0, lh / 2, back + 0.2), M.door, 'doors', far.filter((f, i) => i % 3 === 0)); put(sheet(flatArch(new Shape(), lw, lh), [], back + 0.4), M.floral, 'low-tile', far.filter((f, i) => i % 3));
  });
  G.userData.setNight = runNight; G.userData.band = M.minaretBand; return G;
}
