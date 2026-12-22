// The paved court before the Karim Khani nook: a narrow water channel from its steps to an eight-sided basin, in a
// raised stone border, and four beds of red and pink bedding flowers (refs/x/f37).
import { Mesh, Group, Shape, Path, ExtrudeGeometry, ShapeGeometry, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping, InstancedMesh, SphereGeometry, Object3D, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { alone } from '../alone.js';
import { siteMaterials, tiled } from './kit.js';
import { STONE_M } from '../tex.js';

export const meta = {
  id: 'golestan-palace/khalvat-court', name: { fa: 'باغچهٔ خلوت کریمخانی', en: 'Court of the Karim Khani nook' }, kind: 'terrain', place: 'golestan-palace', made: 'code',
  size: { w: 14, d: 13, h: 0.5 }, sources: ['places/golestan-palace/NOTES.md#site-map', 'refs/x/f37.jpg'], budget: { tris: 60000 },
};
const path = (P, C) => { const s = new C(); s.moveTo(P[0][0], -P[0][1]); for (const [x, z] of P.slice(1)) s.lineTo(x, -z); s.closePath(); return s; };
const up = (g, y) => { g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g.index ? g.toNonIndexed() : g; };
export const COURT = { x0: 37.7, x1: 50.4, z: -80.75, bx: 43.6 };   // the channel's ends and line, the basin's middle
export function khalvatCourt(U, stone, water) {
  const M = siteMaterials(U, stone), G = new Group(), { x0, x1, z, bx } = COURT, r = rng(2207);
  // the channel and the basin in one: outer border, inner edge
  const outline = (w, R, e) => { const k = R * Math.cos(Math.PI / 8), h = w; return [[x0 - e, z - h], [bx - k, z - h], [bx - k, z - R * 0.383], [bx - R * 0.383, z - k], [bx + R * 0.383, z - k], [bx + k, z - R * 0.383], [bx + k, z - h], [x1 + e, z - h], [x1 + e, z + h], [bx + k, z + h], [bx + k, z + R * 0.383], [bx + R * 0.383, z + k], [bx - R * 0.383, z + k], [bx - k, z + R * 0.383], [bx - k, z + h], [x0 - e, z + h]]; };
  const inner = outline(0.24, 1.5, 0), s = path(outline(0.55, 1.95, 0.3), Shape); s.holes.push(path(inner, Path));
  const rim = new Mesh(tiled(up(new ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false }), 0), STONE_M), M.stone); rim.castShadow = rim.receiveShadow = true; G.add(rim);
  G.add(new Mesh(up(new ShapeGeometry(path(inner, Shape)), 0.13), water));
  // the beds: low kerbs, dense small flowers in drifts of red, rose and white
  const beds = [[-1, 0], [-1, 1], [1, 0], [1, 1]].map(([sx, sz]) => { const cx = bx + sx * 3.9, cz = z + (sz ? 1 : -1) * 3.4, q = [[-2.1, -1.3], [2.1, -1.3], [2.1, 1.3], [-2.1, 1.3]]; q[sx < 0 ? (sz ? 1 : 2) : (sz ? 0 : 3)] = [-sx * 1.1, (sz ? -1 : 1) * 1.3]; return q.map(([x, y]) => [cx + x, cz + y]); });
  const kb = new Mesh(tiled(mergeGeometries(beds.map((P) => up(new ExtrudeGeometry(path(P, Shape), { depth: 0.1, bevelEnabled: false }), 0))), STONE_M), M.stone); kb.receiveShadow = true; G.add(kb);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#c9c4b4'; g.fillRect(0, 0, 128, 128); for (let k = 0; k < 420; k++) { g.fillStyle = r() < 0.55 ? '#ffffff' : '#a8a890'; g.beginPath(); g.arc(r() * 128, r() * 128, 3 + r() * 5, 0, 6.3); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(2, 1);
  const spots = []; for (const P of beds) { const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]); for (let x = Math.min(...xs) + 0.2; x < Math.max(...xs) - 0.1; x += 0.17) for (let y = Math.min(...zs) + 0.2; y < Math.max(...zs) - 0.1; y += 0.17) { let k = false; for (let i = 0, j = 3; i < 4; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) k = !k; if (k) spots.push([x + r() * 0.1, y + r() * 0.1]); } }
  const fm = new InstancedMesh(new SphereGeometry(0.125, 6, 4), new MeshStandardMaterial({ map: t, roughness: 0.9 }), spots.length), o = new Object3D(), col = new Color();
  spots.forEach(([x, y], i) => { o.position.set(x, 0.14 + r() * 0.05, y); o.rotation.set(0, r() * 6.3, 0); o.scale.setScalar(0.85 + r() * 0.4); o.updateMatrix(); fm.setMatrixAt(i, o.matrix); fm.setColorAt(i, col.set(['#b8384a', '#c85c80', '#a83038', '#d898ac'][Math.floor((Math.sin(x * 1.3) + Math.sin(y * 2.1) + 2 + r()) * 0.8) % 4])); }); fm.userData.noCollide = true; G.add(fm);
  return { group: G, rim, beds: kb };
}
export function build() { return alone((U, stone) => { const g = khalvatCourt(U, stone, new MeshStandardMaterial({ color: 0x2f6f70, roughness: 0.15 })).group; g.position.set(-COURT.bx, 0, -COURT.z); return g; }); }
