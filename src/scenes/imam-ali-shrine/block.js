// The shrine block round the tomb chamber, outside (p01, a07, a11, n06): the north and south faces on the courtyard,
// 12.2 m high, dressed in two storeys of blind arched panels between turquoise strips, with a great iwan the height of
// the wall in the middle of each (on the chamber's axis, closed by a tall wooden door leaf wall with a doorway into the
// riwaq; the southern one is the Iwan of the Golden Spout, facing Bab al-Qibla) and a doorway through the bay on
// either side of it; the east wings either side of the gold front, narrow-wide-narrow; the flat roof, its railings,
// small domed kiosks round the dome (b09, b10) (the machines that crowd it: roofs.js).
import { Group, Mesh, Matrix4, Vector3, CylinderGeometry, ConeGeometry, BoxGeometry, InstancedMesh, Object3D, MeshBasicMaterial, MeshStandardMaterial, Color, MathUtils } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BLOCK, RAWDA, RIWAQ, FRONT, WALL_H, COURT, DOME } from './plan.js';
import { shared } from './context.js';
import { bayGeometries, boxGeometry, faceGeometry, meshesOf, gather, ribbon, doorPts, twisted } from './arcade.js';
import { archPts, rectPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { hoodGeometry } from './hood.js';
import { chandelier } from './chandelier.js';
import { mirrorMaterial } from '../../lib/shrine/mirror.js';
import { IWAN_W, IWAN_AT, facade } from './entries.js';

export const meta = {
  id: 'imam-ali-shrine/block', name: { fa: 'بدنهٔ بیرونی حرم', en: 'The shrine block outside' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 42.6, d: 41.6, h: 15 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-shrine-block', 'reference photos p01, a07, a11, n06, b09, b10 (SOURCES.md)'],
  budget: { tris: 60000 },
};

const CUT = 0.85, TINT = [0, 1, 2, 0, 1, 0];   // how much the corners take off each face; the bays' colours from the corner westward (a11)

// the doorway's arch in bands of glazed brick, ochre and dark blue by turns, between two turquoise edges (a11)
function stripes(G, w, t = 0.34) {
  G.stripeA = []; G.stripeB = []; const a = archPts(-w / 2 - 0.06, w / 2 + 0.06, 0, 3.3, 5.0, 16), b = archPts(-w / 2 - 0.06 - t, w / 2 + 0.06 + t, 0, 3.3, 5.0 + Math.min(0.34, t * 0.95), 16), L = [0]; for (let i = 1; i < a.length; i++) L.push(L[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]));
  const at = (P, d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]; }, n = Math.round(L[L.length - 1] / 0.13), T = L[L.length - 1];
  for (let i = 0; i < n; i++) { const p = i / n * T, q = (i + 1) / n * T, m = (p + q) / 2, A = at(a, p), B = at(a, q), C = at(b, Math.min(T, q + 0.09)), D = at(b, Math.min(T, p + 0.09)); void m; G[i % 2 ? 'stripeA' : 'stripeB'].push(faceGeometry([A, B, C, D], [], 0.05)); }
  G.cable = [ribbon(a, 0.07, 0.06), ribbon(b, 0.07, 0.06)];
}

