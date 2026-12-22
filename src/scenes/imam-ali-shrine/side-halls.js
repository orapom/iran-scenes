// The two tiled halls at the north and south ends of the platform before the gold iwan (p01, a07, n13, a02): low
// buildings 4.6 m high from the shrine's corners to the platform's east edge, where one leaves one's shoes; dressed in
// blue and turquoise tile panels between narrow strips over a dado of green marble, a cobalt band under the eave, and a
// roof terrace with a marble balustrade. The way up to the platform runs through them: a doorway on the courtyard,
// five steps, and a doorway on the platform.
import { Group, CylinderGeometry, InstancedMesh, Object3D, MeshBasicMaterial, Color, Mesh } from 'three';
import { SIDE, PLATFORM } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, meshesOf } from './arcade.js';
import { rectPts } from '../../lib/shrine/arch.js';
import { tilePainter, tileMaterial, TILE } from '../../lib/shrine/tiles.js';

export const meta = {
  id: 'imam-ali-shrine/side-halls', name: { fa: 'کفشداری‌های دو سوی سکو', en: 'The side halls of the platform' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 12.7, d: 41.4, h: 5.6 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-side-halls', 'reference photos p01, a07, n13 (SOURCES.md)'],
  budget: { tris: 20000 },
};

// a sheet 5 m long, the hall's full height: dado, two square panels with roundels and strips between, the band
function sheet(px) {
  const w = 5, h = SIDE.h, P = tilePainter({ W: px, H: Math.round(px * h / w), w, h, seed: 91 }), { rect, field, fill } = P;
  for (let i = 0; i < 5; i++) { const v = P.R() * 24; fill(rect(i + 0.01, 0, i + 0.99, 1.25), `rgb(${118 + v},${128 + v},${98 + v})`); }
  fill(rect(0, 1.25, w, h), '#c2a052');
  for (const [x0, x1] of [[0.5, 2.25], [3.0, 4.75]]) {
    field(rect(x0, 1.4, x1, 3.45), { ground: '#17707c', cols: [TILE.white, TILE.yellow, TILE.cobalt], stem: '#bfe0dc', scale: 0.32 });
    P.star((x0 + x1) / 2, 2.42, 0.55, 12, TILE.cobalt, TILE.white); P.star((x0 + x1) / 2, 2.42, 0.34, 8, '#1d2c74', TILE.yellow);
  }
  for (const [x0, x1] of [[0.05, 0.4], [2.35, 2.9], [4.85, 5]]) field(rect(x0, 1.4, x1, 3.45), { ground: TILE.navy, cols: [TILE.white, TILE.turq], stem: TILE.turqL, scale: 0.22 });
  field(rect(0, 3.55, w, 4.25), { ground: '#262f63', cols: [TILE.white, TILE.white, TILE.turqL], stem: TILE.white, scale: 0.35, weight: 2 });
  fill(rect(0, 4.3, w, h), '#cbbf9f');
  return P;
}

export function build(ctx) {
  const { M, S, U, I } = shared(ctx);
  const root = new Group(); root.name = 'side-halls';
  const P = sheet(Math.min(innerWidth, innerHeight) < 600 ? 512 : 1024), tex = P.texture(true);
  const tile = tileMaterial(S, tex, null, { rough: 0.35, env: 0.45 }); tile.emissive.set('#ffcf8a'); tile.emissiveMap = tex; tile.emissiveIntensity = 0;
  const { x0, x1, in: zi, out: zo, h } = SIDE, acc = { tile: [], plaster: [], roof: [], floor: [], steps: [], wood: [], rail: [], led: [] };
  const uv = (x, y) => [x / 5, y / h], door = [6.2, 8.6];         // the doorways, metres from the hall's west end
  for (const s of [-1, 1]) {
    const L = x1 - x0, D = zo - zi, put = (g, ry, x, z) => g.rotateY(ry).translate(x, 0, z), hole = rectPts(door[0], door[1], 0, 2.9), holeR = rectPts(L - door[1], L - door[0], 0, 2.9), holeIn = (r) => r.map(([x, y]) => [x, y + 1]);
    // long faces: the courtyard side (outward) and the platform side
    acc.tile.push(s > 0 ? put(faceGeometry(rectPts(0, L, 0, h), [hole], 0, uv), 0, x0, zo) : put(faceGeometry(rectPts(0, L, 0, h), [holeR], 0, uv), Math.PI, x1, -zo));
    acc.tile.push(s > 0 ? put(faceGeometry(rectPts(0, L, 1, h), [holeIn(holeR)], 0, uv), Math.PI, x1, zi) : put(faceGeometry(rectPts(0, L, 1, h), [holeIn(hole)], 0, uv), 0, x0, -zi));
    acc.tile.push(put(faceGeometry(rectPts(0, D, 0, h), [], 0, uv), Math.PI / 2, x1, s > 0 ? zo : -zi));
    // inside: the same walls 0.3 m in, plastered, and the wooden shoe racks along the east part
    const a = s * (zi + 0.3), b = s * (zo - 0.3), lo = Math.min(a, b), hi = Math.max(a, b);
    for (const [z, holes] of [[a, [rectPts(x0 + door[0], x0 + door[1], 1, 3.9)]], [b, [rectPts(x0 + door[0], x0 + door[1], 0, 2.9)]]]) acc.plaster.push(faceGeometry(rectPts(x0, x1 - 0.3, 0, h - 0.3), holes, z));
    acc.plaster.push(faceGeometry(rectPts(-hi, -lo, 0, h - 0.3), [], 0).rotateY(Math.PI / 2).translate(x1 - 0.3, 0, 0));
    for (const x of [x0 + door[0], x0 + door[1]]) acc.plaster.push(boxGeometry(x - 0.02, x + 0.02, 0, 2.9, s > 0 ? zo - 0.3 : -zo, s > 0 ? zo : -zo + 0.3), boxGeometry(x - 0.02, x + 0.02, 1, 3.9, s > 0 ? zi : -zi - 0.3, s > 0 ? zi + 0.3 : -zi));
    acc.floor.push(boxGeometry(x0, x1 - 0.3, -0.02, 0.02, Math.min(s * zi, s * zo), Math.max(s * zi, s * zo)));
    for (let i = 0; i < 5; i++) { const z0 = zi, z1 = zi + 0.6 + (4 - i) * 0.34; acc.steps.push(boxGeometry(x0 + door[0] - 0.5, x0 + door[1] + 0.5, 0, (i + 1) * 0.2, s > 0 ? z0 : -z1, s > 0 ? z1 : -z0)); }
    for (let k = 0; k < 4; k++) acc.wood.push(boxGeometry(x1 - 3.4, x1 - 0.4, 0.45 + k * 0.5, 0.49 + k * 0.5, s > 0 ? zi + 0.4 : -zi - 0.85, s > 0 ? zi + 0.85 : -zi - 0.4));
    acc.wood.push(boxGeometry(x1 - 3.45, x1 - 3.38, 0, 2.2, s > 0 ? zi + 0.35 : -zi - 0.9, s > 0 ? zi + 0.9 : -zi - 0.35));
    // the roof with its eave, the balustrade's rails, the light under the eave
    acc.roof.push(boxGeometry(x0, x1 + 0.35, h - 0.25, h, s > 0 ? zi - 0.35 : -zo - 0.35, s > 0 ? zo + 0.35 : -zi + 0.35));
    const za = s * (zi - 0.15), zb = s * (zo + 0.15), rr = (p0, p1) => { for (const [ya, yb, t] of [[h + 0.86, h + 0.98, 0.11], [h, h + 0.1, 0.12]]) acc.rail.push(boxGeometry(Math.min(p0[0], p1[0]) - t, Math.max(p0[0], p1[0]) + t, ya, yb, Math.min(p0[1], p1[1]) - t, Math.max(p0[1], p1[1]) + t)); };
    rr([x0, za], [x1 + 0.15, za]); rr([x0, zb], [x1 + 0.15, zb]); rr([x1 + 0.15, za], [x1 + 0.15, zb]);
    acc.led.push(boxGeometry(x0 + 0.2, x1 + 0.3, h - 0.32, h - 0.26, s * (zo + 0.28) - 0.03, s * (zo + 0.28) + 0.03), boxGeometry(x1 + 0.25, x1 + 0.31, h - 0.32, h - 0.26, Math.min(za, zb), Math.max(za, zb)));
  }
  const led = new MeshBasicMaterial({ color: '#cfccc0', toneMapped: false });
  const meshes = meshesOf(acc, { tile, plaster: M.plaster, roof: M.roof, floor: M.marble, steps: M.stone, wood: M.wood, rail: M.stone, led }, { shadow: ['tile', 'roof', 'rail'], name: 'side' });
  root.add(...Object.values(meshes));
  // the balusters, turned
  const at = [], step = 0.27;
  for (const s of [-1, 1]) { const za = s * (zi - 0.15), zb = s * (zo + 0.15); for (let x = x0 + 0.2; x < x1; x += step) at.push([x, za], [x, zb]); for (let z = Math.min(za, zb); z < Math.max(za, zb); z += step) at.push([x1 + 0.15, z]); }
  const bal = new InstancedMesh(new CylinderGeometry(0.055, 0.075, 0.78, 6), M.stone, at.length), d = new Object3D();
  at.forEach(([x, z], i) => { d.position.set(x, h + 0.48, z); d.updateMatrix(); bal.setMatrixAt(i, d.matrix); }); root.add(bal);
  meshes.steps.userData.noCollide = true;   // walked on, not walked into
  root.userData.floors = [meshes.floor, meshes.steps];
  const on = new Color('#eef4ff'), off = new Color('#cfccc0');
  root.userData.applyColors = () => { const k = U.uLamp.value; tile.emissiveIntensity = 0.3 * k; led.color.copy(off).lerp(on, k).multiplyScalar(1 + k); };
  void PLATFORM; void I; void Mesh;
  return root;
}
