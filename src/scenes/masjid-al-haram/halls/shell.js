// The halls as seen from outside and above, always there: the first-floor slab, the white roof terrace with its prayer
// carpets, masts, service block and stair pavilion, the balustrades round the wells, and the third expansion's upper
// block set back behind its terrace, with glazed skylights. The outer walls themselves are gates/'s. All plain merged
// boxes and slabs (halls-31, halls-36, g01-776144, halls-50).
import { Group, InstancedMesh, MeshStandardMaterial, PlaneGeometry, CylinderGeometry, Color } from 'three';
import { polygon } from '../path.js';
import { archPanel } from '../ottoman.js';
import { OTTO, RING } from '../plan.js';
import { MAIN, MAIN_1, NORTH_1, NORTH_UP, FAHD_WELL, FAHD_DOMES, STAIRS_S, STAIRS_N, STAIRS_NORTH, STAIRS_UP, SKYLIGHTS, NORTH_DOMES, inset, edgeDist } from './outlines.js';
import { skyRect, skyFrame, hallAt } from './field.js';
import { circle, flightRect } from './interior.js';
import { dome } from './domes.js';
import { wall, SLOTS, DOORS_UP, DOOR } from './upper-plan.js';
import { slab, rect, box, merge, mesh, setAt } from './geo.js';
import { carpet, CARPETS } from './ornament.js';

export const meta = {
  id: 'masjid-al-haram/halls-shell', name: { fa: 'بام و پوستهٔ شبستان‌ها', en: 'Roofs and shell of the halls' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 480, d: 535, h: 52 }, sources: ['places/masjid-al-haram/notes/halls.md#roof'], budget: { tris: 90000 },
};
const G0 = OTTO.depth + RING.gap, F1 = RING.floors[1], ROOF = RING.floors[2], UP = 36;

