// The museum's glass doors today, before the hall's northern doorway: two leaves sliding on a rail, everything edged in a thin white frame (photograph treasury/cm/38; the size by the doorway behind it, ±0.1 m).
import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { yT } from './treasury-plan.js';
import { lit, casts, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

export function museumDoors(g, { x = 151.75, z = 256.16, y = yT + 0.02 } = {}) {
  const bar = [], pane = [], H = 2.42, box = (L, x0, x1, y0, y1, z0, z1) => L.push(new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate(x + (x0 + x1) / 2, y + (y0 + y1) / 2, z + (z0 + z1) / 2)), t = 0.022;
  for (const s of [-1, 1]) { box(bar, s * 1.4 - t, s * 1.4 + t, 0, H, -0.03, 0.03); box(bar, s * 0.72 - t, s * 0.72 + t, 0, H, 0.0, 0.04);
    // the fixed side pane, the leaf slid almost over it
    box(pane, Math.min(s * 0.74, s * 1.38), Math.max(s * 0.74, s * 1.38), 0.03, H - 0.05, 0.016, 0.024); const a = 0.62, b = 1.3; box(pane, Math.min(s * a, s * b), Math.max(s * a, s * b), 0.03, H - 0.05, -0.024, -0.016); for (const q of [a, b]) box(bar, s * q - 0.016, s * q + 0.016, 0.02, H - 0.05, -0.034, -0.006); box(bar, Math.min(s * a, s * b), Math.max(s * a, s * b), 0.02, 0.055, -0.034, -0.006); }
  box(bar, -1.42, 1.42, H - 0.035, H + 0.035, -0.04, 0.045);
  const m = new Mesh(mergeGeometries(bar), lit(taPlain(0xe9e9e4, 0.4), { roof: true })); m.name = 'museum-door-frame'; casts(m); hook(m); g.add(m);
  const p = new Mesh(mergeGeometries(pane), new MeshStandardMaterial({ color: 0xb8d0c8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false })); p.name = 'museum-door-glass'; p.renderOrder = 2; g.add(p);
}
export const meta = {
  id: 'persepolis-site/museum-doors', name: { fa: 'درِ شیشه‌ای موزه', en: 'The museum\'s glass doors' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 2.84, d: 0.1, h: 2.46 }, sources: ['src/scenes/persepolis-site/PLAN.md#the-harem-again-23-december-2026'], budget: { tris: 300 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); museumDoors(g, { x: 0, z: 0, y: 0 }); return g; }