// the great side iwan in its bay's frame: a tall pointed recess with a wooden screen wall and a doorway at its back
function greatIwan(depth) {
  const hw = IWAN_W / 2, o = 2.25, sp = 6.9, ap = 9.6, d = 2.6, G = { iwanFront: [], hood: [], niche: [], floor: [], roof: [], wood: [], plaster: [], panel: [], led: [], glass: [], upBack: [], cable: [] }, D = doorPts(2.6, 3.6);
  G.iwanFront.push(faceGeometry(rectPts(-hw, hw, 0, WALL_H), [archPts(-o, o, 0, sp, ap, 16)], 0, (x, y) => [x / hw * 0.5 + 0.5, y / WALL_H]));
  G.niche.push(nicheGeometry({ w: o * 2, spring: sp, apex: sp + 0.01, d, back: false })); G.hood.push(hoodGeometry({ w: o * 2, depth: d, spring: sp, apex: ap, hood: sp - 0.3, tiers: 6, cell: 0.58, top: 0.42, pow: 2.3, scoops: true, rim: 0.04, dark: 0.35, shade: 0.9 }));   // a half-dome of tiled scoops (a11)
  G.upBack.push(faceGeometry(archPts(-o, o, 4.6, sp, ap, 16), [], -d, (x, y) => [x / 5 + 0.5, (y - 4.6) / 5]));
  G.cable.push(twisted(archPts(-o - 0.12, o + 0.12, 0.1, sp, ap + 0.14, 16), 0.08));
  G.wood.push(faceGeometry(rectPts(-o, o, 0, 4.62), [D], -d + 0.02));
  for (const y of [0.05, 3.75, 4.55]) G.wood.push(boxGeometry(-o, o, y, y + 0.1, -d, -d + 0.1));
  for (const x of [-o + 0.08, -1.5, 1.5, o - 0.08]) G.wood.push(boxGeometry(x - 0.06, x + 0.06, 0, 4.6, -d, -d + 0.12));
  G.plaster.push(nicheGeometry({ w: 2.6, spring: 3.6 - 2.6 * 0.42, apex: 3.6, d: depth - d + 0.02, back: false }).translate(0, 0, -d));
  G.floor.push(boxGeometry(-o, o, -0.02, 0.02, -d, 0), boxGeometry(-1.3, 1.3, -0.02, 0.02, -depth, -d));
  G.roof.push(boxGeometry(-hw, hw, WALL_H - 0.3, WALL_H, -depth, 0.12));
  G.led.push(ribbon(archPts(-o - 0.12, o + 0.12, 0.8, sp, ap + 0.12, 18).slice(1, -1).map(([x, y]) => [x * 1.07, y + (y > sp ? 0.08 : 0)]), 0.13, 0.05));
  return G;
}

