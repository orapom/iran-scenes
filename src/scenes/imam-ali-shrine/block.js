// The shrine block round the tomb chamber, outside (p01, a07, a11, n06): the north and south faces on the courtyard,
// 12.2 m high, dressed in two storeys of blind arched panels between turquoise strips, with a great iwan the height of
// the wall in the middle of each (on the chamber's axis, closed by a tall wooden door leaf wall with a doorway into the
// riwaq; the southern one is the Iwan of the Golden Spout, facing Bab al-Qibla) and a doorway through the bay on
// either side of it; the east wings either side of the gold front, narrow-wide-narrow; the flat roof, its railings,
// small domed kiosks round the dome (b09, b10) and the machine boxes that crowd it.
import { Group, Mesh, Matrix4, Vector3, CylinderGeometry, ConeGeometry, BoxGeometry, InstancedMesh, Object3D, MeshBasicMaterial, MeshStandardMaterial, Color, MathUtils, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BLOCK, RAWDA, RIWAQ, FRONT, WALL_H, COURT, DOME } from './plan.js';
import { shared } from './context.js';
import { bayGeometries, boxGeometry, faceGeometry, meshesOf, gather, ribbon, doorPts } from './arcade.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { IWAN_W, IWAN_AT, facade } from './entries.js';

