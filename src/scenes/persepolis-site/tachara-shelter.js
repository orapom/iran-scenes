// Today's shelter over the reliefs of the Tachara's southern front: a light flat roof of pale sheet on slim steel posts, 33 x 3.4 m (OpenStreetMap's outline and the satellite, ±1 m; its height off photographs, ±0.5 m).
import { BoxGeometry, CylinderGeometry, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { TA, yC } from './tachara-plan.js';
import { taPlain } from './tachara-ground.js';
import { WEST } from './edge-light.js';

export function tacharaShelter(era = 'today') {
  const site = terraceGroup('court-tachara-shelter'); if (era === 'complete') return site;
  const x0 = TA.cx - 16.5, x1 = TA.cx + 16.5, z0 = TA.cz + TA.front + 0.35, z1 = z0 + 3.4, H = yC + 4.3, ni = (q) => (q.index ? q.toNonIndexed() : q), st = [], sh = [];
  for (let i = 0; i <= 8; i++) { const x = x0 + 0.5 + (x1 - x0 - 1) * i / 8; st.push(new CylinderGeometry(0.045, 0.045, H - yC, 8).translate(x, (H + yC) / 2, z1 - 0.3)); st.push(new BoxGeometry(0.06, 0.12, z1 - z0).translate(x, H - 0.06, (z0 + z1) / 2)); st.push(new CylinderGeometry(0.025, 0.025, 1.5, 6).rotateX(0.95).translate(x, H - 0.55, z1 - 0.95)); }
  for (const z of [z0 + 0.1, z1 - 0.3]) st.push(new BoxGeometry(x1 - x0, 0.1, 0.06).translate((x0 + x1) / 2, H - 0.15, z)); for (let x = x0; x < x1 - 0.1; x += 0.55) sh.push(new BoxGeometry(0.53, 0.03, z1 - z0 + 0.3).translate(x + 0.275, H + 0.02 + (Math.round(x / 0.55) % 2) * 0.012, (z0 + z1) / 2));
  for (const [L, c, n, r] of [[st, 0x8f9391, 'frame', 0.5], [sh, 0xdcd8c4, 'roof', 0.75]]) { const m = new Mesh(mergeGeometries(L.map(ni)), WEST.lit(taPlain(c, r))); m.name = 'court-tachara-shelter-' + n; WEST.hook(m); m.castShadow = true; if (n === 'roof') m.userData.noCollide = true; site.add(m); }
  return site;
}
export const meta = {
  id: 'persepolis-site/tachara-shelter', name: { fa: 'سایبان نقش‌های تچر', en: 'The shelter over the Tachara\'s reliefs' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 33, d: 3.7, h: 4.4 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 2500 },
};
export function build(ctx = {}) { return tacharaShelter(ctx.era); }
