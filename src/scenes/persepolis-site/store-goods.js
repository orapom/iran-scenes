// The Treasury's goods as built, by the finds (the 1953 and 1957 reports): clay tablets massed on a store room's floor; plates, bowls and trays of stone by the hundred, green stone mortars, pestles and
// plates; arrowheads and other weapons; beads and gold foil; remains of cloth. How they were kept is unknown: shelves, chests and jars are a judgement (A).
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dye, lathe, FURNITURE } from './harem-furniture.js';
import { rnd } from './tachara-geo.js';

const box = (x0, x1, y0, y1, z0, z1) => new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), WOOD = 0x6b4a2e, STONE = [0x8c8a80, 0xb9b3a2, 0x5e6b5a, 0x7d7468], CLAY = [0xa38565, 0x94765a, 0xb0977a], CLOTH = [0x7d342b, 0x36495f, 0xbfae88, 0x93703a, 0xd2c6a8];
const plates = (n, r, hex) => { const L = []; for (let i = 0; i < n; i++) L.push(dye(lathe([[0, 0], [r * 0.6, 0], [r, 0.022], [r * 0.96, 0.03], [r * 0.58, 0.012], [0, 0.012]], 16).translate(0, i * 0.021, 0), hex, () => 0.9 + 0.2 * ((i * 7) % 5) / 5)); return mergeGeometries(L); };
const bale = (w, h, d, hex) => { const L = []; for (let i = 0; i < 4; i++) { const g = new BoxGeometry(w, h / 4 - 0.006, d, 4, 1, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) * (0.95 + 0.05 * Math.cos(p.getZ(k) * 9 + i))); L.push(dye(g.translate(0, h * (i + 0.5) / 4, 0), hex, () => 0.86 + 0.09 * i)); } return mergeGeometries(L); };
const vessel = (k, s, hex) => dye(FURNITURE.jar(k, s), hex);   // stone, not clay: only six pots were found in the whole Treasury
const tablet = (r) => dye(new SphereGeometry(1, 7, 5).scale(0.055 + r() * 0.03, 0.018, 0.04 + r() * 0.015), CLAY[Math.floor(r() * 3)]);
export const GOODS = {
  // shelves l long, four boards, loaded: kind 0 vessels, 1 cloth, 2 tablets in rows
  rack(l = 2.4, kind = 0, seed = 1) {
    const r = rnd(seed), L = [], D = 0.23; for (let x = -l / 2; x <= l / 2 + 0.01; x += l / Math.max(1, Math.round(l / 1.3))) for (const z of [-D, D]) L.push(dye(box(x - 0.035, x + 0.035, 0, 2.05, z - 0.03, z + 0.03), WOOD));
    for (const y of [0.18, 0.72, 1.24, 1.74]) { L.push(dye(box(-l / 2 - 0.04, l / 2 + 0.04, y, y + 0.035, -D - 0.04, D + 0.04), WOOD, () => 1.15)); let x = -l / 2 + 0.2; while (x < l / 2 - 0.12) { const t = r(); if (t < 0.14) { x += 0.3; continue; }
      if (kind === 1) { const w = 0.34 + r() * 0.12; L.push(bale(w, 0.18 + r() * 0.2, 0.36, CLOTH[Math.floor(r() * 5)]).translate(x + w / 2 - 0.1, y + 0.036, 0)); x += w + 0.06; }
      else if (kind === 2) { for (let q = 0; q < 5; q++) L.push(tablet(r).rotateX(1.1 + r() * 0.2).rotateY(r() * 0.3).translate(x + r() * 0.03, y + 0.085, -0.16 + q * 0.08)); x += 0.15; }
      else if (t < 0.6) { L.push(plates(3 + Math.floor(r() * 7), 0.11 + r() * 0.05, STONE[Math.floor(r() * 4)]).translate(x + 0.04, y + 0.036, (r() - 0.5) * 0.1)); x += 0.32; } else { L.push(vessel(r() < 0.5 ? 1 : 2, 0.8 + r() * 0.3, STONE[Math.floor(r() * 4)]).rotateY(r() * 6).translate(x, y + 0.036, (r() - 0.5) * 0.1)); x += 0.32; } } }
    return mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q)));
  },
  // the tablets as they were found: a low heap, here in two trays and spilt over
  tablets(w = 1.6, d = 1.0, n = 130, seed = 2) { const r = rnd(seed), L = [dye(box(-w / 2, w / 2, 0, 0.05, -d / 2, d / 2), WOOD)]; for (let i = 0; i < n; i++) { const x = (r() - 0.5) * w * 0.92, z = (r() - 0.5) * d * 0.9, e = 1 - (2 * x / w) ** 2 * 0.7 - (2 * z / d) ** 2 * 0.6; L.push(tablet(r).rotateZ((r() - 0.5) * 0.9).rotateX((r() - 0.5) * 0.8).rotateY(r() * 6).translate(x, 0.07 + Math.max(0, e) * 0.2 * r(), z)); } return mergeGeometries(L); },
  // green stone mortars with their pestles and plates
  mortars(seed = 3) { const r = rnd(seed), L = []; for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.34, z = (r() - 0.5) * 0.12; L.push(dye(lathe([[0, 0], [0.085, 0], [0.09, 0.02], [0.05, 0.05], [0.07, 0.09], [0.1, 0.17], [0.085, 0.17], [0.05, 0.1], [0, 0.08]], 18).translate(x, 0, z), 0x5e6f58), dye(new CylinderGeometry(0.013, 0.022, 0.2, 8).rotateZ(0.5).translate(x + 0.02, 0.17, z), 0x6d7c62)); } return mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q))); },
  // spears leaning in a frame, two wicker shields before them, a bow case
  arms(l = 1.8, seed = 4) { const r = rnd(seed), L = [], t = (x, y0, y1, z0, z1, q, hex) => { const h = y1 - y0, dz = z1 - z0, g = new CylinderGeometry(q, q, Math.hypot(h, dz), 6).rotateX(Math.atan2(dz, h)).translate(x, (y0 + y1) / 2, (z0 + z1) / 2); L.push(dye(g, hex)); };
    for (const x of [-l / 2, l / 2]) L.push(dye(box(x - 0.04, x + 0.04, 0, 1.45, -0.04, 0.04), WOOD)); L.push(dye(box(-l / 2, l / 2, 1.36, 1.44, -0.04, 0.04), WOOD)); for (let i = 0; i < 8; i++) { const x = -l / 2 + 0.16 + i * (l - 0.3) / 7 + (r() - 0.5) * 0.04; t(x, 0.02, 2.1, 0.34, -0.05, 0.013, 0x7a5a38); L.push(dye(new CylinderGeometry(0.001, 0.024, 0.2, 4).scale(1, 1, 0.35).rotateX(-0.18).translate(x, 2.2, -0.07), 0x8f8a7e), dye(new SphereGeometry(0.026, 8, 6).translate(x, 0.03, 0.34), 0xc79a4a)); }
    for (const x of [-l * 0.24, l * 0.27]) { const g = new SphereGeometry(1, 20, 12).scale(0.3, 0.5, 0.07); L.push(dye(g.rotateX(-0.28).translate(x, 0.52, 0.5), 0xa9895a, (a, b) => 0.82 + 0.22 * (Math.sin(b * 60) > 0 ? 1 : 0)), dye(new SphereGeometry(0.07, 12, 8).scale(1, 1, 0.5).translate(x, 0.52, 0.575), 0x9c7440)); } return mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q))); },
  bale, plates,
};
export const meta = {
  id: 'persepolis-site/store-goods', name: { fa: 'کالاهای خزانه: لوح، ظرف سنگی، پارچه، جنگ‌افزار', en: 'The Treasury\'s goods: tablets, stone vessels, cloth, arms' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 9, d: 1, h: 2.2 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 30000 },
};
export async function build() { const { Mesh, MeshStandardMaterial } = await import('three'), G = GOODS; return new Mesh(mergeGeometries([G.rack(2.4, 0).translate(-3, 0, 0), G.rack(2.4, 1, 5).translate(-0.4, 0, 0), G.tablets().translate(1.9, 0, 0), G.mortars().translate(3.3, 0, 0), G.arms().translate(5, 0, 0)]), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); }