export const meta = {
  id: 'imam-ali-shrine/block', name: { fa: 'بدنهٔ بیرونی حرم', en: 'The shrine block outside' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 42.6, d: 41.6, h: 15 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-shrine-block', 'reference photos p01, a07, a11, n06, b09, b10 (SOURCES.md)'],
  budget: { tris: 60000 },
};

// the great side iwan in its bay's frame: a tall pointed recess with a wooden screen wall and a doorway at its back
function greatIwan(depth) {
  const hw = IWAN_W / 2, o = 2.25, sp = 6.9, ap = 9.6, d = 2.6, G = { front: [], niche: [], floor: [], roof: [], wood: [], plaster: [], panel: [], led: [], glass: [] }, D = doorPts(2.6, 3.6);
  G.front.push(faceGeometry(rectPts(-hw, hw, 0, WALL_H), [archPts(-o, o, 0, sp, ap, 16)], 0, (x, y) => [x / hw * 0.5 + 0.5, y / WALL_H]));
  G.niche.push(nicheGeometry({ w: o * 2, spring: sp, apex: ap, d, back: false }), faceGeometry(archPts(-o, o, 4.6, sp, ap, 16), [], -d));
  G.wood.push(faceGeometry(rectPts(-o, o, 0, 4.62), [D], -d + 0.02));
  for (const y of [0.05, 3.75, 4.55]) G.wood.push(boxGeometry(-o, o, y, y + 0.1, -d, -d + 0.1));
  for (const x of [-o + 0.08, -1.5, 1.5, o - 0.08]) G.wood.push(boxGeometry(x - 0.06, x + 0.06, 0, 4.6, -d, -d + 0.12));
  G.plaster.push(nicheGeometry({ w: 2.6, spring: 3.6 - 2.6 * 0.42, apex: 3.6, d: depth - d + 0.02, back: false }).translate(0, 0, -d));
  G.floor.push(boxGeometry(-o, o, -0.02, 0.02, -d, 0), boxGeometry(-1.3, 1.3, -0.02, 0.02, -depth, -d));
  G.roof.push(boxGeometry(-hw, hw, WALL_H - 0.3, WALL_H, -depth, 0.12));
  G.led.push(ribbon(archPts(-o - 0.12, o + 0.12, 0.8, sp, ap + 0.12, 18).slice(1, -1), 0.08, 0.05));
  return G;
}

// the painted boards of the machine boxes and kiosk panes: plain
function louvre() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#b9b7b0'; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 64; i += 6) { g.fillStyle = '#8f8e88'; g.fillRect(4, i, 56, 2); } const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function build(ctx) {
  const { M, U } = shared(ctx);
  const root = new Group(); root.name = 'block';
  const acc = {}, frame = (x, z, t, n) => new Matrix4().makeBasis(new Vector3(t[0], 0, t[1]), new Vector3(0, 1, 0), new Vector3(n[0], 0, n[1])).setPosition(x, 0, z);
  for (const [z, t, n, depth] of [[BLOCK.z0, [-1, 0], [0, -1], RIWAQ.z0 - BLOCK.z0], [BLOCK.z1, [1, 0], [0, 1], BLOCK.z1 - RIWAQ.z1]]) {
    for (const b of facade()) gather(acc, bayGeometries(b.w, b.kind, depth), frame(b.x, z, t, n));
    gather(acc, greatIwan(depth), frame(IWAN_AT, z, t, n));
  }
  // the east wings beyond the minarets: narrow, wide, narrow (a07, a02)
  const total = FRONT.zHalf - FRONT.gold, u = total / 10.2;
  for (const s of [-1, 1]) for (const [at, w] of [[1.35, 2.7], [5.1, 4.8], [8.85, 2.7]]) gather(acc, bayGeometries(w * u, 'blind', 2.0, { noRoof: true }), frame(BLOCK.x1, s * (FRONT.gold + at * u), [0, -1], [1, 0]));
  // the roof over the riwaqs and the chamber's square, a hand's breadth under the coping
  const hole = Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * Math.PI * 2) * 8.0, Math.sin(i / 48 * Math.PI * 2) * 8.0]);
  (acc.roof ||= []).push(faceGeometry(rectPts(BLOCK.x0 - 0.5, BLOCK.x1, -BLOCK.z1 + 0.05, -BLOCK.z0 - 0.05), [hole], 12.0).rotateX(-Math.PI / 2));
  const led = new MeshBasicMaterial({ color: new Color('#cfd8c8'), toneMapped: false });
  const mats = { front: M.block, niche: M.niche, panel: M.panel, low: M.low, plaster: M.plaster, floor: M.marble, wood: M.wood, glass: M.glass, roof: M.roof, dark: M.darkStone, led, rail: M.stone, deck: M.stone };
  const meshes = meshesOf(acc, mats, { name: 'block' });
  root.add(...Object.values(meshes));
  // the kiosks: small octagonal lanterns with gilded tent roofs round the dome (b10)
  const kiosks = [[11.5, -11.5], [11.5, 11.5], [-11.5, -11.5], [-11.5, 11.5], [0, -13.5], [0, 13.5], [-13.5, -4], [-13.5, 4]];
  const parts = [], posts = [];
  for (const [x, z] of kiosks) {
    parts.push(new ConeGeometry(1.55, 0.75, 8).toNonIndexed().translate(x, 14.3, z), new CylinderGeometry(1.45, 1.5, 0.22, 8).toNonIndexed().translate(x, 13.85, z), new CylinderGeometry(0.05, 0.05, 0.6, 6).toNonIndexed().translate(x, 14.9, z));
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; posts.push(new BoxGeometry(0.16, 1.75, 0.16).toNonIndexed().translate(x + Math.cos(a) * 1.15, 12.9, z + Math.sin(a) * 1.15)); }
  }
  const km = new Mesh(mergeGeometries(parts), M.goldTrim), kp = new Mesh(mergeGeometries(posts), M.wood); km.castShadow = true; root.add(km, kp);
  const pane = new MeshBasicMaterial({ color: '#2a2a28' }), pg = mergeGeometries(kiosks.map(([x, z]) => new CylinderGeometry(1.02, 1.02, 1.7, 8, 1, true).toNonIndexed().translate(x, 12.9, z)));
  root.add(new Mesh(pg, pane));
  // machine boxes and ducts on the roof (b07, b10)
  const box = new MeshStandardMaterial({ map: louvre(), roughness: 0.8 }), B = [];
  for (const [x, z, w, d, h] of [[-9, 17, 3, 1.6, 1.3], [-4, 17.5, 2, 1.4, 1.1], [8.5, 17.4, 2.6, 1.5, 1.4], [-9, -17, 3, 1.6, 1.3], [5, -17.5, 2, 1.4, 1.2], [14.5, 13.5, 1.6, 3, 1.5], [14.5, -13.5, 1.6, 3, 1.5], [14, 6, 2.6, 2.2, 2.0], [14, -5, 2.2, 1.6, 1.4]]) B.push(boxGeometry(x - w / 2, x + w / 2, 12.0, 12 + h, z - d / 2, z + d / 2));
  for (const z of [-15.6, 15.6]) B.push(boxGeometry(-15, 12, 12.05, 12.6, z - 0.4, z + 0.4));
  const bm = new Mesh(mergeGeometries(B), box); bm.castShadow = bm.receiveShadow = true; root.add(bm);
  // floodlights along the edge of the roof: small lamps that shine down the faces by night (n06, n13)
  const spots = []; for (const z of [BLOCK.z0 - 0.25, BLOCK.z1 + 0.25]) for (let x = COURT.x0 + 2; x < BLOCK.x1; x += 3.6) spots.push([x, z]);
  const lampM = new MeshBasicMaterial({ color: '#33322e', toneMapped: false }), L = new InstancedMesh(new BoxGeometry(0.4, 0.14, 0.22), lampM, spots.length), d = new Object3D();
  spots.forEach(([x, z], i) => { d.position.set(x, WALL_H + 0.1, z); d.updateMatrix(); L.setMatrixAt(i, d.matrix); }); root.add(L);
  root.userData.floors = [meshes.floor];
  const warm = new Color('#ffeccb'), day = new Color('#c8c4b6'), off = new Color('#33322e'), pd = new Color('#2a2a28'), pn = new Color('#c98a3c');
  root.userData.applyColors = () => { const k = U.uLamp.value; led.color.copy(day).lerp(warm, k).multiplyScalar(MathUtils.lerp(0.85, 1.7, k)); lampM.color.copy(off).lerp(warm, k).multiplyScalar(1 + k); pane.color.copy(pd).lerp(pn, k); };
  void RAWDA; void DOME;
  return root;
}
