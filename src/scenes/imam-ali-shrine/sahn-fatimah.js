// Sahn Fatimah, the great court west of the old shrine, opened in full in December 2025 (c02, c03, c04, n04, e10, b03,
// b07): its outside as seen from the shrine's roofs and from the air. The plan is read off the vertical photo b07 (0.546 m
// a pixel, the old courtyard's 83 m as scale): 142 m wide over all, a terrace court 82 m wide, in it a sunken court 34 m
// wide with a lobed pool; the front toward the shrine two storeys of tiled arches with a great portal in the middle
// (c03); arcades of buff stone arches along the sunken court, terraces with rails over them, and two-storey wings behind
// (c02). Its western part, its rooms and its cellars are not built. Not walked in: seen from the air only.
import { Group, Mesh, MeshStandardMaterial, CylinderGeometry, Matrix4 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SF } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, bayGeometries, gather, meshesOf, foldedVault, lattice } from './arcade.js';
import { archPts, rectPts } from '../../lib/shrine/arch.js';
import { shamsaPts } from '../../lib/shrine/ornament.js';

export const meta = {
  id: 'imam-ali-shrine/sahn-fatimah', name: { fa: 'صحن حضرت فاطمه (نمای بیرونی)', en: 'Sahn Fatimah (outside)' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 200, d: 142, h: 19 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#sahn-fatimah', 'reference photos c02, c03, c04, n04, b03, b07 (SOURCES.md)'],
  budget: { tris: 60000 },
};

const bayPick = (b) => ({ front: b.front, niche: b.niche, panel: b.panel, panelLow: b.panelLow });
export function build(ctx) {
  const { M } = shared(ctx), root = new Group(), acc = {}; root.name = 'sahn-fatimah'; const F = SF, at = (x, y, z, ry) => new Matrix4().makeRotationY(ry).setPosition(x, y, z), put = (k, g, m) => (acc[k] ||= []).push(m ? g.applyMatrix4(m) : g);
  // the front toward the old shrine's west (facing west, c03) and its back toward the shrine (facing east)
  const bay = bayGeometries(6.2, 'blind', 4), n = 6; for (const s of [-1, 1]) for (let i = 0; i < n; i++) gather(acc, { front: bay.front, niche: bay.niche, panel: bay.panel, panelLow: bay.panelLow, led: bay.led }, at(F.front, F.floor, s * (4.6 + (i + 0.5) * 6.2), -Math.PI / 2));
  { const m = at(F.front - 0.8, F.floor, 0, -Math.PI / 2), hole = archPts(-2.6, 2.6, 0, 8.4, 11.2, 14, 1.9); put('gate', faceGeometry(rectPts(-4.6, 4.6, 0, 13.8), [hole], 0, (x, y) => [x / 9.2 + 0.5, y / 13.8]), m); put('niche', foldedVault({ w: 5.2, spring: 8.4, apex: 11.2, d: 2.2 }), m); put('panel', faceGeometry(hole, [], -2.2, (x, y) => [x / 5.2 + 0.5, y / 11.2]), m); for (const y of [0.2, 5.4]) put('wood', mergeGeometries(lattice(archPts(-1.8, 1.8, y, y + 2.8, y + 4.2, 8), -2.1, 6, 8)), m); put('stone', boxGeometry(-4.6, 4.6, 13.8, 14.1, -4, 0.15), m); }
  for (let i = -11; i <= 11; i++) gather(acc, { front: bay.front, niche: bay.niche, panel: bay.panel, panelLow: bay.panelLow }, at(F.x1, F.floor, i * 6.2, Math.PI / 2));
  put('roof', boxGeometry(F.front, F.x1, F.top - 0.4, F.top, -F.z, F.z));
  // the sunken court: arcades of plain pointed arches on both sides, the terraces over them, the wings behind
  const p = 5.4, arch = archPts(-1.95, 1.95, 0, 3.1, 4.5, 10, 1.9), cell = faceGeometry(rectPts(-p / 2, p / 2, 0, F.terrace - F.floor), [arch], 0, (x, y) => [x / p + 0.5, y * 0.985 / 12.3]), wing = bayGeometries(6.2, 'blind', 3), len = F.front - 4 - F.x0;
  for (const s of [-1, 1]) {
    const ry = s > 0 ? Math.PI : 0; for (let i = 0; i < Math.floor(len / p); i++) { const x = F.front - 6 - (i + 0.5) * p; put('front', cell.clone(), at(x, F.floor - 0.4, s * F.pool, ry)); }
    put('dark', faceGeometry(rectPts(F.x0, F.front, 0, F.terrace), [], 0).applyMatrix4(at(0, 0, s * (F.pool + 4), 0))); put('stone', boxGeometry(F.x0, F.front, F.terrace - 0.35, F.terrace, Math.min(s * F.pool, s * F.court), Math.max(s * F.pool, s * F.court))); put('band', faceGeometry(rectPts(F.x0, F.front - 6, F.terrace - 1.1, F.terrace - 0.35), [], 0.06, (x, y) => [x / 5.25, (10.85 + (y - F.terrace + 1.1) * 1.2) / 12.3]), at(0, 0, s * F.pool, 0)); if (s > 0) { const g = acc.band[acc.band.length - 1]; g.applyMatrix4(new Matrix4().makeRotationY(Math.PI).setPosition(F.x0 + F.front - 6, 0, 2 * F.pool)); }
    for (let i = 0; i < Math.floor(len / 6.2); i++) { const m = at(F.front - 4 - (i + 0.5) * 6.2, F.terrace, s * F.court, ry); gather(acc, { front: wing.front, niche: wing.niche, panel: wing.panel, panelLow: wing.panelLow }, m); }
    put('roof', boxGeometry(F.x0, F.front, F.wing - 0.3, F.wing, Math.min(s * F.court, s * F.z), Math.max(s * F.court, s * F.z))); put('outer', faceGeometry(rectPts(F.x0, F.x1, 0, 12.3), [], 0, (x, y) => [x / 5.25, y / 12.3]), at(s > 0 ? 0 : F.x0 + F.x1, F.floor, s * F.z, s > 0 ? 0 : Math.PI)); put('stone', faceGeometry(rectPts(F.x0, F.front, 12.3, F.wing - F.floor), [], 0, (x, y) => [x / 3.2, y / 3.2]), at(s > 0 ? 0 : F.x0 + F.front, F.floor, s * F.z, s > 0 ? 0 : Math.PI));
    put('rail', boxGeometry(F.x0, F.front - 4, F.terrace + 0.95, F.terrace + 1.05, s * (F.pool + 0.2) - 0.05, s * (F.pool + 0.2) + 0.05)); for (let x = F.x0; x < F.front - 4; x += 2.7) put('rail', boxGeometry(x - 0.05, x + 0.05, F.terrace, F.terrace + 1, s * (F.pool + 0.2) - 0.05, s * (F.pool + 0.2) + 0.05));
  }
  put('floor', boxGeometry(F.x0, F.front, F.floor - 0.1, F.floor + 0.05, -F.pool - 4, F.pool + 4)); for (let i = 0; i < 4; i++) put('stone', boxGeometry(F.front - 6 + i * 0.5, F.front, F.floor + i * 0.12, F.floor + 0.17 + i * 0.12, -F.pool, F.pool)); put('roof', boxGeometry(F.front - 0.0, F.front + 0.6, 0, F.top, -F.z, F.z));
  // the wing that crosses the court and parts it in two, two storeys of arches on either face (b08; its place and depth are read off that
  // slanting view only: grade C)
  { const xa = -206, xb = -196, w = 2 * F.court / 13; for (let i = 0; i < 13; i++) for (const [x, ry] of [[xb, Math.PI / 2], [xa, -Math.PI / 2]]) gather(acc, bayPick(bayGeometries(w, 'blind', 3)), at(x, F.terrace - 6, -F.court + (i + 0.5) * w, ry)); put('roof', boxGeometry(xa, xb, F.terrace + 6, F.terrace + 6.35, -F.court, F.court)); }
  // parapets round the great roofs and rows of low skylights on them (b08; their number and places by eye: grade D)
  for (const s of [-1, 1]) { const a = Math.min(s * F.court, s * F.z), b = Math.max(s * F.court, s * F.z); for (const [x0, x1, z0, z1] of [[F.x0, F.front, a, a + 0.3], [F.x0, F.front, b - 0.3, b], [F.x0, F.x0 + 0.3, a, b], [F.front - 0.3, F.front, a, b]]) put('stone', boxGeometry(x0, x1, F.wing, F.wing + 1, z0, z1)); for (let i = 0; i < 14; i++) for (const t of [0.3, 0.7]) { const x = F.x0 + 9 + i * 13, z = a + (b - a) * t; put('stone', boxGeometry(x - 1.6, x + 1.6, F.wing, F.wing + 0.7, z - 1.6, z + 1.6)); put('dark', boxGeometry(x - 1.2, x + 1.2, F.wing + 0.7, F.wing + 1.0, z - 1.2, z + 1.2)); }
    for (let i = 0; i < 9; i++) { const z = s * (6 + i * 7.2), x = (F.front + F.x1) / 2; put('stone', boxGeometry(x - 0.9, x + 0.9, F.top, F.top + 0.6, z - 1.6, z + 1.6)); } }
  for (const x of [F.x1 - 0.3, F.front + 0.6]) put('stone', boxGeometry(x, x + 0.3, F.top, F.top + 0.9, -F.z, F.z));
  const out = meshesOf(acc, { front: M.fatimah, niche: M.niche, panel: M.panelLow, panelLow: M.panelLow, gate: M.portal, wood: M.wood, stone: M.stone, roof: M.roof, dark: M.darkStone, rail: M.darkStone, floor: M.marble, outer: M.outer, band: M.fatimah }, { name: 'fatimah', shadow: [] }); root.add(...Object.values(out));
  // the pool (c02): a lobed basin of stone with dark water
  { const x = -122, P = shamsaPts(0, 0, 5.2, 4.2, 4, 0.2), rim = new Mesh(faceGeometry([...P].reverse(), [P.map(([a, b]) => [a * 0.88, b * 0.88])], 0).rotateX(-Math.PI / 2).translate(x, F.floor + 0.32, 0), M.stone), water = new Mesh(faceGeometry([...P].reverse(), [], 0).rotateX(-Math.PI / 2).translate(x, F.floor + 0.12, 0), new MeshStandardMaterial({ color: '#23343a', roughness: 0.08, metalness: 0.3 })); root.add(rim, water); void CylinderGeometry; }
  root.traverse((o) => { o.userData.noCollide = true; }); return root;
}
