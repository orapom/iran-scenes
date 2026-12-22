// The Husayn shrine's outer wall. The plaza front at its measured layout (NOTES.md, front): from the south, the gate Qadi al-Hajat, 5 bays, Bab
// al-Shuhada, 10 bays, Bab al-Karama; the same bay, with closed ground-floor openings, runs on round the other sides (assumed there). Every
// arch has depth (niche.js): slanting tiled cheeks, a lattice window over a rosette panel, a stalactite head; on the plaza lit rooms or gilt screens below. No lettering.
import { ConeGeometry, CylinderGeometry, Float32BufferAttribute, Path, Shape } from 'three';
import { arch, box, fitPlane, hood, join, plane, rect, sheet, slab, stepArch } from './front-geo.js';
import { husaynTiles } from './husayn-tiles.js';
import { recess } from './niche.js';
import { HUSAYN, HUSAYN_FRONT as F, HUSAYN_GATES, behind } from './plan.js';
import { runNight } from './night.js';
import { shrineWall } from './shrine-wall.js';

export const meta = {
  id: 'bayn-al-haramayn/husayn-front', name: { fa: 'نمای بیرونی حرم امام حسین', en: 'Outer front of the Husayn shrine' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 156, d: 169, h: 22 }, sources: ['NOTES.md#front', 'plan.js'], budget: { tris: 250000, textures: 14 },
};

