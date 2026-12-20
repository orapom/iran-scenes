// The palace complex SE of the temple, turned with the grid: Shapur's cruciform audience hall (a square ~22 m with
// four arms ~9 x 7 m; its rubble-and-gypsum walls stand 6-10 m with rows of tall arched niches, b014, b043), the
// ambulatory walls round it, the mosaic court under its white shed roof, Valerian's palace further E, and the
// museum by the river. Blocking: true-size masses; niches and arches come in the palace's own part.
import { Group, Mesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { HALL, IWAN, VALERIAN, MUSEUM, GRID, groundY } from './site.js';

function turnedGroup(p) { const G = new Group(); G.position.set(p.x, groundY(p.x, p.z), p.z); G.rotation.y = GRID; return G; }

export function palace(rubbleMat, plasterMat) {
  const root = new Group(), geos = [];
  // ---- the cruciform hall: the outline of a square 22 m with arms 7 m wide and 9 m deep, walls 2.4 m thick
  const H = turnedGroup(HALL);
  const wall = (x0, z0, x1, z1, h, t = 2.4) => { const L = Math.hypot(x1 - x0, z1 - z0) + t; const g = new BoxGeometry(L, h, t); g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); g.translate((x0 + x1) / 2, h / 2 - 0.5, (z0 + z1) / 2); geos.push(g); };
  const a = 11, w = 3.5, d = 20;   // half side, half arm width, arm end
  const pts = [[w, -d], [w, -a], [a, -a], [a, -w], [d, -w], [d, w], [a, w], [a, a], [w, a], [w, d], [-w, d], [-w, a], [-a, a], [-a, w], [-d, w], [-d, -w], [-a, -w], [-a, -a], [-w, -a], [-w, -d]];
  for (let i = 0; i < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
    const end = Math.abs(x0) === d && Math.abs(x1) === d || Math.abs(z0) === d && Math.abs(z1) === d;
    wall(x0, z0, x1, z1, end ? 6.5 : 8.5 + (i % 3) * 0.7);
  }
  // the ambulatory's outer walls, lower
  for (const [x0, z0, x1, z1] of [[-26, -26, 26, -26], [26, -26, 26, 26], [-26, 26, 26, 26]]) wall(x0, z0, x1, z1, 3.5, 1.6);
  const hm = new Mesh(mergeGeometries(geos), rubbleMat); hm.castShadow = hm.receiveShadow = true; H.add(hm);
  // the white gypsum floor inside the cross
  const fl = new Mesh(new BoxGeometry(2 * d, 0.3, 2 * w), plasterMat); fl.position.y = -0.2; H.add(fl);
  const fl2 = fl.clone(); fl2.rotation.y = Math.PI / 2; H.add(fl2);
  const fl3 = new Mesh(new BoxGeometry(2 * a, 0.3, 2 * a), plasterMat); fl3.position.y = -0.21; H.add(fl3);
  root.add(H);
  // ---- the mosaic court under its shed roof (white, on posts)
  const I = turnedGroup(IWAN);
  const roof = new Mesh(new BoxGeometry(25, 0.35, 8.5), new MeshStandardMaterial({ color: 0xd8d9d4, roughness: 0.5, metalness: 0.3 })); roof.position.y = 4.4; I.add(roof);
  for (const x of [-12, -6, 0, 6, 12]) for (const z of [-4, 4]) { const p = new Mesh(new CylinderGeometry(0.1, 0.1, 4.4, 6), roof.material); p.position.set(x, 2.2, z); I.add(p); }
  const iw = []; for (const [x0, z0, x1, z1, h] of [[-12, -12, 12, -12, 3], [12, -12, 12, 10, 2.5], [-12, -12, -12, 10, 4]]) { const L = Math.hypot(x1 - x0, z1 - z0); const g = new BoxGeometry(L + 1.2, h, 1.2); g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); g.translate((x0 + x1) / 2, h / 2 - 0.4, (z0 + z1) / 2); iw.push(g); }
  I.add(new Mesh(mergeGeometries(iw), rubbleMat));
  root.add(I);
  // ---- Valerian's palace: a ruined square of walls
  const V = turnedGroup(VALERIAN), vg = [];
  for (const [x0, z0, x1, z1, h] of [[-10, -10, 10, -10, 5], [10, -10, 10, 10, 4], [10, 10, -10, 10, 3], [-10, 10, -10, -10, 4.5], [-10, 0, 10, 0, 3]]) { const L = Math.hypot(x1 - x0, z1 - z0); const g = new BoxGeometry(L + 1.5, h, 1.5); g.rotateY(-Math.atan2(z1 - z0, x1 - x0)); g.translate((x0 + x1) / 2, h / 2 - 0.4, (z0 + z1) / 2); vg.push(g); }
  V.add(new Mesh(mergeGeometries(vg), rubbleMat)); root.add(V);
  // ---- the museum by the river: a low building with a pale roof
  const Mu = new Mesh(new BoxGeometry(30, 5, 18), new MeshStandardMaterial({ color: 0xcfc6b2, roughness: 0.85 }));
  Mu.position.set(MUSEUM.x, groundY(MUSEUM.x, MUSEUM.z) + 2.2, MUSEUM.z); Mu.rotation.y = 0.05; root.add(Mu);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return root;
}
