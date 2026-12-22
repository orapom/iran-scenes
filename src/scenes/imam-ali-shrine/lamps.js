// The courtyard's lighting (n13, a08, n06, b10): small floodlights in groups along the coping of the arcades, one group
// over each pier, white with a green one here and there, that wash down the tile by night; two lamp heads on the roof
// corners. The gold carries its own wash (goldMaterial), the iwans theirs (arcades.js), the umbrellas' masts their own.
// The green washes are soft patches of light laid on the wall below their lamps.
import { Vector3, Group, BoxGeometry, InstancedMesh, Object3D, MeshBasicMaterial, MeshStandardMaterial, Color, Mesh, PlaneGeometry, AdditiveBlending, DoubleSide, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, TorusGeometry, CanvasTexture } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WALL_H, DOME, MINARET, sideFrame } from './plan.js';
import { allBays } from './arcades.js';
import { bayMatrix, boxGeometry } from './arcade.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/lamps', name: { fa: 'چراغ‌های صحن', en: 'Courtyard floodlights' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 76, d: 83, h: 0.4 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#night', 'reference photos n13, a08, n06, b10 (SOURCES.md)'],
  budget: { tris: 12000 },
};

function starTexture() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); const q = g.createRadialGradient(0, 0, 0, 0, 0, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.07, 'rgba(255,250,235,1)'); q.addColorStop(0.16, 'rgba(255,220,150,0.35)'); q.addColorStop(0.5, 'rgba(255,190,100,0.07)'); q.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = q; g.fillRect(-64, -64, 128, 128);
  for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); const l = i % 2 ? 34 : 60, r = g.createLinearGradient(0, 0, l, 0); r.addColorStop(0, 'rgba(255,240,205,0.9)'); r.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(0, -2); g.lineTo(l, 0); g.lineTo(0, 2); g.fill(); } return new CanvasTexture(c); }