export function build(ctx) {
  const { M, U, S } = shared(ctx);
  const root = new Group(); root.name = 'block';
  const acc = {}, frame = (x, z, t, n) => new Matrix4().makeBasis(new Vector3(t[0], 0, t[1]), new Vector3(0, 1, 0), new Vector3(n[0], 0, n[1])).setPosition(x, 0, z);
  for (const [z, t, n, depth] of [[BLOCK.z0, [-1, 0], [0, -1], RIWAQ.z0 - BLOCK.z0], [BLOCK.z1, [1, 0], [0, 1], BLOCK.z1 - RIWAQ.z1]]) {
    facade().forEach((b, i) => { const cut = i ? 0 : CUT, w = b.w - cut, lw = b.x > 0 ? w * 0.72 : 0, G = bayGeometries(w, b.kind, depth, { tint: TINT[i], lw, ...(b.great ? { door: [2.6, 3.7] } : {}) }), m = frame(b.x - cut / 2, z, t, n); if (TINT[i] === 2) { G.panelPale = [...G.panel, ...G.panelLow]; G.panel = []; G.panelLow = []; } else if (TINT[i] === 0) { G.panel.push(...G.panelLow); G.panelLow = []; }
      // the great doorway at the corner is lined with mirror work over marble and has its own chandelier (a11)
      if (b.great) { G.mirrorIn = G.niche.splice(0, 2); const c = chandelier(M, 'small', 0.5); c.position.set(0, 4.75, -1.1).applyMatrix4(m); c.scale.setScalar(0.62); root.add(c); }
      if (b.kind === 'entry') stripes(G, lw || Math.min(3.8, w - 0.9), b.great ? 0.55 : 0.34); gather(acc, G, m); });
    gather(acc, greatIwan(depth), frame(IWAN_AT, z, t, n));
  }
  // the east wings beyond the minarets: narrow, wide, narrow (a07, a02)
  const total = FRONT.zHalf - FRONT.gold, u = (total - CUT) / 10.2;
  for (const s of [-1, 1]) for (const [at, w, k] of [[1.35, 2.7, 1], [5.1, 4.8, 0], [8.85, 2.7, 1]]) gather(acc, bayGeometries(w * u, 'blind', 2.0, { noRoof: true, tint: k }), frame(BLOCK.x1, s * (FRONT.gold + at * u), [0, -1], [1, 0]));
  // the two east corners are cut off at 45 degrees over the halls' roofs (a07, a11, n13), each with its own stack of narrow panels; below,
  // beside the halls, the corner is filled out square
  for (const s of [-1, 1]) { const x = BLOCK.x1 - CUT / 2, z = s * (BLOCK.z1 - CUT / 2), q = Math.SQRT1_2, w = CUT * Math.SQRT2, m = frame(x, z, [q, -s * q].map((v) => v * (s > 0 ? 1 : -1)), [q, s * q]);
    (acc.corner ||= []).push(faceGeometry(rectPts(-w / 2, w / 2, 0, WALL_H), [], 0, (a, y) => [a / w + 0.5, y / WALL_H]).applyMatrix4(m)); (acc.roof ||= []).push(boxGeometry(-w / 2 - 0.05, w / 2 + 0.05, WALL_H - 0.3, WALL_H, -0.75, 0.12).applyMatrix4(m));
    const b = boxGeometry(BLOCK.x1 - CUT - 0.02, BLOCK.x1 + 0.01, 0, 4.66, Math.min(s * (BLOCK.z1 - CUT), s * BLOCK.z1), Math.max(s * (BLOCK.z1 - CUT), s * BLOCK.z1)); { const uv = b.attributes.uv; for (let i = 0; i < uv.count; i += 6) { const c = [0, 1, 2, 3, 4, 5].map((k) => uv.getX(i + k)), lo = Math.min(...c), d = Math.max(...c) - lo || 1; c.forEach((v, k) => uv.setXY(i + k, (v - lo) / d * 0.98 + 0.01, uv.getY(i + k) / WALL_H)); } } acc.corner.push(b); }
  // the roof over the riwaqs and the chamber's square, a hand's breadth under the coping
  const hole = Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * Math.PI * 2) * 8.0, Math.sin(i / 48 * Math.PI * 2) * 8.0]);
  (acc.roof ||= []).push(faceGeometry([[BLOCK.x0 - 0.5, -BLOCK.z1 + 0.05], [BLOCK.x1 - CUT, -BLOCK.z1 + 0.05], [BLOCK.x1, -BLOCK.z1 + CUT], [BLOCK.x1, BLOCK.z1 - CUT], [BLOCK.x1 - CUT, BLOCK.z1 - 0.05], [BLOCK.x0 - 0.5, BLOCK.z1 - 0.05]], [hole], 12.0).rotateX(-Math.PI / 2));
  const stripeA = new MeshStandardMaterial({ color: '#c98a35', roughness: 0.35, side: 2 }), stripeB = new MeshStandardMaterial({ color: '#23294a', roughness: 0.35, side: 2 });
  const led = new MeshBasicMaterial({ color: new Color('#cfd8c8'), toneMapped: false });
  const mats = { mirrorIn: mirrorMaterial(S, { outdoor: true, tint: '#e6dcc8', glass: 0.036, strap: 0.6, frameW: 0.011, frameCol: '#36426e', hexTone: 0.7, crisp: 0.6, depth: 0.3, low: 0.55, tilt: 0.7, env: 0.75, envNight: 1.6, glint: 0.6, flash: 0.6 }), cable: new MeshStandardMaterial({ color: '#2f9aa8', roughness: 0.3 }), passage: M.passage, stoneIn: M.stone, front: M.faces, iwanFront: M.block, corner: M.corner, panelPale: M.panelPale, stripeA, stripeB, niche: M.niche, hood: M.nicheAO, panel: M.panel, low: M.low, panelLow: M.panelLow, upBack: M.upBack, lowBack: M.lowBack, plaster: M.plaster, floor: M.marble, wood: M.wood, glass: M.glass, roof: M.roof, dark: M.darkStone, led, rail: M.stone, deck: M.stone };
  const meshes = meshesOf(acc, mats, { name: 'block', shadow: ['front', 'iwanFront', 'corner', 'roof', 'niche', 'mirrorIn', 'plaster'] });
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