// a wall or balustrade along an outline: boxes `h` high; `skip(i, mid)` leaves an edge out
export function along(P, y, h, t, skip, out = []) {
  P.forEach((a, i) => { const b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (skip?.(i)) return; const g = box(l + t * 0.8, h, t, 0, y + h / 2, 0); g.rotateY(Math.atan2(-(b[1] - a[1]), b[0] - a[0])); g.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); out.push(g); });
  return out;
}
// a railing along the lines [[a, b], ...] at height y: a handrail, three bars and a post every 1.3 m
export function railing(lines, y) {
  return lines.flatMap(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.3)), G = [box(l, 0.07, 0.1, 0, y + 1.02, 0), ...[0.2, 0.46, 0.72].map((h) => box(l, 0.035, 0.035, 0, y + h, 0)), ...Array.from({ length: n + 1 }, (_, k) => box(0.06, 1.0, 0.06, l * (k / n - 0.5), y + 0.5, 0))];
    return G.map((g) => { g.rotateY(Math.atan2(-(b[1] - a[1]), b[0] - a[0])); return g.translate((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); }); });
}
const edges = (P, skip) => P.map((a, i) => [a, P[(i + 1) % P.length]]).filter((_, i) => i !== skip);
export function build({ M }) {
  const G = new Group(); G.name = 'halls-shell';
  const add = (g, m, n, sh = false) => { const o = mesh(g, m, n, sh); G.add(o); return o; };
  const inM = inset(MAIN, 1.2), wells = [...SKYLIGHTS.map((s) => skyRect(s)), ...NORTH_DOMES.map((d) => circle(d))];
  // ---- slabs
  const floor1 = add(slab(MAIN_1, [polygon(G0 + 9.15), FAHD_WELL, rect(STAIRS_S)], F1 - 0.88, F1), M.stoneW, 'first-floor');
  const floor1N = add(slab(NORTH_1, [...wells, ...STAIRS_NORTH.map((f) => flightRect(f))], F1 - 0.88, F1), M.stoneW, 'first-floor-north');
  const roof = add(slab(inM, [polygon(G0 + 0.3), ...FAHD_DOMES.map(([x, z]) => circle([x, z, 6.7])), rect(STAIRS_N)], ROOF - 0.9, ROOF), M.stoneW, 'roof', true);
  const roofN = add(slab(NORTH_1, [...wells, ...STAIRS_UP.map((f) => flightRect(f))], ROOF - 0.9, ROOF), M.stoneW, 'terrace-north', true);
  const deck = add(slab(NORTH_UP, wells, UP - 0.9, UP), M.stoneW, 'deck-north', true);
  // ---- the upper block: white walls with a row of arched windows, a cornice, a parapet
  const walls = add(merge([...wall(ROOF, ROOF + DOOR.h, 0.9, true), ...wall(ROOF + DOOR.h, UP + 1.3, 0.9, false)]), M.stoneW, 'upper-walls', true);
  add(merge([...along(NORTH_UP, UP - 0.9, 0.5, 1.5), ...wall(ROOF + 0.2, ROOF + 1.3, 1.15, true, 0.35), ...DOORS_UP.flatMap(([x, z, r]) => [box(0.35, DOOR.h, 1.3, -DOOR.w / 2 - 0.17, DOOR.h / 2, 0), box(0.35, DOOR.h, 1.3, DOOR.w / 2 + 0.17, DOOR.h / 2, 0), box(DOOR.w + 1.1, 0.6, 1.4, 0, DOOR.h + 0.3, 0)].map((g) => g.rotateY(r).translate(x, ROOF, z))), ...along(NORTH_UP, UP + 1.2, 0.25, 1.3)]), M.stone, 'upper-bands');
  {
    const at = SLOTS.filter((s) => !s[3]);
    const frame = archPanel(3.4, 8.2, 4.6, 6.6, 0.55, 1.2), hole = new PlaneGeometry(2.4, 6.4).translate(0, 3.2, 0), back = hole.clone().rotateY(Math.PI);
    const f = new InstancedMesh(frame, M.stoneW, at.length), h = new InstancedMesh(merge([hole.translate(0, 0, 0.5), back.translate(0, 0, -0.5)]), M.openingW, at.length);
    at.forEach(([x, z, r], i) => { setAt(f, i, x, 25.4, z, r); setAt(h, i, x, 25.4, z, r); }); f.name = h.name = 'upper-windows'; G.add(f, h);
  }
  // ---- skylights: low white houses with a glazed top
  const glass = new MeshStandardMaterial({ color: 0x1d2c3e, roughness: 0.12, metalness: 0.3, envMap: M.env.day, envMapIntensity: 1.1, emissive: new Color(1.0, 0.85, 0.6), emissiveIntensity: 0 }); M.envMats.push(glass);
  { const w = [], g = []; for (const s of SKYLIGHTS) { const f = skyFrame(s); w.push(...along(skyRect(s, 1), UP, 4, 1)); const top = box(f.w + 1, 0.5, f.d + 1, 0, UP + 3.8, 0); top.rotateY(-f.a); top.translate(f.x, 0, f.z); g.push(top); for (let k = -4; k <= 4; k++) { const b = box(f.w + 2, 0.3, 0.35, 0, UP + 4.15, k * 3.2); b.rotateY(-f.a); b.translate(f.x, 0, f.z); w.push(b); } }
    add(merge(w), M.stoneW, 'skylight-walls', true); add(merge(g), glass, 'skylight-glass'); }
  // ---- the domes
  const bronze = new MeshStandardMaterial({ color: 0x7a5b46, roughness: 0.5, metalness: 0.35, envMap: M.env.day, envMapIntensity: 0.5, emissive: new Color(0.24, 0.17, 0.11), emissiveIntensity: 0 }); M.envMats.push(bronze);
  for (const [x, z] of FAHD_DOMES) G.add(dome({ M, bronze }, x, z, 7.0, ROOF, 4.4, 4.9, 16));
  for (const [x, z, r] of NORTH_DOMES) G.add(dome({ M, bronze }, x, z, r + 0.6, UP, r > 10 ? 7 : 5, r > 10 ? 9 : 4.2, r > 10 ? 24 : 16));
  // ---- railings round the stairs; the pavilion and railing at the roof's stair
  const flank = (S, y) => { const end = S.foot === S.z0 ? S.z1 : S.z0; return railing([[[S.x0, S.z0], [S.x0, S.z1]], [[S.x1, S.z0], [S.x1, S.z1]], [[S.x0, end], [S.x1, end]], [[S.back + 1.8, S.foot], [S.x1, S.foot]]], y); };
  const fan = railing(STAIRS_NORTH.flatMap((f) => edges(flightRect(f), 2)), F1);
  const rails1 = add(merge([...flank(STAIRS_S, F1), ...fan]), M.brass, 'stair-rails'), railsR = add(merge([...flank(STAIRS_N, ROOF), ...railing(STAIRS_UP.flatMap((f) => edges(flightRect(f), 2)), ROOF)]), M.brass, 'stair-rails-roof');
  const S = STAIRS_N, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2, posts = []; for (const x of [S.x0 - 0.4, S.x1 + 0.4]) for (let k = 0; k <= 4; k++) posts.push(box(0.4, 4, 0.4, x, ROOF + 2, S.z0 + (S.z1 - S.z0) * k / 4));
  const pav = add(merge([box(S.x1 - S.x0 + 2, 0.5, S.z1 - S.z0 + 2, cx, ROOF + 4.2, cz), box(S.x1 - S.x0 + 1.4, 0.4, S.z1 - S.z0 + 1.4, cx, ROOF + 4.6, cz), ...posts]), M.stoneW, 'stair-pavilion', true);
  // ---- on the King Fahd roof: the service block with its cooling units
  const block = [-208, 42, 16, 28], svc = add(merge([box(block[2], 5, block[3], block[0], ROOF + 2.5, block[1]), box(block[2] + 0.8, 0.4, block[3] + 0.8, block[0], ROOF + 5, block[1])]), M.stoneW, 'service-block', true);
  { const u = []; for (let i = 0; i < 8; i++) u.push(box(3, 1.7, 2.2, block[0] - 3.5 + (i % 2) * 6, ROOF + 6, block[1] - 10 + Math.floor(i / 2) * 6.4)); add(merge(u), M.silver, 'cooling-units'); }
  // ---- roof masts: a slender pole with a crown of floodlights
  const mast = [[-150, -70], [-150, 62], [-205, -62], [-225, 0], [-190, 68], [-130, -40], [-130, 34], [-60, -140], [0, -148], [62, -138], [118, -72], [-60, 128], [6, 130], [60, -212], [-60, -212], [0, -226]];
  { const pole = new CylinderGeometry(0.1, 0.2, 13, 7).translate(0, 6.5, 0), head = new CylinderGeometry(0.95, 0.7, 0.4, 10).translate(0, 12.8, 0), a = new InstancedMesh(pole, M.silver, mast.length), b = new InstancedMesh(head, M.lampGlow, mast.length); mast.forEach(([x, z], i) => { setAt(a, i, x, ROOF, z, 0); setAt(b, i, x, ROOF, z, 0); }); a.castShadow = true; G.add(a, b); }
  // ---- prayer carpets on the King Fahd roof, in blocks of rows that curve round the Kaaba
  {
    const L = []; for (let i = 0; i < 84; i++) { if (i % 14 > 9) continue; const r = 122 + i * 1.62, n = Math.floor(Math.PI * 2 * r / 4.15); for (let j = 0; j < n; j++) { if (j % 12 > 8) continue; const a = (j + 0.5) / n * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; if (x > -124 || hallAt(x, z) !== 'fahd' || edgeDist(MAIN, x, z) < 7 || Math.abs(z + 4) < 6 || FAHD_DOMES.some(([p, q]) => Math.hypot(p - x, q - z) < 11) || (Math.abs(x - block[0]) < 11 && Math.abs(z - block[1]) < 17) || (x < -234 && z < -35)) continue; L.push([x, z, Math.atan2(-x, -z)]); } }
    const cm = new MeshStandardMaterial({ map: carpet(CARPETS.green), roughness: 1, color: 0xc8d8c0, emissive: 0x20301f, emissiveIntensity: 0 }), g = new PlaneGeometry(4, 1.26).rotateX(-Math.PI / 2), im = new InstancedMesh(g, cm, L.length);
    L.forEach(([x, z, r], i) => setAt(im, i, x, ROOF + 0.03, z, r)); im.receiveShadow = true; im.name = 'roof-carpets'; G.add(im); G.userData.carpetM = cm;
  }
  G.userData.night = (lamp) => { glass.emissiveIntensity = 0.35 * lamp; bronze.emissiveIntensity = 0.4 * lamp; G.userData.carpetM.emissiveIntensity = 1.2 * lamp; };
  Object.assign(G.userData, { floor1, floor1N, roof, roofN, deck, walls, rails1, railsR, pav, svc, mast, wells });
  return G;
}