export function build(ctx) {
  const { U, S } = shared(ctx), g = new Group(); g.name = 'lamps';
  const d = new Object3D(), W = [], G = [], wash = [], pools = [], P = [], PC = [];
  const T = [], star = (x, y, z) => T.push(x, y, z);   // the lamps on the finials: a small bright point with fine rays (a08, n13)
  const halo = (x, y, z, c, k) => { P.push(x, y, z); const q = new Color(c).multiplyScalar(k); PC.push(q.r, q.g, q.b); }, v = new Vector3();
  allBays().forEach((b, i) => {
    const m = bayMatrix(sideFrame(b.side), b.run - b.w / 2), green = i % 3 === 1;
    for (let k = -1; k <= 1; k++) { d.position.set(k * 0.34, WALL_H + 0.12, 0.28); d.rotation.set(0.5, 0, 0); d.updateMatrix(); (green ? G : W).push(d.matrix.clone().premultiply(m)); }
    wash.push(new PlaneGeometry(green ? 5.4 : 3.2, green ? 8.5 : 5).translate(0, WALL_H - (green ? 2.6 : 1.6), 0.06).applyMatrix4(m));
    // the white light the lamps throw on the paving before the arcades (a08, n02)
    pools.push(new PlaneGeometry(8.5, 7).rotateX(-Math.PI / 2).translate(0, 0.07, 3.2).applyMatrix4(m));
    if (i % 4 === 0) for (const k of [-0.9, 0.9]) { v.set(k, WALL_H + 0.7, -0.6).applyMatrix4(m); halo(v.x, v.y, v.z, '#ffb452', 0.6); } else { v.set(0, WALL_H + 0.15, 0.5).applyMatrix4(m); halo(v.x, v.y, v.z, green ? '#2cff7c' : '#fff0d0', 0.4); }
  });
  // the steel shelves that carry the floodlights, three to a shelf, on two brackets let into the wall
  { const L = []; for (const b of allBays()) { const m = bayMatrix(sideFrame(b.side), b.run - b.w / 2); for (const q of [boxGeometry(-0.54, 0.54, WALL_H - 0.04, WALL_H + 0.012, 0, 0.43), ...[-1, 1].map((s) => boxGeometry(s * 0.36 - 0.025, s * 0.36 + 0.025, WALL_H - 0.26, WALL_H - 0.04, 0, 0.36))]) L.push(q.applyMatrix4(m)); }
    const q = new Mesh(mergeGeometries(L), new MeshStandardMaterial({ color: '#6b6a64', roughness: 0.6, metalness: 0.4 })); q.name = 'lamp-shelves'; q.userData.noCollide = true; g.add(q); }
  const box = new BoxGeometry(0.28, 0.16, 0.2), wm = new MeshBasicMaterial({ color: '#444', toneMapped: false }), gm = wm.clone();
  for (const [list, mat] of [[W, wm], [G, gm]]) { const m = new InstancedMesh(box, mat, list.length); list.forEach((x, i) => m.setMatrixAt(i, x)); m.userData.noCollide = true; g.add(m); }
  const glow = new MeshBasicMaterial({ map: S.glow, color: '#1fdc6a', transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending });
  const wmesh = new Mesh(mergeGeometries(wash), glow); wmesh.userData.noCollide = true; g.add(wmesh);
  const white0 = new MeshBasicMaterial({ map: S.glow, color: '#dfeaff', transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });
  const pmesh = new Mesh(mergeGeometries(pools), white0); pmesh.userData.noCollide = true; g.add(pmesh);
  // the glare of the lamps themselves: round the dome's shoulder, at the minarets' feet, along the coping (a08)
  for (let i = 0; i < DOME.windows; i++) { const a = i / DOME.windows * Math.PI * 2; halo(Math.cos(a) * 8.75, DOME.base + 0.35, Math.sin(a) * 8.75, '#ffcf70', 0.8); }
  for (const s of [-1, 1]) { halo(MINARET.x + 1.7, 3.2, s * MINARET.z, '#ffd27a', 0.45); star(MINARET.x, MINARET.top + 0.1, s * MINARET.z); }   // and the lamp on each finial (a08, n02)
  star(0, DOME.top + 0.1, 0);
  const pg = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)).setAttribute('color', new Float32BufferAttribute(PC, 3));
  const haloM = new PointsMaterial({ map: S.glow, size: 1.7, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }), halos = new Points(pg, haloM); halos.userData.noCollide = true; g.add(halos);
  const starM = new PointsMaterial({ map: starTexture(), size: 2.1, color: '#ffdf9a', transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), stars = new Points(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(T, 3)), starM); stars.userData.noCollide = true; g.add(stars);
  // rings of small lamps round the finials' feet: one on each minaret, two on the dome (a08, a14)
  const ringM = new MeshBasicMaterial({ color: '#8c8574', toneMapped: false }), RG = [[MINARET.x, MINARET.cap + 0.2, MINARET.z, 0.3], [MINARET.x, MINARET.cap + 0.2, -MINARET.z, 0.3], [0, DOME.tip + 0.35, 0, 0.62], [0, DOME.tip + 1.05, 0, 0.45]].map(([x, y, z, r]) => new TorusGeometry(r, 0.045, 6, 28).rotateX(Math.PI / 2).translate(x, y, z)), rings = new Mesh(mergeGeometries(RG), ringM); rings.userData.noCollide = true; g.add(rings);
  const ro = new Color('#8c8574'), rn = new Color('#fff0cc'), off = new Color('#47463f'), white = new Color('#fff6e2'), green = new Color('#58ff9a');
  g.userData.applyColors = () => { const k = U.uLamp.value; wm.color.copy(off).lerp(white, k).multiplyScalar(1 + k * 0.8); gm.color.copy(off).lerp(green, k).multiplyScalar(1 + k * 0.6); glow.opacity = 0.27 * k; white0.opacity = 0.34 * k; haloM.opacity = starM.opacity = k; stars.visible = k > 0.02; ringM.color.copy(ro).lerp(rn, k).multiplyScalar(1 + 0.8 * k); wmesh.visible = pmesh.visible = halos.visible = k > 0.02; };
  return g;
}