export function build() {
  const M = husaynTiles(), gates = [{ ...F.gates[0] }, { ...F.gates[1] }, { ...F.gates[2] }, ...HUSAYN_GATES]; gates[0].count = 5; gates[1].count = 10; for (const g of gates) g.lintel ??= typeof g.open === 'number' ? g.open : 3.9;
  const LOCK = 1.05, posts = [];      // how far the lockers stand from the wall's line
  const G = shrineWall('husayn', HUSAYN.p, gates, F, M, (put, bays) => {
    const B = F.pitch, [lw, lh] = F.low, [aw, a0, a1] = F.arch, [ww, w0, w1] = F.window, T = 0.75, face = 0.3, back = face - T, D = 3;
    const plaza = (f) => behind.husayn([f.x, f.z]) > 4 && behind.husayn([f.x - 4 * Math.sin(f.ry) + 6 * Math.cos(f.ry), f.z - 6 * Math.sin(f.ry)]) > 4 && behind.husayn([f.x - 6 * Math.cos(f.ry), f.z + 6 * Math.sin(f.ry)]) > 4;
    const near = bays.filter(plaza), far = bays.filter((f) => !near.includes(f)), gilt = near.filter((f) => f.after === 'bab-al-shuhada' && (f.k < 2 || f.k === 7)), open = near.filter((f) => !gilt.includes(f));
    put(slab(rect(new Shape(), -B / 2, B / 2, -0.1, F.band[0]), [stepArch(new Path(), lw, lh), arch(new Path(), aw, a0, a1)], T, back), M.stone, 'wall');
    const R = recess(F.arch, F.window, face, back + 0.06);      // the upper recess: surround, cheeks, back and panel, stalactite head
    put(join([R.stone, R.sill, slab(stepArch(new Shape(), lw + 0.2, lh + 0.1), [stepArch(new Path(), lw, lh)], 0.05, face)]), M.trim, 'frames'); put(R.rope, M.chevron, 'ropes'); put(R.tile, M.recess, 'recess');
    put(R.hood, M.hood, 'hood', near); { const g = join(hood(aw, a1, 2, 0.9, face + 0.2, 0.25)), n = g.attributes.position.count; g.setAttribute('color', new Float32BufferAttribute(new Float32Array(n * 3).fill(0.9), 3)); put(g, M.hood, 'hood-far', far); }
    put(sheet(arch(new Shape(), ww, w0, w1), [], back + 0.08), M.lattice, 'window');
    { const [s0, s1] = F.strip, tip = (w, y1, P) => { const r = w / 2; P.moveTo(-r, s0); P.lineTo(r, s0); P.lineTo(r, y1 - w * 0.62); P.quadraticCurveTo(r, y1 - w * 0.2, 0, y1); P.quadraticCurveTo(-r, y1 - w * 0.2, -r, y1 - w * 0.62); P.closePath(); return P; }; put(sheet(tip(0.42, s1, new Shape()), [], face + 0.02).translate(-B / 2 + 0.25, 0, 0), M.strip, 'strips'); put(slab(tip(0.54, s1 + 0.07, new Shape()), [tip(0.42, s1, new Path())], 0.05, face, 4).translate(-B / 2 + 0.25, 0, 0), M.chevron, 'strip-ropes', near); }      // the strip at each bay's left edge, rounded to a point
    put(box(B, F.band[1] - F.band[0], 0.8, 0, (F.band[0] + F.band[1]) / 2, face - 0.34), M.band, 'band'); put(box(B, 0.035, 0.05, 0, F.band[0] - 0.01, face + 0.08), M.line, 'light-line'); put(join([box(B, 0.07, 0.05, 0, F.band[0] - 0.06, face + 0.05), box(B, 0.06, 0.05, 0, F.band[1] - 0.03, face + 0.08)]), M.chevron, 'band-ropes', near);
    put(join([0, 1, 2].map((i) => box(B, 0.22, 0.8 + i * 0.13, 0, F.band[1] + 0.11 + i * 0.215, face - 0.3 + i * 0.065))), M.cornice, 'cornice');
    put(box(B, 0.07, 1.25, 0, F.h, face - 0.2), M.trim, 'coping');
    // ground floor: rooms with light in them on the plaza; two gilt screens beside Bab al-Shuhada (ho135); doors and tile elsewhere (assumed)
    put(fitPlane(B, 3.9, 0, 1.95, back - D), M.room, 'rooms', open.filter((f) => f.k % 4 === 2)); put(fitPlane(B, 3.9, 0, 1.95, back - D), M.hall, 'halls', open.filter((f) => f.k % 4 !== 2));
    put(join([-0.8, 0.8].flatMap((x) => [new CylinderGeometry(0.16, 0.05, 0.3, 8).translate(x, 2.9, back - 1.4), new CylinderGeometry(0.02, 0.02, 0.9, 4).translate(x, 3.4, back - 1.4)])), M.lamp, 'room-lamps', open);
    put(join([box(B, 0.1, D, 0, 3.9, back - D / 2), box(0.12, 3.9, D, -B / 2, 1.95, back - D / 2), box(0.12, 3.9, D, B / 2, 1.95, back - D / 2)]), M.roomWall, 'room-walls', open);
    put(join([box(B, 0.06, D + T, 0, 0.02, back - D / 2 + T / 2), box(0.09, lh, 0.09, -lw / 6, lh / 2, back + 0.1), box(0.09, lh, 0.09, lw / 6, lh / 2, back + 0.1), box(lw, 0.09, 0.09, 0, 2.5, back + 0.1)]), M.trim, 'room-shell', open);
    put(sheet(stepArch(new Shape(), lw, lh), [], back + 0.35), M.pierced, 'screens', gilt);
    put(fitPlane(lw + 0.1, lh + 0.1, 0, lh / 2, back + 0.2), M.door, 'doors', far.filter((f, i) => i % 3 === 0)); put(sheet(stepArch(new Shape(), lw, lh), [], back + 0.4), M.floral, 'low-tile', far.filter((f, i) => i % 3));
    // what differs from bay to bay (p02, p04): a stair behind the third opening, blank name boards over some, blue lockers under white roofs at the piers
    const north = open.filter((f) => f.after === 'bab-al-shuhada'); put(box(4.4, 0.35, 1.2, 0, 0, 0).rotateZ(0.6).translate(0.2, 1.5, back - 1.9), M.marble, 'stair', north.filter((f) => f.k === 2));
    put(box(1.55, 0.2, 0.06, 0, lh + 0.22, face + 0.04), M.trim, 'boards', north.filter((f) => f.k > 2 && f.k < 6));
    const lockers = near.filter((f) => f.k > 0); put(box(1.15, 1.75, 0.62, -B / 2, 0.9, LOCK), M.blue, 'lockers', lockers); put(join([new ConeGeometry(1.2, 0.3, 4).rotateY(Math.PI / 4).scale(1, 1, 0.62).translate(-B / 2, 2.05, LOCK), box(1.72, 0.07, 1.06, -B / 2, 1.88, LOCK)]), M.white, 'locker-roofs', lockers);
    posts.push(...lockers.flatMap((f) => [-0.35, 0.35].map((d) => { const x = -f.w / 2 + d, c = Math.cos(f.ry), n = Math.sin(f.ry); return [f.x + x * c + LOCK * n, f.z - x * n + LOCK * c, 0.36]; })));
  });
  G.userData.setNight = runNight; G.userData.posts = posts; G.userData.band = M.minaretBand; return G;
}
